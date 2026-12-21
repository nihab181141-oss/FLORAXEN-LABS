import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  FolderKanban,
  CheckSquare,
  Wallet,
  CalendarClock,
  ArrowRight,
  Megaphone,
  Send,
} from 'lucide-react';
import type { EmployeeOutletContext } from './EmployeeLayout';
import {
  subscribeEmployeeAttendance,
  subscribeEmployeeCommissions,
  subscribeEmployeeProjects,
  subscribeEmployeeTasks,
  subscribePublishedAnnouncements,
} from '@/lib/portalService';
import { convertCurrency, formatMoney, getTodayDateKey, isApprovedRevenueProject } from '@/lib/portalFinance';
import type {
  AnnouncementRecord,
  AttendanceRecord,
  CommissionRecord,
  PortalProjectRecord,
  PortalTaskRecord,
} from '@/types/portal';
import { KpiMetricTile, PortalPageHeader, StatusTag } from '@/components/portal/PortalUi';

export default function EmployeeOverview() {
  const { employee, settings } = useOutletContext<EmployeeOutletContext>();
  const [projects, setProjects] = useState<PortalProjectRecord[]>([]);
  const [tasks, setTasks] = useState<PortalTaskRecord[]>([]);
  const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);

  useEffect(() => {
    const unsubs = [
      subscribeEmployeeProjects(employee.id, setProjects),
      subscribeEmployeeTasks(employee.id, setTasks),
      subscribeEmployeeCommissions(employee.id, setCommissions),
      subscribeEmployeeAttendance(employee.id, setAttendance),
      subscribePublishedAnnouncements(setAnnouncements),
    ];
    return () => unsubs.forEach((u) => u());
  }, [employee.id]);

  const approvedCount = projects.filter(isApprovedRevenueProject).length;
  const openTasks = tasks.filter((t) => !['Completed', 'Cancelled'].includes(t.status)).length;
  const totalCommission = commissions.reduce(
    (sum, c) => sum + convertCurrency(c.amount, c.currency, employee.salaryCurrency, settings.exchangeRates),
    0
  );
  const todayAtt = attendance.find((a) => a.dateKey === getTodayDateKey());
  const relevantAnnouncements = announcements
    .filter((a) => a.targetAudience === 'all' || a.targetDepartment === employee.department)
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <PortalPageHeader
        eyebrow={`${employee.employeeCode} · ${employee.department}`}
        title="Welcome back,"
        accent={employee.fullName.split(' ')[0]}
        subtitle={`${employee.designation} · Base salary ${formatMoney(employee.monthlySalary, employee.salaryCurrency)} · Default commission ${employee.defaultCommissionRate}%`}
        actions={
          <Link
            to="/employee/submit"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs sm:text-sm font-extrabold"
          >
            <Send className="w-4 h-4 text-[#075985]" />
            <span>Submit Project / Work</span>
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiMetricTile
          tone="blue"
          label="My Approved Projects"
          value={approvedCount}
          sublabel={`${projects.length} total records`}
          icon={<FolderKanban className="w-4 h-4 text-[#CEFB3D]" />}
        />
        <KpiMetricTile
          tone="white"
          label="Open Tasks"
          value={openTasks}
          sublabel={`${tasks.filter((t) => t.status === 'Completed').length} completed`}
          icon={<CheckSquare className="w-4 h-4 text-[#0284C7]" />}
        />
        <KpiMetricTile
          tone="lime"
          label="Total Commissions"
          value={formatMoney(totalCommission, employee.salaryCurrency)}
          sublabel="Approved & paid entries"
          icon={<Wallet className="w-4 h-4 text-[#075985]" />}
        />
        <KpiMetricTile
          tone="navy"
          label="Today's Attendance"
          value={todayAtt ? (todayAtt.checkOutAt ? 'Done' : 'Checked In') : 'Not Yet'}
          sublabel={todayAtt ? `Status: ${todayAtt.status}` : 'Log check-in under Attendance'}
          icon={<CalendarClock className="w-4 h-4 text-[#CEFB3D]" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200/80 flex items-center justify-between">
            <h2 className="font-krisha text-xl text-heading">Recent Tasks</h2>
            <Link to="/employee/tasks" className="text-xs font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {tasks.length === 0 ? (
              <p className="p-6 text-sm text-slate-500 text-center">No tasks assigned right now.</p>
            ) : (
              tasks.slice(0, 5).map((t) => (
                <div key={t.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-heading truncate">{t.title}</p>
                    <p className="text-xs text-slate-500">{t.dueDate ? `Due ${t.dueDate}` : 'No due date'}</p>
                  </div>
                  <StatusTag label={t.status} />
                </div>
              ))
            )}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200/80 flex items-center justify-between">
            <h2 className="font-krisha text-xl text-heading flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[#0284C7]" />
              Announcements
            </h2>
            <Link to="/employee/announcements" className="text-xs font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {relevantAnnouncements.length === 0 ? (
              <p className="p-6 text-sm text-slate-500 text-center">No announcements published yet.</p>
            ) : (
              relevantAnnouncements.map((a) => (
                <div key={a.id} className="px-5 py-3.5 space-y-1">
                  <div className="flex items-center gap-2">
                    <StatusTag label={a.priority} />
                    <span className="font-bold text-sm text-heading truncate">{a.title}</span>
                  </div>
                  <p className="text-xs text-body line-clamp-2">{a.body}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
