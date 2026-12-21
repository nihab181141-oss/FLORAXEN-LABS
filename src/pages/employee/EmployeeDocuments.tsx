import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { FolderOpen, ExternalLink } from 'lucide-react';
import type { EmployeeOutletContext } from './EmployeeLayout';
import { subscribeEmployeeDocuments } from '@/lib/portalService';
import { formatShortDate } from '@/lib/portalFinance';
import type { PortalDocumentRecord } from '@/types/portal';
import { EmptyState, PortalPageHeader, StatusTag } from '@/components/portal/PortalUi';

export default function EmployeeDocuments() {
  const { employee } = useOutletContext<EmployeeOutletContext>();
  const [docs, setDocs] = useState<PortalDocumentRecord[]>([]);

  useEffect(() => {
    return subscribeEmployeeDocuments(employee.id, setDocs);
  }, [employee.id]);

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Authorized Files"
        title="My"
        accent="documents"
        subtitle="Company policies, training materials, guidelines, and private documents shared specifically with you."
      />

      <div className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100 overflow-hidden">
        {docs.length === 0 ? (
          <EmptyState
            icon={<FolderOpen className="w-6 h-6" />}
            title="No documents shared yet"
            description="Policies, offer letters, contracts, and training guides assigned to you appear here."
          />
        ) : (
          docs.map((d) => (
            <div key={d.id} className="p-5 flex flex-wrap items-center justify-between gap-4 hover:bg-[#F4F9FD]/60">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <StatusTag label={d.category} />
                  <span className="text-[11px] font-semibold text-slate-500">
                    {d.visibility === 'all' ? 'Company-wide' : 'Personal'}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">{formatShortDate(d.createdAt)}</span>
                </div>
                <p className="font-bold text-heading">{d.title}</p>
                {d.description && <p className="text-xs text-body">{d.description}</p>}
              </div>
              <a
                href={d.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open</span>
              </a>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
