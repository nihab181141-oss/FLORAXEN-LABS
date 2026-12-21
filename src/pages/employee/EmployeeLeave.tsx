import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CalendarOff, Plus } from 'lucide-react';
import type { EmployeeOutletContext } from './EmployeeLayout';
import {
  cancelOwnLeaveRequest,
  createPortalNotification,
  submitLeaveRequest,
  subscribeEmployeeLeaveRequests,
} from '@/lib/portalService';
import { calcDaysBetween } from '@/lib/portalFinance';
import type { LeaveRequestRecord, LeaveType } from '@/types/portal';
import {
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

export default function EmployeeLeave() {
  const { user, employee } = useOutletContext<EmployeeOutletContext>();
  const [requests, setRequests] = useState<LeaveRequestRecord[]>([]);
  const [open, setOpen] = useState(false);
  const [leaveType, setLeaveType] = useState<LeaveType>('Casual');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    return subscribeEmployeeLeaveRequests(employee.id, setRequests);
  }, [employee.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 2) return;
    setSaving(true);
    try {
      const daysCount = calcDaysBetween(startDate, endDate);
      await submitLeaveRequest({
        employeeId: employee.id,
        employeeName: employee.fullName,
        leaveType,
        startDate,
        endDate,
        daysCount,
        reason: reason.trim(),
      });
      await createPortalNotification({
        recipientId: 'ADMIN',
        recipientRole: 'admin',
        title: `Leave Request: ${employee.fullName}`,
        message: `${leaveType} leave from ${startDate} to ${endDate} (${daysCount} day(s)).`,
        category: 'leave',
        link: '/admin/attendance',
        createdBy: user.uid,
      });
      setOpen(false);
      setReason('');
      setNotice({ type: 'success', message: 'Leave request submitted for review.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to submit leave request.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Time Off"
        title="Leave"
        accent="requests"
        subtitle="Submit leave applications and track management decisions in real time."
        actions={
          <button type="button" onClick={() => setOpen(true)} className={BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            <span>Request Leave</span>
          </button>
        }
      />

      {notice && <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
        {requests.length === 0 ? (
          <EmptyState
            icon={<CalendarOff className="w-6 h-6" />}
            title="No leave requests submitted"
            description="Apply for annual, sick, casual, emergency, or unpaid leave here."
            action={<button type="button" onClick={() => setOpen(true)} className={BTN_PRIMARY}><Plus className="w-4 h-4" /><span>Request Leave</span></button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F9FD] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="text-left px-5 py-3">Type</th>
                  <th className="text-left px-4 py-3">Dates</th>
                  <th className="text-right px-4 py-3">Days</th>
                  <th className="text-left px-4 py-3">Reason / Feedback</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-right px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((l) => (
                  <tr key={l.id}>
                    <td className="px-5 py-3 font-bold text-heading">{l.leaveType}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{l.startDate} → {l.endDate}</td>
                    <td className="px-4 py-3 text-right font-mono text-xs">{l.daysCount}</td>
                    <td className="px-4 py-3 text-xs text-body">
                      <p>{l.reason}</p>
                      {l.adminComment && <p className="text-slate-500 mt-0.5">Management: {l.adminComment}</p>}
                    </td>
                    <td className="px-4 py-3"><StatusTag label={l.status} /></td>
                    <td className="px-5 py-3 text-right">
                      {l.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => void cancelOwnLeaveRequest(l.id)}
                          className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                        >
                          Cancel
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

      <PortalModal open={open} onClose={() => setOpen(false)} title="Submit Leave Request" size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>Leave Type</label>
            <select value={leaveType} onChange={(e) => setLeaveType(e.target.value as LeaveType)} className={INPUT_CLASS}>
              {(['Annual', 'Sick', 'Casual', 'Emergency', 'Unpaid'] as LeaveType[]).map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>Start Date</label>
              <input required type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>End Date</label>
              <input required type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={INPUT_CLASS} />
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>Reason *</label>
            <textarea required rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" disabled={saving} className={BTN_PRIMARY}>{saving ? 'Submitting...' : 'Submit Request'}</button>
          </div>
        </form>
      </PortalModal>
    </div>
  );
}
