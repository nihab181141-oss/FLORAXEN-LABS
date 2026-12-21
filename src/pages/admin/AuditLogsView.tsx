import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { subscribeAuditLogs } from '@/lib/portalService';
import { formatDateTime } from '@/lib/portalFinance';
import type { AuditLogRecord } from '@/types/portal';
import { EmptyState, INPUT_CLASS, PortalPageHeader, StatusTag } from '@/components/portal/PortalUi';

export default function AuditLogsView() {
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    return subscribeAuditLogs(setLogs);
  }, []);

  const filtered = logs.filter((l) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      l.summary.toLowerCase().includes(q) ||
      l.actorEmail.toLowerCase().includes(q) ||
      l.action.toLowerCase().includes(q) ||
      l.entityType.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Tamper-Evident History"
        title="Audit"
        accent="logs"
        subtitle="Immutable chronological record of account changes, project approvals, financial adjustments, and payment confirmations."
      />

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Filter logs by actor, action, entity, or summary..."
        className={`${INPUT_CLASS} max-w-md`}
      />

      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<ShieldCheck className="w-6 h-6" />}
            title="No audit entries yet"
            description="Sensitive portal operations are logged permanently here and cannot be modified or deleted."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F9FD] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="text-left px-5 py-3">Timestamp</th>
                  <th className="text-left px-4 py-3">Actor</th>
                  <th className="text-left px-4 py-3">Action</th>
                  <th className="text-left px-5 py-3">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((l) => (
                  <tr key={l.id} className="hover:bg-[#F4F9FD]/60">
                    <td className="px-5 py-3 font-mono text-xs text-slate-500 whitespace-nowrap">
                      {formatDateTime(l.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-bold text-heading">{l.actorEmail}</p>
                      <StatusTag label={l.actorRole} />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#0284C7] whitespace-nowrap">{l.action}</td>
                    <td className="px-5 py-3 text-xs text-body">{l.summary}</td>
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
