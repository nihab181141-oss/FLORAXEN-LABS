import { useEffect, useState } from 'react';
import { CalendarClock, CheckCircle2, XCircle, Pencil } from 'lucide-react';
import { auth } from '@/lib/firebase';
import {
  correctAttendanceByAdmin,
  createPortalNotification,
  reviewLeaveRequest,
  subscribeAllAttendance,
  subscribeAllLeaveRequests,
  writePortalAuditLog,
} from '@/lib/portalService';
import { formatDateTime } from '@/lib/portalFinance';
import type { AttendanceRecord, AttendanceStatus, LeaveRequestRecord } from '@/types/portal';
import {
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

export default function AttendanceManager() {
  const [tab, setTab] = useState<'attendance' | 'leave'>('attendance');
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequestRecord[]>([]);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [correcting, setCorrecting] = useState<AttendanceRecord | null>(null);
  const [corrStatus, setCorrStatus] = useState<AttendanceStatus>('Present');
  const [corrMinutes, setCorrMinutes] = useState('');
  const [corrNote, setCorrNote] = useState('');
  const [reviewingLeave, setReviewingLeave] = useState<LeaveRequestRecord | null>(null);
  const [leaveComment, setLeaveComment] = useState('');

  useEffect(() => {
    const u1 = subscribeAllAttendance(setAttendance);
    const u2 = subscribeAllLeaveRequests(setLeaves);
    return () => {
      u1();
      u2();
    };
  }, []);

  const openCorrection = (r: AttendanceRecord) => {
    setCorrecting(r);
    setCorrStatus(r.status);
    setCorrMinutes(String(r.totalMinutes ?? 0));
    setCorrNote(r.workNote || '');
  };

  const handleSaveCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    const adminUser = auth?.currentUser;
    if (!correcting || !adminUser?.email) return;
    try {
      await correctAttendanceByAdmin(correcting.id, {
        status: corrStatus,
        totalMinutes: Math.min(1440, Math.max(0, Number(corrMinutes) || 0)),
        workNote: corrNote.trim(),
        correctedBy: adminUser.email.toLowerCase(),
      });
      await writePortalAuditLog({
        actorId: adminUser.uid,
        actorEmail: adminUser.email,
        actorRole: 'admin',
        action: 'attendance_corrected',
        entityType: 'attendance',
        entityId: correcting.id,
        summary: `Corrected attendance for ${correcting.employeeName} (${correcting.dateKey}) to ${corrStatus}.`,
      });
      setCorrecting(null);
      setNotice({ type: 'success', message: 'Attendance record corrected.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to correct record.' });
    }
  };

  const handleLeaveDecision = async (status: 'Approved' | 'Rejected') => {
    const adminUser = auth?.currentUser;
    if (!reviewingLeave || !adminUser?.email) return;
    try {
      await reviewLeaveRequest(reviewingLeave.id, status, leaveComment.trim(), adminUser.email);
      await createPortalNotification({
        recipientId: reviewingLeave.employeeId,
        recipientRole: 'employee',
        title: `Leave Request ${status}`,
        message: `${reviewingLeave.leaveType} leave (${reviewingLeave.startDate} to ${reviewingLeave.endDate}) was ${status.toLowerCase()}.`,
        category: 'leave',
        link: '/employee/leave',
        createdBy: adminUser.uid,
      });
      await writePortalAuditLog({
        actorId: adminUser.uid,
        actorEmail: adminUser.email,
        actorRole: 'admin',
        action: `leave_${status.toLowerCase()}`,
        entityType: 'leaveRequest',
        entityId: reviewingLeave.id,
        summary: `${status} ${reviewingLeave.leaveType} leave for ${reviewingLeave.employeeName}.`,
      });
      setReviewingLeave(null);
      setLeaveComment('');
      setNotice({ type: 'success', message: `Leave request ${status.toLowerCase()}.` });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to review leave request.' });
    }
  };

  const pendingLeaveCount = leaves.filter((l) => l.status === 'Pending').length;

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Time & Availability"
        title="Attendance &"
        accent="leave"
        subtitle="Review daily check-in/out logs (no location tracking) and approve or reject employee leave requests."
      />

      {notice && <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setTab('attendance')}
          className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
            tab === 'attendance' ? 'bg-[#0284C7] text-white' : 'bg-white border border-slate-200 text-body'
          }`}
        >
          Attendance Logs ({attendance.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('leave')}
          className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
            tab === 'leave' ? 'bg-[#0284C7] text-white' : 'bg-white border border-slate-200 text-body'
          }`}
        >
          Leave Requests ({leaves.length}{pendingLeaveCount > 0 ? ` · ${pendingLeaveCount} pending` : ''})
        </button>
      </div>

      {tab === 'attendance' ? (
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
          {attendance.length === 0 ? (
            <EmptyState
              icon={<CalendarClock className="w-6 h-6" />}
              title="No attendance logs yet"
              description="Daily check-in and check-out entries submitted by employees appear here."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F4F9FD] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="text-left px-5 py-3">Date</th>
                    <th className="text-left px-4 py-3">Employee</th>
                    <th className="text-left px-4 py-3">Check In</th>
                    <th className="text-left px-4 py-3">Check Out</th>
                    <th className="text-right px-4 py-3">Duration</th>
                    <th className="text-left px-4 py-3">Status</th>
                    <th className="text-right px-5 py-3">Correct</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attendance.map((r) => (
                    <tr key={r.id} className="hover:bg-[#F4F9FD]/60">
                      <td className="px-5 py-3 font-mono text-xs text-slate-700">{r.dateKey}</td>
                      <td className="px-4 py-3 font-bold text-heading">{r.employeeName}</td>
                      <td className="px-4 py-3 text-xs font-mono text-slate-600">{formatDateTime(r.checkInAt)}</td>
                      <td className="px-4 py-3 text-xs font-mono text-slate-600">{r.checkOutAt ? formatDateTime(r.checkOutAt) : 'Active'}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-xs">
                        {r.totalMinutes ? `${Math.floor(r.totalMinutes / 60)}h ${r.totalMinutes % 60}m` : '—'}
                      </td>
                      <td className="px-4 py-3"><StatusTag label={r.status} /></td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openCorrection(r)}
                          className="p-2 rounded-lg text-slate-500 hover:bg-[#E0F2FE] hover:text-[#0284C7] cursor-pointer"
                          title="Correct Attendance"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
          {leaves.length === 0 ? (
            <EmptyState
              icon={<CalendarClock className="w-6 h-6" />}
              title="No leave requests yet"
              description="Employee leave applications appear here for approval or rejection."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F4F9FD] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="text-left px-5 py-3">Employee</th>
                    <th className="text-left px-4 py-3">Type</th>
                    <th className="text-left px-4 py-3">Dates</th>
                    <th className="text-right px-4 py-3">Days</th>
                    <th className="text-left px-4 py-3">Reason</th>
                    <th className="text-left px-4 py-3">Status</th>
                    <th className="text-right px-5 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {leaves.map((l) => (
                    <tr key={l.id} className="hover:bg-[#F4F9FD]/60">
                      <td className="px-5 py-3 font-bold text-heading">{l.employeeName}</td>
                      <td className="px-4 py-3 text-xs font-semibold text-body">{l.leaveType}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{l.startDate} → {l.endDate}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-xs">{l.daysCount}</td>
                      <td className="px-4 py-3 text-xs text-slate-600 max-w-xs truncate">{l.reason}</td>
                      <td className="px-4 py-3"><StatusTag label={l.status} /></td>
                      <td className="px-5 py-3 text-right">
                        {l.status === 'Pending' && (
                          <button
                            type="button"
                            onClick={() => {
                              setReviewingLeave(l);
                              setLeaveComment('');
                            }}
                            className="text-xs font-bold text-[#0284C7] hover:underline cursor-pointer"
                          >
                            Review
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <PortalModal open={Boolean(correcting)} onClose={() => setCorrecting(null)} title="Correct Attendance Record" size="md">
        <form onSubmit={handleSaveCorrection} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>Status</label>
            <select value={corrStatus} onChange={(e) => setCorrStatus(e.target.value as AttendanceStatus)} className={INPUT_CLASS}>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Half Day">Half Day</option>
              <option value="Absent">Absent</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Total Minutes</label>
            <input type="number" min="0" max="1440" value={corrMinutes} onChange={(e) => setCorrMinutes(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Correction Note</label>
            <textarea rows={2} value={corrNote} onChange={(e) => setCorrNote(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCorrecting(null)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>Save Correction</button>
          </div>
        </form>
      </PortalModal>

      <PortalModal open={Boolean(reviewingLeave)} onClose={() => setReviewingLeave(null)} title="Review Leave Request" size="md">
        {reviewingLeave && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[#F4F9FD] text-sm space-y-1">
              <p className="font-bold text-heading">{reviewingLeave.employeeName} — {reviewingLeave.leaveType}</p>
              <p className="text-xs text-slate-600">{reviewingLeave.startDate} to {reviewingLeave.endDate} ({reviewingLeave.daysCount} day(s))</p>
              <p className="text-xs text-body mt-2">{reviewingLeave.reason}</p>
            </div>
            <div>
              <label className={LABEL_CLASS}>Comment (Optional)</label>
              <textarea rows={2} value={leaveComment} onChange={(e) => setLeaveComment(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => void handleLeaveDecision('Rejected')} className={BTN_DANGER}>
                <XCircle className="w-4 h-4" />
                <span>Reject</span>
              </button>
              <button type="button" onClick={() => void handleLeaveDecision('Approved')} className={BTN_PRIMARY}>
                <CheckCircle2 className="w-4 h-4" />
                <span>Approve</span>
              </button>
            </div>
          </div>
        )}
      </PortalModal>
    </div>
  );
}
