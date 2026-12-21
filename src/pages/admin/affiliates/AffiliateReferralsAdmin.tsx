import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  DollarSign,
  Search,
  XCircle,
} from 'lucide-react';
import {
  AFFILIATE_CURRENCIES,
  APPROVED_PROJECT_STAGES,
  type AffiliateCurrency,
  type AffiliateReferralRecord,
  type ReferralProjectStage,
} from '@/types/affiliate';
import {
  findPotentialDuplicateReferrals,
  formatAffiliateMoney,
} from '@/lib/affiliateFinance';
import {
  approveAffiliateReferral,
  creditReferralCommission,
  rejectAffiliateReferral,
  subscribeAllAffiliateReferrals,
  updateReferralProjectStage,
} from '@/lib/affiliateService';
import { formatShortDate } from '@/lib/portalFinance';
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

export default function AffiliateReferralsAdmin() {
  const { user } = useOutletContext<{ user: User }>();
  const [referrals, setReferrals] = useState<AffiliateReferralRecord[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AffiliateReferralRecord['status']>('ALL');

  const [selected, setSelected] = useState<AffiliateReferralRecord | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [stageSelect, setStageSelect] = useState<ReferralProjectStage>('Referral Approved');
  const [adminNotes, setAdminNotes] = useState('');

  // Mark as Work Done -> Commission modal
  const [workDoneTarget, setWorkDoneTarget] = useState<AffiliateReferralRecord | null>(null);
  const [commAmount, setCommAmount] = useState('');
  const [commCurrency, setCommCurrency] = useState<AffiliateCurrency>('BDT');
  const [commExplanation, setCommExplanation] = useState('');
  const [commInternalNote, setCommInternalNote] = useState('');

  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    return subscribeAllAffiliateReferrals(setReferrals);
  }, []);

  const adminActor = { uid: user.uid, email: user.email || 'admin' };

  const duplicateMap = useMemo(() => {
    const map: Record<string, ReturnType<typeof findPotentialDuplicateReferrals>> = {};
    for (const r of referrals) {
      map[r.id] = findPotentialDuplicateReferrals(r, referrals);
    }
    return map;
  }, [referrals]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return referrals.filter((r) => {
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.clientName.toLowerCase().includes(q) ||
        r.referralCode.toLowerCase().includes(q) ||
        r.affiliateName.toLowerCase().includes(q) ||
        r.affiliateCode.toLowerCase().includes(q)
      );
    });
  }, [referrals, search, statusFilter]);

  const openManage = (ref: AffiliateReferralRecord) => {
    setSelected(ref);
    setRejectReason(ref.rejectionReason || '');
    setStageSelect(ref.projectStage === 'Pending Review' ? 'Referral Approved' : ref.projectStage);
    setAdminNotes(ref.adminNotes || '');
  };

  const openWorkDone = (ref: AffiliateReferralRecord) => {
    setWorkDoneTarget(ref);
    setCommAmount('');
    setCommCurrency('BDT');
    setCommExplanation(`Completed project reward for ${ref.clientName}`);
    setCommInternalNote('');
  };

  const handleApprove = async (ref: AffiliateReferralRecord) => {
    setBusy(true);
    setNotice(null);
    try {
      await approveAffiliateReferral(ref, adminActor, adminNotes);
      setNotice({ type: 'success', message: `Approved referral ${ref.referralCode} (${ref.clientName}).` });
      setSelected(null);
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Approval failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async (ref: AffiliateReferralRecord) => {
    if (!rejectReason.trim()) {
      setNotice({ type: 'error', message: 'Please provide a rejection reason for the affiliate.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      await rejectAffiliateReferral(ref, rejectReason, adminActor, adminNotes);
      setNotice({ type: 'success', message: `Rejected referral ${ref.referralCode}.` });
      setSelected(null);
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Rejection failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handleStageUpdate = async () => {
    if (!selected) return;
    if (stageSelect === 'Work Completed' && !selected.commissionId) {
      setSelected(null);
      openWorkDone(selected);
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      await updateReferralProjectStage(selected, stageSelect, adminActor, adminNotes);
      setNotice({ type: 'success', message: `Updated ${selected.referralCode} to "${stageSelect}".` });
      setSelected(null);
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Stage update failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handleCreditCommission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workDoneTarget) return;
    const num = Number(commAmount);
    if (!(num > 0)) {
      setNotice({ type: 'error', message: 'Enter a commission amount greater than zero.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const txn = await creditReferralCommission({
        referral: workDoneTarget,
        amount: num,
        currency: commCurrency,
        paymentExplanation: commExplanation,
        internalNote: commInternalNote,
        admin: adminActor,
      });
      setNotice({
        type: 'success',
        message: `Work completed & ${formatAffiliateMoney(num, commCurrency)} credited once (${txn}).`,
      });
      setWorkDoneTarget(null);
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Commission credit failed.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PortalPageHeader
        eyebrow="Verification & Stage Tracking"
        title="Referral"
        accent="requests"
        subtitle="Inspect submissions for duplicates, approve or reject leads, update delivery stages, and mark projects Work Completed to assign commission."
      />

      {notice && (
        <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by client name, Referral ID, or affiliate..."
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

      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200">
          <EmptyState
            icon={<Briefcase className="w-5 h-5" />}
            title="No referrals match your filters"
            description="Client leads submitted by affiliate partners appear here in real time."
          />
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((ref) => {
            const dups = duplicateMap[ref.id] || [];
            return (
              <article
                key={ref.id}
                className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3"
              >
                {dups.length > 0 && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs text-amber-900 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <span>
                      <strong>Duplicate Alert:</strong> Matches{' '}
                      {dups
                        .map((d) => `${d.referral.clientName} (${d.referral.referralCode} by ${d.referral.affiliateCode}: ${d.reasons.join(', ')})`)
                        .join(' · ')}
                    </span>
                  </div>
                )}

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-extrabold text-[#0284C7] bg-[#E0F2FE] px-2.5 py-0.5 rounded-md">
                        {ref.referralCode}
                      </span>
                      <StatusTag label={ref.status} />
                      <StatusTag label={ref.projectStage} />
                    </div>
                    <h2 className="font-krisha text-2xl text-heading mt-1.5">{ref.clientName}</h2>
                    <p className="text-xs text-slate-500">
                      Referred by <strong>{ref.affiliateName}</strong> ({ref.affiliateCode}) ·{' '}
                      {formatShortDate(ref.createdAt)} · {ref.requiredService || 'Digital Service'}
                    </p>
                    <p className="text-xs sm:text-sm text-body mt-1.5">{ref.description}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {ref.status === 'Approved' && !ref.commissionId && (
                      <button
                        type="button"
                        onClick={() => openWorkDone(ref)}
                        className={BTN_ACCENT}
                      >
                        <DollarSign className="w-4 h-4" />
                        <span>Mark as Work Done</span>
                      </button>
                    )}
                    {ref.commissionAmount !== undefined && ref.commissionCurrency && (
                      <span className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-extrabold text-emerald-800">
                        Credited: {formatAffiliateMoney(ref.commissionAmount, ref.commissionCurrency)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => openManage(ref)}
                      className={BTN_OUTLINE}
                    >
                      Review / Update
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Review / Update Modal */}
      <PortalModal
        open={Boolean(selected)}
        title={selected ? `Review Referral: ${selected.clientName}` : ''}
        subtitle={selected ? `${selected.referralCode} · Partner: ${selected.affiliateName} (${selected.affiliateCode})` : ''}
        onClose={() => setSelected(null)}
        size="lg"
      >
        {selected && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#F4F9FD] border border-slate-200/80 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <p className="font-bold text-slate-500 uppercase">Contact Person</p>
                <p className="font-semibold text-heading mt-0.5">{selected.contactPerson || '—'}</p>
              </div>
              <div>
                <p className="font-bold text-slate-500 uppercase">Phone / WhatsApp</p>
                <p className="font-semibold text-heading mt-0.5">{selected.clientPhone || '—'}</p>
              </div>
              <div>
                <p className="font-bold text-slate-500 uppercase">Email</p>
                <p className="font-semibold text-heading mt-0.5 break-all">{selected.clientEmail || '—'}</p>
              </div>
              <div>
                <p className="font-bold text-slate-500 uppercase">Website / Social</p>
                <p className="font-semibold text-[#0284C7] mt-0.5 break-all">
                  {selected.website || selected.socialUrl || '—'}
                </p>
              </div>
              {selected.estimatedRequirements && (
                <div className="sm:col-span-2">
                  <p className="font-bold text-slate-500 uppercase">Requirements / Budget</p>
                  <p className="text-slate-700 mt-0.5">{selected.estimatedRequirements}</p>
                </div>
              )}
              {selected.additionalNotes && (
                <div className="sm:col-span-2">
                  <p className="font-bold text-slate-500 uppercase">Affiliate Note</p>
                  <p className="text-slate-700 mt-0.5">{selected.additionalNotes}</p>
                </div>
              )}
            </div>

            <div>
              <label className={LABEL_CLASS}>Internal Admin Notes (Private — never shown to affiliate)</label>
              <textarea
                rows={2}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                className={INPUT_CLASS}
                placeholder="Call summary, quote details, or verification notes..."
              />
            </div>

            {selected.status === 'Pending Review' ? (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div>
                  <label className={LABEL_CLASS}>Rejection Reason (Required only if rejecting)</label>
                  <input
                    type="text"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    className={INPUT_CLASS}
                    placeholder="e.g., Duplicate lead already in pipeline / incomplete contact info"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleApprove(selected)}
                    className={BTN_PRIMARY}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve Referral</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleReject(selected)}
                    className={BTN_DANGER}
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject Referral</span>
                  </button>
                </div>
              </div>
            ) : selected.status === 'Approved' ? (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div>
                  <label className={LABEL_CLASS}>Update Project Stage</label>
                  <select
                    value={stageSelect}
                    onChange={(e) => setStageSelect(e.target.value as ReferralProjectStage)}
                    className={INPUT_CLASS}
                  >
                    {APPROVED_PROJECT_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button type="button" disabled={busy} onClick={handleStageUpdate} className={BTN_PRIMARY}>
                    <span>Save Stage Update</span>
                  </button>
                  {!selected.commissionId && (
                    <button
                      type="button"
                      onClick={() => {
                        const target = selected;
                        setSelected(null);
                        openWorkDone(target);
                      }}
                      className={BTN_ACCENT}
                    >
                      <DollarSign className="w-4 h-4" />
                      <span>Mark as Work Done &amp; Credit Commission</span>
                    </button>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </PortalModal>

      {/* Mark as Work Done & Assign Commission Modal */}
      <PortalModal
        open={Boolean(workDoneTarget)}
        title="Mark as Work Done & Credit Commission"
        subtitle={
          workDoneTarget
            ? `${workDoneTarget.clientName} (${workDoneTarget.referralCode}) → ${workDoneTarget.affiliateName}`
            : ''
        }
        onClose={() => setWorkDoneTarget(null)}
        size="md"
      >
        {workDoneTarget && (
          <form onSubmit={handleCreditCommission} className="space-y-4">
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-3 text-xs text-[#075985]">
              <strong>Single-Credit Guarantee:</strong> This action atomically creates one immutable commission record and marks the referral <strong>Work Completed</strong>. It cannot be credited twice.
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className={LABEL_CLASS}>Commission Amount *</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={commAmount}
                  onChange={(e) => setCommAmount(e.target.value)}
                  className={INPUT_CLASS}
                  placeholder="e.g., 3000"
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Currency *</label>
                <select
                  value={commCurrency}
                  onChange={(e) => setCommCurrency(e.target.value as AffiliateCurrency)}
                  className={INPUT_CLASS}
                >
                  {AFFILIATE_CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className={LABEL_CLASS}>Payment Explanation (Visible to Affiliate)</label>
              <input
                type="text"
                value={commExplanation}
                onChange={(e) => setCommExplanation(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Internal Admin Note (Private)</label>
              <textarea
                rows={2}
                value={commInternalNote}
                onChange={(e) => setCommInternalNote(e.target.value)}
                className={INPUT_CLASS}
                placeholder="Optional internal reference"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setWorkDoneTarget(null)} className={BTN_OUTLINE}>
                Cancel
              </button>
              <button type="submit" disabled={busy} className={BTN_ACCENT}>
                {busy ? 'Crediting...' : 'Confirm & Credit Commission'}
              </button>
            </div>
          </form>
        )}
      </PortalModal>
    </div>
  );
}
