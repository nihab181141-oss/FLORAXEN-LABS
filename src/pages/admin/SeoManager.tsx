import { useEffect, useState } from 'react';
import { Search, Save, Check, Loader2, Image as ImageIcon, Globe } from 'lucide-react';
import {
  ensureCmsInitialized,
  subscribeAllCmsPages,
  updatePageSeo,
  type CmsPageRecord,
} from '@/lib/cmsService';
import { CONTACT_INFO } from '@/config/contact';
import type { PageSeoMeta } from '@/puck/defaultPages';
import { MediaPickerModal } from '@/pages/admin/MediaManager';

const SITE_URL = CONTACT_INFO.websiteUrl;

export default function SeoManager() {
  const [pages, setPages] = useState<CmsPageRecord[]>([]);
  const [selectedId, setSelectedId] = useState('home');
  const [seoDraft, setSeoDraft] = useState<PageSeoMeta>({
    title: 'Floraxen Labs | AI Automation & Business Systems',
    description: '',
    canonicalUrl: `${SITE_URL}/`,
    ogImage: `${SITE_URL}/og-image.jpg`,
    robots: 'index, follow',
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    ensureCmsInitialized().catch(() => undefined);
    return subscribeAllCmsPages(setPages);
  }, []);

  useEffect(() => {
    const active = pages.find((p) => p.id === selectedId);
    if (!active) return;
    const fallbackCanonical = `${SITE_URL}${active.slug === '/' ? '/' : active.slug}`;
    setSeoDraft({
      title: active.seo?.title || `${active.title} | Floraxen Labs`,
      description:
        active.seo?.description ||
        'Floraxen Labs builds custom AI agents, automation workflows, and high-converting websites.',
      canonicalUrl: active.seo?.canonicalUrl || fallbackCanonical,
      ogImage: active.seo?.ogImage || `${SITE_URL}/og-image.jpg`,
      robots: active.seo?.robots === 'noindex, nofollow' ? 'noindex, nofollow' : 'index, follow',
    });
  }, [pages, selectedId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      await updatePageSeo(selectedId, seoDraft);
      setSavedMsg('SEO metadata updated cleanly.');
      setTimeout(() => setSavedMsg(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-heading tracking-tight">
          SEO & Metadata Manager
        </h1>
        <p className="text-sm text-body mt-1">
          Configure search titles, descriptions, canonical URLs ({SITE_URL}), OpenGraph share cards, and indexing controls per page.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Page Selector List */}
        <div className="lg:col-span-4 bg-surface border border-border rounded-3xl p-4 space-y-2 max-h-[560px] overflow-y-auto">
          <div className="px-2 py-1 text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5" />
            Select Page
          </div>
          {pages.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`w-full text-left px-3.5 py-2.5 rounded-2xl transition-colors cursor-pointer ${
                selectedId === p.id
                  ? 'bg-primary/10 border border-primary/25 text-primary font-semibold'
                  : 'hover:bg-surface-secondary text-heading'
              }`}
            >
              <div className="text-sm font-bold">{p.title}</div>
              <div className="text-xs font-mono text-muted">{p.slug}</div>
            </button>
          ))}
        </div>

        {/* SEO Form + SERP Preview */}
        <div className="lg:col-span-8 space-y-6">
          <form onSubmit={handleSave} className="bg-surface border border-border rounded-3xl p-6 space-y-4">
            {savedMsg && (
              <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                <Check className="w-4 h-4" />
                {savedMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-heading mb-1">
                Meta Title ({seoDraft.title.length}/65 recommended)
              </label>
              <input
                type="text"
                required
                value={seoDraft.title}
                onChange={(e) => setSeoDraft((s) => ({ ...s, title: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface-secondary text-sm text-heading"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-heading mb-1">
                Meta Description ({seoDraft.description.length}/160 recommended)
              </label>
              <textarea
                rows={3}
                value={seoDraft.description}
                onChange={(e) => setSeoDraft((s) => ({ ...s, description: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface-secondary text-sm text-heading"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-heading mb-1">Canonical URL</label>
                <input
                  type="url"
                  value={seoDraft.canonicalUrl}
                  onChange={(e) => setSeoDraft((s) => ({ ...s, canonicalUrl: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface-secondary text-xs font-mono text-heading"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-heading mb-1">Robots Directive</label>
                <select
                  value={seoDraft.robots}
                  onChange={(e) =>
                    setSeoDraft((s) => ({
                      ...s,
                      robots: e.target.value as 'index, follow' | 'noindex, nofollow',
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface-secondary text-xs text-heading"
                >
                  <option value="index, follow">index, follow (Public Search)</option>
                  <option value="noindex, nofollow">noindex, nofollow (Hidden)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-heading mb-1">
                OpenGraph / Social Share Image
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  value={seoDraft.ogImage}
                  onChange={(e) => setSeoDraft((s) => ({ ...s, ogImage: e.target.value }))}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-border bg-surface-secondary text-xs font-mono text-heading"
                />
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-semibold text-heading cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  Media Library
                </button>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save SEO Settings
              </button>
            </div>
          </form>

          {/* Google SERP Preview */}
          <div className="bg-surface border border-border rounded-3xl p-6 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              Google Search Snippet Preview
            </p>
            <p className="text-xs text-emerald-700 font-medium truncate">{seoDraft.canonicalUrl}</p>
            <h3 className="text-lg font-semibold text-[#1a0dab] leading-snug">{seoDraft.title}</h3>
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
