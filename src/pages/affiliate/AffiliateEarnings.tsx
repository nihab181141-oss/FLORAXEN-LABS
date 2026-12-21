import { CheckCircle2, Clock, DollarSign, Download, Wallet } from 'lucide-react';
import { AFFILIATE_CURRENCIES } from '@/types/affiliate';
import {
  exportAffiliateCsv,
  formatAffiliateMoney,
  sumEarningsInCurrency,
} from '@/lib/affiliateFinance';
import { formatShortDate } from '@/lib/portalFinance';
import {
  BTN_OUTLINE,
  EmptyState,
  KpiMetricTile,
  PortalPageHeader,
  StatusTag,
} from '@/components/portal/PortalUi';
import { useAffiliatePortal } from './AffiliateLayout';

export default function AffiliateEarnings() {
  const { affiliate, settings, commissions, payouts, displayCurrency, setDisplayCurrency } =
    useAffiliatePortal();

  const totalEarned = sumEarningsInCurrency(commissions, displayCurrency, settings.exchangeRates);
  const totalPaid = sumEarningsInCurrency(
    commissions.filter((c) => c.paymentStatus === 'Paid'),
    displayCurrency,
    settings.exchangeRates
  );
  const totalUnpaid = sumEarningsInCurrency(
    commissions.filter((c) => c.paymentStatus === 'Unpaid'),
    displayCurrency,
    settings.exchangeRates
  );
  const totalProcessing = sumEarningsInCurrency(
    commissions.filter((c) => c.paymentStatus === 'Processing'),
    displayCurrency,
    settings.exchangeRates
  );

  const handleExportCommissions = () => {
    exportAffiliateCsv(
      `floraxen-commissions-${affiliate.affiliateCode}.csv`,
      ['Transaction ID', 'Referral ID', 'Client', 'Amount', 'Currency', 'Status', 'Credited Date'],
      commissions.map((c) => [
        c.transactionCode,
        c.referralCode,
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
        eyebrow="Financial Ledger"
        title="Earnings &"
        accent="payouts"
        subtitle="Immutable record of all commissions earned on completed projects and monthly payout transfers."
        actions={
          <>
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200">
              {AFFILIATE_CURRENCIES.map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => setDisplayCurrency(cur)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer transition-colors ${
                    displayCurrency === cur
                      ? 'bg-[#075985] text-[#CEFB3D]'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {cur}
                </button>
              ))}
            </div>
            {commissions.length > 0 && (
              <button type="button" onClick={handleExportCommissions} className={BTN_OUTLINE}>
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiMetricTile
          label="Total Earned"
          value={formatAffiliateMoney(totalEarned, displayCurrency, { compact: true })}
          sublabel="Converted reference total"
          icon={<DollarSign className="w-4 h-4" />}
          tone="blue"
        />
        <KpiMetricTile
          label="Paid"
          value={formatAffiliateMoney(totalPaid, displayCurrency, { compact: true })}
          sublabel="Transferred successfully"
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
        />
        <KpiMetricTile
          label="Unpaid / Due"
          value={formatAffiliateMoney(totalUnpaid, displayCurrency, { compact: true })}
          sublabel="Pending next monthly cycle"
          icon={<Wallet className="w-4 h-4" />}
          tone="lime"
        />
        <KpiMetricTile
          label="Processing"
          value={formatAffiliateMoney(totalProcessing, displayCurrency, { compact: true })}
          sublabel="In transfer queue"
          icon={<Clock className="w-4 h-4" />}
          tone="navy"
        />
      </div>

      {/* Commission History */}
      <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="font-krisha text-2xl text-heading">Commission Ledger</h2>
          <p className="text-xs text-slate-500">
            Exact amounts are recorded in their original credited currency and cannot be altered.
          </p>
        </div>
        {commissions.length === 0 ? (
          <EmptyState
            icon={<DollarSign className="w-5 h-5" />}
            title="No commissions yet"
            description="Once an approved referral is marked Work Completed by Floraxen Labs, your reward appears here automatically."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm min-w-[680px]">
              <thead className="bg-[#F4F9FD] text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Transaction</th>
                  <th className="px-4 py-3">Referral</th>
                  <th className="px-4 py-3">Client</th>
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
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-600">
                      {c.referralCode}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-heading">{c.clientName}</p>
                      {c.paymentExplanation && (
                        <p className="text-[11px] text-slate-500 mt-0.5">{c.paymentExplanation}</p>
                      )}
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

      {/* Payout History */}
      <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="font-krisha text-2xl text-heading">Monthly Payout History</h2>
          <p className="text-xs text-slate-500">
            Sent to bKash ({affiliate.bkashNumber}) or your agreed international method.
          </p>
        </div>
        {payouts.length === 0 ? (
          <EmptyState
            icon={<Wallet className="w-5 h-5" />}
            title="No payouts recorded yet"
            description="Completed monthly payout transfers and transaction references will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm min-w-[680px]">
              <thead className="bg-[#F4F9FD] text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Payout Code</th>
                  <th className="px-4 py-3">Month</th>
                  <th className="px-4 py-3">Method &amp; Account</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payouts.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#075985]">
                      {p.payoutCode}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 font-semibold">{p.monthKey}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-heading">{p.paymentMethod}</p>
                      <p className="text-xs text-slate-500">{p.paymentAccount}</p>
                    </td>
                    <td className="px-4 py-3.5 font-extrabold text-heading tabular-nums">
                      {formatAffiliateMoney(p.amount, p.currency)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusTag label={p.status} />
                    </td>
                    <td className="px-5 py-3.5 text-xs font-mono text-slate-600">
                      {p.transactionReference || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
