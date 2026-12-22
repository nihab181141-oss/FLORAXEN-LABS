import { createContext, useContext, useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
  Bell,
  Briefcase,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Plus,
  UserCheck,
  Wallet,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { auth, db } from '@/lib/firebase';
import {
  DEFAULT_AFFILIATE_SETTINGS,
  type AffiliateCommissionRecord,
  type AffiliateCurrency,
  type AffiliateNotificationRecord,
  type AffiliatePayoutRecord,
  type AffiliateRecord,
  type AffiliateReferralRecord,
  type AffiliateSettingsRecord,
} from '@/types/affiliate';
import {
  subscribeAffiliateNotifications,
  subscribeAffiliateSelf,
  subscribeAffiliateSettings,
  subscribeCommissionsForAffiliate,
  subscribePayoutsForAffiliate,
  subscribeReferralsForAffiliate,
} from '@/lib/affiliateService';
import Logo from '@/components/Logo';
import Seo from '@/components/Seo';

interface AffiliatePortalContextValue {
  affiliate: AffiliateRecord;
  settings: AffiliateSettingsRecord;
  referrals: AffiliateReferralRecord[];
  commissions: AffiliateCommissionRecord[];
  payouts: AffiliatePayoutRecord[];
  notifications: AffiliateNotificationRecord[];
  displayCurrency: AffiliateCurrency;
  setDisplayCurrency: (c: AffiliateCurrency) => void;
}

const AffiliatePortalContext = createContext<AffiliatePortalContextValue | null>(null);

export function useAffiliatePortal(): AffiliatePortalContextValue {
  const ctx = useContext(AffiliatePortalContext);
  if (!ctx) {
    throw new Error('useAffiliatePortal must be used within AffiliateLayout');
  }
  return ctx;
}

const navItems = [
  { name: 'Overview', href: '/affiliate/dashboard', icon: LayoutDashboard, exact: true },
  { name: 'My Referrals', href: '/affiliate/dashboard/referrals', icon: Briefcase },
  { name: 'Earnings & Payouts', href: '/affiliate/dashboard/earnings', icon: Wallet },
  { name: 'Notifications', href: '/affiliate/dashboard/notifications', icon: Bell, badge: true },
  { name: 'Account Info', href: '/affiliate/dashboard/account', icon: UserCheck },
];

export default function AffiliateLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [checking, setChecking] = useState(true);
  const [affiliate, setAffiliate] = useState<AffiliateRecord | null>(null);
  const [settings, setSettings] = useState<AffiliateSettingsRecord>({
    ...DEFAULT_AFFILIATE_SETTINGS,
    updatedAt: null,
  });
  const [referrals, setReferrals] = useState<AffiliateReferralRecord[]>([]);
  const [commissions, setCommissions] = useState<AffiliateCommissionRecord[]>([]);
  const [payouts, setPayouts] = useState<AffiliatePayoutRecord[]>([]);
  const [notifications, setNotifications] = useState<AffiliateNotificationRecord[]>([]);
  const [displayCurrency, setDisplayCurrency] = useState<AffiliateCurrency>('BDT');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    try {
      return localStorage.getItem('flx_affiliate_sidebar') !== 'collapsed';
    } catch {
      return true;
    }
  });

  const toggleSidebar = () => {
    setSidebarOpen((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('flx_affiliate_sidebar', next ? 'open' : 'collapsed');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!auth || !db) {
      navigate('/employee/login', { replace: true });
      return;
    }
    const authInstance = auth;
    let active = true;
    const unsubSettings = subscribeAffiliateSettings((data) => {
      if (active) setSettings(data);
    });

    let unsubData: Array<() => void> = [];
    const cleanupData = () => {
      unsubData.forEach((fn) => fn());
      unsubData = [];
    };

    const unsubAuth = onAuthStateChanged(authInstance, (user) => {
      cleanupData();
      if (!active) return;
      if (!user) {
        navigate('/employee/login', { state: { from: { pathname: location.pathname } }, replace: true });
        return;
      }

      const unsubProfile = subscribeAffiliateSelf(
        user.uid,
        (profile) => {
          if (!active) return;
          if (!profile || profile.status !== 'active') {
            signOut(authInstance).finally(() => {
              navigate('/employee/login', { replace: true });
            });
            return;
          }
          setAffiliate(profile);
          setChecking(false);
        },
        () => {
          if (!active) return;
          signOut(authInstance).finally(() => {
            navigate('/employee/login', { replace: true });
          });
        }
      );

      unsubData = [
        unsubProfile,
        subscribeReferralsForAffiliate(user.uid, (rows) => active && setReferrals(rows)),
        subscribeCommissionsForAffiliate(user.uid, (rows) => active && setCommissions(rows)),
        subscribePayoutsForAffiliate(user.uid, (rows) => active && setPayouts(rows)),
        subscribeAffiliateNotifications(user.uid, (rows) => active && setNotifications(rows)),
      ];
    });

    return () => {
      active = false;
      cleanupData();
      unsubAuth();
      unsubSettings();
    };
  }, [location.pathname, navigate]);

  const handleSignOut = async () => {
    if (auth) await signOut(auth);
    navigate('/employee/login', { replace: true });
  };

  if (checking || !affiliate) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F9FD] text-heading font-semibold text-sm">
        <Loader2 className="w-5 h-5 animate-spin mr-2 text-[#0284C7]" />
        Loading Affiliate Dashboard...
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;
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
          active
            ? 'bg-[#0284C7] text-white font-bold shadow-xs'
            : 'text-body hover:bg-[#F4F9FD] hover:text-heading font-semibold'
        }`}
      >
        <span className="flex items-center gap-2.5">
          <item.icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#CEFB3D]' : 'text-[#0284C7]'}`} />
          <span>{item.name}</span>
        </span>
        {item.badge && unreadCount > 0 && (
          <span
            className={`tabular-nums text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${
              active ? 'bg-[#CEFB3D] text-heading' : 'bg-[#0284C7] text-white'
            }`}
          >
            {unreadCount}
          </span>
        )}
      </Link>
    );
  };

  return (
    <AffiliatePortalContext.Provider
      value={{
        affiliate,
        settings,
        referrals,
        commissions,
        payouts,
        notifications,
        displayCurrency,
        setDisplayCurrency,
      }}
    >
      <div className="min-h-[100dvh] bg-[#F4F9FD] flex flex-col lg:flex-row font-sans overflow-x-clip">
        <Seo
          title="Affiliate Partner Dashboard | Floraxen Labs"
          description="Manage client referrals, live project tracking, commissions, and monthly payouts."
          path="/affiliate/dashboard"
          noindex
        />

        {/* Mobile & Tablet Header (Matches AdminLayout & EmployeeLayout) */}
        <header className="lg:hidden bg-gradient-to-r from-[#075985] via-[#0284C7] to-[#0EA5E9] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm pt-[max(0.75rem,env(safe-area-inset-top))]">
          <Link to="/affiliate/dashboard" className="flex items-center min-w-0 shrink-0" aria-label="Affiliate Dashboard">
            <Logo className="w-8 h-8" light />
          </Link>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/affiliate/dashboard/notifications"
              aria-label="Notifications"
              className="relative min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25"
            >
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
          <nav
            aria-label="Mobile affiliate navigation"
            className="lg:hidden bg-white border-b border-slate-200 p-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-1 shadow-md max-h-[calc(100dvh-64px)] overflow-y-auto sticky top-[64px] z-20"
          >
            {navItems.map(renderLink)}
            <div className="pt-2 mt-2 border-t border-slate-200 space-y-2">
              <Link
                to="/affiliate"
                className="w-full flex items-center justify-center px-4 py-2 rounded-xl bg-[#F4F9FD] border border-slate-200 text-heading text-xs font-bold"
              >
                Public Program Page
              </Link>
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
                <Link to="/affiliate/dashboard" className="flex items-center min-w-0">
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
              <p className="mt-2 text-[11px] font-bold text-sky-100/90">Affiliate Partner Portal</p>
            </div>

          <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">{navItems.map(renderLink)}</nav>

          <div className="p-3.5 border-t border-slate-200/80 space-y-2.5 shrink-0">
            <div className="px-3 py-2 rounded-xl bg-[#F4F9FD] border border-sky-200/60">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#0284C7] font-mono">
                {affiliate.affiliateCode}
              </p>
              <p className="text-xs font-bold text-heading truncate">{affiliate.fullName}</p>
              <p className="text-[11px] text-slate-500 truncate">{affiliate.country}</p>
            </div>
            <Link
              to="/affiliate"
              className="w-full flex items-center justify-center px-3 py-2 rounded-xl border border-slate-200 bg-white hover:border-[#0284C7] text-heading text-xs font-bold transition-colors"
            >
              Program Page
            </Link>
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

        {/* Main Content */}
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
              <span className="font-bold text-slate-500">Floraxen Labs</span>
              <span className="text-slate-400">/</span>
              <span className="font-krisha text-xl text-heading tracking-wide truncate">
                {activeNav.name}
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/affiliate/dashboard/referrals?new=1"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold whitespace-nowrap min-h-[40px]"
              >
                <Plus className="w-3.5 h-3.5 text-[#075985]" />
                <span>Bring a New Client</span>
              </Link>
            </div>
          </header>

          <main className="flex-1 min-w-0 overflow-x-clip">
            <div className="p-3.5 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full min-w-0 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </AffiliatePortalContext.Provider>
  );
}
