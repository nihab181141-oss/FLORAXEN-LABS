import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CalendarClock, LogIn, LogOut } from 'lucide-react';
import type { EmployeeOutletContext } from './EmployeeLayout';
import { checkInToday, checkOutRecord, subscribeEmployeeAttendance } from '@/lib/portalService';
import { formatDateTime, getTodayDateKey } from '@/lib/portalFinance';
import type { AttendanceRecord } from '@/types/portal';
import {
  BTN_ACCENT,
  BTN_PRIMARY,
  EmptyState,
  INPUT_CLASS,
  PortalNotice,
  PortalPageHeader,
  StatusTag,
} from '@/components/portal/PortalUi';

export default function EmployeeAttendance() {
  const { employee, settings } = useOutletContext<EmployeeOutletContext>();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [workNote, setWorkNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    return subscribeEmployeeAttendance(employee.id, setRecords);
  }, [employee.id]);

  const todayRecord = records.find((r) => r.dateKey === getTodayDateKey());

  const handleCheckIn = async () => {
    setBusy(true);
    setNotice(null);
    try {
      await checkInToday(employee.id, employee.fullName, settings.workStartTime, workNote.trim());
      setWorkNote('');
      setNotice({ type: 'success', message: 'Checked in successfully for today.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to check in.' });
    } finally {
      setBusy(false);
    }
  };

  const handleCheckOut = async () => {
    if (!todayRecord) return;
    setBusy(true);
    setNotice(null);
    try {
      await checkOutRecord(todayRecord, workNote.trim() || undefined);
      setWorkNote('');
      setNotice({ type: 'success', message: 'Checked out successfully. Have a great rest of your day!' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to check out.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Daily Time Log"
        title="My"
        accent="attendance"
        subtitle="Simple check-in and check-out logging with zero location tracking or invasive monitoring."
      />

      {notice && <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 flex-1 max-w-lg">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Today ({getTodayDateKey()}) · Start time {settings.workStartTime}
          </p>
          <p className="font-krisha text-2xl text-heading">
            {todayRecord
              ? todayRecord.checkOutAt
                ? 'Shift Completed'
                : `Checked In at ${formatDateTime(todayRecord.checkInAt)}`
              : 'Ready to Start Your Shift'}
          </p>
          {(!todayRecord || !todayRecord.checkOutAt) && (
            <input
              value={workNote}
              onChange={(e) => setWorkNote(e.target.value)}
              placeholder="Optional daily note (focus area or summary)..."
              className={INPUT_CLASS}
            />
          )}
        </div>
        <div className="shrink-0">
          {!todayRecord ? (
            <button type="button" disabled={busy} onClick={() => void handleCheckIn()} className={BTN_PRIMARY}>
              <LogIn className="w-4 h-4" />
              <span>{busy ? 'Recording...' : 'Check In Now'}</span>
            </button>
          ) : !todayRecord.checkOutAt ? (
            <button type="button" disabled={busy} onClick={() => void handleCheckOut()} className={BTN_ACCENT}>
              <LogOut className="w-4 h-4 text-[#075985]" />
              <span>{busy ? 'Recording...' : 'Check Out'}</span>
            </button>
          ) : (
            <StatusTag label={todayRecord.status} />
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
        {records.length === 0 ? (
          <EmptyState
            icon={<CalendarClock className="w-6 h-6" />}
            title="No attendance history yet"
            description="Your daily check-in and check-out logs appear here automatically."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F9FD] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="text-left px-5 py-3">Date</th>
                  <th className="text-left px-4 py-3">Check In</th>
                  <th className="text-left px-4 py-3">Check Out</th>
                  <th className="text-right px-4 py-3">Duration</th>
                  <th className="text-left px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((r) => (
                  <tr key={r.id}>
                    <td className="px-5 py-3 font-mono text-xs font-bold text-heading">{r.dateKey}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{formatDateTime(r.checkInAt)}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{r.checkOutAt ? formatDateTime(r.checkOutAt) : 'Active'}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-xs">
                      {r.totalMinutes ? `${Math.floor(r.totalMinutes / 60)}h ${r.totalMinutes % 60}m` : '—'}
                    </td>
                    <td className="px-5 py-3"><StatusTag label={r.status} /></td>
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
