import { useEffect, useMemo, useRef, useState } from 'react';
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
  ArrowRight,
  Pencil,
  EyeOff,
} from 'lucide-react';
import {
  createCustomPage,
  deleteCustomPage,
  duplicateCmsPage,
  ensureCmsInitialized,
  revertSystemPageToDefault,
  subscribeAllCmsPages,
  unpublishCmsPage,
  updatePageTitle,
  type CmsPageRecord,
} from '@/lib/cmsService';
import { normalizeSlug } from '@/lib/sanitize';

type StatusFilter = 'all' | 'published' | 'draft';

export default function PagesManager() {
  const [pages, setPages] = useState<CmsPageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [renameTarget, setRenameTarget] = useState<{ id: string; title: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const navigate = useNavigate();
  const noticeTimerRef = useRef<number | null>(null);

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
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice((curr) => (curr === msg ? '' : curr));
      noticeTimerRef.current = null;
    }, 3200);
  };

  const filteredPages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const sorted = [...pages].sort((a, b) => {
      if (a.slug === '/') return -1;
      if (b.slug === '/') return 1;
      if (a.isSystemPage !== b.isSystemPage) return a.isSystemPage ? -1 : 1;
      return a.title.localeCompare(b.title);
    });

    return sorted.filter((p) => {
      if (statusFilter === 'published' && p.status !== 'published') return false;
      if (statusFilter === 'draft' && p.status === 'published') return false;
      if (!q) return true;
      return p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
    });
  }, [pages, searchQuery, statusFilter]);

  const previewNormalizedSlug = useMemo(() => {
    if (newSlug.trim()) return normalizeSlug(newSlug);
    if (newTitle.trim()) return normalizeSlug(newTitle);
    return '/new-page';
  }, [newSlug, newTitle]);

  const handleCreatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      setError('Please enter a page title.');
      return;
    }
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

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameTarget) return;
    setError('');
    setBusyId(renameTarget.id);
    try {
      await updatePageTitle(renameTarget.id, renameTarget.title);
      setRenameTarget(null);
      flashNotice('Page title updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to rename page.');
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
      flashNotice('Custom page deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete page.');
    } finally {
      setBusyId(null);
    }
  };

  const handleUnpublish = async (pageId: string) => {
    setError('');
    setBusyId(pageId);
    try {
      await unpublishCmsPage(pageId);
      flashNotice('Page reverted to draft status.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to unpublish page.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRevertDefault = async (pageId: string) => {
    setError('');
    setBusyId(pageId);
    try {
      await revertSystemPageToDefault(pageId);
      flashNotice('System page restored to its built-in template.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to revert page.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.9] tracking-tight">
            Pages &amp;{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
              visual builder
            </span>
          </h1>
          <p className="text-sm text-body mt-2">
            Open any Floraxen Labs page in the visual drag-and-drop studio or create new landing pages.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2.5 pl-5 pr-2 py-1.5 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-sm font-extrabold shadow-sm hover:-translate-y-0.5 transition-all cursor-pointer shrink-0 min-h-[44px]"
        >
          <Plus className="w-4 h-4" />
          <span>New Custom Page</span>
          <span className="w-7 h-7 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center">
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </button>
      </div>

      {notice && (
        <div className="flex items-center gap-2 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Search & Status Segmented Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter pages by name or URL slug..."
            aria-label="Filter CMS pages"
            className="w-full pl-10 pr-4 py-2.5 rounded-full border border-slate-200 bg-white text-sm text-heading outline-none focus:ring-2 focus:ring-[#0284C7]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-slate-200" role="group" aria-label="Filter by publish status">
            {([
              { id: 'all', label: 'All' },
              { id: 'published', label: 'Live CMS' },
              { id: 'draft', label: 'Draft / Default' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-[#0284C7] text-white'
                    : 'text-body hover:text-heading'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-bold text-slate-500 tabular-nums">
            {filteredPages.length} {filteredPages.length === 1 ? 'page' : 'pages'}
          </span>
        </div>
      </div>

      {/* Pages Directory */}
      <div className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-16 flex items-center justify-center text-sm text-body">
            <Loader2 className="w-5 h-5 animate-spin mr-2 text-[#0284C7]" />
            Loading pages...
          </div>
        ) : filteredPages.length === 0 ? (
          <div className="py-16 text-center px-6">
            <FileText className="w-9 h-9 text-[#0284C7]/50 mx-auto mb-2" aria-hidden="true" />
            <p className="font-bold text-heading">No pages match your current filter</p>
            <p className="text-xs text-slate-500 mt-1">Clear the search query or switch the status tab above.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200/75">
            {filteredPages.map((page) => {
              const isBusy = busyId === page.id;
              const isPublishedLive = page.status === 'published' && page.publishedVersion > 0;

              return (
                <div
                  key={page.id}
                  className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#F4F9FD]/75 transition-colors"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <FileText className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                      <h2 className="font-krisha text-xl text-heading tracking-wide leading-tight">{page.title}</h2>
                      <button
                        type="button"
                        onClick={() => setRenameTarget({ id: page.id, title: page.title })}
                        title="Rename page title"
                        aria-label={`Rename ${page.title}`}
                        className="p-1 rounded-lg text-slate-400 hover:text-[#0284C7] hover:bg-[#E0F2FE]/60 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono text-[#075985] font-semibold">{page.slug}</span>
                      <span aria-hidden="true">·</span>
                      {isPublishedLive ? (
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Live CMS v{page.publishedVersion}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                          <Clock className="w-3.5 h-3.5" />
                          {page.isSystemPage ? 'Built-in Template' : 'Draft Only'}
                        </span>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Draft v{page.draftVersion}</span>
                      <span aria-hidden="true">·</span>
                      <span>Edited by {page.updatedBy}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      to={`/admin/editor/${page.id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold transition-colors"
                    >
                      <Paintbrush className="w-3.5 h-3.5 text-[#CEFB3D]" />
                      <span>Edit Visually</span>
                    </Link>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDuplicate(page.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-200 bg-white hover:border-[#0284C7] text-xs font-bold text-heading transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 text-[#0284C7]" />
                      <span>Duplicate</span>
                    </button>

                    <Link
                      to={page.slug}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-200 bg-white hover:border-[#0284C7] text-xs font-bold text-body hover:text-heading transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Live</span>
                    </Link>

                    {page.isSystemPage ? (
                      page.status === 'published' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleRevertDefault(page.id)}
                          title="Reset to built-in website template"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-200 bg-white hover:bg-amber-50 hover:text-amber-800 text-xs font-bold text-body transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Revert Default</span>
                        </button>
                      )
                    ) : (
                      <>
                        {page.status === 'published' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleUnpublish(page.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-200 bg-white hover:bg-amber-50 hover:text-amber-800 text-xs font-bold text-body transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Unpublish</span>
                          </button>
                        )}

                        {confirmDeleteId === page.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDelete(page.id)}
                              className="px-3.5 py-2 rounded-full bg-red-600 text-white text-xs font-bold cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-3 py-2 rounded-full border border-slate-200 text-xs font-semibold text-body cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(page.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-red-200 text-xs font-bold text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        )}
                      </>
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
          <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-[#F4F9FD]">
              <h2 className="font-krisha text-2xl text-heading tracking-wide">Create Custom Page</h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-full text-slate-500 hover:text-heading hover:bg-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePage} className="p-6 space-y-4">
              <div>
                <label htmlFor="new-page-title" className="block text-xs font-bold text-heading mb-1.5">
                  Page Title
                </label>
                <input
                  id="new-page-title"
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. AI Automation Package"
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-sm text-heading outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
              </div>

              <div>
                <label htmlFor="new-page-slug" className="block text-xs font-bold text-heading mb-1.5">
                  URL Path (Slug)
                </label>
                <input
                  id="new-page-slug"
                  type="text"
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value)}
                  placeholder="/ai-package"
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-sm font-mono text-heading outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Will publish at: <span className="font-mono font-semibold text-[#0284C7]">{previewNormalizedSlug}</span>
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-full border border-slate-200 text-xs font-bold text-body hover:text-heading cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId === '__create'}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold disabled:opacity-50 cursor-pointer"
                >
                  {busyId === '__create' && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Create &amp; Open Editor</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rename Page Modal */}
      {renameTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Rename page"
        >
          <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-[#F4F9FD]">
              <h2 className="font-krisha text-2xl text-heading tracking-wide">Rename Page</h2>
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="p-1.5 rounded-full text-slate-500 hover:text-heading hover:bg-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRenameSubmit} className="p-6 space-y-4">
              <div>
                <label htmlFor="rename-page-title" className="block text-xs font-bold text-heading mb-1.5">
                  Display Title
                </label>
                <input
                  id="rename-page-title"
                  type="text"
                  required
                  value={renameTarget.title}
                  onChange={(e) =>
                    setRenameTarget((curr) => (curr ? { ...curr, title: e.target.value } : null))
                  }
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-sm text-heading outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setRenameTarget(null)}
                  className="px-4 py-2 rounded-full border border-slate-200 text-xs font-bold text-body hover:text-heading cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId === renameTarget.id}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {busyId === renameTarget.id && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Save Title</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
