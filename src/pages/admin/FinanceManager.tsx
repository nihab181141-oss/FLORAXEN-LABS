import { useEffect, useState } from 'react';
import { Plus, Wallet, BadgeDollarSign, ReceiptText } from 'lucide-react';
import { auth } from '@/lib/firebase';
import {
  createCommissionEntry,
  createPortalNotification,
  recordConfirmedPayment,
  saveSalaryRecord,
  subscribeAllCommissions,
  subscribeAllPayments,
  subscribeAllSalaries,
  subscribeEmployees,
  updateCommissionStatus,
  writePortalAuditLog,
} from '@/lib/portalService';
import { formatMoney, getCurrentMonthKey } from '@/lib/portalFinance';
import {
  PAYMENT_METHODS,
  type CommissionRecord,
  type EmployeeRecord,
  type PaymentCategory,
  type PaymentRecord,
  type PaymentStatus,
  type PortalCurrency,
  type SalaryRecord,
} from '@/types/portal';
import {
  BTN_ACCENT,
  BTN_OUTLINE,
  BTN_PRIMARY,
  EmptyState,
  INPUT_CLASS,
  LABEL_CLASS,
  PortalModal,
  PortalNotice,
  PortalPageHeader,
  StatusTag,
} from '@/components/portal/PortalUi';

type Tab = 'payroll' | 'commissions' | 'payments';

export default function FinanceManager() {
  const [tab, setTab] = useState<Tab>('payroll');
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [salaries, setSalaries] = useState<SalaryRecord[]>([]);
  const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const [salaryOpen, setSalaryOpen] = useState(false);
  const [commOpen, setCommOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);

  // Salary form
  const [sEmpId, setSEmpId] = useState('');
  const [sMonth, setSMonth] = useState(getCurrentMonthKey());
  const [sCurrency, setSCurrency] = useState<PortalCurrency>('USD');
  const [sBase, setSBase] = useState('0');
  const [sComm, setSComm] = useState('0');
  const [sBonus, setSBonus] = useState('0');
  const [sDeduct, setSDeduct] = useState('0');
  const [sAdv, setSAdv] = useState('0');
  const [sPaid, setSPaid] = useState('0');
  const [sStatus, setSStatus] = useState<PaymentStatus>('Unpaid');
  const [sRef, setSRef] = useState('');
  const [sNotes, setSNotes] = useState('');

  // Commission form
  const [cEmpId, setCEmpId] = useState('');
  const [cType, setCType] = useState<CommissionRecord['type']>('bonus');
  const [cCurrency, setCCurrency] = useState<PortalCurrency>('USD');
  const [cAmount, setCAmount] = useState('0');
  const [cNotes, setCNotes] = useState('');

  // Payment form
  const [pEmpId, setPEmpId] = useState('');
  const [pCat, setPCat] = useState<PaymentCategory>('Salary');
  const [pCurrency, setPCurrency] = useState<PortalCurrency>('USD');
  const [pAmount, setPAmount] = useState('0');
  const [pMethod, setPMethod] = useState('Bank Transfer');
  const [pDate, setPDate] = useState(new Date().toISOString().slice(0, 10));
  const [pMonth, setPMonth] = useState(getCurrentMonthKey());
  const [pRef, setPRef] = useState('');
  const [pNotes, setPNotes] = useState('');

  useEffect(() => {
    const u1 = subscribeEmployees(setEmployees);
    const u2 = subscribeAllSalaries(setSalaries);
    const u3 = subscribeAllCommissions(setCommissions);
    const u4 = subscribeAllPayments(setPayments);
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, []);

  const handleSaveSalary = async (e: React.FormEvent) => {
    e.preventDefault();
    const adminUser = auth?.currentUser;
    const emp = employees.find((x) => x.id === sEmpId);
    if (!adminUser?.email || !emp) return;
    setSaving(true);
    try {
      const id = await saveSalaryRecord({
        employeeId: emp.id,
        employeeName: emp.fullName,
        periodMonth: sMonth,
        currency: sCurrency,
        baseSalary: Math.max(0, Number(sBase) || 0),
        commissionAmount: Math.max(0, Number(sComm) || 0),
        bonuses: Math.max(0, Number(sBonus) || 0),
        deductions: Math.max(0, Number(sDeduct) || 0),
        advances: Math.max(0, Number(sAdv) || 0),
        paidAmount: Math.max(0, Number(sPaid) || 0),
        paymentStatus: sStatus,
        paymentRef: sRef.trim(),
        notes: sNotes.trim(),
        updatedBy: adminUser.email.toLowerCase(),
      });
      await writePortalAuditLog({
        actorId: adminUser.uid,
        actorEmail: adminUser.email,
        actorRole: 'admin',
        action: 'salary_updated',
        entityType: 'salary',
        entityId: id,
        summary: `Updated payroll for ${emp.fullName} (${sMonth}) — Status: ${sStatus}.`,
      });
      setSalaryOpen(false);
      setNotice({ type: 'success', message: `Payroll saved for ${emp.fullName} (${sMonth}).` });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to save payroll.' });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCommission = async (e: React.FormEvent) => {
    e.preventDefault();
    const adminUser = auth?.currentUser;
    const emp = employees.find((x) => x.id === cEmpId);
    if (!adminUser?.email || !emp) return;
    setSaving(true);
    try {
      const amt = Number(cAmount) || 0;
      const id = await createCommissionEntry({
        employeeId: emp.id,
        employeeName: emp.fullName,
        currency: cCurrency,
        type: cType,
        amount: amt,
        status: 'Approved',
        notes: cNotes.trim(),
        createdBy: adminUser.email.toLowerCase(),
      });
      await writePortalAuditLog({
        actorId: adminUser.uid,
        actorEmail: adminUser.email,
        actorRole: 'admin',
        action: 'commission_created',
        entityType: 'commission',
        entityId: id,
        summary: `Added ${cType} (${formatMoney(amt, cCurrency)}) for ${emp.fullName}.`,
      });
      setCommOpen(false);
      setCNotes('');
      setCAmount('0');
      setNotice({ type: 'success', message: 'Commission/bonus entry saved.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to save commission.' });
    } finally {
      setSaving(false);
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const adminUser = auth?.currentUser;
    const emp = employees.find((x) => x.id === pEmpId);
    if (!adminUser?.email || !emp) return;
    setSaving(true);
    try {
      const amt = Math.max(0, Number(pAmount) || 0);
      const id = await recordConfirmedPayment({
        employeeId: emp.id,
        employeeName: emp.fullName,
        category: pCat,
        currency: pCurrency,
        amount: amt,
        paymentMethod: pMethod,
        reference: pRef.trim(),
        periodMonth: pMonth,
        notes: pNotes.trim(),
        paidDate: pDate,
        confirmedBy: adminUser.email.toLowerCase(),
      });
      await createPortalNotification({
        recipientId: emp.id,
        recipientRole: 'employee',
        title: `Payment Confirmed: ${formatMoney(amt, pCurrency)}`,
        message: `${pCat} payout via ${pMethod} recorded on ${pDate}.`,
        category: 'payment',
        link: '/employee/earnings',
        createdBy: adminUser.uid,
      });
      await writePortalAuditLog({
        actorId: adminUser.uid,
        actorEmail: adminUser.email,
        actorRole: 'admin',
        action: 'payment_confirmed',
        entityType: 'payment',
        entityId: id,
        summary: `Confirmed ${pCat} payment of ${formatMoney(amt, pCurrency)} to ${emp.fullName} (${pMethod}).`,
      });
      setPayOpen(false);
      setPRef('');
      setPNotes('');
      setPAmount('0');
      setNotice({ type: 'success', message: `Confirmed payout to ${emp.fullName}.` });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to record payment.' });
    } finally {
      setSaving(false);
    }
  };

  const netPreview =
    (Number(sBase) || 0) +
    (Number(sComm) || 0) +
    (Number(sBonus) || 0) -
    (Number(sDeduct) || 0) -
    (Number(sAdv) || 0);

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Payroll & Ledger"
        title="Finance &"
        accent="payroll"
        subtitle="Manage monthly salaries, commissions, bonuses, deductions, advances, and immutable payout confirmations."
        actions={
          <>
            <button type="button" onClick={() => setCommOpen(true)} className={BTN_OUTLINE}>
              <BadgeDollarSign className="w-4 h-4 text-[#0284C7]" />
              <span>Bonus / Adjustment</span>
            </button>
            <button type="button" onClick={() => setSalaryOpen(true)} className={BTN_PRIMARY}>
              <Plus className="w-4 h-4" />
              <span>Create Payroll</span>
            </button>
            <button type="button" onClick={() => setPayOpen(true)} className={BTN_ACCENT}>
              <ReceiptText className="w-4 h-4 text-[#075985]" />
              <span>Confirm Payment</span>
            </button>
          </>
        }
      />

      {notice && <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {(
          [
            { id: 'payroll', label: `Monthly Payroll (${salaries.length})` },
            { id: 'commissions', label: `Commissions & Bonuses (${commissions.length})` },
            { id: 'payments', label: `Confirmed Payouts (${payments.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              tab === item.id ? 'bg-[#0284C7] text-white' : 'bg-white border border-slate-200 text-body hover:text-heading'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'payroll' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
          {salaries.length === 0 ? (
            <EmptyState
              icon={<Wallet className="w-6 h-6" />}
              title="No payroll records yet"
              description="Generate monthly salary sheets including base salary, commissions, bonuses, deductions, and advances."
              action={<button type="button" onClick={() => setSalaryOpen(true)} className={BTN_PRIMARY}><Plus className="w-4 h-4" /><span>Create First Payroll</span></button>}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F4F9FD] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="text-left px-5 py-3">Employee</th>
                    <th className="text-left px-4 py-3">Month</th>
                    <th className="text-right px-4 py-3">Base</th>
                    <th className="text-right px-4 py-3">Comm. + Bonus</th>
                    <th className="text-right px-4 py-3">Deduct / Adv</th>
                    <th className="text-right px-4 py-3">Net Payable</th>
                    <th className="text-right px-4 py-3">Paid</th>
                    <th className="text-left px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {salaries.map((s) => (
                    <tr key={s.id} className="hover:bg-[#F4F9FD]/60">
                      <td className="px-5 py-3 font-bold text-heading">{s.employeeName}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{s.periodMonth}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-xs">{formatMoney(s.baseSalary, s.currency)}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-xs text-emerald-700">{formatMoney(s.commissionAmount + s.bonuses, s.currency)}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-xs text-red-600">{formatMoney(s.deductions + s.advances, s.currency)}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-heading">{formatMoney(s.netPayable, s.currency)}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-xs">{formatMoney(s.paidAmount, s.currency)}</td>
                      <td className="px-5 py-3"><StatusTag label={s.paymentStatus} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'commissions' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
          {commissions.length === 0 ? (
            <EmptyState
              icon={<BadgeDollarSign className="w-6 h-6" />}
              title="No commission entries yet"
              description="Approved projects automatically sync commissions here, or add manual bonuses/adjustments."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F4F9FD] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="text-left px-5 py-3">Employee</th>
                    <th className="text-left px-4 py-3">Project / Reason</th>
                    <th className="text-left px-4 py-3">Type</th>
                    <th className="text-right px-4 py-3">Amount</th>
                    <th className="text-left px-4 py-3">Status</th>
                    <th className="text-right px-5 py-3">Update</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {commissions.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F4F9FD]/60">
                      <td className="px-5 py-3 font-bold text-heading">{c.employeeName}</td>
                      <td className="px-4 py-3 text-xs text-body">{c.projectTitle || c.notes || 'Manual entry'}</td>
                      <td className="px-4 py-3 text-xs capitalize text-slate-600">{c.type}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-[#075985]">
                        {formatMoney(c.amount, c.currency)}
                      </td>
                      <td className="px-4 py-3"><StatusTag label={c.status} /></td>
                      <td className="px-5 py-3 text-right">
                        {c.status !== 'Paid' && (
                          <button
                            type="button"
                            onClick={() => void updateCommissionStatus(c.id, 'Paid')}
                            className="text-xs font-bold text-[#0284C7] hover:underline cursor-pointer"
                          >
                            Mark Paid
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'payments' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
          {payments.length === 0 ? (
            <EmptyState
              icon={<ReceiptText className="w-6 h-6" />}
              title="No confirmed payments yet"
              description="Confirmed salary, commission, bonus, and advance payouts are recorded immutably here."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F4F9FD] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="text-left px-5 py-3">Date</th>
                    <th className="text-left px-4 py-3">Employee</th>
                    <th className="text-left px-4 py-3">Category</th>
                    <th className="text-left px-4 py-3">Method / Ref</th>
                    <th className="text-right px-4 py-3">Amount</th>
                    <th className="text-left px-5 py-3">Confirmed By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-[#F4F9FD]/60">
                      <td className="px-5 py-3 font-mono text-xs text-slate-600">{p.paidDate}</td>
                      <td className="px-4 py-3 font-bold text-heading">{p.employeeName}</td>
                      <td className="px-4 py-3 text-xs font-semibold text-body">{p.category}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{p.paymentMethod}{p.reference ? ` · ${p.reference}` : ''}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-emerald-700">{formatMoney(p.amount, p.currency)}</td>
                      <td className="px-5 py-3 text-xs text-slate-500">{p.confirmedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Create / Update Payroll Modal */}
      <PortalModal open={salaryOpen} onClose={() => setSalaryOpen(false)} title="Create / Update Monthly Payroll" size="lg">
        <form onSubmit={handleSaveSalary} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLASS}>Employee *</label>
              <select
                required
                value={sEmpId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSEmpId(id);
                  const emp = employees.find((x) => x.id === id);
                  if (emp) {
                    setSBase(String(emp.monthlySalary));
                    setSCurrency(emp.salaryCurrency);
                  }
                }}
                className={INPUT_CLASS}
              >
                <option value="">Select employee...</option>
                {employees.filter((e) => e.status !== 'archived').map((e) => (
                  <option key={e.id} value={e.id}>{e.fullName} ({e.employeeCode})</option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Period Month *</label>
              <input required type="month" value={sMonth} onChange={(e) => setSMonth(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Currency</label>
              <select value={sCurrency} onChange={(e) => setSCurrency(e.target.value as PortalCurrency)} className={INPUT_CLASS}>
                <option value="USD">USD</option>
                <option value="BDT">BDT</option>
                <option value="EUR">EUR</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Base Salary</label>
              <input type="number" min="0" step="any" value={sBase} onChange={(e) => setSBase(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Commissions Included</label>
              <input type="number" min="0" step="any" value={sComm} onChange={(e) => setSComm(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Manual Bonuses</label>
              <input type="number" min="0" step="any" value={sBonus} onChange={(e) => setSBonus(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Deductions</label>
              <input type="number" min="0" step="any" value={sDeduct} onChange={(e) => setSDeduct(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Advances</label>
              <input type="number" min="0" step="any" value={sAdv} onChange={(e) => setSAdv(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Paid Amount</label>
              <input type="number" min="0" step="any" value={sPaid} onChange={(e) => setSPaid(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Payment Status</label>
              <select value={sStatus} onChange={(e) => setSStatus(e.target.value as PaymentStatus)} className={INPUT_CLASS}>
                <option value="Unpaid">Unpaid</option>
                <option value="Partial">Partial</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Payment Ref</label>
              <input value={sRef} onChange={(e) => setSRef(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Notes</label>
              <input value={sNotes} onChange={(e) => setSNotes(e.target.value)} className={INPUT_CLASS} />
            </div>
          </div>
          <div className="px-4 py-3 rounded-xl bg-[#F4F9FD] border border-sky-200 flex justify-between items-center">
            <span className="text-xs font-bold text-heading">Net Payable</span>
            <span className="font-mono tabular-nums text-lg font-extrabold text-[#075985]">{formatMoney(netPreview, sCurrency)}</span>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setSalaryOpen(false)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" disabled={saving} className={BTN_PRIMARY}>{saving ? 'Saving...' : 'Save Payroll'}</button>
          </div>
        </form>
      </PortalModal>

      {/* Bonus / Commission Adjustment Modal */}
      <PortalModal open={commOpen} onClose={() => setCommOpen(false)} title="Add Bonus or Adjustment" size="md">
        <form onSubmit={handleSaveCommission} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>Employee *</label>
            <select required value={cEmpId} onChange={(e) => setCEmpId(e.target.value)} className={INPUT_CLASS}>
              <option value="">Select employee...</option>
              {employees.filter((e) => e.status !== 'archived').map((e) => (
                <option key={e.id} value={e.id}>{e.fullName}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>Type</label>
              <select value={cType} onChange={(e) => setCType(e.target.value as CommissionRecord['type'])} className={INPUT_CLASS}>
                <option value="bonus">Bonus</option>
                <option value="fixed">Fixed Commission</option>
                <option value="adjustment">Adjustment</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Currency</label>
              <select value={cCurrency} onChange={(e) => setCCurrency(e.target.value as PortalCurrency)} className={INPUT_CLASS}>
                <option value="USD">USD</option>
                <option value="BDT">BDT</option>
                <option value="EUR">EUR</option>
              </select>
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>Amount</label>
            <input required type="number" step="any" value={cAmount} onChange={(e) => setCAmount(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Description / Notes</label>
            <textarea rows={2} value={cNotes} onChange={(e) => setCNotes(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCommOpen(false)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" disabled={saving} className={BTN_PRIMARY}>{saving ? 'Saving...' : 'Save Entry'}</button>
          </div>
        </form>
      </PortalModal>

      {/* Record Confirmed Payment Modal */}
      <PortalModal open={payOpen} onClose={() => setPayOpen(false)} title="Confirm Payout Transaction" subtitle="Recorded immutably and visible to the employee." size="md">
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>Employee *</label>
            <select required value={pEmpId} onChange={(e) => setPEmpId(e.target.value)} className={INPUT_CLASS}>
              <option value="">Select employee...</option>
              {employees.filter((e) => e.status !== 'archived').map((e) => (
                <option key={e.id} value={e.id}>{e.fullName}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>Category</label>
              <select value={pCat} onChange={(e) => setPCat(e.target.value as PaymentCategory)} className={INPUT_CLASS}>
                {(['Salary', 'Commission', 'Bonus', 'Advance', 'Deduction', 'Settlement'] as PaymentCategory[]).map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Currency</label>
              <select value={pCurrency} onChange={(e) => setPCurrency(e.target.value as PortalCurrency)} className={INPUT_CLASS}>
                <option value="USD">USD</option>
                <option value="BDT">BDT</option>
                <option value="EUR">EUR</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Amount *</label>
              <input required type="number" min="0" step="any" value={pAmount} onChange={(e) => setPAmount(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Paid Date *</label>
              <input required type="date" value={pDate} onChange={(e) => setPDate(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Payment Method</label>
              <select value={pMethod} onChange={(e) => setPMethod(e.target.value)} className={INPUT_CLASS}>
                {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Period Month</label>
              <input type="month" value={pMonth} onChange={(e) => setPMonth(e.target.value)} className={INPUT_CLASS} />
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>Transaction / Reference ID</label>
            <input value={pRef} onChange={(e) => setPRef(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Notes</label>
            <textarea rows={2} value={pNotes} onChange={(e) => setPNotes(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setPayOpen(false)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" disabled={saving} className={BTN_ACCENT}>{saving ? 'Confirming...' : 'Confirm Payment'}</button>
          </div>
        </form>
      </PortalModal>
    </div>
  );
}
