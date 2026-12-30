import { useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import type { User } from 'firebase/auth';
import {
  Users,
  UserCheck,
  UserX,
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  Wallet,
  Banknote,
  ArrowRight,
  CalendarClock,
  Loader2,
  Mail,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  subscribeAllAttendance,
  subscribeAllPayments,
  subscribeAllPortalProjects,
  subscribeAllSalaries,
  subscribeAllTasks,
  subscribeEmployees,
  subscribeSystemSettings,
} from '@/lib/portalService';
import {
  convertCurrency,
  formatMoney,
  getCurrentMonthKey,
  getTimestampMs,
  isApprovedRevenueProject,
} from '@/lib/portalFinance';
import {
  DEFAULT_SYSTEM_SETTINGS,
  type AttendanceRecord,
  type EmployeeRecord,
  type PaymentRecord,
  type PortalCurrency,
  type PortalProjectRecord,
  type PortalTaskRecord,
  type SalaryRecord,
  type SystemSettingsRecord,
} from '@/types/portal';
import { dispatchExecutiveSummaryNow } from '@/lib/executiveSummaryClient';
import { KpiMetricTile, PortalNotice, PortalPageHeader, StatusTag } from '@/components/portal/PortalUi';

const CHART_COLORS = ['#0284C7', '#075985', '#0EA5E9', '#16A34A', '#D97706', '#6366F1', '#0891B2', '#475569'];

export default function PortalOverview() {
  const { user } = useOutletContext<{ user: User }>();
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [projects, setProjects] = useState<PortalProjectRecord[]>([]);
  const [tasks, setTasks] = useState<PortalTaskRecord[]>([]);
  const [salaries, setSalaries] = useState<SalaryRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [settings, setSettings] = useState<SystemSettingsRecord>({
    ...DEFAULT_SYSTEM_SETTINGS,
    updatedBy: 'default',
  });
  const [displayCurrency, setDisplayCurrency] = useState<PortalCurrency>('USD');
  const [sendingReport, setSendingReport] = useState(false);
  const [reportNotice, setReportNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const unsubs = [
      subscribeEmployees(setEmployees),
      subscribeAllPortalProjects(setProjects),
      subscribeAllTasks(setTasks),
      subscribeAllSalaries(setSalaries),
      subscribeAllPayments(setPayments),
      subscribeAllAttendance(setAttendance),
      subscribeSystemSettings((s) => {
        setSettings(s);
        setDisplayCurrency(s.defaultCurrency);
      }),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const rates = settings.exchangeRates;
  const currentMonth = getCurrentMonthKey();

  const metrics = useMemo(() => {
    const activeEmployees = employees.filter((e) => e.status === 'active').length;
    const inactiveEmployees = employees.filter((e) => e.status !== 'active' && e.status !== 'archived').length;

    const totalProjects = projects.length;
    const completedProjects = projects.filter((p) => p.status === 'Completed').length;
    const ongoingProjects = projects.filter((p) => p.status === 'Approved').length;
    const pendingProjects = projects.filter((p) =>
      ['Draft', 'Submitted', 'Under Review', 'Revision Required'].includes(p.status)
    ).length;
    const pendingApprovals = projects.filter((p) => p.status === 'Submitted' || p.status === 'Under Review').length;

    let totalReportedDeal = 0;
    let approvedRevenue = 0;
    let monthlyRevenue = 0;

    for (const p of projects) {
      const converted = convertCurrency(p.dealAmount, p.dealCurrency, displayCurrency, rates);
      if (p.status !== 'Draft' && p.status !== 'Rejected') {
        totalReportedDeal += converted;
      }
      if (isApprovedRevenueProject(p)) {
        approvedRevenue += converted;
        const ts = getTimestampMs(p.approvedAt || p.updatedAt || p.createdAt);
        if (ts) {
          const d = new Date(ts);
          const mk = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
          if (mk === currentMonth) {
            monthlyRevenue += converted;
          }
        }
      }
    }

    const totalMonthlySalaryCommitment = employees
      .filter((e) => e.status === 'active')
      .reduce((sum, e) => sum + convertCurrency(e.monthlySalary, e.salaryCurrency, displayCurrency, rates), 0);

    const outstandingPayments = salaries.reduce((sum, s) => {
      const owed = Math.max(0, s.netPayable - s.paidAmount);
      return sum + convertCurrency(owed, s.currency, displayCurrency, rates);
    }, 0);

    const totalPaidOut = payments.reduce(
      (sum, pay) => sum + convertCurrency(pay.amount, pay.currency, displayCurrency, rates),
      0
    );

    return {
      totalEmployees: employees.filter((e) => e.status !== 'archived').length,
      activeEmployees,
      inactiveEmployees,
      totalProjects,
      completedProjects,
      ongoingProjects,
      pendingProjects,
      pendingApprovals,
      totalReportedDeal,
      approvedRevenue,
      monthlyRevenue,
      totalMonthlySalaryCommitment,
      outstandingPayments,
      totalPaidOut,
    };
  }, [employees, projects, salaries, payments, displayCurrency, rates, currentMonth]);

  // Build 6-month series strictly from live Firestore records
  const monthlySeries = useMemo(() => {
    const months: Array<{ key: string; label: string; revenue: number; deals: number; completed: number; growthPct: number }> = [];
    const now = new Date();
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      months.push({ key, label, revenue: 0, deals: 0, completed: 0, growthPct: 0 });
    }
    const map = new Map(months.map((m) => [m.key, m]));
    for (const p of projects) {
      const ts = getTimestampMs(p.approvedAt || p.updatedAt || p.createdAt);
      if (!ts) continue;
      const d = new Date(ts);
      const mk = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const bucket = map.get(mk);
      if (!bucket) continue;
      bucket.deals += 1;
      if (isApprovedRevenueProject(p)) {
        bucket.revenue += Math.round(convertCurrency(p.dealAmount, p.dealCurrency, displayCurrency, rates));
      }
      if (p.status === 'Completed') {
        bucket.completed += 1;
      }
    }
    for (let i = 1; i < months.length; i += 1) {
      const prev = months[i - 1].revenue;
      const curr = months[i].revenue;
      months[i].growthPct = prev > 0 ? Math.round(((curr - prev) / prev) * 100) : curr > 0 ? 100 : 0;
    }
    return months;
  }, [projects, displayCurrency, rates]);

  const serviceBreakdown = useMemo(() => {
    const totals = new Map<string, number>();
    for (const p of projects) {
      if (!isApprovedRevenueProject(p)) continue;
      const val = convertCurrency(p.dealAmount, p.dealCurrency, displayCurrency, rates);
      totals.set(p.serviceCategory, (totals.get(p.serviceCategory) || 0) + val);
    }
    return Array.from(totals.entries())
      .map(([name, value]) => ({ name, value: Math.round(value) }))
      .sort((a, b) => b.value - a.value);
  }, [projects, displayCurrency, rates]);

  const employeePerf = useMemo(() => {
    return employees
      .filter((e) => e.status !== 'archived')
      .slice(0, 8)
      .map((emp) => {
        const empProjects = projects.filter((p) => p.employeeId === emp.id);
        const approvedRev = empProjects
          .filter(isApprovedRevenueProject)
          .reduce((sum, p) => sum + convertCurrency(p.dealAmount, p.dealCurrency, displayCurrency, rates), 0);
        const doneTasks = tasks.filter((t) => t.employeeId === emp.id && t.status === 'Completed').length;
        const attDays = attendance.filter((a) => a.employeeId === emp.id && (a.status === 'Present' || a.status === 'Late')).length;
        return {
          name: emp.fullName.split(' ')[0] || emp.employeeCode,
          revenue: Math.round(approvedRev),
          tasksDone: doneTasks,
          attendanceDays: attDays,
        };
      });
  }, [employees, projects, tasks, attendance, displayCurrency, rates]);

  const recentApprovalsQueue = useMemo(
    () =>
      projects
        .filter((p) => p.status === 'Submitted' || p.status === 'Under Review')
        .slice(0, 6),
    [projects]
  );

  return (
    <div className="space-y-6">
      <PortalPageHeader
        eyebrow="Module 02 · Employee Management"
        title="Employee"
        accent="Overview"
        subtitle="Staff roster, submitted employee projects, payroll commitments, and team execution — isolated from Business CRM revenue."
        actions={
          <>
            <select
              aria-label="Display currency"
              value={displayCurrency}
              onChange={(e) => setDisplayCurrency(e.target.value as PortalCurrency)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-heading cursor-pointer"
            >
              <option value="USD">Display: USD ($)</option>
              <option value="BDT">Display: BDT (৳)</option>
              <option value="EUR">Display: EUR (€)</option>
            </select>
            <button
              type="button"
              disabled={sendingReport}
              onClick={async () => {
                setSendingReport(true);
                setReportNotice(null);
                try {
                  const res = await dispatchExecutiveSummaryNow(user);
                  setReportNotice({
                    type: res.sent ? 'success' : 'error',
                    message: res.sent
                      ? `${res.message || 'Executive summary sent to nihabalmahjabin@gmail.com.'}${
                          res.automatedCronReady
                            ? ' Auto-delivery every 15 days is active.'
                            : ' Add CRON_SECRET and FIREBASE_SERVICE_ACCOUNT_JSON in Vercel to automate future 15-day runs.'
                        }`
                      : res.error || 'Could not send executive summary right now.',
                  });
                } finally {
                  setSendingReport(false);
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-[#0284C7] text-heading text-xs font-bold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              {sendingReport ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" aria-hidden="true" />
              ) : (
                <Mail className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
              )}
              <span>{sendingReport ? 'Sending Report...' : 'Send 15-Day Summary'}</span>
            </button>
            <Link
              to="/admin/employees"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold transition-colors whitespace-nowrap"
            >
              <Users className="w-4 h-4" aria-hidden="true" />
              <span>Manage Team</span>
            </Link>
            <Link
              to="/admin/employee-projects"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold transition-colors whitespace-nowrap"
            >
              <span>Review Approvals ({metrics.pendingApprovals})</span>
              <ArrowRight className="w-4 h-4 text-[#075985]" aria-hidden="true" />
            </Link>
          </>
        }
      />

      {reportNotice && (
        <PortalNotice
          type={reportNotice.type}
          message={reportNotice.message}
          onClose={() => setReportNotice(null)}
        />
      )}

      {/* Row 1: Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiMetricTile
          tone="blue"
          label="Approved Company Revenue"
          value={formatMoney(metrics.approvedRevenue, displayCurrency)}
          sublabel="Only admin-approved & completed deals"
          icon={<TrendingUp className="w-4 h-4 text-[#CEFB3D]" aria-hidden="true" />}
        />
        <KpiMetricTile
          tone="navy"
          label="Monthly Revenue"
          value={formatMoney(metrics.monthlyRevenue, displayCurrency)}
          sublabel={`Current month (${currentMonth})`}
          icon={<Banknote className="w-4 h-4 text-[#CEFB3D]" aria-hidden="true" />}
        />
        <KpiMetricTile
          tone="white"
          label="Total Reported Deal Value"
          value={formatMoney(metrics.totalReportedDeal, displayCurrency)}
          sublabel="Includes pending review submissions"
          icon={<FolderKanban className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />}
        />
        <KpiMetricTile
          tone="lime"
          label="Outstanding Payments"
          value={formatMoney(metrics.outstandingPayments, displayCurrency)}
          sublabel={`Payroll commitment: ${formatMoney(metrics.totalMonthlySalaryCommitment, displayCurrency)}/mo`}
          icon={<Wallet className="w-4 h-4 text-[#075985]" aria-hidden="true" />}
        />
      </div>

      {/* Row 2: Workforce & Project Status KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
        {[
          { label: 'Total Staff', value: metrics.totalEmployees, icon: Users, color: 'text-[#0284C7]' },
          { label: 'Active', value: metrics.activeEmployees, icon: UserCheck, color: 'text-emerald-600' },
          { label: 'Inactive', value: metrics.inactiveEmployees, icon: UserX, color: 'text-slate-500' },
          { label: 'Total Projects', value: metrics.totalProjects, icon: FolderKanban, color: 'text-[#0284C7]' },
          { label: 'Completed', value: metrics.completedProjects, icon: CheckCircle2, color: 'text-emerald-600' },
          { label: 'Ongoing', value: metrics.ongoingProjects, icon: Clock, color: 'text-sky-600' },
          { label: 'Pending Approvals', value: metrics.pendingApprovals, icon: AlertCircle, color: 'text-amber-600' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl border border-slate-200/90 p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-500">
              <span className="truncate">{stat.label}</span>
              <stat.icon className={`w-3.5 h-3.5 shrink-0 ${stat.color}`} aria-hidden="true" />
            </div>
            <div className="font-sugo tabular-nums text-3xl font-black text-heading mt-2 leading-none">
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Pending Approvals Queue */}
      <section className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-krisha text-xl text-heading tracking-wide">Pending Deal &amp; Project Approvals</h2>
            <p className="text-xs text-body">Reported deals do not count toward official company revenue until approved.</p>
          </div>
          <Link to="/admin/employee-projects" className="text-xs font-bold text-[#0284C7] hover:underline whitespace-nowrap">
            Open Full Queue
          </Link>
        </div>
        {recentApprovalsQueue.length === 0 ? (
          <div className="p-6 text-sm text-slate-500 text-center">
            All employee project submissions are reviewed. Zero pending approvals.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F9FD] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="text-left px-5 py-2.5">Project</th>
                  <th className="text-left px-4 py-2.5">Employee</th>
                  <th className="text-left px-4 py-2.5">Service</th>
                  <th className="text-right px-4 py-2.5">Reported Deal</th>
                  <th className="text-left px-4 py-2.5">Status</th>
                  <th className="text-right px-5 py-2.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentApprovalsQueue.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F4F9FD]/60">
                    <td className="px-5 py-3 font-bold text-heading">{p.title}</td>
                    <td className="px-4 py-3 text-body">{p.employeeName}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{p.serviceCategory}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-heading">
                      {formatMoney(p.dealAmount, p.dealCurrency)}
                    </td>
                    <td className="px-4 py-3"><StatusTag label={p.status} /></td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        to="/admin/employee-projects"
                        className="text-xs font-bold text-[#0284C7] hover:underline"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        <div className="min-w-0 bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5">
          <h3 className="font-krisha text-xl text-heading tracking-wide">Monthly Approved Revenue</h3>
          <p className="text-xs text-slate-500 mb-4">6-month trend in {displayCurrency} from approved deals</p>
          <div className="h-56 sm:h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} width={46} />
                <Tooltip formatter={(val: number) => formatMoney(val, displayCurrency)} />
                <Line type="monotone" dataKey="revenue" name="Approved Revenue" stroke="#0284C7" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="min-w-0 bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5">
          <h3 className="font-krisha text-xl text-heading tracking-wide">Project Completion Trends</h3>
          <p className="text-xs text-slate-500 mb-4">Deals activity vs completed deliveries per month</p>
          <div className="h-56 sm:h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} width={36} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="deals" name="Deals Active" fill="#0EA5E9" radius={[6, 6, 0, 0]} />
                <Bar dataKey="completed" name="Completed" fill="#075985" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="min-w-0 bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5">
          <h3 className="font-krisha text-xl text-heading tracking-wide">Service-Wise Revenue Breakdown</h3>
          <p className="text-xs text-slate-500 mb-4">Approved revenue distributed across Floraxen Labs services</p>
          {serviceBreakdown.length === 0 ? (
            <div className="h-56 sm:h-64 flex items-center justify-center text-sm text-slate-400">
              No approved service revenue recorded yet.
            </div>
          ) : (
            <div className="h-56 sm:h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={serviceBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius="74%" innerRadius="40%">
                    {serviceBreakdown.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: number) => formatMoney(val, displayCurrency)} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="min-w-0 bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5">
          <h3 className="font-krisha text-xl text-heading tracking-wide">Monthly Business Growth (%)</h3>
          <p className="text-xs text-slate-500 mb-4">Month-over-month approved revenue change</p>
          <div className="h-56 sm:h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} unit="%" width={44} />
                <Tooltip formatter={(val: number) => `${val}%`} />
                <Area type="monotone" dataKey="growthPct" name="Growth %" stroke="#075985" fill="#E0F2FE" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="min-w-0 bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5">
          <h3 className="font-krisha text-xl text-heading tracking-wide">Employee Performance Comparison</h3>
          <p className="text-xs text-slate-500 mb-4">Approved revenue ({displayCurrency}) alongside tasks completed</p>
          {employeePerf.length === 0 ? (
            <div className="h-56 sm:h-64 flex items-center justify-center text-sm text-slate-400">
              Add employees to view live comparison metrics.
            </div>
          ) : (
            <div className="h-56 sm:h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={employeePerf}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} width={46} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="revenue" name={`Revenue (${displayCurrency})`} fill="#0284C7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="min-w-0 bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="min-w-0">
              <h3 className="font-krisha text-xl text-heading tracking-wide">Employee Activity Overview</h3>
              <p className="text-xs text-slate-500">Completed tasks and logged attendance days</p>
            </div>
            <CalendarClock className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
          </div>
          {employeePerf.length === 0 ? (
            <div className="h-56 sm:h-64 flex items-center justify-center text-sm text-slate-400">
              Activity populates once employees log attendance and complete tasks.
            </div>
          ) : (
            <div className="h-56 sm:h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={employeePerf}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} width={36} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="tasksDone" name="Tasks Completed" fill="#16A34A" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="attendanceDays" name="Attendance Days" fill="#0EA5E9" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
