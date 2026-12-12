import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Database, ExternalLink, Activity, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { ALLOWED_ADMIN_EMAILS, auth, db, storage } from '@/lib/firebase';
import { ensureCmsInitialized, subscribeAdminLogs, type AdminLogRecord } from '@/lib/cmsService';

type LogFilter = 'all' | 'publish' | 'pages' | 'settings';

export default function Settings() {
  const currentUser = auth?.currentUser;
  const [logs, setLogs] = useState<AdminLogRecord[]>([]);
  const [logFilter, setLogFilter] = useState<LogFilter>('all');
  const [syncing, setSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState('');
  const [syncError, setSyncError] = useState('');
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeAdminLogs(setLogs);
    return () => {
      unsubscribe();
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const filteredLogs = useMemo(() => {
    if (logFilter === 'all') return logs;
    if (logFilter === 'publish') {
      return logs.filter((l) => l.action.includes('publish') || l.action.includes('restore'));
    }
    if (logFilter === 'pages') {
      return logs.filter((l) =>
        ['create_page', 'duplicate_page', 'delete_page', 'reset_page', 'unpublish_page', 'rename_page'].includes(
          l.action
        )
      );
    }
    return logs.filter((l) => ['update_settings', 'update_seo', 'update_pricing'].includes(l.action));
  }, [logs, logFilter]);

  const handleSyncCms = async () => {
    setSyncing(true);
    setSyncNotice('');
    setSyncError('');
    try {
      await ensureCmsInitialized();
      setSyncNotice('All built-in system pages and global CMS settings are synced cleanly.');
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      noticeTimerRef.current = window.setTimeout(() => {
        setSyncNotice('');
        noticeTimerRef.current = null;
      }, 3500);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to sync CMS pages.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.9] tracking-tight">
            Settings &amp;{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
              activity log
            </span>
          </h1>
          <p className="text-sm text-body mt-2">
            Equal co-owner Google authentication allowlist, Firebase services, and immutable edit/publish history.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSyncCms}
          disabled={syncing}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold shadow-xs disabled:opacity-50 cursor-pointer shrink-0 min-h-[42px]"
        >
          <RefreshCw className={`w-4 h-4 text-[#075985] ${syncing ? 'animate-spin' : ''}`} />
          <span>{syncing ? 'Syncing Pages...' : 'Sync Built-in CMS Pages'}</span>
        </button>
      </div>

      {syncNotice && (
        <div className="flex items-center gap-2 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{syncNotice}</span>
        </div>
      )}

      {syncError && (
        <div role="alert" className="flex items-start gap-2 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{syncError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-krisha text-2xl text-heading tracking-wide">Google Co-Owner Access</h2>
          </div>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4 py-2 border-b border-slate-200/75">
              <dt className="text-body">Signed-In Owner</dt>
              <dd className="font-bold text-heading">{currentUser?.email || 'Not signed in'}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2 border-b border-slate-200/75">
              <dt className="text-body">Verification</dt>
              <dd className="font-bold text-emerald-700">
                {currentUser?.emailVerified ? 'Verified Google Account' : 'Unverified'}
              </dd>
            </div>
            <div className="py-2">
              <dt className="text-body mb-2 font-medium">Authorized Co-Owners (Equal Full Permissions)</dt>
              <dd className="space-y-1.5">
                {ALLOWED_ADMIN_EMAILS.map((email) => (
                  <div
                    key={email}
                    className="flex items-center justify-between font-mono text-xs px-3.5 py-2 rounded-2xl bg-[#F4F9FD] border border-sky-200/70 text-heading"
                  >
                    <span>{email}</span>
                    <span className="font-sans font-bold text-[#0284C7] text-[11px]">Owner</span>
                  </div>
                ))}
              </dd>
            </div>
          </dl>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-[#075985] text-[#CEFB3D] flex items-center justify-center">
              <Database className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-krisha text-2xl text-heading tracking-wide">Connected Services</h2>
          </div>
          <dl className="space-y-3 text-sm mb-6">
            <div className="flex justify-between gap-4 py-2 border-b border-slate-200/75">
              <dt className="text-body">Firebase Google Auth</dt>
              <dd className={`font-bold ${auth ? 'text-emerald-700' : 'text-amber-700'}`}>
                {auth ? 'Connected' : 'Not configured'}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2 border-b border-slate-200/75">
              <dt className="text-body">Cloud Firestore</dt>
              <dd className={`font-bold ${db ? 'text-emerald-700' : 'text-amber-700'}`}>
                {db ? 'Connected' : 'Not configured'}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-body">Firebase Storage</dt>
              <dd className={`font-bold ${storage ? 'text-emerald-700' : 'text-amber-700'}`}>
                {storage ? 'Connected' : 'Not configured'}
              </dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 text-xs font-bold text-heading hover:border-[#0284C7] transition-colors"
            >
              <span>View Public Site</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
            </Link>
            <Link
              to="/admin/pages"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0284C7] text-white text-xs font-bold hover:bg-[#0369A1] transition-colors"
            >
              <span>Manage Pages</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Immutable Audit Trail */}
      <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#0284C7]" />
            <h2 className="font-krisha text-2xl text-heading tracking-wide">Recent CMS Audit Activity</h2>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F4F9FD] border border-slate-200">
            {([
              { id: 'all', label: 'All' },
              { id: 'publish', label: 'Publishes' },
              { id: 'pages', label: 'Pages' },
              { id: 'settings', label: 'Design & SEO' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLogFilter(tab.id)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  logFilter === tab.id ? 'bg-[#0284C7] text-white' : 'text-body hover:text-heading'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-200/75">
          {filteredLogs.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No CMS audit actions matching this filter yet.</div>
          ) : (
            filteredLogs.map((entry) => {
              const dt = (entry.createdAt as { toDate?: () => Date } | undefined)?.toDate?.();
              return (
                <div key={entry.id} className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <span className="font-bold text-heading">{entry.summary}</span>
                    <span className="ml-2 text-[#0284C7] font-mono">[{entry.action}]</span>
                  </div>
                  <div className="text-slate-500 flex items-center gap-2 tabular-nums">
                    <span>{entry.actorEmail}</span>
                    <span aria-hidden="true">·</span>
                    <span>{dt ? dt.toLocaleString() : 'Just now'}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
