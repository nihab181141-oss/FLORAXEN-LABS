import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, deleteDoc, doc, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { buildWhatsAppUrl } from '@/config/contact';
import { buildSafeMailtoHref, sanitizeEmailAddress } from '@/lib/sanitize';
import {
  Loader2,
  Search,
  Download,
  Trash2,
  Mail,
  MessageCircle,
  X,
  Calendar,
  AlertCircle,
  Users,
} from 'lucide-react';

interface LeadRecord {
  docId: string;
  collectionName: 'consultations' | 'free_audits' | 'newsletter_subscribers';
  id: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  phone?: string;
  country?: string;
  company?: string;
  website?: string;
  interest?: string;
  industry?: string;
  preferredDate?: string;
  preferredTime?: string;
  budgetRange?: string;
  challenges?: string;
  goals?: string;
  sourcePage?: string;
  source?: string;
  agentType?: string;
  callVolume?: string;
  languages?: string;
  integrations?: string;
  kind: 'Consultation' | 'Free Audit' | 'Newsletter';
  createdAt?: { toDate?: () => Date };
}

type LeadFilter = 'all' | 'Consultation' | 'Free Audit' | 'Newsletter';

export default function Leads() {
  const [consultations, setConsultations] = useState<LeadRecord[]>([]);
  const [audits, setAudits] = useState<LeadRecord[]>([]);
  const [subscribers, setSubscribers] = useState<LeadRecord[]>([]);
  const [filter, setFilter] = useState<LeadFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(Boolean(db));

  useEffect(() => {
    if (!db) {
      setLoading(false);
      return;
    }

    let resolvedCount = 0;
    const markResolved = () => {
      resolvedCount += 1;
      if (resolvedCount >= 3) setLoading(false);
    };

    const unsubConsultations = onSnapshot(
      query(collection(db, 'consultations'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setConsultations(
          snapshot.docs.map((item) => ({
            ...(item.data() as Omit<LeadRecord, 'id' | 'docId' | 'collectionName' | 'kind'>),
            docId: item.id,
            collectionName: 'consultations',
            id: `c-${item.id}`,
            kind: 'Consultation',
          }))
        );
        markResolved();
      },
      (err) => {
        console.error(err);
        setError('Unable to load some lead records. Check Firestore permissions.');
        markResolved();
      }
    );

    const unsubAudits = onSnapshot(
      query(collection(db, 'free_audits'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setAudits(
          snapshot.docs.map((item) => ({
            ...(item.data() as Omit<LeadRecord, 'id' | 'docId' | 'collectionName' | 'kind'>),
            docId: item.id,
            collectionName: 'free_audits',
            id: `a-${item.id}`,
            kind: 'Free Audit',
          }))
        );
        markResolved();
      },
      (err) => {
        console.error(err);
        markResolved();
      }
    );

    const unsubSubscribers = onSnapshot(
      query(collection(db, 'newsletter_subscribers'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setSubscribers(
          snapshot.docs.map((item) => ({
            ...(item.data() as Omit<LeadRecord, 'id' | 'docId' | 'collectionName' | 'kind'>),
            docId: item.id,
            collectionName: 'newsletter_subscribers',
            id: `n-${item.id}`,
            kind: 'Newsletter',
          }))
        );
        markResolved();
      },
      (err) => {
        console.error(err);
        markResolved();
      }
    );

    return () => {
      unsubConsultations();
      unsubAudits();
      unsubSubscribers();
    };
  }, []);

  const allLeads = useMemo(() => {
    return [...consultations, ...audits, ...subscribers].sort((a, b) => {
      const tA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : 0;
      const tB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : 0;
      return tB - tA;
    });
  }, [consultations, audits, subscribers]);

  const visibleLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLeads.filter((lead) => {
      if (filter !== 'all' && lead.kind !== filter) return false;
      if (!q) return true;
      const fullName = `${lead.name || ''} ${lead.firstName || ''} ${lead.lastName || ''}`.toLowerCase();
      return (
        fullName.includes(q) ||
        (lead.email || '').toLowerCase().includes(q) ||
        (lead.company || '').toLowerCase().includes(q) ||
        (lead.website || '').toLowerCase().includes(q) ||
        (lead.phone || '').toLowerCase().includes(q)
      );
    });
  }, [allLeads, filter, searchQuery]);

  const handleDeleteLead = async (lead: LeadRecord) => {
    if (!db) return;
    setError('');
    setDeletingId(lead.id);
    try {
      await deleteDoc(doc(db, lead.collectionName, lead.docId));
      setConfirmDeleteId(null);
      if (selectedLead?.id === lead.id) {
        setSelectedLead(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete lead record.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCsv = () => {
    const headers = ['Type', 'Name', 'Email', 'Phone', 'Company/Site', 'Budget', 'Preferred Date', 'Date Submitted'];
    const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = visibleLeads.map((lead) => [
      lead.kind,
      lead.name || `${lead.firstName || ''} ${lead.lastName || ''}`.trim() || 'Subscriber',
      lead.email || '',
      lead.phone || '',
      lead.company || lead.website || lead.source || '',
      lead.budgetRange || '',
      lead.preferredDate ? `${lead.preferredDate} ${lead.preferredTime || ''}`.trim() : '',
      lead.createdAt?.toDate ? lead.createdAt.toDate().toISOString() : '',
    ]);
    const csvContent = [headers, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `floraxen-leads-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#0284C7]" aria-label="Loading leads" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-[#F4F9FD] border border-sky-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium text-slate-700">
          <strong className="text-[#075985]">Legacy CMS Bridge:</strong> All records here can be synced into the unified CRM Lead Inbox for pipeline stages, Gmail replies, and analytics.
        </p>
        <Link to="/admin/crm/leads" className="text-xs font-bold text-[#0284C7] hover:underline whitespace-nowrap">
          Open CRM Lead Inbox →
        </Link>
      </div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl sm:text-[28px] font-extrabold text-slate-900 leading-tight tracking-[-0.025em]">
            Leads &amp; <span className="text-[#0284C7]">Audits</span>
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">
            Consultations, free automation audits, and newsletter subscribers in real time.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={visibleLeads.length === 0}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold shadow-xs disabled:opacity-50 cursor-pointer shrink-0 min-h-[42px]"
        >
          <Download className="w-4 h-4 text-[#075985]" />
          <span>Export CSV ({visibleLeads.length})</span>
        </button>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Search & Filter Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, phone, or company..."
            aria-label="Search leads"
            className="w-full pl-10 pr-4 py-2.5 rounded-full border border-slate-200 bg-white text-sm text-heading outline-none focus:ring-2 focus:ring-[#0284C7]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-white border border-slate-200" role="group" aria-label="Filter leads by type">
          {(['all', 'Consultation', 'Free Audit', 'Newsletter'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFilter(option)}
              aria-pressed={filter === option}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                filter === option
                  ? 'bg-[#0284C7] text-white'
                  : 'text-body hover:text-heading'
              }`}
            >
              {option === 'all' ? 'All Leads' : option}
            </button>
          ))}
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F9FD] text-heading text-xs font-bold border-b border-slate-200/80">
                <th scope="col" className="p-4">Name</th>
                <th scope="col" className="p-4">Email &amp; Phone</th>
                <th scope="col" className="p-4">Company / Site</th>
                <th scope="col" className="p-4">Type</th>
                <th scope="col" className="p-4">Date</th>
                <th scope="col" className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/75 text-sm">
              {visibleLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-body">
                    <Users className="w-8 h-8 text-[#0284C7]/40 mx-auto mb-2" aria-hidden="true" />
                    <p className="font-bold text-heading">No matching leads found</p>
                    <p className="text-xs text-slate-500 mt-1">New consultation bookings and audit requests will appear here automatically.</p>
                  </td>
                </tr>
              ) : (
                visibleLeads.map((lead) => {
                  const displayName =
                    lead.name || `${lead.firstName || ''} ${lead.lastName || ''}`.trim() || 'Subscriber';
                  return (
                    <tr
                      key={lead.id}
                      className="hover:bg-[#F4F9FD]/75 transition-colors cursor-pointer"
                      onClick={() => setSelectedLead(lead)}
                    >
                      <td className="p-4 font-bold text-heading">{displayName}</td>
                      <td className="p-4 text-body">
                        <div className="font-medium text-heading">{lead.email || 'N/A'}</div>
                        {lead.phone && <div className="text-xs text-slate-500 tabular-nums">{lead.phone}</div>}
                      </td>
                      <td className="p-4 text-body">{lead.company || lead.website || lead.source || '—'}</td>
                      <td className="p-4">
                        <span className="text-xs font-bold text-[#0284C7]">{lead.kind}</span>
                      </td>
                      <td className="p-4 text-xs text-slate-500 tabular-nums">
                        {lead.createdAt?.toDate ? lead.createdAt.toDate().toLocaleDateString() : 'Recent'}
                      </td>
                      <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                        {confirmDeleteId === lead.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={deletingId === lead.id}
                              onClick={() => void handleDeleteLead(lead)}
                              className="px-3 py-1 rounded-full bg-red-600 text-white text-xs font-bold cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 rounded-full border border-slate-200 text-xs text-body cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedLead(lead)}
                              className="px-3 py-1.5 rounded-full border border-slate-200 bg-white hover:border-[#0284C7] text-xs font-bold text-heading cursor-pointer"
                            >
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(lead.id)}
                              aria-label={`Delete lead ${displayName}`}
                              className="p-1.5 rounded-full text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lead Details Modal */}
      {selectedLead && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Lead details"
        >
          <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-[#F4F9FD]">
              <div>
                <p className="text-xs font-bold text-[#0284C7]">{selectedLead.kind}</p>
                <h2 className="font-krisha text-2xl text-heading tracking-wide">
                  {selectedLead.name || `${selectedLead.firstName || ''} ${selectedLead.lastName || ''}`.trim() || 'Subscriber'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="p-1.5 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-heading cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto text-sm">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {selectedLead.email && (
                  <div className="p-3 rounded-2xl bg-[#F4F9FD]">
                    <dt className="font-bold text-slate-500">Email</dt>
                    <dd className="font-semibold text-heading mt-0.5 break-all">{selectedLead.email}</dd>
                  </div>
                )}
                {selectedLead.phone && (
                  <div className="p-3 rounded-2xl bg-[#F4F9FD]">
                    <dt className="font-bold text-slate-500">Phone / WhatsApp</dt>
                    <dd className="font-semibold text-heading mt-0.5 tabular-nums">{selectedLead.phone}</dd>
                  </div>
                )}
                {(selectedLead.company || selectedLead.website) && (
                  <div className="p-3 rounded-2xl bg-[#F4F9FD]">
                    <dt className="font-bold text-slate-500">Company / Website</dt>
                    <dd className="font-semibold text-heading mt-0.5 break-all">
                      {selectedLead.company || selectedLead.website}
                    </dd>
                  </div>
                )}
                {selectedLead.budgetRange && (
                  <div className="p-3 rounded-2xl bg-[#F4F9FD]">
                    <dt className="font-bold text-slate-500">Budget Range</dt>
                    <dd className="font-semibold text-heading mt-0.5">{selectedLead.budgetRange}</dd>
                  </div>
                )}
                {selectedLead.preferredDate && (
                  <div className="p-3 rounded-2xl bg-[#F4F9FD] sm:col-span-2">
                    <dt className="font-bold text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#0284C7]" />
                      <span>Preferred Slot</span>
                    </dt>
                    <dd className="font-semibold text-heading mt-0.5">
                      {selectedLead.preferredDate} {selectedLead.preferredTime ? `· ${selectedLead.preferredTime}` : ''}
                    </dd>
                  </div>
                )}
                {(selectedLead.country || selectedLead.industry || selectedLead.interest) && (
                  <div className="p-3 rounded-2xl bg-[#F4F9FD] sm:col-span-2">
                    <dt className="font-bold text-slate-500">Context</dt>
                    <dd className="font-semibold text-heading mt-0.5">
                      {[selectedLead.country, selectedLead.industry, selectedLead.interest].filter(Boolean).join(' · ')}
                    </dd>
                  </div>
                )}
                {(selectedLead.agentType || selectedLead.callVolume || selectedLead.languages || selectedLead.integrations) && (
                  <div className="p-3 rounded-2xl bg-[#F4F9FD] sm:col-span-2 space-y-1">
                    <dt className="font-bold text-slate-500">Voice Agent Scope</dt>
                    <dd className="font-semibold text-heading">
                      {[selectedLead.agentType, selectedLead.callVolume, selectedLead.languages].filter(Boolean).join(' · ')}
                    </dd>
                    {selectedLead.integrations && (
                      <dd className="text-slate-600 text-[11px]">Integrations: {selectedLead.integrations}</dd>
                    )}
                  </div>
                )}
              </dl>

              {(selectedLead.challenges || selectedLead.goals) && (
                <div className="p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
                  {selectedLead.challenges && (
                    <div>
                      <p className="font-bold text-[#0284C7]">Challenges / Notes</p>
                      <p className="text-body mt-1 whitespace-pre-line">{selectedLead.challenges}</p>
                    </div>
                  )}
                  {selectedLead.goals && (
                    <div>
                      <p className="font-bold text-[#0284C7]">Goals</p>
                      <p className="text-body mt-1 whitespace-pre-line">{selectedLead.goals}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {sanitizeEmailAddress(selectedLead.email) && (
                    <a
                      href={buildSafeMailtoHref(selectedLead.email, 'Regarding your Floraxen Labs request')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0284C7] text-white text-xs font-bold"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Reply Email</span>
                    </a>
                  )}
                  <a
                    href={buildWhatsAppUrl(
                      `Hello ${selectedLead.name || 'there'}, following up on your ${selectedLead.kind} request with Floraxen Labs.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#CEFB3D] text-heading text-xs font-extrabold"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#075985]" />
                    <span>WhatsApp</span>
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => void handleDeleteLead(selectedLead)}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full border border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
