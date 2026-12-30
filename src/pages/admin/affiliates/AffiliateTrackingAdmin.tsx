import { useEffect, useState } from 'react';
import { Route } from 'lucide-react';
import { subscribeAllAffiliateReferrals } from '@/lib/affiliateService';
import {
  APPROVED_PROJECT_STAGES,
  type AffiliateReferralRecord,
  type ReferralProjectStage,
} from '@/types/affiliate';
import { EmptyState, PortalPageHeader, StatusTag } from '@/components/portal/PortalUi';

const TRACKING_STAGES: ReferralProjectStage[] = [
  'Pending Review',
  ...APPROVED_PROJECT_STAGES,
];

export default function AffiliateTrackingAdmin() {
  const [referrals, setReferrals] = useState<AffiliateReferralRecord[]>([]);

  useEffect(() => subscribeAllAffiliateReferrals(setReferrals), []);

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Module 03 · Affiliate Management"
        title="Referral"
        accent="Tracking"
        subtitle="Stage-by-stage visibility into active affiliate referrals from Pending Review through Work Completed (existing rules and commissions preserved)."
      />

      {referrals.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl">
          <EmptyState
            icon={<Route className="w-6 h-6" />}
            title="No affiliate referrals to track yet"
            description="Referrals submitted by partners will automatically flow across these stages."
          />
        </div>
      ) : (
        <div className="overflow-x-auto pb-2">
          <div className="flex gap-3 min-w-max">
            {TRACKING_STAGES.map((stage) => {
              const items = referrals.filter((r) => r.projectStage === stage);
              return (
                <div
                  key={stage}
                  className="w-[240px] bg-slate-50/90 border border-slate-200 rounded-xl shrink-0 flex flex-col"
                >
                  <div className="px-3.5 py-2.5 bg-white border-b border-slate-200 rounded-t-xl flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 truncate">{stage}</span>
                    <span className="tabular-nums text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                      {items.length}
                    </span>
                  </div>
                  <div className="p-2.5 space-y-2 min-h-[140px]">
                    {items.length === 0 ? (
                      <p className="text-[11px] text-slate-400 text-center py-6">None</p>
                    ) : (
                      items.map((r) => (
                        <div key={r.id} className="bg-white border border-slate-200 rounded-lg p-3 space-y-1.5">
                          <p className="text-xs font-bold text-slate-900 truncate">{r.clientName}</p>
                          <p className="text-[11px] text-slate-500 truncate">Ref by: {r.affiliateName}</p>
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span className="text-[11px] font-semibold tabular-nums text-[#075985] truncate">
                              {r.commissionAmount
                                ? `${r.commissionCurrency || 'USD'} ${r.commissionAmount}`
                                : r.requiredService || r.referralCode}
                            </span>
                            <StatusTag label={r.status} />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
