import { Link } from 'react-router-dom';
import { auth, db } from '@/lib/firebase';
import { ShieldCheck, Database, ExternalLink } from 'lucide-react';

export default function Settings() {
  const currentUser = auth?.currentUser;

  return (
    <div>
      <h1 className="text-3xl font-bold text-heading mb-2">Admin Settings</h1>
      <p className="text-sm text-body mb-8">Account details, backend connectivity status, and quick public links.</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-bold text-heading">Authenticated Operator</h2>
          </div>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4 py-2 border-b border-border">
              <dt className="text-body">Account Email</dt>
              <dd className="font-semibold text-heading">{currentUser?.email || 'Not signed in'}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2 border-b border-border">
              <dt className="text-body">User ID</dt>
              <dd className="font-mono text-xs text-heading truncate max-w-[220px]">{currentUser?.uid || 'Unavailable'}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-body">Role</dt>
              <dd className="font-semibold text-primary">Administrator</dd>
            </div>
          </dl>
        </div>

        <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center">
              <Database className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-bold text-heading">System Connectivity</h2>
          </div>
          <dl className="space-y-3 text-sm mb-6">
            <div className="flex justify-between gap-4 py-2 border-b border-border">
              <dt className="text-body">Firebase Auth</dt>
              <dd className={`font-semibold ${auth ? 'text-accent' : 'text-amber-700'}`}>
                {auth ? 'Connected' : 'Not configured'}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-body">Cloud Firestore</dt>
              <dd className={`font-semibold ${db ? 'text-accent' : 'text-amber-700'}`}>
                {db ? 'Connected' : 'Not configured'}
              </dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border text-sm font-semibold text-heading hover:border-primary/50 hover:text-primary transition-colors"
            >
              View Public Site <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/sitemap"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border text-sm font-semibold text-heading hover:border-primary/50 hover:text-primary transition-colors"
            >
              HTML Sitemap
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
