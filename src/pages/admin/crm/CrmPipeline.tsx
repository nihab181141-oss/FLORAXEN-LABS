import { useEffect, useMemo, useState } from 'react';
import { Kanban, Table2 } from 'lucide-react';
import { subscribeCrmLeads, updateCrmLead } from '@/lib/crmService';
import { formatMoney } from '@/lib/portalFinance';
import {
  CRM_LEAD_STAGES,
  CRM_STAGE_LABEL,
  type CrmLeadRecord,
  type CrmLeadStage,
} from '@/types/crm';
import { EmptyState, PortalPageHeader, StatusTag } from '@/components/portal/PortalUi';

export default function CrmPipeline() {
  const [leads, setLeads] = useState<CrmLeadRecord[]>([]);
  const [view, setView] = useState<'board' | 'table'>('board');
  const [showClosed, setShowClosed] = useState(false);

  useEffect(() => subscribeCrmLeads(setLeads), []);

  const visibleStages = useMemo(
    () => CRM_LEAD_STAGES.filter((s) => (showClosed ? s.group === 'closed' : s.group !== 'closed')),
    [showClosed]
  );

  const handleStageChange = async (leadId: string, nextStage: CrmLeadStage) => {
    await updateCrmLead(leadId, { stage: nextStage });
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Business & CRM"
        title="Lead"
        accent="Pipeline"
        subtitle="Track every deal from New through Completed, with Lost and Archived stages isolated cleanly."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowClosed((v) => !v)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                showClosed
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#0284C7]'
              }`}
            >
              {showClosed ? 'Viewing Lost / Archived' : 'Show Lost / Archived'}
            </button>
            <div className="inline-flex rounded-lg border border-slate-200 bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => setView('board')}
                className={`px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  view === 'board' ? 'bg-[#0284C7] text-white' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Kanban className="w-3.5 h-3.5" />
                <span>Board</span>
              </button>
              <button
                type="button"
                onClick={() => setView('table')}
                className={`px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  view === 'table' ? 'bg-[#0284C7] text-white' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" />
                <span>Table</span>
              </button>
            </div>
          </div>
        }
      />

      {leads.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl">
          <EmptyState
            icon={<Kanban className="w-6 h-6" />}
            title="Pipeline is empty"
            description="Add or sync leads in Lead Inbox to organize them across deal stages."
          />
        </div>
      ) : view === 'board' ? (
        <div className="overflow-x-auto pb-2">
          <div className="flex gap-3.5 min-w-max">
            {visibleStages.map((stage) => {
              const items = leads.filter((l) => l.stage === stage.key);
              const total = items.reduce((s, l) => s + (Number(l.estimatedValue) || 0), 0);
              return (
                <div
                  key={stage.key}
                  className="w-[260px] bg-slate-50/90 border border-slate-200 rounded-xl flex flex-col shrink-0"
                >
                  <div className="px-3.5 py-2.5 border-b border-slate-200 bg-white rounded-t-xl">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-xs font-bold text-slate-900">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: stage.color }} />
                        <span>{stage.label}</span>
                      </span>
                      <span className="tabular-nums text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                        {items.length}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold tabular-nums text-slate-500 mt-1">
                      {formatMoney(total, 'USD')}
                    </p>
                  </div>
                  <div className="p-2.5 space-y-2.5 min-h-[180px]">
                    {items.length === 0 ? (
                      <p className="text-[11px] text-slate-400 text-center py-8">No deals</p>
                    ) : (
                      items.map((l) => (
                        <div key={l.id} className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">{l.fullName}</p>
                            <p className="text-[11px] text-slate-500 truncate">{l.serviceCategory}</p>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold tabular-nums text-[#075985]">
                              {formatMoney(l.estimatedValue, l.currency)}
                            </span>
                            <StatusTag label={l.priority} />
                          </div>
                          <select
                            aria-label={`Move ${l.fullName} stage`}
                            value={l.stage}
                            onChange={(e) => void handleStageChange(l.id, e.target.value as CrmLeadStage)}
                            className="w-full px-2 py-1.5 rounded-md border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-800"
                          >
                            {CRM_LEAD_STAGES.map((st) => (
                              <option key={st.key} value={st.key}>{st.label}</option>
                            ))}
                          </select>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                <tr>
                  <th className="px-4 py-3">Lead</th>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Current Stage</th>
                  <th className="px-4 py-3">Move To</th>
                  <th className="px-4 py-3 text-right">Est. Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((l) => (
                  <tr key={l.id} className="hover:bg-[#F4F9FD] h-[44px]">
                    <td className="px-4 py-2 font-semibold text-slate-900">{l.fullName}</td>
                    <td className="px-4 py-2 text-slate-600">{l.serviceCategory}</td>
                    <td className="px-4 py-2"><StatusTag label={CRM_STAGE_LABEL[l.stage]} /></td>
                    <td className="px-4 py-2">
                      <select
                        value={l.stage}
                        onChange={(e) => void handleStageChange(l.id, e.target.value as CrmLeadStage)}
                        className="px-2 py-1 rounded-md border border-slate-200 bg-white text-xs font-medium"
                      >
                        {CRM_LEAD_STAGES.map((st) => (
                          <option key={st.key} value={st.key}>{st.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2 text-right font-semibold tabular-nums">
                      {formatMoney(l.estimatedValue, l.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
