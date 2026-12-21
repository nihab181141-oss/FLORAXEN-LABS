import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import type { User } from 'firebase/auth';
import { CheckCircle2, Download, Wallet } from 'lucide-react';
import {
  PAYOUT_METHODS,
  type AffiliateCommissionRecord,
  type AffiliateCurrency,
  type AffiliatePayoutRecord,
  type AffiliateRecord,
  type CommissionPaymentStatus,
} from '@/types/affiliate';
import { exportAffiliateCsv, formatAffiliateMoney } from '@/lib/affiliateFinance';
import {
  createAffiliatePayout,
  subscribeAllAffiliateCommissions,
  subscribeAllAffiliatePayouts,
  subscribeAllAffiliates,
  updateAffiliatePayoutStatus,
} from '@/lib/affiliateService';
import { formatShortDate, getCurrentMonthKey } from '@/lib/portalFinance';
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

interface UnpaidGroup {
  key: string;
  affiliate: AffiliateRecord;
  currency: AffiliateCurrency;
  commissions: AffiliateCommissionRecord[];
  total: number;
}

export default function AffiliatePayoutsAdmin() {
  const { user } = useOutletContext<{ user: User }>();
  const [affiliates, setAffiliates] = useState<AffiliateRecord[]>([]);
  const [commissions, setCommissions] = useState<AffiliateCommissionRecord[]>([]);
  const [payouts, setPayouts] = useState<AffiliatePayoutRecord[]>([]);

  const [createGroup, setCreateGroup] = useState<UnpaidGroup | null>(null);
  const [payMethod, setPayMethod] = useState('bKash');
  const [payAccount, setPayAccount] = useState('');
  const [payMonth, setPayMonth] = useState(getCurrentMonthKey());
  const [payStatus, setPayStatus] = useState<CommissionPaymentStatus>('Processing');
  const [txRef, setTxRef] = useState('');
  const [payNotes, setPayNotes] = useState('');

  const [editPayout, setEditPayout] = useState<AffiliatePayoutRecord | null>(null);
  const [editTxRef, setEditTxRef] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const u1 = subscribeAllAffiliates(setAffiliates);
    const u2 = subscribeAllAffiliateCommissions(setCommissions);
    const u3 = subscribeAllAffiliatePayouts(setPayouts);
    return () => {
      u1();
      u2();
      u3();
    };
  }, []);

  const adminActor = { uid: user.uid, email: user.email || 'admin' };

  const unpaidGroups = useMemo<UnpaidGroup[]>(() => {
    const map = new Map<string, UnpaidGroup>();
    for (const c of commissions) {
      if (c.paymentStatus !== 'Unpaid') continue;
      const aff = affiliates.find((a) => a.id === c.affiliateUid);
      if (!aff) continue;
      const key = `${c.affiliateUid}__${c.currency}`;
      const existing = map.get(key);
      if (existing) {
        existing.commissions.push(c);
        existing.total = Math.round((existing.total + c.amount) * 100) / 100;
      } else {
        map.set(key, {
          key,
          affiliate: aff,
          currency: c.currency,
          commissions: [c],
          total: c.amount,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [affiliates, commissions]);

  const openCreateModal = (group: UnpaidGroup) => {
    setCreateGroup(group);
    setPayMethod(group.affiliate.altPaymentMethod && group.currency !== 'BDT' ? group.affiliate.altPaymentMethod : 'bKash');
    setPayAccount(
      group.affiliate.altPaymentAccount && group.currency !== 'BDT'
        ? group.affiliate.altPaymentAccount
        : group.affiliate.bkashNumber
    );
    setPayMonth(getCurrentMonthKey());
    setPayStatus('Processing');
    setTxRef('');
    setPayNotes('');
  };

  const handleCreatePayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createGroup) return;
    setBusy(true);
    setNotice(null);
    try {
      const code = await createAffiliatePayout({
        affiliate: createGroup.affiliate,
        commissions: createGroup.commissions,
        currency: createGroup.currency,
        paymentMethod: payMethod,
        paymentAccount: payAccount,
        monthKey: payMonth,
        status: payStatus,
        transactionReference: txRef,
        notes: payNotes,
        admin: adminActor,
      });
      setNotice({
        type: 'success',
        message: `Created payout ${code} (${payStatus}) for ${createGroup.affiliate.fullName}.`,
      });
      setCreateGroup(null);
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to create payout.' });
    } finally {
      setBusy(false);
    }
  };

  const handleUpdatePayout = async (status: CommissionPaymentStatus) => {
    if (!editPayout) return;
    setBusy(true);
    setNotice(null);
    try {
      await updateAffiliatePayoutStatus(editPayout, commissions, status, adminActor, {
        transactionReference: editTxRef,
        notes: editNotes,
      });
      setNotice({ type: 'success', message: `Payout ${editPayout.payoutCode} marked "${status}".` });
      setEditPayout(null);
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to update payout.' });
    } finally {
      setBusy(false);
    }
  };

  const handleExport = () => {
    exportAffiliateCsv(
      'floraxen-affiliate-payouts.csv',
      ['Payout Code', 'Month', 'Affiliate', 'Affiliate ID', 'Amount', 'Currency', 'Method', 'Account', 'Status', 'TX Ref', 'Date'],
      payouts.map((p) => [
        p.payoutCode,
        p.monthKey,
        p.affiliateName,
        p.affiliateCode,
        p.amount,
        p.currency,
        p.paymentMethod,
        p.paymentAccount,
        p.status,
        p.transactionReference || '',
        formatShortDate(p.paidAt || p.createdAt),
      ])
    );
  };

  return (
    <div className="space-y-6">
      <PortalPageHeader
        eyebrow="Financial Operations"
        title="Monthly"
        accent="payouts"
        subtitle="Batch unpaid commissions by affiliate and currency, verify bKash/international details, and record completed transfer references."
        actions={
          payouts.length > 0 ? (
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

      {/* Unpaid Balances Ready for Payout */}
      <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="font-krisha text-2xl text-heading">
            Unpaid Balances Ready to Process ({unpaidGroups.length})
          </h2>
          <p className="text-xs text-slate-500">
            Grouped accurately by affiliate and original commission currency.
          </p>
        </div>
        {unpaidGroups.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="w-5 h-5" />}
            title="Zero unpaid balances"
            description="Every confirmed commission is either paid or currently processing."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {unpaidGroups.map((g) => (
              <div key={g.key} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-heading">{g.affiliate.fullName}</span>
                    <span className="font-mono text-xs text-[#0284C7]">{g.affiliate.affiliateCode}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    bKash: <strong className="font-mono">{g.affiliate.bkashNumber}</strong>
                    {g.affiliate.altPaymentMethod
                      ? ` · Alt: ${g.affiliate.altPaymentMethod} (${g.affiliate.altPaymentAccount || '—'})`
                      : ''}
                    {' · '}
                    {g.commissions.length} unpaid commission(s)
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-sugo tabular-nums text-2xl font-black text-heading">
                    {formatAffiliateMoney(g.total, g.currency)}
                  </span>
                  <button type="button" onClick={() => openCreateModal(g)} className={BTN_ACCENT}>
                    <Wallet className="w-4 h-4" />
                    <span>Process Payout</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Payout Ledger */}
      <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="font-krisha text-2xl text-heading">Payout Ledger</h2>
        </div>
        {payouts.length === 0 ? (
          <EmptyState
            icon={<Wallet className="w-5 h-5" />}
            title="No payouts recorded"
            description="Created payouts and completed bKash/international references appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm min-w-[820px]">
              <thead className="bg-[#F4F9FD] text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Payout Code</th>
                  <th className="px-4 py-3">Partner</th>
                  <th className="px-4 py-3">Method &amp; Account</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payouts.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-mono text-xs font-bold text-[#075985]">{p.payoutCode}</p>
                      <p className="text-[11px] text-slate-500">{p.monthKey}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-heading">{p.affiliateName}</p>
                      <p className="text-[11px] font-mono text-slate-500">{p.affiliateCode}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-heading">{p.paymentMethod}</p>
                      <p className="text-xs text-slate-500 font-mono">{p.paymentAccount}</p>
                    </td>
                    <td className="px-4 py-3.5 font-extrabold text-heading tabular-nums">
                      {formatAffiliateMoney(p.amount, p.currency)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusTag label={p.status} />
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-600">
                      {p.transactionReference || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setEditPayout(p);
                          setEditTxRef(p.transactionReference || '');
                          setEditNotes(p.notes || '');
                        }}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#0284C7] text-xs font-bold text-heading cursor-pointer"
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Create Payout Modal */}
      <PortalModal
        open={Boolean(createGroup)}
        title="Process Monthly Payout"
        subtitle={
          createGroup
            ? `${createGroup.affiliate.fullName} — ${formatAffiliateMoney(createGroup.total, createGroup.currency)}`
            : ''
        }
        onClose={() => setCreateGroup(null)}
        size="md"
      >
        {createGroup && (
          <form onSubmit={handleCreatePayout} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>Payout Method *</label>
                <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)} className={INPUT_CLASS}>
                  {PAYOUT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS}>Billing Month *</label>
                <input
                  required
                  type="text"
                  pattern="\d{4}-\d{2}"
                  value={payMonth}
                  onChange={(e) => setPayMonth(e.target.value)}
                  className={INPUT_CLASS}
                  placeholder="YYYY-MM"
                />
              </div>
              <div className="sm:col-span-2">
                <label className={LABEL_CLASS}>Recipient Account *</label>
                <input
                  required
                  type="text"
                  value={payAccount}
                  onChange={(e) => setPayAccount(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Initial Status</label>
                <select
                  value={payStatus}
                  onChange={(e) => setPayStatus(e.target.value as CommissionPaymentStatus)}
                  className={INPUT_CLASS}
                >
                  <option value="Processing">Processing</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS}>Transaction Ref (bKash/Bank)</label>
                <input
                  type="text"
                  value={txRef}
                  onChange={(e) => setTxRef(e.target.value)}
                  className={INPUT_CLASS}
                  placeholder="TrxID..."
                />
              </div>
              <div className="sm:col-span-2">
                <label className={LABEL_CLASS}>Notes</label>
                <textarea
                  rows={2}
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setCreateGroup(null)} className={BTN_OUTLINE}>
                Cancel
              </button>
              <button type="submit" disabled={busy} className={BTN_ACCENT}>
                {busy ? 'Saving...' : 'Create Payout Record'}
              </button>
            </div>
          </form>
        )}
      </PortalModal>

      {/* Update Payout Modal */}
      <PortalModal
        open={Boolean(editPayout)}
        title={editPayout ? `Update Payout ${editPayout.payoutCode}` : ''}
        subtitle={
          editPayout
            ? `${editPayout.affiliateName} · ${formatAffiliateMoney(editPayout.amount, editPayout.currency)}`
            : ''
        }
        onClose={() => setEditPayout(null)}
        size="md"
      >
        {editPayout && (
          <div className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>Transaction Reference (bKash / Bank TrxID)</label>
              <input
                type="text"
                value={editTxRef}
                onChange={(e) => setEditTxRef(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Notes</label>
              <textarea
                rows={2}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleUpdatePayout('Paid')}
                className={BTN_PRIMARY}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark Paid</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleUpdatePayout('Processing')}
                className={BTN_OUTLINE}
              >
                <span>Mark Processing</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleUpdatePayout('Failed')}
                className={BTN_DANGER}
              >
                <span>Mark Failed (Revert Unpaid)</span>
              </button>
            </div>
          </div>
        )}
      </PortalModal>
    </div>
  );
}
