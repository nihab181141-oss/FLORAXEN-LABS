import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Save, Check, Loader2, Image as ImageIcon, Globe, AlertCircle, Rocket, Paintbrush } from 'lucide-react';
import {
  ensureCmsInitialized,
  publishPageSeoLive,
  subscribeAllCmsPages,
  updatePageSeo,
  type CmsPageRecord,
} from '@/lib/cmsService';
import { CONTACT_INFO } from '@/config/contact';
import type { PageSeoMeta } from '@/puck/defaultPages';
import { MediaPickerModal } from '@/pages/admin/MediaManager';
import seoPagesConfig from '@/config/seoPages.json';

const SITE_URL = CONTACT_INFO.websiteUrl;
const DEFAULT_OG_MAP = new Map<string, string>(
  seoPagesConfig.publicPages.map((p) => [p.path, `${SITE_URL}/og/${p.ogSlug}.jpg`])
);

export default function SeoManager() {
  const [pages, setPages] = useState<CmsPageRecord[]>([]);
  const [selectedId, setSelectedId] = useState('home');
  const [seoDraft, setSeoDraft] = useState<PageSeoMeta>({
    title: 'Floraxen Labs | AI Automation & Business Systems',
    description: '',
    canonicalUrl: `${SITE_URL}/`,
    ogImage: `${SITE_URL}/og/home.jpg`,
    robots: 'index, follow',
  });
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    ensureCmsInitialized().catch((err) => {
      setError(err instanceof Error ? err.message : 'Unable to load pages.');
    });
    const unsubscribe = subscribeAllCmsPages((list) => {
      setPages(list);
      if (list.length > 0 && !list.some((p) => p.id === selectedId)) {
        setSelectedId(list[0].id);
      }
    });
    return () => {
      unsubscribe();
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedPage = useMemo(
    () => pages.find((p) => p.id === selectedId) || null,
    [pages, selectedId]
  );

  useEffect(() => {
    if (!selectedPage) return;
    const fallbackCanonical = `${SITE_URL}${selectedPage.slug === '/' ? '/' : selectedPage.slug}`;
    setSeoDraft({
      title: selectedPage.seo?.title || `${selectedPage.title} | Floraxen Labs`,
      description:
        selectedPage.seo?.description ||
        'Floraxen Labs builds custom AI agents, automation workflows, and high-converting websites.',
      canonicalUrl: selectedPage.seo?.canonicalUrl || fallbackCanonical,
      ogImage:
        selectedPage.seo?.ogImage ||
        DEFAULT_OG_MAP.get(selectedPage.slug) ||
        `${SITE_URL}/og/home.jpg`,
      robots: selectedPage.seo?.robots === 'noindex, nofollow' ? 'noindex, nofollow' : 'index, follow',
    });
  }, [selectedPage]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPage) return;
    setSaving(true);
    setSavedMsg('');
    setError('');
    try {
      await updatePageSeo(selectedPage.id, seoDraft);
      setSavedMsg('SEO metadata saved to page settings.');
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      noticeTimerRef.current = window.setTimeout(() => {
        setSavedMsg('');
        noticeTimerRef.current = null;
      }, 3500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save SEO metadata.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndPublishLive = async () => {
    if (!selectedPage) return;
    setPublishing(true);
    setSavedMsg('');
    setError('');
    try {
      const ver = await publishPageSeoLive(selectedPage.id, seoDraft);
      setSavedMsg(`SEO metadata published live (v${ver}) on ${selectedPage.slug}.`);
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      noticeTimerRef.current = window.setTimeout(() => {
        setSavedMsg('');
        noticeTimerRef.current = null;
      }, 3500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to publish SEO live.');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.9] tracking-tight">
            SEO &amp;{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
              metadata manager
            </span>
          </h1>
          <p className="text-sm text-body mt-2">
            Configure search titles, descriptions, canonical URLs ({SITE_URL}), OpenGraph share cards, and indexing per page.
          </p>
        </div>

        {selectedPage && (
          <Link
            to={`/admin/editor/${selectedPage.id}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 bg-white hover:border-[#0284C7] text-xs font-bold text-heading shrink-0"
          >
            <Paintbrush className="w-3.5 h-3.5 text-[#0284C7]" />
            <span>Open {selectedPage.title} in Visual Editor</span>
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Page Selector List */}
        <div className="lg:col-span-4 bg-white border border-slate-200/90 rounded-3xl p-4 space-y-1.5 max-h-[600px] overflow-y-auto">
          <div className="px-2 py-1.5 text-xs font-bold text-[#0284C7] flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5" />
            <span>Select Website Page</span>
          </div>
          {pages.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`w-full text-left px-4 py-3 rounded-2xl transition-colors cursor-pointer ${
                selectedId === p.id
                  ? 'bg-[#0284C7] text-white shadow-xs'
                  : 'hover:bg-[#F4F9FD] text-heading'
              }`}
            >
              <div className="text-sm font-bold flex items-center justify-between gap-2">
                <span className="truncate">{p.title}</span>
                <span className={`text-[10px] font-mono ${selectedId === p.id ? 'text-[#CEFB3D]' : 'text-slate-400'}`}>
                  {p.status === 'published' ? 'LIVE' : 'DRAFT'}
                </span>
              </div>
              <div className={`text-xs font-mono ${selectedId === p.id ? 'text-sky-100' : 'text-slate-500'}`}>
                {p.slug}
              </div>
            </button>
          ))}
        </div>

        {/* SEO Form + SERP Preview */}
        <div className="lg:col-span-8 space-y-6">
          <form onSubmit={handleSave} className="bg-white border border-slate-200/90 rounded-3xl p-6 space-y-4">
            {savedMsg && (
              <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                <Check className="w-4 h-4 shrink-0" />
                <span>{savedMsg}</span>
              </div>
            )}

            {error && (
              <div role="alert" className="flex items-start gap-2 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-heading mb-1">
                Meta Title ({seoDraft.title.length}/65 recommended)
              </label>
              <input
                type="text"
                required
                value={seoDraft.title}
                onChange={(e) => setSeoDraft((s) => ({ ...s, title: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-sm text-heading outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-heading mb-1">
                Meta Description ({seoDraft.description.length}/160 recommended)
              </label>
              <textarea
                rows={3}
                value={seoDraft.description}
                onChange={(e) => setSeoDraft((s) => ({ ...s, description: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-sm text-heading outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-heading mb-1">Canonical URL</label>
                <input
                  type="url"
                  value={seoDraft.canonicalUrl}
                  onChange={(e) => setSeoDraft((s) => ({ ...s, canonicalUrl: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs font-mono text-heading"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-heading mb-1">Robots Directive</label>
                <select
                  value={seoDraft.robots}
                  onChange={(e) =>
                    setSeoDraft((s) => ({
                      ...s,
                      robots: e.target.value as 'index, follow' | 'noindex, nofollow',
                    }))
                  }
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs text-heading"
                >
                  <option value="index, follow">index, follow (Public Search)</option>
                  <option value="noindex, nofollow">noindex, nofollow (Hidden)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-heading mb-1">
                OpenGraph / Social Share Image
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  value={seoDraft.ogImage}
                  onChange={(e) => setSeoDraft((s) => ({ ...s, ogImage: e.target.value }))}
                  className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs font-mono text-heading"
                />
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full border border-slate-200 bg-white hover:border-[#0284C7] text-xs font-bold text-heading cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#0284C7]" />
                  <span>Media Library</span>
                </button>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="submit"
                disabled={saving || publishing || !selectedPage}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-200 bg-white hover:border-[#0284C7] text-heading text-xs font-bold disabled:opacity-50 cursor-pointer"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" /> : <Save className="w-4 h-4 text-[#0284C7]" />}
                <span>Save Draft SEO</span>
              </button>

              <button
                type="button"
                disabled={saving || publishing || !selectedPage}
                onClick={handleSaveAndPublishLive}
                className="inline-flex items-center gap-2 pl-5 pr-2 py-1.5 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold disabled:opacity-50 cursor-pointer min-h-[40px]"
              >
                {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Save &amp; Publish Live</span>}
                <span className="w-7 h-7 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center">
                  <Rocket className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>
          </form>

          {/* Google SERP Preview */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 space-y-2">
            <p className="text-xs font-bold text-[#0284C7] flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              <span>Google Search Snippet Preview</span>
            </p>
            <p className="text-xs text-emerald-700 font-medium truncate">{seoDraft.canonicalUrl}</p>
            <h3 className="text-lg font-bold text-[#1a0dab] leading-snug font-sans">{seoDraft.title}</h3>
            <p className="text-xs text-body leading-relaxed line-clamp-2">{seoDraft.description}</p>
          </div>
        </div>
      </div>

      <MediaPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(asset) => setSeoDraft((s) => ({ ...s, ogImage: asset.url }))}
      />
    </div>
  );
}
