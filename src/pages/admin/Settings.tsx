import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Database, ExternalLink, Activity } from 'lucide-react';
import { ALLOWED_ADMIN_EMAILS, auth, db, storage } from '@/lib/firebase';
import { subscribeAdminLogs, type AdminLogRecord } from '@/lib/cmsService';

export default function Settings() {
  const currentUser = auth?.currentUser;
  const [logs, setLogs] = useState<AdminLogRecord[]>([]);

  useEffect(() => {
    return subscribeAdminLogs(setLogs);
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-heading tracking-tight mb-1">Admin Settings & Activity Log</h1>
        <p className="text-sm text-body">
          Authorized Google administrator allowlist, backend services, and immutable edit/publish history.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface rounded-2xl border border-border p-6 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-bold text-heading">Google Allowlist Access</h2>
          </div>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4 py-2 border-b border-border">
              <dt className="text-body">Signed-In Admin</dt>
              <dd className="font-semibold text-heading">{currentUser?.email || 'Not signed in'}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2 border-b border-border">
              <dt className="text-body">Verified Email</dt>
              <dd className="font-semibold text-emerald-700">
                {currentUser?.emailVerified ? 'Verified Google Account' : 'Unverified'}
              </dd>
            </div>
            <div className="py-2">
              <dt className="text-body mb-1.5">Approved Admin Accounts (Equal Permissions)</dt>
              <dd className="space-y-1">
                {ALLOWED_ADMIN_EMAILS.map((email) => (
                  <div key={email} className="font-mono text-xs px-3 py-1.5 rounded-lg bg-surface-secondary border border-border text-heading">
                    {email}
                  </div>
                ))}
              </dd>
            </div>
          </dl>
        </div>

        <div className="bg-surface rounded-2xl border border-border p-6 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center">
              <Database className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-bold text-heading">Firebase Services</h2>
          </div>
          <dl className="space-y-3 text-sm mb-6">
            <div className="flex justify-between gap-4 py-2 border-b border-border">
              <dt className="text-body">Firebase Google Auth</dt>
              <dd className={`font-semibold ${auth ? 'text-emerald-700' : 'text-amber-700'}`}>
                {auth ? 'Connected' : 'Not configured'}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2 border-b border-border">
              <dt className="text-body">Cloud Firestore</dt>
              <dd className={`font-semibold ${db ? 'text-emerald-700' : 'text-amber-700'}`}>
                {db ? 'Connected' : 'Not configured'}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-body">Firebase Storage</dt>
              <dd className={`font-semibold ${storage ? 'text-emerald-700' : 'text-amber-700'}`}>
                {storage ? 'Connected' : 'Not configured'}
              </dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border text-sm font-semibold text-heading hover:border-primary/50 hover:text-primary transition-colors"
            >
              View Public Site <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/admin/pages"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border text-sm font-semibold text-heading hover:border-primary/50 hover:text-primary transition-colors"
            >
              Manage Pages
            </Link>
          </div>
        </div>
      </div>

      {/* Immutable Audit Trail */}
      <div className="bg-surface rounded-2xl border border-border overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-border flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary" />
          <h2 className="text-base font-bold text-heading">Recent CMS Audit Activity</h2>
        </div>

        <div className="divide-y divide-border">
          {logs.length === 0 ? (
            <div className="p-6 text-sm text-muted">No CMS publish or update actions recorded yet.</div>
          ) : (
            logs.map((entry) => {
              const dt = (entry.createdAt as { toDate?: () => Date } | undefined)?.toDate?.();
              return (
                <div key={entry.id} className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-semibold text-heading">{entry.summary}</span>
                    <span className="ml-2 text-muted font-mono">[{entry.action}]</span>
                  </div>
                  <div className="text-muted flex items-center gap-3">
                    <span>{entry.actorEmail}</span>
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
