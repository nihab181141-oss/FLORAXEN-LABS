import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Send,
  Wallet,
  FolderOpen,
  CalendarClock,
  CalendarOff,
  Megaphone,
  Bell,
  Mail,
  User,
  LogOut,
  Menu,
  X,
  Loader2,
  Lock,
  AlertTriangle,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { onAuthStateChanged, signOut, updatePassword, type User as FirebaseUser } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import {
  subscribeEmployeeSelf,
  subscribeNotificationsForRecipient,
  subscribeSystemSettings,
  updateEmployeeDoc,
  writePortalAuditLog,
} from '@/lib/portalService';
import type { EmployeeRecord, SystemSettingsRecord } from '@/types/portal';
import { DEFAULT_SYSTEM_SETTINGS } from '@/types/portal';
import Logo from '@/components/Logo';
import Seo from '@/components/Seo';
import { BTN_PRIMARY, INPUT_CLASS, LABEL_CLASS } from '@/components/portal/PortalUi';

export interface EmployeeOutletContext {
  user: FirebaseUser;
  employee: EmployeeRecord;
  settings: SystemSettingsRecord;
}

const navItems = [
  { name: 'Overview', href: '/employee', icon: LayoutDashboard, exact: true },
  { name: 'My Projects', href: '/employee/projects', icon: FolderKanban },
  { name: 'Submit Work', href: '/employee/submit', icon: Send },
  { name: 'My Tasks', href: '/employee/tasks', icon: CheckSquare },
  { name: 'My Earnings', href: '/employee/earnings', icon: Wallet },
  { name: 'My Documents', href: '/employee/documents', icon: FolderOpen },
  { name: 'Attendance', href: '/employee/attendance', icon: CalendarClock },
  { name: 'Leave Requests', href: '/employee/leave', icon: CalendarOff },
  { name: 'Announcements', href: '/employee/announcements', icon: Megaphone },
  { name: 'Messages', href: '/employee/messages', icon: Mail },
  { name: 'Notifications', href: '/employee/notifications', icon: Bell, badge: true },
  { name: 'My Profile', href: '/employee/profile', icon: User },
];

export default function EmployeeLayout() {
  const [user, setUser] = useState<FirebaseUser | null>(auth?.currentUser || null);
  const [employee, setEmployee] = useState<EmployeeRecord | null>(null);
  const [settings, setSettings] = useState<SystemSettingsRecord>({
    ...DEFAULT_SYSTEM_SETTINGS,
    updatedBy: 'default',
  });
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    try {
      return localStorage.getItem('flx_employee_sidebar') !== 'collapsed';
    } catch {
      return true;
    }
  });
  const [unreadCount, setUnreadCount] = useState(0);

  const toggleSidebar = () => {
    setSidebarOpen((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('flx_employee_sidebar', next ? 'open' : 'collapsed');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Forced first-login password change state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!auth || !db) {
      setLoading(false);
      return;
    }

    const authInstance = auth;
    let empUnsub: (() => void) | undefined;
    let ntfUnsub: (() => void) | undefined;
    let setUnsub: (() => void) | undefined;

    const unsubAuth = onAuthStateChanged(authInstance, (currentUser) => {
      empUnsub?.();
      ntfUnsub?.();
      setUnsub?.();

      if (!currentUser) {
        setUser(null);
        setEmployee(null);
        setLoading(false);
        return;
      }

      setUser(currentUser);
      empUnsub = subscribeEmployeeSelf(currentUser.uid, async (emp, meta) => {
        if (!emp) {
          if (meta?.fromCache) {
            return;
          }
          setEmployee(null);
          setLoading(false);
          return;
        }
        if (emp.status !== 'active') {
          await signOut(authInstance);
          setEmployee(null);
          setLoading(false);
          return;
        }
        setEmployee(emp);
        setLoading(false);
      });

      ntfUnsub = subscribeNotificationsForRecipient(currentUser.uid, (items) => {
        setUnreadCount(items.filter((i) => !i.isRead).length);
      });

      setUnsub = subscribeSystemSettings(setSettings);
    });

    return () => {
      unsubAuth();
      empUnsub?.();
      ntfUnsub?.();
      setUnsub?.();
    };
  }, []);

  const handleSignOut = async () => {
    if (auth) await signOut(auth);
  };

  const handleFirstLoginPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !employee) return;
    setPwError('');
    if (newPassword.length < 8) {
      setPwError('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('Passwords do not match.');
      return;
    }
    setPwSaving(true);
    try {
      await updatePassword(user, newPassword);
      await updateEmployeeDoc(employee.id, { mustChangePassword: false });
      await writePortalAuditLog({
        actorId: user.uid,
        actorEmail: employee.officialEmail,
        actorRole: 'employee',
        action: 'password_changed_first_login',
        entityType: 'employee',
        entityId: employee.id,
        summary: `${employee.fullName} completed mandatory first-login password change.`,
      });
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/requires-recent-login') {
        setPwError('For security, please sign out, sign back in, and update your password immediately.');
      } else {
        setPwError(err instanceof Error ? err.message : 'Unable to update password.');
      }
    } finally {
      setPwSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F9FD] text-heading font-semibold text-sm">
        <Loader2 className="w-5 h-5 animate-spin mr-2 text-[#0284C7]" />
        Loading Employee Workspace...
      </div>
    );
  }

  if (!user || !employee) {
    return <Navigate to="/employee/login" state={{ from: location }} replace />;
  }

  if (employee.mustChangePassword) {
    return (
      <div className="min-h-[100dvh] sky-hero flex items-center justify-center p-3 sm:p-4">
        <Seo title="Set New Password | Floraxen Labs" description="Change temporary password." path="/employee" noindex />
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-2xl space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-krisha text-2xl text-heading">Set Your Private Password</h1>
              <p className="text-xs text-slate-500">Required on first login before entering your workspace.</p>
            </div>
          </div>

          {pwError && (
            <div role="alert" className="flex items-start gap-2 bg-red-50 text-red-700 p-3 rounded-xl text-xs border border-red-200">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{pwError}</span>
            </div>
          )}

          <form onSubmit={handleFirstLoginPasswordChange} className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>New Password (min 8 characters)</label>
              <input
                required
                minLength={8}
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Confirm New Password</label>
              <input
                required
                minLength={8}
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div className="flex items-center justify-between gap-2 pt-2">
              <button type="button" onClick={handleSignOut} className="text-xs font-bold text-slate-500 hover:text-red-600 cursor-pointer">
                Sign Out
              </button>
              <button type="submit" disabled={pwSaving} className={BTN_PRIMARY}>
                {pwSaving ? 'Updating...' : 'Save Password & Enter'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const isNavActive = (item: (typeof navItems)[number]) =>
    item.exact ? location.pathname === item.href : location.pathname.startsWith(item.href);

  const activeNav = navItems.find(isNavActive) || navItems[0];

  const renderLink = (item: (typeof navItems)[number]) => {
    const active = isNavActive(item);
    return (
      <Link
        key={item.href}
        to={item.href}
        className={`flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl text-[13px] transition-colors whitespace-nowrap ${
          active ? 'bg-[#0284C7] text-white font-bold shadow-xs' : 'text-body hover:bg-[#F4F9FD] hover:text-heading font-semibold'
        }`}
      >
        <span className="flex items-center gap-2.5">
          <item.icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#CEFB3D]' : 'text-[#0284C7]'}`} />
          <span>{item.name}</span>
        </span>
        {item.badge && unreadCount > 0 && (
          <span className={`tabular-nums text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${active ? 'bg-[#CEFB3D] text-heading' : 'bg-[#0284C7] text-white'}`}>
            {unreadCount}
          </span>
        )}
      </Link>
    );
  };

  return (
    <div className="min-h-[100dvh] bg-[#F4F9FD] flex flex-col lg:flex-row font-sans overflow-x-clip">
      <Seo title="Employee Workspace | Floraxen Labs" description="Floraxen Labs employee portal." path={location.pathname} noindex />

      {/* Mobile & Tablet Header */}
      <header className="lg:hidden bg-gradient-to-r from-[#075985] via-[#0284C7] to-[#0EA5E9] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm pt-[max(0.75rem,env(safe-area-inset-top))]">
        <Link to="/employee" className="flex items-center min-w-0 shrink-0" aria-label="Employee Workspace">
          <Logo className="w-8 h-8" light />
        </Link>
        <div className="flex items-center gap-2 shrink-0">
          <Link to="/employee/notifications" aria-label="Notifications" className="relative min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25">
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 tabular-nums text-[10px] font-extrabold bg-[#CEFB3D] text-heading rounded-md px-1">
                {unreadCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((p) => !p)}
            aria-expanded={mobileMenuOpen}
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <nav aria-label="Mobile employee navigation" className="lg:hidden bg-white border-b border-slate-200 p-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-1 shadow-md max-h-[calc(100dvh-64px)] overflow-y-auto sticky top-[64px] z-20">
          {navItems.map(renderLink)}
          <div className="pt-2 mt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 text-red-700 text-xs font-bold cursor-pointer min-h-[42px]"
            >
              <LogOut className="w-4 h-4" />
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
          <div className="bg-gradient-to-br from-[#075985] via-[#0284C7] to-[#0EA5E9] px-4 py-4 text-white shrink-0">
            <div className="flex items-center justify-between gap-2">
              <Link to="/employee" className="flex items-center min-w-0">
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
            <p className="mt-2 text-[11px] font-bold text-sky-100/90">Employee Workspace</p>
          </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">{navItems.map(renderLink)}</nav>

        <div className="p-3.5 border-t border-slate-200/80 space-y-2.5 shrink-0">
          <div className="px-3 py-2 rounded-xl bg-[#F4F9FD] border border-sky-200/60">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#0284C7]">{employee.employeeCode}</p>
            <p className="text-xs font-bold text-heading truncate">{employee.fullName}</p>
            <p className="text-[11px] text-slate-500 truncate">{employee.designation}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-red-50/80 hover:bg-red-100 text-red-700 text-xs font-bold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="hidden lg:flex items-center justify-between gap-4 bg-white border-b border-slate-200/90 px-6 xl:px-8 py-3.5 sticky top-0 z-20">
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
            <span className="font-bold text-slate-500">{settings.companyName}</span>
            <span className="text-slate-400">/</span>
            <span className="font-krisha text-xl text-heading tracking-wide truncate">{activeNav.name}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link to="/employee/submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold whitespace-nowrap min-h-[40px]">
              <Send className="w-3.5 h-3.5 text-[#075985]" />
              <span>Submit Work</span>
            </Link>
          </div>
        </header>

        {settings.portalAnnouncement && (
          <div className="bg-[#075985] text-white px-4 sm:px-8 py-2.5 text-xs font-medium flex items-center gap-2">
            <Megaphone className="w-3.5 h-3.5 text-[#CEFB3D] shrink-0" />
            <span className="break-words min-w-0">{settings.portalAnnouncement}</span>
          </div>
        )}

        <main className="flex-1 min-w-0 overflow-x-clip">
          <div className="p-3.5 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full min-w-0 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <Outlet context={{ user, employee, settings } satisfies EmployeeOutletContext} />
          </div>
        </main>
      </div>
    </div>
  );
}
