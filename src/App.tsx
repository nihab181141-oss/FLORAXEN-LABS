/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Component, Suspense, lazy, useEffect, type ReactNode } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Layout from './components/layout/Layout';
import CmsRouteWrapper from './components/cms/CmsRouteWrapper';
import { CurrencyProvider } from './context/CurrencyContext';
import { CmsProvider } from './context/CmsContext';
import { PricingProvider } from './context/PricingContext';
import { warmupPublishedProjectsShowcase } from './lib/projectsPrefetch';

const Services = lazy(() => import('./pages/Services'));
const LogoBranding = lazy(() => import('./pages/LogoBranding'));
const SocialMedia = lazy(() => import('./pages/SocialMedia'));
const AiAutomation = lazy(() => import('./pages/AiAutomation'));
const VoiceAgents = lazy(() => import('./pages/VoiceAgents'));
const WebDevelopment = lazy(() => import('./pages/WebDevelopment'));
const ServiceInquiryPage = lazy(() => import('./pages/ServiceInquiryPage'));
const Solutions = lazy(() => import('./pages/Solutions'));
const Industries = lazy(() => import('./pages/Industries'));
const Pricing = lazy(() => import('./pages/Pricing'));
const Portfolio = lazy(() => import('./pages/Portfolio'));
const Projects = lazy(() => import('./pages/Projects'));
const CaseStudy = lazy(() => import('./pages/CaseStudy'));
const BookConsultation = lazy(() => import('./pages/BookConsultation'));
const FreeAudit = lazy(() => import('./pages/FreeAudit'));
const About = lazy(() => import('./pages/About'));
const Founder = lazy(() => import('./pages/Founder'));
const Contact = lazy(() => import('./pages/Contact'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const Careers = lazy(() => import('./pages/Careers'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const Terms = lazy(() => import('./pages/Terms'));
const CookiePolicy = lazy(() => import('./pages/CookiePolicy'));
const Sitemap = lazy(() => import('./pages/Sitemap'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Admin Studio Pages (lazy-loaded so public bundle stays lean)
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const Login = lazy(() => import('./pages/admin/Login'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const ProjectsManager = lazy(() => import('./pages/admin/ProjectsManager'));
const PagesManager = lazy(() => import('./pages/admin/PagesManager'));
const VisualEditor = lazy(() => import('./pages/admin/VisualEditor'));
const MediaManager = lazy(() => import('./pages/admin/MediaManager'));
const DesignControls = lazy(() => import('./pages/admin/DesignControls'));
const PricingManager = lazy(() => import('./pages/admin/PricingManager'));
const SeoManager = lazy(() => import('./pages/admin/SeoManager'));
const Leads = lazy(() => import('./pages/admin/Leads'));
const AdminMessages = lazy(() => import('./pages/admin/Messages'));
const AdminSettings = lazy(() => import('./pages/admin/Settings'));

// Business Operations Portal (Admin)
const PortalOverview = lazy(() => import('./pages/admin/PortalOverview'));
const EmployeesManager = lazy(() => import('./pages/admin/EmployeesManager'));
const EmployeeProjectsManager = lazy(() => import('./pages/admin/EmployeeProjectsManager'));
const TasksManager = lazy(() => import('./pages/admin/TasksManager'));
const FinanceManager = lazy(() => import('./pages/admin/FinanceManager'));
const AttendanceManager = lazy(() => import('./pages/admin/AttendanceManager'));
const DocumentsManager = lazy(() => import('./pages/admin/DocumentsManager'));
const PerformanceAnalytics = lazy(() => import('./pages/admin/PerformanceAnalytics'));
const AnnouncementsManager = lazy(() => import('./pages/admin/AnnouncementsManager'));
const TeamMessagesManager = lazy(() => import('./pages/admin/TeamMessagesManager'));
const NotificationsCenter = lazy(() => import('./pages/admin/NotificationsCenter'));
const AuditLogsView = lazy(() => import('./pages/admin/AuditLogsView'));
const PortalSettings = lazy(() => import('./pages/admin/PortalSettings'));
const ApplicationsManager = lazy(() => import('./pages/admin/ApplicationsManager'));
const ApplyInfo = lazy(() => import('./pages/ApplyInfo'));
const ApplyEmployee = lazy(() => import('./pages/ApplyEmployee'));

// Isolated Employee Workspace
const EmployeeLogin = lazy(() => import('./pages/employee/EmployeeLogin'));
const EmployeeLayout = lazy(() => import('./pages/employee/EmployeeLayout'));
const EmployeeOverview = lazy(() => import('./pages/employee/EmployeeOverview'));
const EmployeeProjects = lazy(() => import('./pages/employee/EmployeeProjects'));
const EmployeeTasks = lazy(() => import('./pages/employee/EmployeeTasks'));
const EmployeeEarnings = lazy(() => import('./pages/employee/EmployeeEarnings'));
const EmployeeDocuments = lazy(() => import('./pages/employee/EmployeeDocuments'));
const EmployeeAttendance = lazy(() => import('./pages/employee/EmployeeAttendance'));
const EmployeeLeave = lazy(() => import('./pages/employee/EmployeeLeave'));
const EmployeeAnnouncements = lazy(() => import('./pages/employee/EmployeeComms').then((m) => ({ default: m.EmployeeAnnouncements })));
const EmployeeMessages = lazy(() => import('./pages/employee/EmployeeComms').then((m) => ({ default: m.EmployeeMessages })));
const EmployeeNotifications = lazy(() => import('./pages/employee/EmployeeComms').then((m) => ({ default: m.EmployeeNotifications })));
const EmployeeProfile = lazy(() => import('./pages/employee/EmployeeProfile'));

// Global Client Referral & Affiliate Program
const AffiliateProgram = lazy(() => import('./pages/AffiliateProgram'));
const AffiliateRegister = lazy(() => import('./pages/AffiliateRegister'));
const AffiliateLayout = lazy(() => import('./pages/affiliate/AffiliateLayout'));
const AffiliateOverview = lazy(() => import('./pages/affiliate/AffiliateOverview'));
const AffiliateReferrals = lazy(() => import('./pages/affiliate/AffiliateReferrals'));
const AffiliateEarnings = lazy(() => import('./pages/affiliate/AffiliateEarnings'));
const AffiliateNotifications = lazy(() => import('./pages/affiliate/AffiliateNotifications'));
const AffiliateAccount = lazy(() => import('./pages/affiliate/AffiliateAccount'));

// Admin Affiliate Management Suite
const AffiliateOverviewAdmin = lazy(() => import('./pages/admin/affiliates/AffiliateOverviewAdmin'));
const AffiliateAccountsAdmin = lazy(() => import('./pages/admin/affiliates/AffiliateAccountsAdmin'));
const AffiliateReferralsAdmin = lazy(() => import('./pages/admin/affiliates/AffiliateReferralsAdmin'));
const AffiliateTrackingAdmin = lazy(() => import('./pages/admin/affiliates/AffiliateTrackingAdmin'));
const AffiliateCommissionsAdmin = lazy(() => import('./pages/admin/affiliates/AffiliateCommissionsAdmin'));
const AffiliatePayoutsAdmin = lazy(() => import('./pages/admin/affiliates/AffiliatePayoutsAdmin'));
const AffiliateSettingsAdmin = lazy(() => import('./pages/admin/affiliates/AffiliateSettingsAdmin'));

// Module 01 — Business & CRM Suite (Owner-Only)
const CrmOverview = lazy(() => import('./pages/admin/crm/CrmOverview'));
const CrmLeadInbox = lazy(() => import('./pages/admin/crm/CrmLeadInbox'));
const CrmConversations = lazy(() => import('./pages/admin/crm/CrmConversations'));
const CrmPipeline = lazy(() => import('./pages/admin/crm/CrmPipeline'));
const CrmQuotations = lazy(() => import('./pages/admin/crm/CrmQuotations'));
const CrmClients = lazy(() => import('./pages/admin/crm/CrmClients'));
const CrmProjects = lazy(() => import('./pages/admin/crm/CrmProjects'));
const CrmFinance = lazy(() => import('./pages/admin/crm/CrmFinance'));
const CrmFollowUps = lazy(() => import('./pages/admin/crm/CrmFollowUps'));
const CrmWorkspace = lazy(() => import('./pages/admin/crm/CrmWorkspace'));
const CrmAnalytics = lazy(() => import('./pages/admin/crm/CrmAnalytics'));
const EmployeeSettings = lazy(() => import('./pages/admin/EmployeeSettings'));
const TeamAccessControl = lazy(() => import('./pages/admin/TeamAccessControl'));

class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('AppErrorBoundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFFFFF] text-[#000000] flex items-center justify-center p-6 text-center">
          <div className="max-w-md rounded-3xl border border-slate-200 p-8 bg-[#F4F9FD]">
            <h1 className="font-sugo text-4xl font-black uppercase mb-2">Something went wrong</h1>
            <p className="text-sm text-slate-600 mb-6">
              Please reload the page to load the latest version of Floraxen Labs.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-full bg-[#0284C7] text-white text-sm font-bold cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function RouteFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );
}

export default function App() {
  useEffect(() => {
    const runWarmup = () => {
      try {
        warmupPublishedProjectsShowcase();
      } catch {
        // Ignore warmup failures so initial render is never impacted
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(runWarmup, {
        timeout: 1200,
      });
      return () => {
        win.cancelIdleCallback?.(idleId);
      };
    }

    const timerId = window.setTimeout(runWarmup, 500);
    return () => window.clearTimeout(timerId);
  }, []);

  return (
    <AppErrorBoundary>
      <HelmetProvider>
        <CurrencyProvider>
          <CmsProvider>
            <PricingProvider>
              <BrowserRouter>
                <Suspense fallback={<RouteFallback />}>
                  <Routes>
                    {/* Public Routes with Live CMS Override Support */}
                    <Route element={<Layout />}>
                      <Route path="/" element={<CmsRouteWrapper slug="/" fallback={<Home />} />} />
                      <Route path="/logo-branding" element={<CmsRouteWrapper slug="/logo-branding" fallback={<LogoBranding />} />} />
                      <Route path="/logo-branding/inquire" element={<ServiceInquiryPage service="logo-branding" />} />
                      <Route path="/social-media" element={<CmsRouteWrapper slug="/social-media" fallback={<SocialMedia />} />} />
                      <Route path="/social-media/inquire" element={<ServiceInquiryPage service="social-media" />} />
                      <Route path="/ai-automation" element={<CmsRouteWrapper slug="/ai-automation" fallback={<AiAutomation />} />} />
                      <Route path="/ai-automation/inquire" element={<ServiceInquiryPage service="ai-automation" />} />
                      <Route path="/voice-agents" element={<CmsRouteWrapper slug="/voice-agents" fallback={<VoiceAgents />} />} />
                      <Route path="/voice-agents/inquire" element={<ServiceInquiryPage service="voice-agents" />} />
                      <Route path="/web-development" element={<CmsRouteWrapper slug="/web-development" fallback={<WebDevelopment />} />} />
                      <Route path="/web-development/inquire" element={<ServiceInquiryPage service="web-development" />} />
                      <Route path="/services" element={<CmsRouteWrapper slug="/services" fallback={<Services />} />} />
                      <Route path="/solutions" element={<CmsRouteWrapper slug="/solutions" fallback={<Solutions />} />} />
                      <Route path="/industries" element={<CmsRouteWrapper slug="/industries" fallback={<Industries />} />} />
                      <Route path="/pricing" element={<CmsRouteWrapper slug="/pricing" fallback={<Pricing />} />} />
                      <Route path="/portfolio" element={<CmsRouteWrapper slug="/portfolio" fallback={<Portfolio />} />} />
                      <Route path="/projects" element={<CmsRouteWrapper slug="/projects" fallback={<Projects />} />} />
                      <Route path="/case-study/:id" element={<CaseStudy />} />
                      <Route path="/book" element={<CmsRouteWrapper slug="/book" fallback={<BookConsultation />} />} />
                      <Route path="/audit" element={<CmsRouteWrapper slug="/audit" fallback={<FreeAudit />} />} />
                      <Route path="/about" element={<CmsRouteWrapper slug="/about" fallback={<About />} />} />
                      <Route path="/founder" element={<CmsRouteWrapper slug="/founder" fallback={<Founder />} />} />
                      <Route path="/contact" element={<CmsRouteWrapper slug="/contact" fallback={<Contact />} />} />
                      <Route path="/blog" element={<Blog />} />
                      <Route path="/blog/:slug" element={<BlogPost />} />
                      <Route path="/careers" element={<Careers />} />
                      <Route path="/apply" element={<ApplyInfo />} />
                      <Route path="/apply/form" element={<ApplyEmployee />} />
                      <Route path="/affiliate" element={<AffiliateProgram />} />
                      <Route path="/sitemap" element={<Sitemap />} />
                      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                      <Route path="/terms" element={<Terms />} />
                      <Route path="/cookie-policy" element={<CookiePolicy />} />
                      {/* Custom CMS pages resolve before 404 */}
                      <Route path="*" element={<CmsRouteWrapper fallback={<NotFound />} />} />
                    </Route>

                    {/* Standalone Instant Affiliate Registration Route */}
                    <Route path="/affiliate/register" element={<AffiliateRegister />} />

                    {/* Protected Admin Routes */}
                    <Route path="/admin/login" element={<Login />} />
                    <Route path="/admin" element={<AdminLayout />}>
                      <Route index element={<Dashboard />} />
                      <Route path="crm" element={<CrmOverview />} />
                      <Route path="crm/leads" element={<CrmLeadInbox />} />
                      <Route path="crm/conversations" element={<CrmConversations />} />
                      <Route path="crm/pipeline" element={<CrmPipeline />} />
                      <Route path="crm/quotations" element={<CrmQuotations />} />
                      <Route path="crm/clients" element={<CrmClients />} />
                      <Route path="crm/projects" element={<CrmProjects />} />
                      <Route path="crm/finance" element={<CrmFinance />} />
                      <Route path="crm/followups" element={<CrmFollowUps />} />
                      <Route path="crm/workspace" element={<CrmWorkspace />} />
                      <Route path="crm/analytics" element={<CrmAnalytics />} />
                      <Route path="projects" element={<ProjectsManager />} />
                      <Route path="pages" element={<PagesManager />} />
                      <Route path="editor" element={<VisualEditor />} />
                      <Route path="editor/:pageId" element={<VisualEditor />} />
                      <Route path="pricing" element={<PricingManager />} />
                      <Route path="media" element={<MediaManager />} />
                      <Route path="design" element={<DesignControls />} />
                      <Route path="seo" element={<SeoManager />} />
                      <Route path="leads" element={<Leads />} />
                      <Route path="messages" element={<AdminMessages />} />
                      <Route path="settings" element={<AdminSettings />} />
                      <Route path="operations" element={<PortalOverview />} />
                      <Route path="employees" element={<EmployeesManager />} />
                      <Route path="applications" element={<ApplicationsManager />} />
                      <Route path="employee-projects" element={<EmployeeProjectsManager />} />
                      <Route path="tasks" element={<TasksManager />} />
                      <Route path="finance" element={<FinanceManager />} />
                      <Route path="attendance" element={<AttendanceManager />} />
                      <Route path="documents" element={<DocumentsManager />} />
                      <Route path="performance" element={<PerformanceAnalytics />} />
                      <Route path="announcements" element={<AnnouncementsManager />} />
                      <Route path="team-messages" element={<TeamMessagesManager />} />
                      <Route path="employee-settings" element={<EmployeeSettings />} />
                      <Route path="notifications" element={<NotificationsCenter />} />
                      <Route path="audit-logs" element={<AuditLogsView />} />
                      <Route path="access-control" element={<TeamAccessControl />} />
                      <Route path="portal-settings" element={<PortalSettings />} />
                      <Route path="affiliates" element={<AffiliateOverviewAdmin />} />
                      <Route path="affiliates/accounts" element={<AffiliateAccountsAdmin />} />
                      <Route path="affiliates/referrals" element={<AffiliateReferralsAdmin />} />
                      <Route path="affiliates/tracking" element={<AffiliateTrackingAdmin />} />
                      <Route path="affiliates/commissions" element={<AffiliateCommissionsAdmin />} />
                      <Route path="affiliates/payouts" element={<AffiliatePayoutsAdmin />} />
                      <Route path="affiliates/settings" element={<AffiliateSettingsAdmin />} />
                      <Route path="*" element={<CrmOverview />} />
                    </Route>

                    {/* Protected Isolated Employee Workspace Routes */}
                    <Route path="/employee/login" element={<EmployeeLogin />} />
                    <Route path="/employee" element={<EmployeeLayout />}>
                      <Route index element={<EmployeeOverview />} />
                      <Route path="projects" element={<EmployeeProjects />} />
                      <Route path="submit" element={<EmployeeProjects openSubmitByDefault />} />
                      <Route path="tasks" element={<EmployeeTasks />} />
                      <Route path="earnings" element={<EmployeeEarnings />} />
                      <Route path="documents" element={<EmployeeDocuments />} />
                      <Route path="attendance" element={<EmployeeAttendance />} />
                      <Route path="leave" element={<EmployeeLeave />} />
                      <Route path="announcements" element={<EmployeeAnnouncements />} />
                      <Route path="messages" element={<EmployeeMessages />} />
                      <Route path="notifications" element={<EmployeeNotifications />} />
                      <Route path="profile" element={<EmployeeProfile />} />
                      <Route path="*" element={<EmployeeOverview />} />
                    </Route>

                    {/* Protected Isolated Affiliate Dashboard Routes */}
                    <Route path="/affiliate/dashboard" element={<AffiliateLayout />}>
                      <Route index element={<AffiliateOverview />} />
                      <Route path="referrals" element={<AffiliateReferrals />} />
                      <Route path="earnings" element={<AffiliateEarnings />} />
                      <Route path="notifications" element={<AffiliateNotifications />} />
                      <Route path="account" element={<AffiliateAccount />} />
                      <Route path="*" element={<AffiliateOverview />} />
                    </Route>
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </PricingProvider>
          </CmsProvider>
        </CurrencyProvider>
      </HelmetProvider>
    </AppErrorBoundary>
  );
}
