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
  Loader2,
  DollarSign,
  FolderKanban,
  Briefcase,
  CheckSquare,
  Wallet,
  CalendarClock,
  FolderOpen,
  BarChart3,
  Bell,
  ShieldCheck,
  Sliders,
  Mail,
  UserPlus,
  Handshake,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  Inbox,
  Kanban,
  FileSpreadsheet,
  Building2,
  Clock,
  NotebookPen,
  TrendingUp,
  Route,
  UserCog,
  Plus,
} from 'lucide-react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  auth,
  db,
  isAuthorizedAdminUser,
  OperationType,
  handleFirestoreError,
} from '@/lib/firebase';
import { subscribeNotificationsForRecipient } from '@/lib/portalService';
import { subscribeJobApplications } from '@/lib/applicationService';
import { subscribeAllAffiliateReferrals } from '@/lib/affiliateService';
import { subscribeCrmFollowUps, subscribeCrmLeads } from '@/lib/crmService';
import Logo from '@/components/Logo';
import Seo from '@/components/Seo';

type BadgeKey =
  | 'notifications'
  | 'applications'
  | 'affiliateReferrals'
  | 'newLeads'
  | 'overdueFollowUps';

interface NavEntry {
  name: string;
  href: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
  matchPrefix?: string;
  badgeKey?: BadgeKey;
}

interface NavGroup {
  id: 'crm' | 'employee' | 'affiliate' | 'cms' | 'global';
  label: string;
  shortLabel: string;
  accentDot: string;
  items: NavEntry[];
}

const navGroups: NavGroup[] = [
  {
    id: 'crm',
    label: '01 · Business & CRM',
    shortLabel: 'Business & CRM',
    accentDot: 'bg-[#0284C7]',
    items: [
      { name: 'Business Overview', href: '/admin/crm', icon: Briefcase, exact: true },
      { name: 'Lead Inbox', href: '/admin/crm/leads', icon: Inbox, badgeKey: 'newLeads' },
      { name: 'Client Conversations', href: '/admin/crm/conversations', icon: MessageSquare },
      { name: 'Lead Pipeline', href: '/admin/crm/pipeline', icon: Kanban },
      { name: 'Quotations & Proposals', href: '/admin/crm/quotations', icon: FileSpreadsheet },
      { name: 'Confirmed Clients', href: '/admin/crm/clients', icon: Building2 },
      { name: 'Client Projects', href: '/admin/crm/projects', icon: FolderKanban },
      { name: 'Revenue & Expenses', href: '/admin/crm/finance', icon: Wallet },
      { name: 'Follow-ups & Reminders', href: '/admin/crm/followups', icon: Clock, badgeKey: 'overdueFollowUps' },
      { name: 'Owner Workspace', href: '/admin/crm/workspace', icon: NotebookPen },
      { name: 'Business Analytics', href: '/admin/crm/analytics', icon: TrendingUp },
    ],
  },
  {
    id: 'employee',
    label: '02 · Employee Management',
    shortLabel: 'Employee Management',
    accentDot: 'bg-emerald-500',
    items: [
      { name: 'Employee Overview', href: '/admin/operations', icon: LayoutDashboard },
      { name: 'Applications', href: '/admin/applications', icon: UserPlus, badgeKey: 'applications' },
      { name: 'Employees', href: '/admin/employees', icon: Users },
      { name: 'Task Management', href: '/admin/tasks', icon: CheckSquare },
      { name: 'Attendance & Leave', href: '/admin/attendance', icon: CalendarClock },
      { name: 'Finance & Payroll', href: '/admin/finance', icon: DollarSign },
      { name: 'Performance', href: '/admin/performance', icon: BarChart3 },
      { name: 'Employee Documents', href: '/admin/documents', icon: FolderOpen },
      { name: 'Team Messages', href: '/admin/team-messages', icon: Mail },
      { name: 'Submitted Projects', href: '/admin/employee-projects', icon: FolderKanban },
      { name: 'Employee Settings', href: '/admin/employee-settings', icon: Sliders },
    ],
  },
  {
    id: 'affiliate',
    label: '03 · Affiliate Management',
    shortLabel: 'Affiliate Management',
    accentDot: 'bg-amber-500',
    items: [
      { name: 'Affiliate Overview', href: '/admin/affiliates', icon: Handshake, exact: true },
      { name: 'Affiliate Accounts', href: '/admin/affiliates/accounts', icon: Users },
      { name: 'Referral Requests', href: '/admin/affiliates/referrals', icon: Briefcase, badgeKey: 'affiliateReferrals' },
      { name: 'Referral Tracking', href: '/admin/affiliates/tracking', icon: Route },
      { name: 'Commission Management', href: '/admin/affiliates/commissions', icon: DollarSign },
      { name: 'Affiliate Payouts', href: '/admin/affiliates/payouts', icon: Wallet },
      { name: 'Program Settings', href: '/admin/affiliates/settings', icon: Sliders },
    ],
  },
  {
    id: 'cms',
    label: '04 · Website CMS',
    shortLabel: 'Website CMS',
    accentDot: 'bg-indigo-500',
    items: [
      { name: 'CMS Overview', href: '/admin', icon: LayoutDashboard, exact: true },
      { name: 'Public Projects', href: '/admin/projects', icon: FolderKanban },
      { name: 'Pages & Builder', href: '/admin/pages', icon: FileText },
      { name: 'Visual Editor', href: '/admin/editor/home', icon: Paintbrush, matchPrefix: '/admin/editor' },
      { name: 'Pricing Editor', href: '/admin/pricing', icon: DollarSign },
      { name: 'Media Library', href: '/admin/media', icon: ImageIcon },
      { name: 'Global Design System', href: '/admin/design', icon: Palette },
      { name: 'SEO Manager', href: '/admin/seo', icon: Search },
      { name: 'Leads & Audits', href: '/admin/leads', icon: Users },
      { name: 'Site Messages', href: '/admin/messages', icon: MessageSquare },
      { name: 'CMS Settings', href: '/admin/settings', icon: Settings },
    ],
  },
  {
    id: 'global',
    label: 'Global Administration',
    shortLabel: 'Global Admin',
    accentDot: 'bg-slate-500',
    items: [
      { name: 'Notifications', href: '/admin/notifications', icon: Bell, badgeKey: 'notifications' },
      { name: 'Audit Logs', href: '/admin/audit-logs', icon: ShieldCheck },
      { name: 'Team & Access Control', href: '/admin/access-control', icon: UserCog },
      { name: 'Portal Settings', href: '/admin/portal-settings', icon: Sliders },
    ],
  },
];

function isNavItemActive(item: NavEntry, pathname: string): boolean {
  if (item.matchPrefix) return pathname.startsWith(item.matchPrefix);
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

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
  const [openGroups, setOpenGroups] = useState<Record<NavGroup['id'], boolean>>(() => {
    try {
      const saved = localStorage.getItem('flx_admin_groups');
      if (saved) return JSON.parse(saved) as Record<NavGroup['id'], boolean>;
    } catch {
      // ignore storage errors
    }
    return { crm: true, employee: true, affiliate: false, cms: false, global: true };
  });

  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [pendingApplications, setPendingApplications] = useState(0);
  const [pendingAffiliateReferrals, setPendingAffiliateReferrals] = useState(0);
  const [newLeadsCount, setNewLeadsCount] = useState(0);
  const [overdueFollowUpsCount, setOverdueFollowUpsCount] = useState(0);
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

  const toggleGroup = (id: NavGroup['id']) => {
    setOpenGroups((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem('flx_admin_groups', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const isEditorRoute = location.pathname.startsWith('/admin/editor');

  useEffect(() => {
    setMobileMenuOpen(false);
    // Ensure the active route's group is expanded
    const matched = navGroups.find((g) => g.items.some((it) => isNavItemActive(it, location.pathname)));
    if (matched) {
      setOpenGroups((prev) => (prev[matched.id] ? prev : { ...prev, [matched.id]: true }));
    }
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
    const todayKey = new Date().toISOString().slice(0, 10);
    const unsub = subscribeNotificationsForRecipient('ADMIN', (items) => {
      setUnreadNotifications(items.filter((i) => !i.isRead).length);
    });
    const unsubApps = subscribeJobApplications((items) => {
      setPendingApplications(items.filter((a) => a.status === 'Pending').length);
    });
    const unsubAffRefs = subscribeAllAffiliateReferrals((items) => {
      setPendingAffiliateReferrals(items.filter((r) => r.status === 'Pending Review').length);
    });
    const unsubLeads = subscribeCrmLeads((items) => {
      setNewLeadsCount(items.filter((l) => l.stage === 'new').length);
    });
    const unsubFollowUps = subscribeCrmFollowUps((items) => {
      setOverdueFollowUpsCount(
        items.filter((f) => f.status === 'open' && f.dueDate && f.dueDate <= todayKey).length
      );
    });
    return () => {
      unsub();
      unsubApps();
      unsubAffRefs();
      unsubLeads();
      unsubFollowUps();
    };
  }, [isAdmin]);

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
    }
  };

  if (loading) {
    return (
      <div className="admin-portal-theme min-h-screen flex items-center justify-center bg-[#F4F9FD] text-slate-900 font-semibold text-sm">
        <Loader2 className="w-5 h-5 animate-spin mr-2 text-[#0284C7]" />
        Loading Floraxen Owner Control Center...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  let activeGroup = navGroups[0];
  let activeNav = navGroups[0].items[0];
  for (const g of navGroups) {
    const found = g.items.find((it) => isNavItemActive(it, location.pathname));
    if (found) {
      activeGroup = g;
      activeNav = found;
      break;
    }
  }

  if (isEditorRoute) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Seo title="Visual Editor | Floraxen Labs" description="Floraxen Labs Visual Editor." path={location.pathname} noindex />
        <Outlet context={{ user }} />
      </div>
    );
  }

  const getBadge = (key?: BadgeKey): number => {
    switch (key) {
      case 'notifications':
        return unreadNotifications;
      case 'applications':
        return pendingApplications;
      case 'affiliateReferrals':
        return pendingAffiliateReferrals;
      case 'newLeads':
        return newLeadsCount;
      case 'overdueFollowUps':
        return overdueFollowUpsCount;
      default:
        return 0;
    }
  };

  const renderNavLink = (item: NavEntry, compact = false) => {
    const isActive = isNavItemActive(item, location.pathname);
    const badgeCount = getBadge(item.badgeKey);
    const isAlertBadge = item.badgeKey === 'overdueFollowUps' && badgeCount > 0;
    return (
      <Link
        key={item.href}
        to={item.href}
        className={`flex items-center justify-between gap-2 px-3 ${compact ? 'py-2.5' : 'py-2'} rounded-lg text-[13px] transition-colors whitespace-nowrap shrink-0 ${
          isActive
            ? 'bg-[#0284C7] text-white font-semibold'
            : 'text-slate-700 hover:bg-[#F4F9FD] hover:text-slate-900 font-medium'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <item.icon
            className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#CEFB3D]' : 'text-slate-500'}`}
            aria-hidden="true"
          />
          <span className="truncate">{item.name}</span>
        </span>
        {badgeCount > 0 && (
          <span
            className={`tabular-nums text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
              isActive
                ? 'bg-[#CEFB3D] text-[#075985]'
                : isAlertBadge
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-sky-50 text-[#075985] border border-sky-200'
            }`}
          >
            {badgeCount}
          </span>
        )}
      </Link>
    );
  };

  const renderGroupList = (compact = false) => (
    <div className="space-y-3">
      {navGroups.map((group, idx) => {
        const isOpen = openGroups[group.id];
        const groupHasActive = group.items.some((it) => isNavItemActive(it, location.pathname));
        return (
          <div
            key={group.id}
            className={idx > 0 ? 'pt-3 border-t border-slate-100' : ''}
          >
            <button
              type="button"
              onClick={() => toggleGroup(group.id)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md hover:bg-slate-50 transition-colors cursor-pointer text-left"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${group.accentDot}`} aria-hidden="true" />
                <span
                  className={`text-[11px] font-bold uppercase tracking-[0.06em] truncate ${
                    groupHasActive ? 'text-[#075985]' : 'text-slate-500'
                  }`}
                >
                  {group.label}
                </span>
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-150 ${
                  isOpen ? 'rotate-0' : '-rotate-90'
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="mt-1 space-y-0.5">
                {group.items.map((item) => renderNavLink(item, compact))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="admin-portal-theme min-h-[100dvh] bg-[#F4F9FD] flex flex-col lg:flex-row font-sans overflow-x-clip">
      <Seo title="Owner Control Center | Floraxen Labs" description="Floraxen Labs Owner Control Center." path={location.pathname} noindex />

      {/* Mobile & Tablet Header */}
      <header className="lg:hidden bg-[#075985] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 border-b border-sky-900/40 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <Link to="/admin/crm" className="flex items-center gap-2.5 shrink-0 min-w-0" aria-label="Floraxen Owner Control Center">
          <Logo className="w-8 h-8" light />
          <span className="text-sm font-bold tracking-tight truncate">Control Center</span>
        </Link>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/admin/notifications"
            aria-label="Notifications"
            className="relative min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifications > 0 && (
              <span className="absolute -top-1 -right-1 tabular-nums text-[10px] font-extrabold bg-[#CEFB3D] text-[#075985] rounded-md px-1 leading-tight">
                {unreadNotifications}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close admin navigation' : 'Open admin navigation'}
            className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile admin navigation"
          className="lg:hidden bg-white border-b border-slate-200 p-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-4 shadow-lg max-h-[calc(100dvh-60px)] overflow-y-auto sticky top-[60px] z-20"
        >
          {renderGroupList(true)}
          <div className="pt-3 border-t border-slate-200 flex items-center gap-2">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#F4F9FD] border border-slate-200 text-xs font-semibold text-slate-900"
            >
              <span>Live Site</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </nav>
      )}

      {/* Desktop Collapsible Sidebar (264px expanded, cleanly hidden when collapsed) */}
      <aside
        aria-hidden={!sidebarOpen}
        className={`bg-white hidden lg:flex lg:flex-col shrink-0 overflow-hidden transition-[width,opacity] duration-200 ease-out sticky top-0 h-[100dvh] ${
          sidebarOpen ? 'w-[264px] opacity-100 border-r border-slate-200' : 'w-0 opacity-0 border-r-0 pointer-events-none'
        }`}
      >
        <div className="w-[264px] flex flex-col flex-1 min-h-0">
          <div className="bg-[#075985] px-4 py-3.5 text-white shrink-0 border-b border-sky-900/40">
            <div className="flex items-center justify-between gap-2">
              <Link to="/admin/crm" className="flex items-center gap-2.5 min-w-0">
                <Logo className="w-8 h-8" light />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white leading-tight truncate">Floraxen Labs</p>
                  <p className="text-[11px] font-medium text-sky-200/90 leading-tight truncate">Owner Control Center</p>
                </div>
              </Link>
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label="Collapse sidebar navigation"
                title="Collapse sidebar"
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
              >
                <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <nav aria-label="Admin navigation" className="flex-1 px-2.5 py-3 overflow-y-auto">
            {renderGroupList(false)}
          </nav>

          <div className="p-3 border-t border-slate-200 space-y-2 shrink-0 bg-white">
            <div className="px-3 py-2 rounded-lg bg-[#F4F9FD] border border-slate-200">
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#075985]">Owner Session</p>
              <p className="text-xs font-semibold text-slate-900 truncate mt-0.5">{user.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:border-[#0284C7] text-xs font-semibold text-slate-900 transition-colors"
              >
                <span>Live Site</span>
                <ExternalLink className="w-3 h-3 text-[#0284C7]" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="hidden lg:flex items-center justify-between gap-4 bg-white border-b border-slate-200 px-6 xl:px-8 py-3 sticky top-0 z-20">
          <div className="flex items-center gap-2.5 text-sm min-w-0">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label="Open sidebar navigation"
                title="Open sidebar"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-[#F4F9FD] hover:border-[#0284C7] text-slate-900 transition-colors cursor-pointer shrink-0 mr-1"
              >
                <PanelLeftOpen className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
              </button>
            )}
            <Link to="/admin/crm" className="font-medium text-slate-500 hover:text-[#0284C7] transition-colors whitespace-nowrap shrink-0">
              {activeGroup.shortLabel}
            </Link>
            <span className="text-slate-300" aria-hidden="true">/</span>
            <span className="font-bold text-slate-900 truncate">
              {activeNav.name}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/admin/notifications"
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 bg-white hover:border-[#0284C7] text-slate-700 transition-colors"
              aria-label="Admin notifications"
            >
              <Bell className="w-4 h-4 text-slate-600" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 tabular-nums text-[10px] font-bold bg-[#0284C7] text-white rounded-md px-1.5 py-0.5 leading-none">
                  {unreadNotifications}
                </span>
              )}
            </Link>
            <Link
              to="/admin/crm/analytics"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:border-[#0284C7] text-xs font-semibold text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              <TrendingUp className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
              <span>Analytics</span>
            </Link>
            <Link
              to="/admin/crm/leads"
              className="inline-flex items-center gap-1.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-[#075985] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Lead Inbox</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 min-w-0 overflow-x-clip">
          <div className="p-4 sm:p-6 lg:p-7 max-w-[1440px] mx-auto w-full min-w-0 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <Outlet context={{ user }} />
          </div>
        </main>
      </div>
    </div>
  );
}
