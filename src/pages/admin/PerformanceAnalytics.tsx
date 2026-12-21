import { useEffect, useMemo, useState } from 'react';
import { BarChart3, FileDown } from 'lucide-react';
import {
  subscribeAllCommissions,
  subscribeAllPortalProjects,
  subscribeAllTasks,
  subscribeEmployees,
  subscribeSystemSettings,
} from '@/lib/portalService';
import { convertCurrency, formatMoney, getTimestampMs, isApprovedRevenueProject } from '@/lib/portalFinance';
import { generatePerformanceReportPdf } from '@/lib/portalPdf';
import {
  DEFAULT_SYSTEM_SETTINGS,
  type CommissionRecord,
  type EmployeeRecord,
  type PortalCurrency,
  type PortalProjectRecord,
  type PortalTaskRecord,
  type SystemSettingsRecord,
} from '@/types/portal';
import { BTN_ACCENT, EmptyState, PortalPageHeader } from '@/components/portal/PortalUi';

export default function PerformanceAnalytics() {
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [projects, setProjects] = useState<PortalProjectRecord[]>([]);
  const [tasks, setTasks] = useState<PortalTaskRecord[]>([]);
  const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
  const [settings, setSettings] = useState<SystemSettingsRecord>({
    ...DEFAULT_SYSTEM_SETTINGS,
    updatedBy: 'default',
  });
  const [deptFilter, setDeptFilter] = useState('all');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [currency, setCurrency] = useState<PortalCurrency>('USD');

  useEffect(() => {
    const unsubs = [
      subscribeEmployees(setEmployees),
      subscribeAllPortalProjects(setProjects),
      subscribeAllTasks(setTasks),
      subscribeAllCommissions(setCommissions),
      subscribeSystemSettings((s) => {
        setSettings(s);
        setCurrency(s.defaultCurrency);
      }),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const rows = useMemo(() => {
    return employees
      .filter((e) => e.status !== 'archived' && (deptFilter === 'all' || e.department === deptFilter))
      .map((emp) => {
        const empProjects = projects.filter(
          (p) => p.employeeId === emp.id && (serviceFilter === 'all' || p.serviceCategory === serviceFilter)
        );
        const submitted = empProjects.filter((p) => p.status !== 'Draft').length;
        const approved = empProjects.filter(isApprovedRevenueProject).length;
        const completed = empProjects.filter((p) => p.status === 'Completed').length;
        const approvedVal = empProjects
          .filter(isApprovedRevenueProject)
          .reduce((s, p) => s + convertCurrency(p.dealAmount, p.dealCurrency, currency, settings.exchangeRates), 0);

        const commVal = commissions
          .filter((c) => c.employeeId === emp.id)
          .reduce((s, c) => s + convertCurrency(c.amount, c.currency, currency, settings.exchangeRates), 0);

        const empTasks = tasks.filter((t) => t.employeeId === emp.id);
        const tasksDone = empTasks.filter((t) => t.status === 'Completed').length;
        const tasksPending = empTasks.filter((t) => !['Completed', 'Cancelled'].includes(t.status)).length;
        const withDue = empTasks.filter((t) => t.status === 'Completed' && t.dueDate);
        const onTime = withDue.filter((t) => {
          const doneMs = getTimestampMs(t.completedAt || t.updatedAt);
          const dueMs = new Date(`${t.dueDate}T23:59:59`).getTime();
          return doneMs > 0 && doneMs <= dueMs;
        }).length;
        const onTimePct = withDue.length > 0 ? `${Math.round((onTime / withDue.length) * 100)}%` : '—';

        return {
          id: emp.id,
          name: emp.fullName,
          code: emp.employeeCode,
          department: emp.department,
          submitted,
          approved,
          completed,
          approvedVal,
          approvedValueFormatted: formatMoney(approvedVal, currency),
          commVal,
          commissionFormatted: formatMoney(commVal, currency),
          tasksDone,
          tasksPending,
          onTimePct,
        };
      });
  }, [employees, projects, tasks, commissions, deptFilter, serviceFilter, currency, settings.exchangeRates]);

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Balanced Evaluation"
        title="Performance"
        accent="analytics"
        subtitle="Multi-metric view across submissions, approvals, completed deliveries, commissions, tasks, and on-time completion rate."
        actions={
          <>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as PortalCurrency)}
              className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-heading"
            >
              <option value="USD">USD ($)</option>
              <option value="BDT">BDT (৳)</option>
              <option value="EUR">EUR (€)</option>
            </select>
            <button
              type="button"
              onClick={() =>
                generatePerformanceReportPdf(
                  `Department: ${deptFilter} · Service: ${serviceFilter} · Currency: ${currency}`,
                  rows,
                  projects,
                  tasks
                )
              }
              disabled={rows.length === 0}
              className={BTN_ACCENT}
            >
              <FileDown className="w-4 h-4 text-[#075985]" />
              <span>Export PDF Report</span>
            </button>
          </>
        }
      />

      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 flex flex-wrap gap-3">
        <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-heading">
          <option value="all">All Departments</option>
          {settings.departments.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={serviceFilter} onChange={(e) => setServiceFilter(e.target.value)} className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-heading">
          <option value="all">All Services</option>
          {settings.serviceCategories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
        {rows.length === 0 ? (
          <EmptyState
            icon={<BarChart3 className="w-6 h-6" />}
            title="No performance data yet"
            description="Performance breakdowns automatically populate as employees submit projects and complete assigned tasks."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F9FD] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="text-left px-5 py-3">Employee</th>
                  <th className="text-left px-4 py-3">Department</th>
                  <th className="text-right px-4 py-3">Submitted</th>
                  <th className="text-right px-4 py-3">Approved</th>
                  <th className="text-right px-4 py-3">Completed</th>
                  <th className="text-right px-4 py-3">Approved Value</th>
                  <th className="text-right px-4 py-3">Commissions</th>
                  <th className="text-right px-4 py-3">Tasks Done / Pending</th>
                  <th className="text-right px-5 py-3">On-Time Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F4F9FD]/60">
                    <td className="px-5 py-3">
                      <p className="font-bold text-heading">{r.name}</p>
                      <p className="font-mono text-[11px] text-slate-500">{r.code}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{r.department}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-xs">{r.submitted}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-xs">{r.approved}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-xs font-bold text-emerald-700">{r.completed}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-xs font-bold text-heading">{r.approvedValueFormatted}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-xs text-[#075985]">{r.commissionFormatted}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-xs">{r.tasksDone} / {r.tasksPending}</td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums text-xs font-bold text-[#0284C7]">{r.onTimePct}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
