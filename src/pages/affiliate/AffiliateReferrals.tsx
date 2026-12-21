import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, Briefcase, Plus, Search } from 'lucide-react';
import {
  AFFILIATE_SERVICES_LIST,
  APPROVED_PROJECT_STAGES,
  type AffiliateReferralRecord,
} from '@/types/affiliate';
import { findPotentialDuplicateReferrals, formatAffiliateMoney } from '@/lib/affiliateFinance';
import { submitAffiliateReferral } from '@/lib/affiliateService';
import { formatShortDate } from '@/lib/portalFinance';
import {
  BTN_ACCENT,
  BTN_OUTLINE,
  EmptyState,
  INPUT_CLASS,
  LABEL_CLASS,
  PortalModal,
  PortalNotice,
  PortalPageHeader,
  StatusTag,
} from '@/components/portal/PortalUi';
import { useAffiliatePortal } from './AffiliateLayout';

export default function AffiliateReferrals() {
  const { affiliate, referrals } = useAffiliatePortal();
  const [searchParams, setSearchParams] = useSearchParams();
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AffiliateReferralRecord['status']>('ALL');

  // New Referral form fields
  const [clientName, setClientName] = useState('');
  const [description, setDescription] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [socialUrl, setSocialUrl] = useState('');
  const [requiredService, setRequiredService] = useState(AFFILIATE_SERVICES_LIST[0]);
  const [estimatedRequirements, setEstimatedRequirements] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setModalOpen(true);
      searchParams.delete('new');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return referrals.filter((r) => {
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.clientName.toLowerCase().includes(q) ||
        r.referralCode.toLowerCase().includes(q) ||
        (r.requiredService || '').toLowerCase().includes(q)
      );
    });
  }, [referrals, search, statusFilter]);

  const ownDuplicateHints = useMemo(() => {
    if (clientName.trim().length < 4 && !clientEmail.trim() && !clientPhone.trim() && !website.trim()) {
      return [];
    }
    return findPotentialDuplicateReferrals(
      { clientName, clientEmail, clientPhone, website },
      referrals
    );
  }, [clientName, clientEmail, clientPhone, website, referrals]);

  const resetForm = () => {
    setClientName('');
    setDescription('');
    setContactPerson('');
    setClientEmail('');
    setClientPhone('');
    setWebsite('');
    setSocialUrl('');
    setRequiredService(AFFILIATE_SERVICES_LIST[0]);
    setEstimatedRequirements('');
    setAdditionalNotes('');
    setModalError('');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    if (clientName.trim().length < 2) {
      setModalError('Please enter the business or client name.');
      return;
    }
    if (description.trim().length < 5) {
      setModalError('Please provide a short description of what the client needs.');
      return;
    }

    setSubmitting(true);
    try {
      const code = await submitAffiliateReferral(affiliate, {
        clientName,
        description,
        contactPerson,
        clientEmail,
        clientPhone,
        website,
        socialUrl,
        requiredService,
        estimatedRequirements,
        additionalNotes,
      });
      setModalOpen(false);
      resetForm();
      setNotice({
        type: 'success',
        message: `Referral submitted! Tracking ID: ${code}. Our team will review it shortly.`,
      });
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Unable to submit referral.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PortalPageHeader
        eyebrow="Client Pipeline"
        title="My"
        accent="referrals"
        subtitle="Submit new client opportunities and follow every approved project across all 8 transparent delivery stages."
        actions={
          <button
            type="button"
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
            className={BTN_ACCENT}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Bring a New Client</span>
          </button>
        }
      />

      {notice && (
        <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />
      )}

      {/* Search & Status Filter */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by client name, Referral ID, or service..."
            className={`${INPUT_CLASS} pl-10`}
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'Pending Review', 'Approved', 'Rejected'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                statusFilter === st
                  ? 'bg-[#075985] text-[#CEFB3D] border-[#075985]'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-[#0284C7]'
              }`}
            >
              {st === 'ALL' ? 'All' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Referral List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200">
          <EmptyState
            icon={<Briefcase className="w-5 h-5" />}
            title="No matching referrals"
            description="Introduce a business or startup that needs a website, AI automation, or software solution."
            action={
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setModalOpen(true);
                }}
                className={BTN_ACCENT}
              >
                <Plus className="w-4 h-4" />
                <span>Bring a New Client</span>
              </button>
            }
          />
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((ref) => {
            const stageIdx = APPROVED_PROJECT_STAGES.indexOf(ref.projectStage);
            const progressPct =
              ref.projectStage === 'Work Completed'
                ? 100
                : stageIdx >= 0
                  ? Math.round(((stageIdx + 1) / APPROVED_PROJECT_STAGES.length) * 100)
                  : 0;

            return (
              <article
                key={ref.id}
                className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-extrabold text-[#0284C7] bg-[#E0F2FE] px-2.5 py-0.5 rounded-md">
                        {ref.referralCode}
                      </span>
                      <StatusTag label={ref.status} />
                      <StatusTag label={ref.projectStage} />
                    </div>
                    <h2 className="font-krisha text-2xl text-heading mt-2 break-words">
                      {ref.clientName}
                    </h2>
                    <p className="text-xs sm:text-sm text-body mt-1 leading-relaxed">
                      {ref.description}
                    </p>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Submitted
                    </p>
                    <p className="text-xs font-semibold text-slate-700">
                      {formatShortDate(ref.createdAt)}
                    </p>
                    {ref.commissionAmount !== undefined && ref.commissionCurrency && (
                      <div className="mt-2 inline-flex flex-col sm:items-end bg-[#F4F9FD] border border-sky-200 rounded-xl px-3 py-1.5">
                        <span className="text-[10px] font-bold uppercase text-[#0284C7]">
                          Commission
                        </span>
                        <span className="text-sm font-extrabold text-heading tabular-nums">
                          {formatAffiliateMoney(ref.commissionAmount, ref.commissionCurrency)}
                        </span>
                        {ref.commissionPaymentStatus && (
                          <span className="mt-1">
                            <StatusTag label={ref.commissionPaymentStatus} />
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Extra Public Info Row */}
                <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  {ref.requiredService && (
                    <span>
                      <strong>Service:</strong> {ref.requiredService}
                    </span>
                  )}
                  {ref.contactPerson && (
                    <span>
                      <strong>Contact:</strong> {ref.contactPerson}
                    </span>
                  )}
                  {ref.clientPhone && (
                    <span>
                      <strong>Phone:</strong> {ref.clientPhone}
                    </span>
                  )}
                  {ref.clientEmail && (
                    <span>
                      <strong>Email:</strong> {ref.clientEmail}
                    </span>
                  )}
                </div>

                {/* Rejection Reason (Admin internal adminNotes are never shown here) */}
                {ref.status === 'Rejected' && ref.rejectionReason && (
                  <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm text-red-800">
                    <strong>Rejection Reason:</strong> {ref.rejectionReason}
                  </div>
                )}

                {/* 8-Stage Progress Bar for Approved Leads */}
                {ref.status === 'Approved' && (
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                      <span>Project Progress: {ref.projectStage}</span>
                      <span className="tabular-nums text-[#0284C7]">{progressPct}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0284C7] to-[#10B981] transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5 pt-1">
                      {APPROVED_PROJECT_STAGES.map((stage, idx) => {
                        const done = stageIdx >= idx;
                        return (
                          <div
                            key={stage}
                            className={`rounded-lg px-2 py-1 text-[10px] font-bold text-center border leading-tight ${
                              done
                                ? 'bg-[#E0F2FE] border-sky-300 text-[#075985]'
                                : 'bg-slate-50 border-slate-200 text-slate-400'
                            }`}
                          >
                            {stage}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Bring a New Client Modal */}
      <PortalModal
        open={modalOpen}
        title="Bring a New Client"
        subtitle="Submit a genuine client opportunity. Floraxen Labs will handle communication, pricing, and delivery."
        onClose={() => setModalOpen(false)}
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {modalError && <PortalNotice type="error" message={modalError} />}

          {ownDuplicateHints.length > 0 && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
              <div>
                <p className="font-bold">Possible Duplicate in Your Submissions</p>
                <p className="mt-0.5">
                  This looks similar to your existing referral{' '}
                  <strong>{ownDuplicateHints[0].referral.clientName}</strong> (
                  {ownDuplicateHints[0].referral.referralCode}) —{' '}
                  {ownDuplicateHints[0].reasons.join(', ')}.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="ref-client" className={LABEL_CLASS}>
                Business / Client Name <span className="text-red-600">*</span>
              </label>
              <input
                id="ref-client"
                required
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className={INPUT_CLASS}
                placeholder="e.g., Horizon Dental Clinic"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ref-desc" className={LABEL_CLASS}>
                Brief Description of Client Need <span className="text-red-600">*</span>
              </label>
              <textarea
                id="ref-desc"
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={INPUT_CLASS}
                placeholder="What problem do they want solved? How did you connect with them?"
              />
            </div>

            <div>
              <label htmlFor="ref-service" className={LABEL_CLASS}>
                Required Service
              </label>
              <select
                id="ref-service"
                value={requiredService}
                onChange={(e) => setRequiredService(e.target.value)}
                className={INPUT_CLASS}
              >
                {AFFILIATE_SERVICES_LIST.map((svc) => (
                  <option key={svc} value={svc}>
                    {svc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ref-contact" className={LABEL_CLASS}>
                Contact Person Name
              </label>
              <input
                id="ref-contact"
                type="text"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                className={INPUT_CLASS}
                placeholder="Owner or manager name"
              />
            </div>

            <div>
              <label htmlFor="ref-phone" className={LABEL_CLASS}>
                Client Phone / WhatsApp
              </label>
              <input
                id="ref-phone"
                type="text"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                className={INPUT_CLASS}
                placeholder="+880 1XXXXXXXXX"
              />
            </div>

            <div>
              <label htmlFor="ref-email" className={LABEL_CLASS}>
                Client Email
              </label>
              <input
                id="ref-email"
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                className={INPUT_CLASS}
                placeholder="client@company.com"
              />
            </div>

            <div>
              <label htmlFor="ref-web" className={LABEL_CLASS}>
                Existing Website (Optional)
              </label>
              <input
                id="ref-web"
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className={INPUT_CLASS}
                placeholder="https://example.com"
              />
            </div>

            <div>
              <label htmlFor="ref-social" className={LABEL_CLASS}>
                Facebook / Social Page (Optional)
              </label>
              <input
                id="ref-social"
                type="text"
                value={socialUrl}
                onChange={(e) => setSocialUrl(e.target.value)}
                className={INPUT_CLASS}
                placeholder="https://facebook.com/business"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ref-req" className={LABEL_CLASS}>
                Estimated Budget / Requirements (Optional)
              </label>
              <input
                id="ref-req"
                type="text"
                value={estimatedRequirements}
                onChange={(e) => setEstimatedRequirements(e.target.value)}
                className={INPUT_CLASS}
                placeholder="e.g., Needs booking website + WhatsApp bot"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ref-notes" className={LABEL_CLASS}>
                Additional Notes (Optional)
              </label>
              <textarea
                id="ref-notes"
                rows={2}
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                className={INPUT_CLASS}
                placeholder="Best time to call or extra context"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className={BTN_OUTLINE}
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className={BTN_ACCENT}>
              {submitting ? 'Submitting...' : 'Submit Client Referral'}
            </button>
          </div>
        </form>
      </PortalModal>
    </div>
  );
}
