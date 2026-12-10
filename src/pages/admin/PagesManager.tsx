import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Plus,
  Paintbrush,
  Copy,
  Trash2,
  ExternalLink,
  RotateCcw,
  Search,
  Loader2,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
} from 'lucide-react';
import {
  createCustomPage,
  deleteCustomPage,
  duplicateCmsPage,
  ensureCmsInitialized,
  revertSystemPageToDefault,
  subscribeAllCmsPages,
  type CmsPageRecord,
} from '@/lib/cmsService';
import { normalizeSlug } from '@/lib/sanitize';

export default function PagesManager() {
  const [pages, setPages] = useState<CmsPageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    ensureCmsInitialized().catch((err) => {
      if (active) setError(err instanceof Error ? err.message : 'Unable to initialize pages.');
    });

    const unsubscribe = subscribeAllCmsPages((list) => {
      if (active) {
        setPages(list);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const filteredPages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const sorted = [...pages].sort((a, b) => {
      if (a.slug === '/') return -1;
      if (b.slug === '/') return 1;
      if (a.isSystemPage !== b.isSystemPage) return a.isSystemPage ? -1 : 1;
      return a.title.localeCompare(b.title);
    });

    if (!q) return sorted;
    return sorted.filter(
      (p) => p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q)
    );
  }, [pages, searchQuery]);

  const previewNormalizedSlug = useMemo(() => {
    if (newSlug.trim()) return normalizeSlug(newSlug);
    if (newTitle.trim()) return normalizeSlug(newTitle);
    return '/new-page';
  }, [newSlug, newTitle]);

  const handleCreatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusyId('__create');
    try {
      const pageId = await createCustomPage({
        title: newTitle.trim(),
        slug: previewNormalizedSlug,
      });
      setCreateOpen(false);
      setNewTitle('');
      setNewSlug('');
      navigate(`/admin/editor/${pageId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create page.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDuplicate = async (pageId: string) => {
    setError('');
    setBusyId(pageId);
    try {
      const newId = await duplicateCmsPage(pageId);
      navigate(`/admin/editor/${newId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to duplicate page.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (pageId: string) => {
    setError('');
    setBusyId(pageId);
    try {
      await deleteCustomPage(pageId);
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete page.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRevertDefault = async (pageId: string) => {
    setError('');
    setBusyId(pageId);
    try {
      await revertSystemPageToDefault(pageId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to revert page.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-heading tracking-tight">
            Pages & Visual Builder
          </h1>
          <p className="text-sm text-body mt-1">
            Open any Floraxen Labs page in the visual drag-and-drop editor or launch new landing pages.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Custom Page
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter pages by name or URL slug..."
            aria-label="Filter CMS pages"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-surface text-sm text-heading outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="text-xs font-medium text-muted">
          {filteredPages.length} {filteredPages.length === 1 ? 'page' : 'pages'}
        </div>
      </div>

      {/* Pages Table */}
      <div className="bg-surface border border-border rounded-3xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-16 flex items-center justify-center text-sm text-body">
            <Loader2 className="w-5 h-5 animate-spin mr-2 text-primary" />
            Loading pages...
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredPages.map((page) => {
              const isBusy = busyId === page.id;
              const isPublishedLive = page.status === 'published' && page.publishedVersion > 0;

              return (
                <div
                  key={page.id}
                  className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-surface-secondary/35 transition-colors"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <FileText className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <h2 className="text-base font-bold text-heading">{page.title}</h2>
                      <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-surface-secondary border border-border text-body">
                        {page.slug}
                      </span>
                      {isPublishedLive ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          Live CMS v{page.publishedVersion}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                          <Clock className="w-3 h-3" />
                          {page.isSystemPage ? 'Built-in Default' : 'Draft Only'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted">
                      Draft v{page.draftVersion} · Last edited by {page.updatedBy}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      to={`/admin/editor/${page.id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition-colors"
                    >
                      <Paintbrush className="w-3.5 h-3.5" />
                      Edit Visually
                    </Link>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDuplicate(page.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-semibold text-heading transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Duplicate
                    </button>

                    <Link
                      to={page.slug}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-semibold text-body hover:text-heading transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Live
                    </Link>

                    {page.isSystemPage ? (
                      page.status === 'published' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleRevertDefault(page.id)}
                          title="Reset to built-in website template"
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-surface hover:bg-amber-50 hover:text-amber-800 text-xs font-semibold text-body transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Revert Default
                        </button>
                      )
                    ) : confirmDeleteId === page.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDelete(page.id)}
                          className="px-3 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-2 rounded-xl border border-border text-xs text-body cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(page.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Page Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Create new page"
        >
          <div className="bg-surface border border-border rounded-3xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <h2 className="text-lg font-bold text-heading">Create Custom Page</h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-lg text-muted hover:text-heading cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePage} className="p-6 space-y-4">
              <div>
                <label htmlFor="new-page-title" className="block text-xs font-semibold text-heading mb-1.5">
                  Page Title
                </label>
                <input
                  id="new-page-title"
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Ramadan Special Offer"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface-secondary text-sm text-heading outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label htmlFor="new-page-slug" className="block text-xs font-semibold text-heading mb-1.5">
                  URL Path (Slug)
                </label>
                <input
                  id="new-page-slug"
                  type="text"
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value)}
                  placeholder="/ramadan-offer"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface-secondary text-sm font-mono text-heading outline-none focus:ring-2 focus:ring-primary"
                />
                <p className="text-[11px] text-muted mt-1">
                  Will publish at: <span className="font-mono text-primary">{previewNormalizedSlug}</span>
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border text-sm font-medium text-body hover:text-heading cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId === '__create'}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {busyId === '__create' && <Loader2 className="w-4 h-4 animate-spin" />}
                  Create & Open Editor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
