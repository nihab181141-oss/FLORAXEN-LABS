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
  Briefcase,
  CheckSquare,
  Wallet,
  CalendarClock,
  FolderOpen,
  BarChart3,
  Megaphone,
  Bell,
  ShieldCheck,
  Sliders,
  Mail,
  UserPlus,
  Handshake,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, isAuthorizedAdminUser, OperationType, handleFirestoreError } from '@/lib/firebase';
import { subscribeNotificationsForRecipient } from '@/lib/portalService';
import { subscribeJobApplications } from '@/lib/applicationService';
import { subscribeAllAffiliateReferrals } from '@/lib/affiliateService';
import Logo from '@/components/Logo';
import Seo from '@/components/Seo';

interface NavEntry {
  name: string;
  href: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
  matchPrefix?: string;
  badgeKey?: 'notifications' | 'applications' | 'affiliateReferrals';
}

const operationsNav: NavEntry[] = [
  { name: 'Business Overview', href: '/admin/operations', icon: Briefcase },
  { name: 'Applications', href: '/admin/applications', icon: UserPlus, badgeKey: 'applications' },
  { name: 'Employees', href: '/admin/employees', icon: Users },
  { name: 'Client Projects', href: '/admin/employee-projects', icon: FolderKanban },
  { name: 'Tasks', href: '/admin/tasks', icon: CheckSquare },
  { name: 'Finance & Payroll', href: '/admin/finance', icon: Wallet },
  { name: 'Attendance & Leave', href: '/admin/attendance', icon: CalendarClock },
  { name: 'Documents', href: '/admin/documents', icon: FolderOpen },
  { name: 'Performance', href: '/admin/performance', icon: BarChart3 },
  { name: 'Announcements', href: '/admin/announcements', icon: Megaphone },
  { name: 'Team Messages', href: '/admin/team-messages', icon: Mail },
  { name: 'Notifications', href: '/admin/notifications', icon: Bell, badgeKey: 'notifications' },
  { name: 'Audit Logs', href: '/admin/audit-logs', icon: ShieldCheck },
  { name: 'Portal Settings', href: '/admin/portal-settings', icon: Sliders },
];

const cmsNav: NavEntry[] = [
  { name: 'CMS Overview', href: '/admin', icon: LayoutDashboard, exact: true },
  { name: 'Public Projects', href: '/admin/projects', icon: FolderKanban },
  { name: 'Pricing Editor', href: '/admin/pricing', icon: DollarSign },
  { name: 'Pages & Builder', href: '/admin/pages', icon: FileText },
  { name: 'Visual Editor', href: '/admin/editor/home', icon: Paintbrush, matchPrefix: '/admin/editor' },
  { name: 'Media Library', href: '/admin/media', icon: ImageIcon },
  { name: 'Global Design', href: '/admin/design', icon: Palette },
  { name: 'SEO Manager', href: '/admin/seo', icon: Search },
  { name: 'Leads & Audits', href: '/admin/leads', icon: Users },
  { name: 'Site Messages', href: '/admin/messages', icon: MessageSquare },
  { name: 'CMS Settings', href: '/admin/settings', icon: Settings },
];

const affiliateNav: NavEntry[] = [
  { name: 'Affiliate Overview', href: '/admin/affiliates', icon: Handshake, exact: true },
  { name: 'Affiliate Accounts', href: '/admin/affiliates/accounts', icon: Users },
  { name: 'Referral Requests', href: '/admin/affiliates/referrals', icon: Briefcase, badgeKey: 'affiliateReferrals' },
  { name: 'Commissions', href: '/admin/affiliates/commissions', icon: DollarSign },
  { name: 'Affiliate Payouts', href: '/admin/affiliates/payouts', icon: Wallet },
  { name: 'Program Settings', href: '/admin/affiliates/settings', icon: Sliders },
];

const allNavItems = [...operationsNav, ...affiliateNav, ...cmsNav];

export default function AdminLayout() {
  const [user, setUser] = useState<User | null>(auth?.currentUser || null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    try {
      return localStorage.getItem('flx_admin_sidebar') !== 'collapsed';
    } catch {
      return true;
    }
  });
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [pendingApplications, setPendingApplications] = useState(0);
  const [pendingAffiliateReferrals, setPendingAffiliateReferrals] = useState(0);
  const location = useLocation();

  const toggleSidebar = () => {
    setSidebarOpen((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('flx_admin_sidebar', next ? 'open' : 'collapsed');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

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

  useEffect(() => {
    if (!isAdmin || !db) return;
    const unsub = subscribeNotificationsForRecipient('ADMIN', (items) => {
      setUnreadNotifications(items.filter((i) => !i.isRead).length);
    });
    const unsubApps = subscribeJobApplications((items) => {
      setPendingApplications(items.filter((a) => a.status === 'Pending').length);
    });
    const unsubAffRefs = subscribeAllAffiliateReferrals((items) => {
      setPendingAffiliateReferrals(items.filter((r) => r.status === 'Pending Review').length);
    });
    return () => {
      unsub();
      unsubApps();
      unsubAffRefs();
    };
  }, [isAdmin]);

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F9FD] text-heading font-semibold text-sm">
        <Loader2 className="w-5 h-5 animate-spin mr-2 text-[#0284C7]" />
        Loading Floraxen Control Center...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  const isNavItemActive = (item: NavEntry) => {
    if (item.matchPrefix) return location.pathname.startsWith(item.matchPrefix);
    if (item.exact) return location.pathname === item.href;
    return location.pathname.startsWith(item.href);
  };

  const activeNav = allNavItems.find(isNavItemActive) || cmsNav[0];

  if (isEditorRoute) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Seo title="Visual Editor | Floraxen Labs" description="Floraxen Labs Visual Editor." path={location.pathname} noindex />
        <Outlet context={{ user }} />
      </div>
    );
  }

  const renderNavLink = (item: NavEntry, compact = false) => {
    const isActive = isNavItemActive(item);
    const badgeCount =
      item.badgeKey === 'notifications'
        ? unreadNotifications
        : item.badgeKey === 'applications'
          ? pendingApplications
          : item.badgeKey === 'affiliateReferrals'
            ? pendingAffiliateReferrals
            : 0;
    return (
      <Link
        key={item.href}
        to={item.href}
        className={`flex items-center justify-between gap-2 px-3.5 ${compact ? 'py-2.5' : 'py-2'} rounded-xl text-[13px] transition-colors whitespace-nowrap shrink-0 ${
          isActive
            ? 'bg-[#0284C7] text-white font-bold shadow-xs'
            : 'text-body hover:bg-[#F4F9FD] hover:text-heading font-semibold'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <item.icon
            className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#CEFB3D]' : 'text-[#0284C7]'}`}
            aria-hidden="true"
          />
          <span className="truncate">{item.name}</span>
        </span>
        {badgeCount > 0 && (
          <span
            className={`tabular-nums text-[11px] font-extrabold px-1.5 py-0.5 rounded-md ${
              isActive ? 'bg-[#CEFB3D] text-heading' : 'bg-[#0284C7] text-white'
            }`}
          >
            {badgeCount}
          </span>
        )}
      </Link>
    );
  };

  return (
    <div className="min-h-[100dvh] bg-[#F4F9FD] flex flex-col lg:flex-row font-sans overflow-x-clip">
      <Seo title="Owner Control Center | Floraxen Labs" description="Floraxen Labs owner workspace." path={location.pathname} noindex />

      {/* Mobile & Tablet Header */}
      <header className="lg:hidden bg-gradient-to-r from-[#0369A1] via-[#0284C7] to-[#0EA5E9] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm pt-[max(0.75rem,env(safe-area-inset-top))]">
        <Link to="/admin/operations" className="flex items-center shrink-0 min-w-0" aria-label="Floraxen Control Center">
          <Logo className="w-8 h-8" light />
        </Link>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/admin/notifications"
            aria-label="Notifications"
            className="relative min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifications > 0 && (
              <span className="absolute -top-1 -right-1 tabular-nums text-[10px] font-extrabold bg-[#CEFB3D] text-heading rounded-md px-1">
                {unreadNotifications}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close admin navigation' : 'Open admin navigation'}
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <nav aria-label="Mobile admin navigation" className="lg:hidden bg-white border-b border-slate-200 p-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-4 shadow-md max-h-[calc(100dvh-64px)] overflow-y-auto sticky top-[64px] z-20">
          <div>
            <p className="px-3 mb-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
              Business Operations
            </p>
            <div className="space-y-1">{operationsNav.map((item) => renderNavLink(item, true))}</div>
          </div>
          <div>
            <p className="px-3 mb-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
              Affiliate Management
            </p>
            <div className="space-y-1">{affiliateNav.map((item) => renderNavLink(item, true))}</div>
          </div>
          <div>
            <p className="px-3 mb-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
              Website CMS
            </p>
            <div className="space-y-1">{cmsNav.map((item) => renderNavLink(item, true))}</div>
          </div>
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#F4F9FD] border border-slate-200 text-xs font-bold text-heading"
            >
              <span>Live Site</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-50 text-red-700 text-xs font-bold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </nav>
      )}

      {/* Desktop Collapsible Sidebar (Claude-style toggle) */}
      <aside
        aria-hidden={!sidebarOpen}
        className={`bg-white hidden lg:flex lg:flex-col shrink-0 overflow-hidden transition-[width,opacity] duration-200 ease-out ${
          sidebarOpen ? 'w-64 opacity-100 border-r border-slate-200/90' : 'w-0 opacity-0 border-r-0 pointer-events-none'
        }`}
      >
        <div className="w-64 flex flex-col flex-1 min-h-0">
          <div className="bg-gradient-to-br from-[#0369A1] via-[#0284C7] to-[#0EA5E9] px-4 py-4 text-white shrink-0">
            <div className="flex items-center justify-between gap-2">
              <Link to="/admin/operations" className="flex items-center min-w-0">
                <Logo className="w-8 h-8" light />
              </Link>
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label="Collapse sidebar navigation"
                title="Collapse sidebar"
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer shrink-0"
              >
                <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2.5 text-[11px] font-bold tracking-wide text-sky-100/90">
              Owner Control Center
            </p>
          </div>

        <nav aria-label="Admin navigation" className="flex-1 p-3 space-y-5 overflow-y-auto">
          <div>
            <p className="px-3 mb-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
              Business Operations
            </p>
            <div className="space-y-0.5">{operationsNav.map((item) => renderNavLink(item))}</div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <p className="px-3 mb-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
              Affiliate Management
            </p>
            <div className="space-y-0.5">{affiliateNav.map((item) => renderNavLink(item))}</div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <p className="px-3 mb-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
              Website CMS
            </p>
            <div className="space-y-0.5">{cmsNav.map((item) => renderNavLink(item))}</div>
          </div>
        </nav>

        <div className="p-3.5 border-t border-slate-200/80 space-y-2.5 shrink-0">
          <div className="px-3 py-2 rounded-xl bg-[#F4F9FD] border border-sky-200/60">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#0284C7]">Owner Session</p>
            <p className="text-xs font-semibold text-heading truncate mt-0.5">{user.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:border-[#0284C7] text-xs font-bold text-heading transition-colors"
            >
              <span>Site</span>
              <ExternalLink className="w-3 h-3 text-[#0284C7]" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-red-700 bg-red-50/80 hover:bg-red-100 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Out</span>
            </button>
          </div>
        </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="hidden lg:flex items-center justify-between gap-6 bg-white border-b border-slate-200/90 px-6 xl:px-8 py-3.5 sticky top-0 z-20">
          <div className="flex items-center gap-3 text-sm min-w-0">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label="Open sidebar navigation"
                title="Open sidebar"
                className="w-9 h-9 inline-flex items-center justify-center rounded-xl border border-slate-200 bg-[#F4F9FD] hover:bg-sky-50 hover:border-[#0284C7] text-heading transition-colors cursor-pointer shrink-0"
              >
                <PanelLeftOpen className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
              </button>
            )}
            <Link to="/admin/operations" className="font-bold text-slate-500 hover:text-[#0284C7] transition-colors whitespace-nowrap">
              Floraxen Labs
            </Link>
            <span className="text-slate-400" aria-hidden="true">/</span>
            <span className="font-krisha text-xl text-heading tracking-wide truncate">
              {activeNav.name}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/admin/notifications"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 bg-white hover:border-[#0284C7] text-heading transition-colors"
              aria-label="Admin notifications"
            >
              <Bell className="w-4 h-4 text-[#0284C7]" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 tabular-nums text-[10px] font-extrabold bg-[#0284C7] text-white rounded-md px-1.5 py-0.5 leading-none">
                  {unreadNotifications}
                </span>
              )}
            </Link>
            <Link
              to="/admin/employees"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:border-[#0284C7] text-xs font-bold text-heading transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <Users className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
              <span>Team</span>
            </Link>
            <Link
              to="/admin/employee-projects"
              className="inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-3.5 pr-2 py-1.5 rounded-xl text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <span>Approvals</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#075985]" aria-hidden="true" />
            </Link>
          </div>
        </header>

        <main className="flex-1 min-w-0 overflow-x-clip">
          <div className="p-3.5 sm:p-6 lg:p-8 max-w-[1380px] mx-auto w-full min-w-0 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <Outlet context={{ user }} />
          </div>
        </main>
      </div>
    </div>
  );
}
