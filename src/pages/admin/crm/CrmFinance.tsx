import { useEffect, useMemo, useState } from 'react';
import { Wallet, Plus, Download, Trash2 } from 'lucide-react';
import {
  deleteCrmTransaction,
  saveCrmTransaction,
  subscribeCrmClients,
  subscribeCrmProjects,
  subscribeCrmTransactions,
} from '@/lib/crmService';
import { convertCurrency, formatMoney } from '@/lib/portalFinance';
import {
  CRM_EXPENSE_CATEGORIES,
  CRM_PAYMENT_METHODS,
  CRM_SERVICE_CATEGORIES,
  type CrmClientRecord,
  type CrmProjectRecord,
  type CrmTransactionRecord,
  type CrmTransactionStatus,
  type CrmTransactionType,
} from '@/types/crm';
import type { PortalCurrency } from '@/types/portal';
import {
  BTN_OUTLINE,
  BTN_PRIMARY,
  EmptyState,
  INPUT_CLASS,
  KpiMetricTile,
  LABEL_CLASS,
  PortalModal,
  PortalNotice,
  PortalPageHeader,
  StatusTag,
} from '@/components/portal/PortalUi';

type TabKey = 'all' | 'client_payment' | 'expenses' | 'receivables';

export default function CrmFinance() {
  const [txs, setTxs] = useState<CrmTransactionRecord[]>([]);
  const [clients, setClients] = useState<CrmClientRecord[]>([]);
  const [projects, setProjects] = useState<CrmProjectRecord[]>([]);
  const [tab, setTab] = useState<TabKey>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [txType, setTxType] = useState<CrmTransactionType>('client_payment');
  const [txStatus, setTxStatus] = useState<CrmTransactionStatus>('cleared');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<PortalCurrency>('USD');
  const [category, setCategory] = useState<string>(CRM_SERVICE_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [transactionDate, setTransactionDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [projectId, setProjectId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<string>(CRM_PAYMENT_METHODS[0]);
  const [reference, setReference] = useState('');

  useEffect(() => {
    const u1 = subscribeCrmTransactions(setTxs);
    const u2 = subscribeCrmClients(setClients);
    const u3 = subscribeCrmProjects(setProjects);
    return () => {
      u1();
      u2();
      u3();
    };
  }, []);

  const summary = useMemo(() => {
    const confirmed = projects
      .filter((p) => p.status !== 'cancelled')
      .reduce((s, p) => s + convertCurrency(p.contractValue, p.currency, 'USD'), 0);
    const collected = txs
      .filter((t) => t.type === 'client_payment' && t.status === 'cleared')
      .reduce((s, t) => s + convertCurrency(t.amount, t.currency, 'USD'), 0);
    const expenses = txs
      .filter((t) => t.type !== 'client_payment' && t.status === 'cleared')
      .reduce((s, t) => s + convertCurrency(t.amount, t.currency, 'USD'), 0);
    const receivables = projects
      .filter((p) => p.status !== 'cancelled')
      .reduce((sum, p) => {
        const paid = txs
          .filter((t) => t.projectId === p.id && t.type === 'client_payment' && t.status === 'cleared')
          .reduce((s, t) => s + convertCurrency(t.amount, t.currency, 'USD'), 0);
        return sum + Math.max(0, convertCurrency(p.contractValue, p.currency, 'USD') - paid);
      }, 0);
    return { confirmed, collected, expenses, receivables, profit: collected - expenses };
  }, [txs, projects]);

  const filteredTxs = useMemo(() => {
    if (tab === 'client_payment') return txs.filter((t) => t.type === 'client_payment');
    if (tab === 'expenses') return txs.filter((t) => t.type !== 'client_payment');
    return txs;
  }, [txs, tab]);

  const receivablesRows = useMemo(() => {
    return projects
      .filter((p) => p.status !== 'cancelled')
      .map((p) => {
        const contract = convertCurrency(p.contractValue, p.currency, 'USD');
        const paid = txs
          .filter((t) => t.projectId === p.id && t.type === 'client_payment' && t.status === 'cleared')
          .reduce((s, t) => s + convertCurrency(t.amount, t.currency, 'USD'), 0);
        return { project: p, contract, paid, balance: Math.max(0, contract - paid) };
      })
      .filter((r) => r.balance > 0);
  }, [projects, txs]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const project = projects.find((p) => p.id === projectId);
    const client = project ? clients.find((c) => c.id === project.clientId) : undefined;
    try {
      await saveCrmTransaction({
        type: txType,
        status: txStatus,
        amount: Number(amount) || 0,
        currency,
        category,
        description,
        transactionDate,
        projectId: project?.id,
        projectTitle: project?.title,
        clientId: client?.id || project?.clientId,
        clientName: client?.fullName || project?.clientName,
        paymentMethod,
        reference: reference || undefined,
      });
      setModalOpen(false);
      setAmount('');
      setDescription('');
      setReference('');
      setNotice({ type: 'success', message: 'Ledger transaction recorded.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Save failed.' });
    }
  };

  const handleExportCsv = () => {
    const header = ['Date', 'Type', 'Status', 'Category', 'Description', 'Amount', 'Currency', 'Client'];
    const rows = txs.map((t) => [
      t.transactionDate,
      t.type,
      t.status,
      t.category,
      `"${(t.description || '').replace(/"/g, '""')}"`,
      String(t.amount),
      t.currency,
      `"${(t.clientName || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `floraxen-crm-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Business & CRM"
        title="Revenue &"
        accent="Expenses"
        subtitle="Strict business ledger isolating client payments, operating expenses, payroll/affiliate outflows, and client receivables with zero double-counting."
        actions={
          <>
            <button type="button" onClick={handleExportCsv} className={BTN_OUTLINE}>
              <Download className="w-4 h-4 text-[#0284C7]" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className={BTN_PRIMARY}
            >
              <Plus className="w-4 h-4" />
              <span>Record Transaction</span>
            </button>
          </>
        }
      />

      {notice && <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <KpiMetricTile label="Confirmed Contracts" value={formatMoney(summary.confirmed, 'USD')} icon={<Wallet className="w-4 h-4 text-sky-200" />} tone="navy" />
        <KpiMetricTile label="Collected Revenue" value={formatMoney(summary.collected, 'USD')} icon={<Wallet className="w-4 h-4 text-emerald-700" />} tone="lime" />
        <KpiMetricTile label="Outstanding Receivables" value={formatMoney(summary.receivables, 'USD')} icon={<Wallet className="w-4 h-4 text-amber-600" />} />
        <KpiMetricTile label="Operating Expenses" value={formatMoney(summary.expenses, 'USD')} icon={<Wallet className="w-4 h-4 text-rose-600" />} />
        <KpiMetricTile label="Net Profit" value={formatMoney(summary.profit, 'USD')} icon={<Wallet className="w-4 h-4 text-emerald-600" />} />
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['all', 'All Transactions'],
            ['client_payment', 'Client Payments'],
            ['expenses', 'Operating & Payout Expenses'],
            ['receivables', `Outstanding Receivables (${receivablesRows.length})`],
          ] as Array<[TabKey, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
              tab === key
                ? 'bg-[#0284C7] text-white border-[#0284C7]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-[#0284C7]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {tab === 'receivables' ? (
          receivablesRows.length === 0 ? (
            <EmptyState
              icon={<Wallet className="w-6 h-6" />}
              title="Zero outstanding receivables"
              description="All confirmed client projects are fully paid or no confirmed projects exist yet."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                  <tr>
                    <th className="px-4 py-3">Project</th>
                    <th className="px-4 py-3">Client</th>
                    <th className="px-4 py-3 text-right">Contract</th>
                    <th className="px-4 py-3 text-right">Collected</th>
                    <th className="px-4 py-3 text-right">Balance Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {receivablesRows.map((r) => (
                    <tr key={r.project.id} className="hover:bg-[#F4F9FD] h-[44px]">
                      <td className="px-4 py-2 font-semibold text-slate-900">{r.project.title}</td>
                      <td className="px-4 py-2 text-slate-600">{r.project.clientName}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{formatMoney(r.contract, 'USD')}</td>
                      <td className="px-4 py-2 text-right tabular-nums text-emerald-700">{formatMoney(r.paid, 'USD')}</td>
                      <td className="px-4 py-2 text-right font-bold tabular-nums text-amber-700">{formatMoney(r.balance, 'USD')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : filteredTxs.length === 0 ? (
          <EmptyState
            icon={<Wallet className="w-6 h-6" />}
            title="No transactions logged yet"
            description="Record client deposits, final payments, software bills, or payroll/affiliate expense entries."
            action={
              <button type="button" onClick={() => setModalOpen(true)} className={BTN_PRIMARY}>
                Record First Transaction
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Category & Description</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTxs.map((t) => {
                  const isInflow = t.type === 'client_payment';
                  return (
                    <tr key={t.id} className="hover:bg-[#F4F9FD] h-[44px]">
                      <td className="px-4 py-2 tabular-nums text-slate-600 whitespace-nowrap">{t.transactionDate}</td>
                      <td className="px-4 py-2 whitespace-nowrap">
                        <StatusTag label={t.type.replace(/_/g, ' ')} />
                      </td>
                      <td className="px-4 py-2">
                        <div className="font-semibold text-slate-900">{t.description}</div>
                        <div className="text-[11px] text-slate-500">
                          {t.category}{t.clientName ? ` · ${t.clientName}` : ''}{t.projectTitle ? ` (${t.projectTitle})` : ''}
                        </div>
                      </td>
                      <td className="px-4 py-2"><StatusTag label={t.status} /></td>
                      <td className={`px-4 py-2 text-right font-bold tabular-nums whitespace-nowrap ${isInflow ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {isInflow ? '+' : '-'}{formatMoney(t.amount, t.currency)}
                      </td>
                      <td className="px-4 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => void deleteCrmTransaction(t.id)}
                          className="p-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <PortalModal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Ledger Transaction">
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={LABEL_CLASS}>Transaction Type *</label>
              <select
                value={txType}
                onChange={(e) => {
                  const next = e.target.value as CrmTransactionType;
                  setTxType(next);
                  setCategory(
                    next === 'client_payment'
                      ? CRM_SERVICE_CATEGORIES[0]
                      : next === 'payroll_expense'
                        ? 'Employee Payroll'
                        : next === 'affiliate_payout'
                          ? 'Affiliate Commission Payout'
                          : CRM_EXPENSE_CATEGORIES[0]
                  );
                }}
                className={INPUT_CLASS}
              >
                <option value="client_payment">Client Payment (Inflow)</option>
                <option value="operating_expense">Operating Expense (Outflow)</option>
                <option value="payroll_expense">Payroll Expense (Outflow)</option>
                <option value="affiliate_payout">Affiliate Payout (Outflow)</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Status</label>
              <select value={txStatus} onChange={(e) => setTxStatus(e.target.value as CrmTransactionStatus)} className={INPUT_CLASS}>
                <option value="cleared">Cleared</option>
                <option value="pending">Pending</option>
                <option value="voided">Voided</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Amount *</label>
              <input required type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Currency</label>
              <select value={currency} onChange={(e) => setCurrency(e.target.value as PortalCurrency)} className={INPUT_CLASS}>
                <option value="USD">USD ($)</option>
                <option value="BDT">BDT (৳)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={INPUT_CLASS}>
                {(txType === 'client_payment' ? CRM_SERVICE_CATEGORIES : CRM_EXPENSE_CATEGORIES).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Date *</label>
              <input required type="date" value={transactionDate} onChange={(e) => setTransactionDate(e.target.value)} className={INPUT_CLASS} />
            </div>
            {txType === 'client_payment' && (
              <div className="sm:col-span-2">
                <label className={LABEL_CLASS}>Linked Client Project (optional)</label>
                <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className={INPUT_CLASS}>
                  <option value="">None / General Payment</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.title} — {p.clientName}</option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className={LABEL_CLASS}>Payment Method</label>
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className={INPUT_CLASS}>
                {CRM_PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Reference / Invoice #</label>
              <input value={reference} onChange={(e) => setReference(e.target.value)} className={INPUT_CLASS} />
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>Description *</label>
            <input required maxLength={400} value={description} onChange={(e) => setDescription(e.target.value)} className={INPUT_CLASS} placeholder="50% deposit for AI Automation build" />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>Record Entry</button>
          </div>
        </form>
      </PortalModal>
    </div>
  );
}
