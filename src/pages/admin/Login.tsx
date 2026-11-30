import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Loader2, ArrowLeft } from 'lucide-react';
import Logo from '@/components/Logo';
import Seo from '@/components/Seo';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/admin';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!auth) {
      setError('Firebase Authentication is not configured in this environment.');
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to login';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-secondary/50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <Seo title="Admin Login | Floraxen Labs" description="Floraxen Labs admin login." path="/admin/login" noindex />
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-6">
          <Link to="/" aria-label="Return to Floraxen Labs homepage">
            <Logo className="w-12 h-12" hideText />
          </Link>
        </div>
        <h1 className="text-center text-3xl font-extrabold text-heading">
          Admin Login
        </h1>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-surface py-8 px-5 shadow-sm rounded-3xl sm:px-10 border border-border">
          <form className="space-y-6" onSubmit={handleLogin}>
            {error && (
              <div role="alert" className="bg-red-50 text-red-700 p-4 rounded-xl text-sm border border-red-200">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-heading">
                Email address
              </label>
              <div className="mt-2">
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-surface-secondary text-heading focus:bg-surface focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-heading">
                Password
              </label>
              <div className="mt-2">
                <input
                  id="admin-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-surface-secondary text-heading focus:bg-surface focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" aria-label="Signing in" /> : 'Sign in'}
              </button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-border text-center">
            <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-body hover:text-primary transition-colors">
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to public website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
