import { useEffect, useState } from 'react';
import { ShieldCheck, Lock, Users, Handshake, Building2 } from 'lucide-react';
import { ALLOWED_ADMIN_EMAILS } from '@/lib/firebase';
import { subscribeEmployees } from '@/lib/portalService';
import { subscribeAllAffiliates } from '@/lib/affiliateService';
import type { EmployeeRecord } from '@/types/portal';
import type { AffiliateRecord } from '@/types/affiliate';
import { KpiMetricTile, PortalPageHeader, StatusTag } from '@/components/portal/PortalUi';

export default function TeamAccessControl() {
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [affiliates, setAffiliates] = useState<AffiliateRecord[]>([]);

  useEffect(() => {
    const u1 = subscribeEmployees(setEmployees);
    const u2 = subscribeAllAffiliates(setAffiliates);
    return () => {
      u1();
      u2();
    };
  }, []);

  const roleMatrix = [
    {
      module: '01 · Business & CRM (11 pages)',
      owner: 'Full Control',
      employee: 'Blocked',
      affiliate: 'Blocked',
      notes: 'Leads, Gmail replies, quotations, clients, owner-managed projects, and business ledger.',
    },
    {
      module: '02 · Employee Management (11 pages)',
      owner: 'Full Control',
      employee: 'Own Records Only',
      affiliate: 'Blocked',
      notes: 'Employees only see assigned tasks, attendance, own earnings, documents, and messages.',
    },
    {
      module: '03 · Affiliate Management (7 pages)',
      owner: 'Full Control',
      employee: 'Blocked',
      affiliate: 'Own Records Only',
      notes: 'Affiliates only see their own referrals, commissions, and payout ledger.',
    },
    {
      module: '04 · Website CMS (11 pages)',
      owner: 'Full Control',
      employee: 'Blocked',
      affiliate: 'Blocked',
      notes: 'Public projects, visual builder, pricing catalog, media library, and SEO settings.',
    },
    {
      module: 'Global Administration (4 pages)',
      owner: 'Full Control',
      employee: 'Blocked',
      affiliate: 'Blocked',
      notes: 'Notifications, immutable audit logs, access matrix, and portal defaults.',
    },
  ];

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Global Administration"
        title="Team & Access"
        accent="Control"
        subtitle="Server-enforced Firestore RBAC matrix isolating Owners, Employees, and Affiliates across every division."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <KpiMetricTile
          label="Verified Owner Accounts"
          value={ALLOWED_ADMIN_EMAILS.length}
          sublabel="Email-verified allowlist"
          icon={<ShieldCheck className="w-4 h-4 text-[#0284C7]" />}
          tone="navy"
        />
        <KpiMetricTile
          label="Employee Accounts"
          value={employees.filter((e) => e.status === 'active').length}
          sublabel={`${employees.length} total employee records`}
          icon={<Users className="w-4 h-4 text-emerald-600" />}
        />
        <KpiMetricTile
          label="Affiliate Accounts"
          value={affiliates.filter((a) => a.status === 'active').length}
          sublabel={`${affiliates.length} total partner records`}
          icon={<Handshake className="w-4 h-4 text-amber-600" />}
        />
      </div>

      {/* Verified Owner Allowlist */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#0284C7]" />
          <h2 className="text-sm font-bold text-slate-900">Allowlisted Owner Identities</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ALLOWED_ADMIN_EMAILS.map((email) => (
            <div key={email} className="bg-[#F4F9FD] border border-slate-200 rounded-lg px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <Building2 className="w-4 h-4 text-[#075985] shrink-0" />
                <span className="text-xs font-semibold text-slate-900 truncate">{email}</span>
              </div>
              <StatusTag label="Active" />
            </div>
          ))}
        </div>
      </div>

      {/* RBAC Matrix */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-900">Division Permission Matrix</h2>
          <p className="text-xs text-slate-500 mt-0.5">Enforced server-side inside Firestore security rules and authenticated API routes.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
              <tr>
                <th className="px-4 py-3">Division</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Affiliate</th>
                <th className="px-4 py-3">Scope Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {roleMatrix.map((row) => (
                <tr key={row.module} className="hover:bg-[#F4F9FD]/60 h-[44px]">
                  <td className="px-4 py-2.5 font-semibold text-slate-900 whitespace-nowrap">{row.module}</td>
                  <td className="px-4 py-2.5"><StatusTag label={row.owner} /></td>
                  <td className="px-4 py-2.5">
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded border ${row.employee === 'Blocked' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-sky-50 text-[#075985] border-sky-200'}`}>
                      {row.employee}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded border ${row.affiliate === 'Blocked' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-amber-50 text-amber-800 border-amber-200'}`}>
                      {row.affiliate}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
