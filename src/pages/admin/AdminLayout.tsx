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
  ArrowRight,
  Loader2,
  DollarSign,
  FolderKanban,
} from 'lucide-react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, isAuthorizedAdminUser, OperationType, handleFirestoreError } from '@/lib/firebase';
import Logo from '@/components/Logo';
import Seo from '@/components/Seo';

const navItems = [
  { name: 'Overview', href: '/admin', icon: LayoutDashboard, exact: true },
  { name: 'Projects Management', href: '/admin/projects', icon: FolderKanban },
  { name: 'Pricing Editor', href: '/admin/pricing', icon: DollarSign },
  { name: 'Pages & Builder', href: '/admin/pages', icon: FileText },
  { name: 'Visual Editor', href: '/admin/editor/home', icon: Paintbrush, matchPrefix: '/admin/editor' },
  { name: 'Media Library', href: '/admin/media', icon: ImageIcon },
  { name: 'Global Design', href: '/admin/design', icon: Palette },
  { name: 'SEO Manager', href: '/admin/seo', icon: Search },
  { name: 'Leads & Audits', href: '/admin/leads', icon: Users },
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
      <div className="min-h-screen flex items-center justify-center bg-[#F4F9FD] text-heading font-semibold text-sm">
        <Loader2 className="w-5 h-5 animate-spin mr-2 text-[#0284C7]" />
        Loading Floraxen Studio...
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

  const activeNav = navItems.find(isNavItemActive) || navItems[0];

  if (isEditorRoute) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Seo title="Visual Editor | Floraxen Labs" description="Floraxen Labs Puck Visual Editor." path={location.pathname} noindex />
        <Outlet context={{ user }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F9FD] flex flex-col md:flex-row font-sans">
      <Seo title="Admin Studio | Floraxen Labs" description="Floraxen Labs admin workspace." path="/admin" noindex />

      {/* Mobile Header matching real website Ocean Cobalt bar */}
      <header className="md:hidden bg-gradient-to-r from-[#0369A1] via-[#0284C7] to-[#0EA5E9] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <Link to="/admin" className="flex items-center shrink-0" aria-label="Floraxen Studio Overview">
          <Logo className="w-8 h-8" light />
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close admin navigation' : 'Open admin navigation'}
          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {mobileMenuOpen && (
        <nav aria-label="Mobile admin navigation" className="md:hidden bg-white border-b border-slate-200 p-3.5 space-y-1 shadow-md">
          {navItems.map((item) => {
            const isActive = isNavItemActive(item);
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm transition-colors ${
                  isActive
                    ? 'bg-[#0284C7] text-white font-bold shadow-xs'
                    : 'text-body hover:bg-[#F4F9FD] hover:text-heading font-medium'
                }`}
              >
                <item.icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#CEFB3D]' : ''}`} aria-hidden="true" />
                <span>{item.name}</span>
              </Link>
            );
          })}
          <div className="pt-2 mt-2 border-t border-slate-200 flex items-center justify-between gap-2">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#F4F9FD] border border-slate-200 text-xs font-bold text-heading"
            >
              <span>View Live Site</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-red-50 text-red-700 text-xs font-bold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </nav>
      )}

      {/* Desktop Sidebar styled with Floraxen Sky Cobalt & Pure White Bento Chrome */}
      <aside className="w-68 bg-white border-r border-slate-200/90 hidden md:flex md:flex-col shrink-0">
        <div className="bg-gradient-to-br from-[#0369A1] via-[#0284C7] to-[#0EA5E9] px-5 py-5 text-white">
          <Link to="/admin" className="flex items-center">
            <Logo className="w-8 h-8" light />
          </Link>
          <p className="mt-2.5 text-[11px] font-bold tracking-wide text-sky-100/90">
            Visual Website Studio
          </p>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 p-3.5 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = isNavItemActive(item);
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm transition-all whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#0284C7] text-white font-bold shadow-[0_6px_18px_rgba(2,132,199,0.22)]'
                    : 'text-body hover:bg-[#F4F9FD] hover:text-heading font-semibold'
                }`}
              >
                <item.icon
                  className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#CEFB3D]' : 'text-[#0284C7]'}`}
                  aria-hidden="true"
                />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200/80 space-y-3">
          <div className="px-3.5 py-2.5 rounded-2xl bg-[#F4F9FD] border border-sky-200/60">
            <p className="text-[11px] font-bold text-[#0284C7]">Owner Session</p>
            <p className="text-xs font-semibold text-heading truncate mt-0.5">{user.email}</p>
          </div>
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-4 py-2.5 rounded-full border border-slate-200 bg-white hover:border-[#0284C7] text-xs font-bold text-heading transition-colors"
          >
            <span>View Live Site</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-2.5 px-4 py-2.5 rounded-full w-full text-left text-xs font-bold text-red-700 bg-red-50/70 hover:bg-red-100 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area with Website-Matched Top Bar */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="hidden md:flex items-center justify-between gap-6 bg-white border-b border-slate-200/90 px-8 py-3.5 sticky top-0 z-20">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <Link to="/admin" className="font-bold text-slate-500 hover:text-[#0284C7] transition-colors whitespace-nowrap">
              Floraxen Labs
            </Link>
            <span className="text-slate-400" aria-hidden="true">/</span>
            <span className="font-krisha text-xl text-heading tracking-wide truncate">
              {activeNav.name}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 bg-white hover:border-[#0284C7] text-xs font-bold text-heading transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <span>Live Site</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
            </Link>
            <Link
              to="/admin/editor/home"
              className="inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-4 pr-1.5 py-1.5 rounded-full text-xs font-extrabold shadow-sm hover:-translate-y-0.5 transition-all whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <span>Visual Editor</span>
              <span className="w-7 h-7 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center">
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
            <Outlet context={{ user }} />
          </div>
        </main>
      </div>
    </div>
  );
}
