import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  Paintbrush,
  Image as ImageIcon,
  Palette,
  Search,
  Users,
  MessageSquare,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, isAuthorizedAdminUser, OperationType, handleFirestoreError } from '@/lib/firebase';
import Logo from '@/components/Logo';
import Seo from '@/components/Seo';

const navItems = [
  { name: 'Overview', href: '/admin', icon: LayoutDashboard, exact: true },
  { name: 'Pages & Builder', href: '/admin/pages', icon: FileText },
  { name: 'Visual Editor', href: '/admin/editor/home', icon: Paintbrush, matchPrefix: '/admin/editor' },
  { name: 'Media Library', href: '/admin/media', icon: ImageIcon },
  { name: 'Global Design', href: '/admin/design', icon: Palette },
  { name: 'SEO Manager', href: '/admin/seo', icon: Search },
  { name: 'Leads', href: '/admin/leads', icon: Users },
  { name: 'Messages', href: '/admin/messages', icon: MessageSquare },
  { name: 'Settings & Logs', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout() {
  const [user, setUser] = useState<User | null>(auth?.currentUser || null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isEditorRoute = location.pathname.startsWith('/admin/editor');

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!auth || !db) {
      setLoading(false);
      return;
    }

    const authInstance = auth;
    const dbInstance = db;

    const unsubscribe = onAuthStateChanged(authInstance, async (currentUser) => {
      if (currentUser && isAuthorizedAdminUser(currentUser)) {
        try {
          await setDoc(
            doc(dbInstance, 'users', currentUser.uid),
            {
              email: currentUser.email!.toLowerCase(),
              displayName: currentUser.displayName || currentUser.email!.split('@')[0],
              role: 'admin',
              lastLoginAt: serverTimestamp(),
            },
            { merge: true }
          );
          setUser(currentUser);
          setIsAdmin(true);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `users/${currentUser.uid}`);
        }
      } else {
        if (currentUser) {
          await signOut(authInstance);
        }
        setUser(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface text-body font-medium">
        Checking session...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  const isNavItemActive = (item: (typeof navItems)[number]) => {
    if (item.matchPrefix) return location.pathname.startsWith(item.matchPrefix);
    if (item.exact) return location.pathname === item.href;
    return location.pathname.startsWith(item.href);
  };

  if (isEditorRoute) {
    return (
      <div className="min-h-screen bg-surface flex flex-col">
        <Seo title="Visual Editor | Floraxen Labs" description="Floraxen Labs Puck Visual Editor." path={location.pathname} noindex />
        <Outlet context={{ user }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-secondary/40 flex flex-col md:flex-row">
      <Seo title="Admin | Floraxen Labs" description="Floraxen Labs admin workspace." path="/admin" noindex />

      {/* Mobile Header */}
      <header className="md:hidden bg-surface border-b border-border px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <Link to="/admin" className="flex items-center gap-2">
          <Logo className="w-7 h-7" hideText />
          <span className="font-bold text-lg tracking-tight text-heading">
            Floraxen<span className="text-primary">Studio</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close admin navigation' : 'Open admin navigation'}
          className="p-2 rounded-xl border border-border text-heading hover:bg-surface-secondary transition-colors"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {mobileMenuOpen && (
        <nav aria-label="Mobile admin navigation" className="md:hidden bg-surface border-b border-border p-3 space-y-1">
          {navItems.map((item) => {
            const isActive = isNavItemActive(item);
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                  isActive
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-body hover:bg-surface-secondary hover:text-heading'
                }`}
              >
                <item.icon className="w-5 h-5" aria-hidden="true" />
                {item.name}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-3 px-4 py-3 rounded-xl w-full text-left text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5" aria-hidden="true" />
            Sign Out
          </button>
        </nav>
      )}

      {/* Desktop Sidebar */}
      <aside className="w-64 bg-surface border-r border-border hidden md:flex md:flex-col shrink-0">
        <div className="p-6 border-b border-border">
          <Link to="/admin" className="flex items-center gap-2.5">
            <Logo className="w-8 h-8" hideText />
            <div>
              <span className="font-bold text-lg tracking-tight text-heading block leading-none">
                Floraxen<span className="text-primary">Studio</span>
              </span>
              <span className="text-[11px] font-medium text-muted">Visual CMS</span>
            </div>
          </Link>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 p-3.5 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = isNavItemActive(item);
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-colors ${
                  isActive
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-body hover:bg-surface-secondary hover:text-heading'
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border space-y-3">
          <div className="px-3 py-2 rounded-xl bg-surface-secondary/70 border border-border/60">
            <p className="text-[11px] uppercase tracking-wider font-semibold text-muted">Signed in</p>
            <p className="text-xs font-medium text-heading truncate mt-0.5">{user.email}</p>
          </div>
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold text-body hover:text-heading hover:bg-surface-secondary transition-colors"
          >
            <span>View Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl w-full text-left text-sm text-red-600 hover:bg-red-50 transition-colors font-medium cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-5 sm:p-8 max-w-7xl mx-auto">
          <Outlet context={{ user }} />
        </div>
      </main>
    </div>
  );
}
