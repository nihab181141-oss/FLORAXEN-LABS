import { useEffect, useMemo, useState } from 'react';
import {
  Inbox,
  Plus,
  Search,
  RefreshCw,
  Mail,
  ArrowRightCircle,
  Trash2,
  X,
} from 'lucide-react';
import {
  convertLeadToClientAndProject,
  createCrmLead,
  deleteCrmLead,
  subscribeCrmLeads,
  syncLegacyLeadsToCrm,
  updateCrmLead,
} from '@/lib/crmService';
import { formatMoney, formatShortDate } from '@/lib/portalFinance';
import {
  CRM_LEAD_STAGES,
  CRM_SERVICE_CATEGORIES,
  CRM_SOURCE_LABEL,
  CRM_STAGE_LABEL,
  type CrmLeadRecord,
  type CrmLeadSource,
  type CrmLeadStage,
} from '@/types/crm';
import type { PortalCurrency } from '@/types/portal';
import {
  BTN_ACCENT,
  BTN_DANGER,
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
import { CrmReplyModal, CrmSkeletonRows } from '@/components/crm/CrmShared';

export default function CrmLeadInbox() {
  const [leads, setLeads] = useState<CrmLeadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<'all' | CrmLeadStage>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | CrmLeadSource>('all');
  const [selected, setSelected] = useState<CrmLeadRecord | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [replyLead, setReplyLead] = useState<CrmLeadRecord | null>(null);
  const [convertLead, setConvertLead] = useState<CrmLeadRecord | null>(null);

  // Create form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [serviceCategory, setServiceCategory] = useState<string>(CRM_SERVICE_CATEGORIES[0]);
  const [estimatedValue, setEstimatedValue] = useState('0');
  const [currency, setCurrency] = useState<PortalCurrency>('USD');
  const [priority, setPriority] = useState<CrmLeadRecord['priority']>('medium');
  const [summary, setSummary] = useState('');
  const [saving, setSaving] = useState(false);

  // Convert form state
  const [projTitle, setProjTitle] = useState('');
  const [projValue, setProjValue] = useState('0');
  const [projCurrency, setProjCurrency] = useState<PortalCurrency>('USD');
  const [projDueDate, setProjDueDate] = useState('');

  useEffect(() => {
    const unsub = subscribeCrmLeads((rows) => {
      setLeads(rows);
      setLoading(false);
      setSelected((prev) => (prev ? rows.find((r) => r.id === prev.id) || null : null));
    });
    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (stageFilter !== 'all' && l.stage !== stageFilter) return false;
      if (sourceFilter !== 'all' && l.sourceType !== sourceFilter) return false;
      if (!q) return true;
      return (
        l.fullName.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        (l.company || '').toLowerCase().includes(q) ||
        l.serviceCategory.toLowerCase().includes(q)
      );
    });
  }, [leads, search, stageFilter, sourceFilter]);

  const handleSync = async () => {
    setSyncing(true);
    setNotice(null);
    try {
      const res = await syncLegacyLeadsToCrm(new Set(leads.map((l) => l.id)));
      setNotice({
        type: 'success',
        message:
          res.syncedCount > 0
            ? `Imported ${res.syncedCount} new website inquiries (${res.skippedCount} already linked).`
            : `All ${res.skippedCount} legacy website inquiries are already up to date.`,
      });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Sync failed.' });
    } finally {
      setSyncing(false);
    }
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      await createCrmLead({
        fullName,
        email,
        phone,
        company,
        serviceCategory,
        sourceType: 'manual',
        stage: 'new',
        estimatedValue: Number(estimatedValue) || 0,
        currency,
        priority,
        summary,
      });
      setCreateOpen(false);
      setFullName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setSummary('');
      setEstimatedValue('0');
      setNotice({ type: 'success', message: 'Lead added to CRM Inbox.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to create lead.' });
    } finally {
      setSaving(false);
    }
  };

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!convertLead) return;
    setSaving(true);
    setNotice(null);
    try {
      await convertLeadToClientAndProject({
        lead: convertLead,
        projectTitle: projTitle || `${convertLead.company || convertLead.fullName} — ${convertLead.serviceCategory}`,
        contractValue: Number(projValue) || 0,
        currency: projCurrency,
        dueDate: projDueDate || undefined,
      });
      setConvertLead(null);
      setNotice({
        type: 'success',
        message: `Converted ${convertLead.fullName} into a Confirmed Client and Owner-Managed Project.`,
      });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Conversion failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCrmLead(id);
      setSelected(null);
      setNotice({ type: 'success', message: 'Lead removed from CRM.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Business & CRM"
        title="Lead"
        accent="Inbox"
        subtitle="Unified intake synced with website consultations, contact messages, free audits, newsletter signups, and manual entries."
        actions={
          <>
            <button type="button" disabled={syncing} onClick={() => void handleSync()} className={BTN_OUTLINE}>
              <RefreshCw className={`w-4 h-4 text-[#0284C7] ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Syncing...' : 'Sync Legacy'}</span>
            </button>
            <button type="button" onClick={() => setCreateOpen(true)} className={BTN_PRIMARY}>
              <Plus className="w-4 h-4" />
              <span>Add Lead</span>
            </button>
          </>
        }
      />

      {notice && (
        <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />
      )}

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, company, service..."
            className={`${INPUT_CLASS} pl-9 py-2`}
          />
        </div>
        <select
          aria-label="Filter by stage"
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value as 'all' | CrmLeadStage)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-900 bg-white min-h-[38px]"
        >
          <option value="all">All Stages</option>
          {CRM_LEAD_STAGES.map((s) => (
            <option key={s.key} value={s.key}>{s.label}</option>
          ))}
        </select>
        <select
          aria-label="Filter by source"
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value as 'all' | CrmLeadSource)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-900 bg-white min-h-[38px]"
        >
          <option value="all">All Sources</option>
          {Object.entries(CRM_SOURCE_LABEL).map(([k, label]) => (
            <option key={k} value={k}>{label}</option>
          ))}
        </select>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className={`${selected ? 'xl:col-span-7' : 'xl:col-span-12'} bg-white border border-slate-200 rounded-xl overflow-hidden`}>
          {loading ? (
            <CrmSkeletonRows rows={6} />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<Inbox className="w-6 h-6" />}
              title="No matching leads"
              description="Sync existing website inquiries or add your first lead manually."
              action={
                <div className="flex flex-wrap gap-2 justify-center">
                  <button type="button" onClick={() => void handleSync()} className={BTN_OUTLINE}>
                    Sync Legacy Inquiries
                  </button>
                  <button type="button" onClick={() => setCreateOpen(true)} className={BTN_PRIMARY}>
                    Add First Lead
                  </button>
                </div>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                  <tr>
                    <th className="px-4 py-3">Lead</th>
                    <th className="px-4 py-3">Source</th>
                    <th className="px-4 py-3">Stage</th>
                    <th className="px-4 py-3 text-right">Est. Value</th>
                    <th className="px-4 py-3">Added</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((lead) => {
                    const isSelected = selected?.id === lead.id;
                    return (
                      <tr
                        key={lead.id}
                        onClick={() => setSelected(lead)}
                        className={`cursor-pointer h-[44px] transition-colors ${
                          isSelected ? 'bg-sky-50' : 'hover:bg-[#F4F9FD]'
                        }`}
                      >
                        <td className="px-4 py-2.5">
                          <div className="font-semibold text-slate-900">{lead.fullName}</div>
                          <div className="text-[11px] text-slate-500 truncate max-w-[220px]">{lead.email}</div>
                        </td>
                        <td className="px-4 py-2.5 text-slate-600 whitespace-nowrap">
                          {CRM_SOURCE_LABEL[lead.sourceType]}
                        </td>
                        <td className="px-4 py-2.5">
                          <StatusTag label={CRM_STAGE_LABEL[lead.stage]} />
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                          {formatMoney(lead.estimatedValue, lead.currency)}
                        </td>
                        <td className="px-4 py-2.5 text-slate-500 tabular-nums whitespace-nowrap">
                          {formatShortDate(lead.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Detail Inspector */}
        {selected && (
          <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
                  {CRM_SOURCE_LABEL[selected.sourceType]}
                </p>
                <h2 className="text-lg font-bold text-slate-900 truncate">{selected.fullName}</h2>
                <p className="text-xs text-slate-600 truncate">{selected.email}</p>
              </div>
              <button
                type="button"
                aria-label="Close lead details"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs bg-[#F4F9FD] border border-slate-200 rounded-lg p-3">
              <div>
                <p className="text-slate-500 font-medium">Service</p>
                <p className="font-semibold text-slate-900 mt-0.5">{selected.serviceCategory}</p>
              </div>
              <div>
                <p className="text-slate-500 font-medium">Est. Value</p>
                <p className="font-semibold tabular-nums text-slate-900 mt-0.5">
                  {formatMoney(selected.estimatedValue, selected.currency)}
                </p>
              </div>
              <div>
                <p className="text-slate-500 font-medium">Company</p>
                <p className="font-semibold text-slate-900 mt-0.5">{selected.company || '—'}</p>
              </div>
              <div>
                <p className="text-slate-500 font-medium">Phone</p>
                <p className="font-semibold text-slate-900 mt-0.5">{selected.phone || '—'}</p>
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS}>Pipeline Stage</label>
              <select
                value={selected.stage}
                onChange={(e) =>
                  void updateCrmLead(selected.id, { stage: e.target.value as CrmLeadStage })
                }
                className={INPUT_CLASS}
              >
                {CRM_LEAD_STAGES.map((s) => (
                  <option key={s.key} value={s.key}>{s.label}</option>
                ))}
              </select>
            </div>

            {selected.summary && (
              <div>
                <p className={LABEL_CLASS}>Inquiry Summary</p>
                <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50 border border-slate-200 rounded-lg p-3">
                  {selected.summary}
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setReplyLead(selected)}
                className={BTN_PRIMARY}
              >
                <Mail className="w-4 h-4" />
                <span>Reply via Gmail</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setConvertLead(selected);
                  setProjTitle(`${selected.company || selected.fullName} — ${selected.serviceCategory}`);
                  setProjValue(String(selected.estimatedValue || 0));
                  setProjCurrency(selected.currency);
                }}
                className={BTN_ACCENT}
              >
                <ArrowRightCircle className="w-4 h-4" />
                <span>Convert to Project</span>
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(selected.id)}
                className={BTN_DANGER}
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create Lead Modal */}
      <PortalModal open={createOpen} onClose={() => setCreateOpen(false)} title="Add New CRM Lead">
        <form onSubmit={(e) => void handleCreateLead(e)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={LABEL_CLASS}>Full Name *</label>
              <input required maxLength={160} value={fullName} onChange={(e) => setFullName(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Email *</label>
              <input required type="email" maxLength={200} value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Phone / WhatsApp</label>
              <input maxLength={40} value={phone} onChange={(e) => setPhone(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Company</label>
              <input maxLength={160} value={company} onChange={(e) => setCompany(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Service Category</label>
              <select value={serviceCategory} onChange={(e) => setServiceCategory(e.target.value)} className={INPUT_CLASS}>
                {CRM_SERVICE_CATEGORIES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value as CrmLeadRecord['priority'])} className={INPUT_CLASS}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Estimated Deal Value</label>
              <input type="number" min="0" step="0.01" value={estimatedValue} onChange={(e) => setEstimatedValue(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Currency</label>
              <select value={currency} onChange={(e) => setCurrency(e.target.value as PortalCurrency)} className={INPUT_CLASS}>
                <option value="USD">USD ($)</option>
                <option value="BDT">BDT (৳)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>Inquiry Summary / Notes</label>
            <textarea rows={4} maxLength={2000} value={summary} onChange={(e) => setSummary(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => setCreateOpen(false)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" disabled={saving} className={BTN_PRIMARY}>{saving ? 'Saving...' : 'Save Lead'}</button>
          </div>
        </form>
      </PortalModal>

      {/* Convert to Client & Owner-Managed Project Modal */}
      <PortalModal
        open={Boolean(convertLead)}
        onClose={() => setConvertLead(null)}
        title="Convert to Confirmed Client & Project"
        subtitle="Creates an Owner-Managed client and project (you may optionally delegate execution tasks later)."
      >
        <form onSubmit={(e) => void handleConvert(e)} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>Project Title *</label>
            <input required maxLength={200} value={projTitle} onChange={(e) => setProjTitle(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={LABEL_CLASS}>Confirmed Contract Value *</label>
              <input required type="number" min="0" step="0.01" value={projValue} onChange={(e) => setProjValue(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Currency</label>
              <select value={projCurrency} onChange={(e) => setProjCurrency(e.target.value as PortalCurrency)} className={INPUT_CLASS}>
                <option value="USD">USD ($)</option>
                <option value="BDT">BDT (৳)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>Target Due Date (optional)</label>
            <input type="date" value={projDueDate} onChange={(e) => setProjDueDate(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => setConvertLead(null)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" disabled={saving} className={BTN_ACCENT}>
              {saving ? 'Converting...' : 'Confirm & Create Owner Project'}
            </button>
          </div>
        </form>
      </PortalModal>

      {/* Gmail SMTP Reply Modal */}
      {replyLead && (
        <CrmReplyModal
          open={Boolean(replyLead)}
          onClose={() => setReplyLead(null)}
          recipientEmail={replyLead.email}
          recipientName={replyLead.fullName}
          leadId={replyLead.id}
          defaultSubject={`Re: ${replyLead.serviceCategory} inquiry — Floraxen Labs`}
          referenceCode={replyLead.id}
          advanceLeadStage={replyLead.stage === 'new'}
        />
      )}
    </div>
  );
}
