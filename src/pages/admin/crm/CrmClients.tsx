import { useEffect, useMemo, useState } from 'react';
import { Building2, Plus, Search } from 'lucide-react';
import {
  saveCrmClient,
  subscribeCrmClients,
  subscribeCrmProjects,
  subscribeCrmTransactions,
} from '@/lib/crmService';
import { formatMoney, convertCurrency } from '@/lib/portalFinance';
import {
  CRM_SERVICE_CATEGORIES,
  type CrmClientRecord,
  type CrmProjectRecord,
  type CrmTransactionRecord,
} from '@/types/crm';
import {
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
import { CrmOwnershipBadge } from '@/components/crm/CrmShared';

export default function CrmClients() {
  const [clients, setClients] = useState<CrmClientRecord[]>([]);
  const [projects, setProjects] = useState<CrmProjectRecord[]>([]);
  const [txs, setTxs] = useState<CrmTransactionRecord[]>([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [primaryService, setPrimaryService] = useState<string>(CRM_SERVICE_CATEGORIES[0]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const u1 = subscribeCrmClients(setClients);
    const u2 = subscribeCrmProjects(setProjects);
    const u3 = subscribeCrmTransactions(setTxs);
    return () => {
      u1();
      u2();
      u3();
    };
  }, []);

  const enriched = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients
      .filter((c) => !q || c.fullName.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || (c.company || '').toLowerCase().includes(q))
      .map((c) => {
        const clientProjects = projects.filter((p) => p.clientId === c.id && p.status !== 'cancelled');
        const confirmed = clientProjects.reduce(
          (s, p) => s + convertCurrency(p.contractValue, p.currency, 'USD'),
          0
        );
        const collected = txs
          .filter((t) => t.clientId === c.id && t.type === 'client_payment' && t.status === 'cleared')
          .reduce((s, t) => s + convertCurrency(t.amount, t.currency, 'USD'), 0);
        return { ...c, projectCount: clientProjects.length, confirmed, collected };
      });
  }, [clients, projects, txs, search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveCrmClient({
        fullName,
        email,
        phone,
        company,
        primaryService,
        status: 'active',
        ownershipMode: 'owner_managed',
        notes,
      });
      setModalOpen(false);
      setFullName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setNotes('');
      setNotice({ type: 'success', message: 'Confirmed client added (Owner Managed).' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to save client.' });
    }
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Business & CRM"
        title="Confirmed"
        accent="Clients"
        subtitle="Directory of confirmed business clients defaulting to Owner Managed with live contract and collected totals."
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className={BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            <span>Add Client</span>
          </button>
        }
      />

      {notice && <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      <div className="bg-white border border-slate-200 rounded-xl p-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients..."
            className={`${INPUT_CLASS} pl-9 py-2`}
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {enriched.length === 0 ? (
          <EmptyState
            icon={<Building2 className="w-6 h-6" />}
            title="No confirmed clients yet"
            description="Convert a lead from Lead Inbox or add a confirmed client manually."
            action={
              <button type="button" onClick={() => setModalOpen(true)} className={BTN_PRIMARY}>
                Add First Client
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                <tr>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Primary Service</th>
                  <th className="px-4 py-3">Ownership</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Confirmed</th>
                  <th className="px-4 py-3 text-right">Collected</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {enriched.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F4F9FD] h-[44px]">
                    <td className="px-4 py-2.5">
                      <div className="font-semibold text-slate-900">{c.fullName}</div>
                      <div className="text-[11px] text-slate-500">{c.company || c.email}</div>
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">{c.primaryService}</td>
                    <td className="px-4 py-2.5"><CrmOwnershipBadge mode={c.ownershipMode} /></td>
                    <td className="px-4 py-2.5"><StatusTag label={c.status} /></td>
                    <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-slate-900">
                      {formatMoney(c.confirmed, 'USD')}
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-emerald-700">
                      {formatMoney(c.collected, 'USD')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <PortalModal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Confirmed Client">
        <form onSubmit={(e) => void handleCreate(e)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={LABEL_CLASS}>Full Name *</label>
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Email *</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Phone</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Company</label>
              <input value={company} onChange={(e) => setCompany(e.target.value)} className={INPUT_CLASS} />
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>Primary Service</label>
            <select value={primaryService} onChange={(e) => setPrimaryService(e.target.value)} className={INPUT_CLASS}>
              {CRM_SERVICE_CATEGORIES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Notes</label>
            <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>Save Client</button>
          </div>
        </form>
      </PortalModal>
    </div>
  );
}
