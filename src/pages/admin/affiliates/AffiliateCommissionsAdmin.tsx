import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import type { User } from 'firebase/auth';
import { CheckCircle2, DollarSign, Download } from 'lucide-react';
import {
  AFFILIATE_CURRENCIES,
  type AffiliateCommissionRecord,
  type AffiliateCurrency,
  type AffiliateReferralRecord,
} from '@/types/affiliate';
import { exportAffiliateCsv, formatAffiliateMoney } from '@/lib/affiliateFinance';
import {
  creditReferralCommission,
  subscribeAllAffiliateCommissions,
  subscribeAllAffiliateReferrals,
} from '@/lib/affiliateService';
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

export default function AffiliateCommissionsAdmin() {
  const { user } = useOutletContext<{ user: User }>();
  const [referrals, setReferrals] = useState<AffiliateReferralRecord[]>([]);
  const [commissions, setCommissions] = useState<AffiliateCommissionRecord[]>([]);
  const [target, setTarget] = useState<AffiliateReferralRecord | null>(null);
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<AffiliateCurrency>('BDT');
  const [explanation, setExplanation] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const u1 = subscribeAllAffiliateReferrals(setReferrals);
    const u2 = subscribeAllAffiliateCommissions(setCommissions);
    return () => {
      u1();
      u2();
    };
  }, []);

  const readyToCredit = referrals.filter((r) => r.status === 'Approved' && !r.commissionId);

  const openModal = (ref: AffiliateReferralRecord) => {
    setTarget(ref);
    setAmount('');
    setCurrency('BDT');
    setExplanation(`Completed project reward for ${ref.clientName}`);
    setInternalNote('');
  };

  const handleCredit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!target) return;
    const num = Number(amount);
    if (!(num > 0)) {
      setNotice({ type: 'error', message: 'Enter a commission amount greater than zero.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const txn = await creditReferralCommission({
        referral: target,
        amount: num,
        currency,
        paymentExplanation: explanation,
        internalNote,
        admin: { uid: user.uid, email: user.email || 'admin' },
      });
      setNotice({
        type: 'success',
        message: `Commission credited once (${txn}): ${formatAffiliateMoney(num, currency)} to ${target.affiliateName}.`,
      });
      setTarget(null);
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to credit commission.' });
    } finally {
      setBusy(false);
    }
  };

  const handleExport = () => {
    exportAffiliateCsv(
      'floraxen-affiliate-commissions.csv',
      ['TXN', 'Referral', 'Affiliate', 'Affiliate ID', 'Client', 'Amount', 'Currency', 'Status', 'Credited'],
      commissions.map((c) => [
        c.transactionCode,
        c.referralCode,
        c.affiliateName,
        c.affiliateCode,
        c.clientName,
        c.amount,
        c.currency,
        c.paymentStatus,
        formatShortDate(c.creditedAt),
      ])
    );
  };

  return (
    <div className="space-y-6">
      <PortalPageHeader
        eyebrow="Project Completion & Rewards"
        title="Commission"
        accent="ledger"
        subtitle="Mark approved referrals Work Completed to issue a guaranteed single-credit commission, and review the immutable ledger."
        actions={
          commissions.length > 0 ? (
            <button type="button" onClick={handleExport} className={BTN_OUTLINE}>
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          ) : undefined
        }
      />

      {notice && (
        <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />
      )}

      {/* Ready to Complete */}
      <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="font-krisha text-2xl text-heading">
            Approved Referrals Ready to Complete ({readyToCredit.length})
          </h2>
          <p className="text-xs text-slate-500">
            Assign the custom project reward once work finishes.
          </p>
        </div>
        {readyToCredit.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="w-5 h-5" />}
            title="All approved referrals settled"
            description="No uncredited approved referrals are waiting for completion right now."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {readyToCredit.map((r) => (
              <div key={r.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-[#0284C7]">{r.referralCode}</span>
                    <StatusTag label={r.projectStage} />
                  </div>
                  <p className="font-bold text-heading mt-1">{r.clientName}</p>
                  <p className="text-xs text-slate-500">
                    Partner: {r.affiliateName} ({r.affiliateCode})
                  </p>
                </div>
                <button type="button" onClick={() => openModal(r)} className={BTN_ACCENT}>
                  <DollarSign className="w-4 h-4" />
                  <span>Mark as Work Done</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Immutable Commission Ledger */}
      <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="font-krisha text-2xl text-heading">Immutable Commission History</h2>
          <p className="text-xs text-slate-500">
            Amounts and ownership are locked by Firestore security rules after creation.
          </p>
        </div>
        {commissions.length === 0 ? (
          <EmptyState
            icon={<DollarSign className="w-5 h-5" />}
            title="No commissions issued yet"
            description="Issued rewards appear here permanently."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm min-w-[780px]">
              <thead className="bg-[#F4F9FD] text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">TXN Code</th>
                  <th className="px-4 py-3">Partner</th>
                  <th className="px-4 py-3">Client / Referral</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3">Credited</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {commissions.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#075985]">
                      {c.transactionCode}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-heading">{c.affiliateName}</p>
                      <p className="text-[11px] font-mono text-slate-500">{c.affiliateCode}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-heading">{c.clientName}</p>
                      <p className="text-[11px] font-mono text-slate-500">{c.referralCode}</p>
                    </td>
                    <td className="px-4 py-3.5 font-extrabold text-heading tabular-nums">
                      {formatAffiliateMoney(c.amount, c.currency)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusTag label={c.paymentStatus} />
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">
                      {formatShortDate(c.creditedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <PortalModal
        open={Boolean(target)}
        title="Confirm & Credit Commission"
        subtitle={target ? `${target.clientName} (${target.referralCode}) → ${target.affiliateName}` : ''}
        onClose={() => setTarget(null)}
        size="md"
      >
        {target && (
          <form onSubmit={handleCredit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className={LABEL_CLASS}>Commission Amount *</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Currency *</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as AffiliateCurrency)}
                  className={INPUT_CLASS}
                >
                  {AFFILIATE_CURRENCIES.map((cur) => (
                    <option key={cur} value={cur}>
                      {cur}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className={LABEL_CLASS}>Explanation (Visible to Affiliate)</label>
              <input
                type="text"
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Internal Note (Private)</label>
              <textarea
                rows={2}
                value={internalNote}
                onChange={(e) => setInternalNote(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setTarget(null)} className={BTN_OUTLINE}>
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
