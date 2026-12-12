import {
  Users,
  FileText,
  CheckCircle,
  MessageSquare,
  ArrowRight,
  Paintbrush,
  Image as ImageIcon,
  Palette,
  Globe,
  RefreshCw,
  DollarSign,
  FolderKanban,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getCountFromServer, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { ensureCmsInitialized, subscribeAllCmsPages, type CmsPageRecord } from '@/lib/cmsService';

interface RecentItem {
  id: string;
  title: string;
  subtitle: string;
  kind: 'Consultation' | 'Audit' | 'Message';
  href: string;
  dateLabel: string;
}

export default function Dashboard() {
  const [counts, setCounts] = useState({
    consultations: 0,
    messages: 0,
    audits: 0,
    subscribers: 0,
    media: 0,
    totalInquiries: 0,
  });
  const [cmsPages, setCmsPages] = useState<CmsPageRecord[]>([]);
  const [recentItems, setRecentItems] = useState<RecentItem[]>([]);
  const [loading, setLoading] = useState(Boolean(db));
  const [refreshing, setRefreshing] = useState(false);

  const fetchOverview = useCallback(async () => {
    if (!db) {
      setLoading(false);
      return;
    }
    const dbInstance = db;
    setRefreshing(true);

    try {
      const results = await Promise.allSettled([
        getCountFromServer(collection(dbInstance, 'consultations')),
        getCountFromServer(collection(dbInstance, 'contact_messages')),
        getCountFromServer(collection(dbInstance, 'free_audits')),
        getCountFromServer(collection(dbInstance, 'newsletter_subscribers')),
        getCountFromServer(collection(dbInstance, 'cms_media')),
        getDocs(query(collection(dbInstance, 'consultations'), orderBy('createdAt', 'desc'), limit(4))),
        getDocs(query(collection(dbInstance, 'free_audits'), orderBy('createdAt', 'desc'), limit(4))),
        getDocs(query(collection(dbInstance, 'contact_messages'), orderBy('createdAt', 'desc'), limit(4))),
      ]);

      const consultations = results[0].status === 'fulfilled' ? results[0].value.data().count : 0;
      const messages = results[1].status === 'fulfilled' ? results[1].value.data().count : 0;
      const audits = results[2].status === 'fulfilled' ? results[2].value.data().count : 0;
      const subscribers = results[3].status === 'fulfilled' ? results[3].value.data().count : 0;
      const media = results[4].status === 'fulfilled' ? results[4].value.data().count : 0;

      setCounts({
        consultations,
        messages,
        audits,
        subscribers,
        media,
        totalInquiries: consultations + messages + audits,
      });

      const combined: Array<RecentItem & { ts: number }> = [];

      if (results[5].status === 'fulfilled') {
        for (const item of results[5].value.docs) {
          const d = item.data();
          const created = d.createdAt?.toDate ? d.createdAt.toDate() : null;
          combined.push({
            id: `c-${item.id}`,
            title: `${d.firstName || ''} ${d.lastName || ''}`.trim() || d.name || d.email || 'Consultation Lead',
            subtitle: d.company || d.email || 'Consultation booking',
            kind: 'Consultation',
            href: '/admin/leads',
            dateLabel: created ? created.toLocaleDateString() : 'Recent',
            ts: created ? created.getTime() : 0,
          });
        }
      }

      if (results[6].status === 'fulfilled') {
        for (const item of results[6].value.docs) {
          const d = item.data();
          const created = d.createdAt?.toDate ? d.createdAt.toDate() : null;
          combined.push({
            id: `a-${item.id}`,
            title: d.name || d.email || 'Audit Request',
            subtitle: d.company || d.website || 'Free automation audit',
            kind: 'Audit',
            href: '/admin/leads',
            dateLabel: created ? created.toLocaleDateString() : 'Recent',
            ts: created ? created.getTime() : 0,
          });
        }
      }

      if (results[7].status === 'fulfilled') {
        for (const item of results[7].value.docs) {
          const d = item.data();
          const created = d.createdAt?.toDate ? d.createdAt.toDate() : null;
          combined.push({
            id: `m-${item.id}`,
            title: d.name || d.email || 'Contact Inquiry',
            subtitle: d.subject || d.email || 'Contact message',
            kind: 'Message',
            href: '/admin/messages',
            dateLabel: created ? created.toLocaleDateString() : 'Recent',
            ts: created ? created.getTime() : 0,
          });
        }
      }

      combined.sort((a, b) => b.ts - a.ts);
      setRecentItems(combined.slice(0, 6).map(({ ts: _ts, ...rest }) => rest));
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!db) {
      setLoading(false);
      return;
    }

    ensureCmsInitialized().catch((err) => {
      console.error('CMS initialization note:', err);
    });
    const unsubPages = subscribeAllCmsPages(setCmsPages);
    void fetchOverview();

    return () => unsubPages();
  }, [fetchOverview]);

  const livePublishedCount = cmsPages.filter((p) => p.status === 'published').length;

  return (
    <div className="space-y-6">
      {/* Studio Hero Banner matching Floraxen Labs sky-hero-compact */}
      <section className="rounded-3xl sky-hero-compact p-6 sm:p-8 text-white shadow-[0_14px_34px_rgba(3,105,161,0.16)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-white leading-[0.9] tracking-tight [text-wrap:balance]">
            Floraxen Studio{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
              command center
            </span>
          </h1>
          <p className="text-sm sm:text-base text-white/92 font-medium leading-relaxed">
            Edit any website page visually, manage SEO &amp; uploaded brand assets, and respond to client leads in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => void fetchOverview()}
            disabled={refreshing}
            className="inline-flex items-center gap-2 bg-white/95 hover:bg-white text-heading px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer disabled:opacity-60 min-h-[44px]"
          >
            <RefreshCw className={`w-4 h-4 text-[#0284C7] ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh Data</span>
          </button>

          <Link
            to="/admin/projects"
            className="inline-flex items-center gap-2 bg-white/95 hover:bg-white text-heading px-4 py-2.5 rounded-full text-xs sm:text-sm font-extrabold shadow-xs transition-all min-h-[44px]"
          >
            <FolderKanban className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
            <span>Manage Projects</span>
          </Link>

          <Link
            to="/admin/pricing"
            className="inline-flex items-center gap-2 bg-white/95 hover:bg-white text-heading px-4 py-2.5 rounded-full text-xs sm:text-sm font-extrabold shadow-xs transition-all min-h-[44px]"
          >
            <DollarSign className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
            <span>Edit All Pricing</span>
          </Link>

          <Link
            to="/admin/editor/home"
            className="inline-flex items-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-[0_8px_22px_rgba(30,73,99,0.2)] hover:-translate-y-0.5 transition-all whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <Paintbrush className="w-4 h-4" aria-hidden="true" />
            <span>Edit Homepage Visually</span>
            <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center">
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>

      {/* 4-Tone Signature Bento KPI Strip matching TrustSection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <Link
          to="/admin/leads"
          className="bento-tile bg-gradient-to-br from-[#0284C7] via-[#0EA5E9] to-[#38BDF8] border-[#0284C7]/25 p-5 sm:p-6 text-white flex flex-col justify-between min-h-[152px]"
        >
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-sky-100">
            <span>Total Inquiries</span>
            <Users className="w-4 h-4 text-[#CEFB3D] shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-4">
            <div className="font-sugo tabular-nums text-5xl font-black text-[#CEFB3D] leading-[0.88]">
              {counts.totalInquiries}
            </div>
            <p className="text-xs font-medium text-sky-50 mt-2">
              {counts.consultations} consultations · {counts.audits} audits · {counts.messages} messages
            </p>
          </div>
        </Link>

        <Link
          to="/admin/pages"
          className="bento-tile bg-white border-slate-200/90 p-5 sm:p-6 text-heading flex flex-col justify-between min-h-[152px]"
        >
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-500">
            <span>Website Pages</span>
            <FileText className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-4">
            <div className="font-sugo tabular-nums text-5xl font-black text-heading leading-[0.88]">
              {cmsPages.length}
            </div>
            <p className="text-xs font-bold text-[#0284C7] mt-2">
              {livePublishedCount} published CMS overrides
            </p>
          </div>
        </Link>

        <Link
          to="/admin/media"
          className="bento-tile bg-[#CEFB3D] border-lime-400 p-5 sm:p-6 text-heading flex flex-col justify-between min-h-[152px]"
        >
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-heading/75">
            <span>Media Assets</span>
            <ImageIcon className="w-4 h-4 text-[#075985] shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-4">
            <div className="font-sugo tabular-nums text-5xl font-black text-heading leading-[0.88]">
              {counts.media}
            </div>
            <p className="text-xs font-semibold text-heading/85 mt-2">
              Stored in Firebase Media Library
            </p>
          </div>
        </Link>

        <Link
          to="/admin/leads"
          className="bento-tile bg-[#075985] border-[#075985] p-5 sm:p-6 text-white flex flex-col justify-between min-h-[152px]"
        >
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-sky-100/85">
            <span>Newsletter List</span>
            <CheckCircle className="w-4 h-4 text-[#CEFB3D] shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-4">
            <div className="font-sugo tabular-nums text-5xl font-black text-[#CEFB3D] leading-[0.88]">
              {counts.subscribers}
            </div>
            <p className="text-xs font-medium text-sky-100/85 mt-2">
              Active email subscribers
            </p>
          </div>
        </Link>
      </div>

      {/* Quick Studio Tools Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Link
          to="/admin/projects"
          className="bento-tile bg-white p-5 flex items-start gap-3.5"
        >
          <div className="w-11 h-11 rounded-2xl bg-[#CEFB3D] text-[#075985] flex items-center justify-center shrink-0">
            <FolderKanban className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-krisha text-xl text-heading tracking-wide leading-tight">Projects Showcase</h2>
            <p className="text-xs text-body mt-1">Live previews, order &amp; publish</p>
          </div>
        </Link>

        <Link
          to="/admin/pages"
          className="bento-tile bg-white p-5 flex items-start gap-3.5"
        >
          <div className="w-11 h-11 rounded-2xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-krisha text-xl text-heading tracking-wide leading-tight">Visual Page Builder</h2>
            <p className="text-xs text-body mt-1">Drag, edit &amp; publish sections live</p>
          </div>
        </Link>

        <Link
          to="/admin/media"
          className="bento-tile bg-white p-5 flex items-start gap-3.5"
        >
          <div className="w-11 h-11 rounded-2xl bg-[#CEFB3D] text-[#075985] flex items-center justify-center shrink-0">
            <ImageIcon className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-krisha text-xl text-heading tracking-wide leading-tight">Media Library</h2>
            <p className="text-xs text-body mt-1">Upload images &amp; manage alt text</p>
          </div>
        </Link>

        <Link
          to="/admin/design"
          className="bento-tile bg-white p-5 flex items-start gap-3.5"
        >
          <div className="w-11 h-11 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center shrink-0">
            <Palette className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-krisha text-xl text-heading tracking-wide leading-tight">Design &amp; Navigation</h2>
            <p className="text-xs text-body mt-1">Brand colors, fonts, header &amp; footer</p>
          </div>
        </Link>

        <Link
          to="/admin/seo"
          className="bento-tile bg-white p-5 flex items-start gap-3.5"
        >
          <div className="w-11 h-11 rounded-2xl bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-krisha text-xl text-heading tracking-wide leading-tight">SEO &amp; Metadata</h2>
            <p className="text-xs text-body mt-1">Meta titles, canonicals &amp; OG cards</p>
          </div>
        </Link>
      </div>

      {/* Recent Inbound Activity */}
      <section className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-5 h-5 text-[#0284C7]" aria-hidden="true" />
            <h2 className="font-krisha text-2xl text-heading tracking-wide">Recent Inbound Activity</h2>
          </div>
          <div className="flex items-center gap-4 text-xs sm:text-sm font-bold">
            <Link to="/admin/leads" className="text-[#0284C7] hover:underline inline-flex items-center gap-1">
              <span>All Leads &amp; Audits</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <Link to="/admin/messages" className="text-[#0284C7] hover:underline inline-flex items-center gap-1">
              <span>All Messages</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="divide-y divide-slate-200/75">
          {loading ? (
            <div className="p-6 text-sm text-body">Loading recent submissions...</div>
          ) : recentItems.length === 0 ? (
            <div className="p-8 text-center text-sm text-body">
              No recent submissions recorded yet. New inquiries from Contact, Booking, and Audit forms appear here automatically.
            </div>
          ) : (
            recentItems.map((item) => (
              <Link
                key={item.id}
                to={item.href}
                className="p-5 flex flex-wrap items-center justify-between gap-4 hover:bg-[#F4F9FD] transition-colors"
              >
                <div className="min-w-0">
                  <div className="font-bold text-heading truncate">{item.title}</div>
                  <div className="text-xs sm:text-sm text-body truncate mt-0.5">{item.subtitle}</div>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 shrink-0">
                  <span className="text-[#0284C7] font-bold">{item.kind}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{item.dateLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 ml-1" aria-hidden="true" />
                </div>
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
