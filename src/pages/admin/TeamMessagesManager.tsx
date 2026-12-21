import { useEffect, useMemo, useState } from 'react';
import { Mail, Send } from 'lucide-react';
import { auth } from '@/lib/firebase';
import {
  createPortalNotification,
  markPortalMessageRead,
  sendPortalMessage,
  subscribeAllPortalMessages,
  subscribeEmployees,
} from '@/lib/portalService';
import { formatDateTime } from '@/lib/portalFinance';
import type { EmployeeRecord, PortalMessageRecord } from '@/types/portal';
import {
  BTN_PRIMARY,
  EmptyState,
  INPUT_CLASS,
  InitialsAvatar,
  PortalPageHeader,
} from '@/components/portal/PortalUi';

export default function TeamMessagesManager() {
  const [messages, setMessages] = useState<PortalMessageRecord[]>([]);
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const u1 = subscribeAllPortalMessages(setMessages);
    const u2 = subscribeEmployees(setEmployees);
    return () => {
      u1();
      u2();
    };
  }, []);

  const threads = useMemo(() => {
    const activeList = employees.filter((e) => e.status !== 'archived');
    return activeList.map((emp) => {
      const empMsgs = messages
        .filter((m) => m.employeeId === emp.id)
        .sort((a, b) => (a.createdAt?.toMillis?.() ?? 0) - (b.createdAt?.toMillis?.() ?? 0));
      const unread = empMsgs.filter((m) => m.senderRole === 'employee' && !m.isReadByAdmin).length;
      return { emp, msgs: empMsgs, unread };
    });
  }, [employees, messages]);

  const currentThread = threads.find((t) => t.emp.id === selectedEmpId) || threads[0] || null;

  useEffect(() => {
    if (!currentThread) return;
    currentThread.msgs
      .filter((m) => !m.isReadByAdmin)
      .forEach((m) => {
        void markPortalMessageRead(m.id, 'admin');
      });
  }, [currentThread]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const adminUser = auth?.currentUser;
    if (!currentThread || !adminUser?.email || !replyText.trim()) return;
    setSending(true);
    try {
      await sendPortalMessage({
        employeeId: currentThread.emp.id,
        employeeName: currentThread.emp.fullName,
        senderRole: 'admin',
        senderId: adminUser.uid,
        senderName: adminUser.displayName || 'Management',
        body: replyText.trim(),
        isReadByAdmin: true,
        isReadByEmployee: false,
      });
      await createPortalNotification({
        recipientId: currentThread.emp.id,
        recipientRole: 'employee',
        title: 'New Message from Management',
        message: replyText.trim().slice(0, 120),
        category: 'message',
        link: '/employee/messages',
        createdBy: adminUser.uid,
      });
      setReplyText('');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Private Support Threads"
        title="Team"
        accent="messages"
        subtitle="Confidential 1-on-1 channels strictly isolated between each employee and management."
      />

      {threads.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/90">
          <EmptyState
            icon={<Mail className="w-6 h-6" />}
            title="No team threads yet"
            description="Once employees are added, you can exchange private messages and support updates here."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 min-h-[480px]">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-2 space-y-1 overflow-y-auto max-h-[560px]">
            {threads.map(({ emp, unread, msgs }) => {
              const active = currentThread?.emp.id === emp.id;
              return (
                <button
                  key={emp.id}
                  type="button"
                  onClick={() => setSelectedEmpId(emp.id)}
                  className={`w-full text-left flex items-center justify-between gap-3 p-3 rounded-xl transition-colors cursor-pointer ${
                    active ? 'bg-[#0284C7] text-white' : 'hover:bg-[#F4F9FD] text-heading'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <InitialsAvatar name={emp.fullName} size="sm" dark={active} />
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{emp.fullName}</p>
                      <p className={`text-[11px] truncate ${active ? 'text-sky-100' : 'text-slate-500'}`}>
                        {msgs.length > 0 ? msgs[msgs.length - 1].body : 'No messages yet'}
                      </p>
                    </div>
                  </div>
                  {unread > 0 && (
                    <span className="tabular-nums text-[10px] font-extrabold bg-[#CEFB3D] text-heading px-1.5 py-0.5 rounded-md">
                      {unread}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 flex flex-col overflow-hidden">
            {currentThread && (
              <>
                <div className="px-5 py-3.5 border-b border-slate-200 bg-[#F4F9FD]">
                  <p className="font-bold text-heading">{currentThread.emp.fullName}</p>
                  <p className="text-xs text-slate-500">{currentThread.emp.designation} · {currentThread.emp.officialEmail}</p>
                </div>
                <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[400px]">
                  {currentThread.msgs.length === 0 ? (
                    <p className="text-sm text-slate-400 text-center py-10">Start a private conversation with {currentThread.emp.fullName}.</p>
                  ) : (
                    currentThread.msgs.map((m) => (
                      <div
                        key={m.id}
                        className={`max-w-[82%] p-3.5 rounded-2xl text-sm ${
                          m.senderRole === 'admin'
                            ? 'ml-auto bg-[#0284C7] text-white'
                            : 'bg-[#F4F9FD] border border-slate-200 text-heading'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{m.body}</p>
                        <p className={`text-[10px] mt-1 font-mono ${m.senderRole === 'admin' ? 'text-sky-100' : 'text-slate-400'}`}>
                          {m.senderName} · {formatDateTime(m.createdAt)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={handleSend} className="p-3.5 border-t border-slate-200 flex gap-2">
                  <input
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a private reply..."
                    className={INPUT_CLASS}
                  />
                  <button type="submit" disabled={sending || !replyText.trim()} className={BTN_PRIMARY}>
                    <Send className="w-4 h-4" />
                    <span>Send</span>
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
