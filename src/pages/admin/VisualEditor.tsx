import '@puckeditor/core/puck.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Puck, Render, type Data } from '@puckeditor/core';
import {
  ArrowLeft,
  Check,
  Clock,
  Eye,
  ExternalLink,
  History,
  Loader2,
  Rocket,
  Save,
  AlertTriangle,
  RotateCcw,
  X,
  Search,
} from 'lucide-react';
import Logo from '@/components/Logo';
import { puckConfig } from '@/puck/config';
import {
  ensureCmsInitialized,
  ensurePageDraftExists,
  publishCmsPage,
  restoreRevisionToDraft,
  savePageDraft,
  subscribeAllCmsPages,
  subscribeDraftDocument,
  subscribePageRevisions,
  type CmsDraftRecord,
  type CmsPageRecord,
  type CmsRevisionRecord,
} from '@/lib/cmsService';
import { auth } from '@/lib/firebase';

type PreviewTab = 'editor' | 'draft-preview' | 'live-preview';

export default function VisualEditor() {
  const { pageId = 'home' } = useParams();
  const navigate = useNavigate();

  const [pages, setPages] = useState<CmsPageRecord[]>([]);
  const [draftDoc, setDraftDoc] = useState<CmsDraftRecord | null>(null);
  const [localData, setLocalData] = useState<Data | null>(null);
  const [puckInstanceKey, setPuckInstanceKey] = useState(0);
  const [localVersion, setLocalVersion] = useState(1);
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'unsaved' | 'error'>('saved');
  const [saveMessage, setSaveMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [conflictState, setConflictState] = useState<{
    author: string;
    latestDraft: CmsDraftRecord;
  } | null>(null);

  const [previewTab, setPreviewTab] = useState<PreviewTab>('editor');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [revisions, setRevisions] = useState<CmsRevisionRecord[]>([]);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [publishNote, setPublishNote] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const autosaveTimerRef = useRef<number | null>(null);
  const currentAdminEmail = auth?.currentUser?.email?.toLowerCase() || '';
  const hasHydratedRef = useRef(false);

  const activePageMeta = useMemo(
    () => pages.find((p) => p.id === pageId) || null,
    [pages, pageId]
  );

  // Load page directory
  useEffect(() => {
    ensureCmsInitialized().catch(() => undefined);
    return subscribeAllCmsPages(setPages);
  }, []);

  // Load & subscribe to active page draft and revisions
  useEffect(() => {
    let active = true;
    hasHydratedRef.current = false;
    setLoading(true);
    setNotFound(false);
    setConflictState(null);
    setLocalData(null);

    ensurePageDraftExists(pageId)
      .then((initial) => {
        if (!active) return;
        if (!initial) {
          setNotFound(true);
          setLoading(false);
          return;
        }
        setDraftDoc(initial);
        setLocalData(initial.draftData);
        setLocalVersion(initial.draftVersion || 1);
        setPuckInstanceKey((k) => k + 1);
        hasHydratedRef.current = true;
        setSaveState('saved');
        setSaveMessage('');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setSaveState('error');
        setSaveMessage(err instanceof Error ? err.message : 'Unable to load draft.');
        setLoading(false);
      });

    const unsubDraft = subscribeDraftDocument(pageId, (remoteDraft) => {
      if (!active || !remoteDraft) return;
      setDraftDoc(remoteDraft);

      if (!hasHydratedRef.current) {
        setLocalData(remoteDraft.draftData);
        setLocalVersion(remoteDraft.draftVersion || 1);
        setPuckInstanceKey((k) => k + 1);
        hasHydratedRef.current = true;
        setLoading(false);
        return;
      }

      if (
        remoteDraft.draftVersion > localVersion &&
        remoteDraft.lastSavedBy &&
        remoteDraft.lastSavedBy !== currentAdminEmail
      ) {
        setConflictState({
          author: remoteDraft.lastSavedBy,
          latestDraft: remoteDraft,
        });
      }
    });

    const unsubRevs = subscribePageRevisions(pageId, (list) => {
      if (active) setRevisions(list);
    });

    return () => {
      active = false;
      unsubDraft();
      unsubRevs();
      if (autosaveTimerRef.current) {
        window.clearTimeout(autosaveTimerRef.current);
      }
    };
    // Intentionally reset hydration per pageId only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageId]);

  const performSave = async (dataToSave: Data, forceOverwrite = false) => {
    if (!draftDoc) return;
    setSaveState('saving');
    setSaveMessage('');
    try {
      const result = await savePageDraft({
        pageId,
        title: activePageMeta?.title || draftDoc.title,
        slug: activePageMeta?.slug || draftDoc.slug,
        draftData: dataToSave,
        draftSeo: draftDoc.draftSeo || activePageMeta?.seo,
        expectedVersion: localVersion,
        forceOverwrite,
      });

      if (result.conflict && result.latestDraft) {
        setSaveState('error');
        setConflictState({
          author: result.conflictAuthor || 'Co-Admin',
          latestDraft: result.latestDraft,
        });
        return;
      }

      setLocalVersion(result.newVersion);
      setConflictState(null);
      setSaveState('saved');
    } catch (err) {
      setSaveState('error');
      setSaveMessage(err instanceof Error ? err.message : 'Autosave failed.');
    }
  };

  const handlePuckChange = (updated: Data) => {
    setLocalData(updated);
    setSaveState('unsaved');
    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current);
    }
    autosaveTimerRef.current = window.setTimeout(() => {
      void performSave(updated, false);
    }, 1800);
  };

  const handleManualSave = async () => {
    if (!localData) return;
    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current);
    }
    await performSave(localData, Boolean(conflictState));
  };

  const handleLoadRemoteDraft = () => {
    if (!conflictState) return;
    setLocalData(conflictState.latestDraft.draftData);
    setLocalVersion(conflictState.latestDraft.draftVersion);
    setPuckInstanceKey((k) => k + 1);
    setConflictState(null);
    setSaveState('saved');
  };

  const handleOverwriteWithMine = async () => {
    if (!localData || !conflictState) return;
    setLocalVersion(conflictState.latestDraft.draftVersion);
    await performSave(localData, true);
  };

  const handleOpenPublishModal = (dataFromPuck?: Data) => {
    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }
    if (dataFromPuck) {
      setLocalData(dataFromPuck);
    }
    setPublishModalOpen(true);
  };

  const handleConfirmPublish = async () => {
    if (!localData || !draftDoc) return;
    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }
    setPublishing(true);
    try {
      const publishedVer = await publishCmsPage({
        pageId,
        title: activePageMeta?.title || draftDoc.title,
        slug: activePageMeta?.slug || draftDoc.slug,
        data: localData,
        seo: draftDoc.draftSeo || activePageMeta?.seo,
        note: publishNote.trim() || undefined,
      });
      setLocalVersion((v) => v + 1);
      setSaveState('saved');
      setSaveMessage(`Published live (v${publishedVer})`);
      setPublishNote('');
      setPublishModalOpen(false);
    } catch (err) {
      setSaveState('error');
      setSaveMessage(err instanceof Error ? err.message : 'Publish failed.');
    } finally {
      setPublishing(false);
    }
  };

  const handleRestoreRevision = async (rev: CmsRevisionRecord) => {
    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }
    setRestoringId(rev.id);
    try {
      const newVersion = await restoreRevisionToDraft(pageId, rev);
      setLocalData(rev.data);
      setLocalVersion(newVersion);
      setPuckInstanceKey((k) => k + 1);
      setSaveState('saved');
      setSaveMessage(`Restored v${rev.version} into draft`);
      setHistoryOpen(false);
    } catch (err) {
      setSaveState('error');
      setSaveMessage(err instanceof Error ? err.message : 'Restore failed.');
    } finally {
      setRestoringId(null);
    }
  };

  if (notFound) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F9FD] p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-sm space-y-4">
          <AlertTriangle className="w-9 h-9 text-amber-600 mx-auto" />
          <h1 className="font-sugo text-3xl font-black uppercase text-heading">Page Not Found</h1>
          <p className="text-sm text-body">
            The page identifier <span className="font-mono font-semibold">{pageId}</span> could not be found in your CMS.
          </p>
          <Link
            to="/admin/pages"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Pages &amp; Builder</span>
          </Link>
        </div>
      </div>
    );
  }

  if (loading || !localData || !draftDoc) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F9FD] text-heading font-semibold text-sm">
        <Loader2 className="w-5 h-5 animate-spin mr-2 text-[#0284C7]" />
        Loading Floraxen Visual Editor...
      </div>
    );
  }

  const pageTitle = activePageMeta?.title || draftDoc.title;
  const pageSlug = activePageMeta?.slug || draftDoc.slug;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Studio Top Bar matching Floraxen Labs Ocean Cobalt & Acid Lime bar */}
      <header className="min-h-14 border-b border-slate-200 bg-white px-2.5 sm:px-4 py-2 flex items-center justify-between gap-1.5 sm:gap-2 shrink-0 z-30 overflow-x-clip">
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1">
          <Link to="/admin" className="hidden sm:inline-flex items-center shrink-0" aria-label="Floraxen Admin Overview">
            <Logo className="w-7 h-7" hideText />
          </Link>

          <Link
            to="/admin/pages"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border border-slate-200 hover:border-[#0284C7] hover:bg-[#F4F9FD] text-xs font-bold text-heading shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#0284C7]" />
            <span className="hidden sm:inline">Pages</span>
          </Link>

          <select
            aria-label="Switch page in visual editor"
            value={pageId}
            onChange={(e) => navigate(`/admin/editor/${e.target.value}`)}
            className="px-2.5 sm:px-3 py-1.5 rounded-full border border-slate-200 bg-[#F4F9FD] text-xs font-bold text-heading outline-none focus:border-[#0284C7] min-w-0 flex-1 max-w-[160px] sm:max-w-[230px]"
          >
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.slug})
              </option>
            ))}
          </select>

          <span className="hidden xl:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 tabular-nums">
            {saveState === 'saving' && (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0284C7]" />
                <span>Saving draft...</span>
              </>
            )}
            {saveState === 'saved' && (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>{saveMessage || `Draft v${localVersion} saved`}</span>
              </>
            )}
            {saveState === 'unsaved' && (
              <>
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                <span>Unsaved edits...</span>
              </>
            )}
            {saveState === 'error' && (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                <span className="text-red-600">{saveMessage || 'Save error'}</span>
              </>
            )}
          </span>
        </div>

        {/* Mode Switcher */}
        <div className="hidden md:flex items-center bg-[#F4F9FD] p-1 rounded-full border border-slate-200">
          <button
            type="button"
            onClick={() => setPreviewTab('editor')}
            className={`px-3.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
              previewTab === 'editor' ? 'bg-[#0284C7] text-white shadow-xs' : 'text-slate-600 hover:text-heading'
            }`}
          >
            Visual Edit
          </button>
          <button
            type="button"
            onClick={() => setPreviewTab('draft-preview')}
            className={`inline-flex items-center gap-1 px-3.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
              previewTab === 'draft-preview' ? 'bg-[#0284C7] text-white shadow-xs' : 'text-slate-600 hover:text-heading'
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>Draft Preview</span>
          </button>
          <button
            type="button"
            onClick={() => setPreviewTab('live-preview')}
            className={`px-3.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
              previewTab === 'live-preview' ? 'bg-[#0284C7] text-white shadow-xs' : 'text-slate-600 hover:text-heading'
            }`}
          >
            Published State
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Link
            to="/admin/seo"
            title="Manage page SEO"
            className="hidden lg:inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-slate-200 hover:border-[#0284C7] hover:bg-[#F4F9FD] text-xs font-bold text-heading"
          >
            <Search className="w-3.5 h-3.5 text-[#0284C7]" />
            <span>SEO</span>
          </Link>

          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 hover:border-[#0284C7] hover:bg-[#F4F9FD] text-xs font-bold text-heading cursor-pointer"
          >
            <History className="w-3.5 h-3.5 text-[#0284C7]" />
            <span className="hidden sm:inline">Revisions</span>
          </button>

          <button
            type="button"
            onClick={handleManualSave}
            disabled={saveState === 'saving'}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-200 hover:border-[#0284C7] hover:bg-[#F4F9FD] text-xs font-bold text-heading disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-[#0284C7]" />
            <span className="hidden sm:inline">Save Draft</span>
          </button>

          <Link
            to={pageSlug}
            target="_blank"
            rel="noopener noreferrer"
            title="Open live page"
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-slate-200 hover:border-[#0284C7] hover:bg-[#F4F9FD] text-xs font-bold text-slate-700"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => handleOpenPublishModal()}
            className="inline-flex items-center gap-2 pl-4 pr-1.5 py-1 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold shadow-xs cursor-pointer"
          >
            <span>Publish</span>
            <span className="w-6 h-6 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center">
              <Rocket className="w-3 h-3" />
            </span>
          </button>
        </div>
      </header>

      {/* Optimistic Conflict Banner */}
      {conflictState && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900">
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Co-Owner Update Detected:</strong> {conflictState.author} saved Draft v
              {conflictState.latestDraft.draftVersion}. Choose how to resolve before saving.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLoadRemoteDraft}
              className="px-3.5 py-1.5 rounded-full bg-white border border-amber-300 font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
            >
              Load Their Changes
            </button>
            <button
              type="button"
              onClick={handleOverwriteWithMine}
              className="px-3.5 py-1.5 rounded-full bg-amber-800 text-white font-bold hover:bg-amber-900 cursor-pointer"
            >
              Keep Mine &amp; Overwrite
            </button>
          </div>
        </div>
      )}

      {/* Main Editor or Preview Stage */}
      <div className="flex-1 min-h-0">
        {previewTab === 'editor' && (
          <Puck
            key={`${pageId}-${puckInstanceKey}`}
            config={puckConfig}
            data={localData}
            headerTitle={pageTitle}
            headerPath={pageSlug}
            iframe={{ enabled: true, waitForStyles: true }}
            height="calc(100vh - 56px)"
            viewports={[
              { width: 1280, height: 'auto', label: 'Desktop' },
              { width: 768, height: 'auto', label: 'Tablet' },
              { width: 390, height: 'auto', label: 'Mobile' },
            ]}
            onChange={handlePuckChange}
            onPublish={handleOpenPublishModal}
          />
        )}

        {previewTab === 'draft-preview' && (
          <div className="bg-white min-h-[calc(100vh-56px)] overflow-y-auto">
            <div className="bg-[#F4F9FD] border-b border-sky-200 px-4 py-2 text-center text-xs font-bold text-[#0284C7]">
              Draft Preview — Unpublished edits for {pageTitle} ({pageSlug})
            </div>
            <Render config={puckConfig} data={localData} />
          </div>
        )}

        {previewTab === 'live-preview' && (
          <div className="bg-white min-h-[calc(100vh-56px)] overflow-y-auto">
            <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 text-center text-xs font-bold text-emerald-800">
              {activePageMeta?.publishedData
                ? `Published Snapshot (v${activePageMeta.publishedVersion}) currently live for visitors`
                : 'No CMS override published yet — visitors currently see the built-in template.'}
            </div>
            {activePageMeta?.publishedData ? (
              <Render config={puckConfig} data={activePageMeta.publishedData} />
            ) : (
              <div className="py-20 text-center text-sm text-slate-500">
                Publish your draft to activate live CMS rendering for {pageSlug}.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Revision History Drawer */}
      {historyOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Revision History"
        >
          <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-[#F4F9FD]">
              <div>
                <h2 className="font-krisha text-2xl text-heading tracking-wide">Revision History</h2>
                <p className="text-xs text-slate-500">Restore any published snapshot back into your draft.</p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="p-1.5 rounded-full text-slate-500 hover:text-heading hover:bg-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {revisions.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  No revision snapshots yet. Publishing creates an immutable snapshot automatically.
                </p>
              ) : (
                revisions.map((rev) => {
                  const dt = (rev.createdAt as { toDate?: () => Date } | undefined)?.toDate?.();
                  return (
                    <div
                      key={rev.id}
                      className="p-4 rounded-2xl border border-slate-200 bg-[#F4F9FD]/75 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#0284C7] uppercase tabular-nums">
                          {rev.kind} · v{rev.version}
                        </span>
                        <span className="text-[11px] text-slate-500 tabular-nums">
                          {dt ? dt.toLocaleString() : 'Just now'}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-heading">{rev.note || 'Snapshot saved'}</p>
                      <p className="text-[11px] text-slate-500">By {rev.authorEmail}</p>
                      <button
                        type="button"
                        disabled={restoringId === rev.id}
                        onClick={() => handleRestoreRevision(rev)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 hover:border-[#0284C7] text-xs font-bold text-heading cursor-pointer disabled:opacity-50"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-[#0284C7]" />
                        <span>{restoringId === rev.id ? 'Restoring...' : 'Restore to Draft'}</span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Publish Confirmation Modal */}
      {publishModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Publish page changes"
        >
          <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-[#F4F9FD]">
              <h2 className="font-krisha text-2xl text-heading tracking-wide">Publish Live Changes</h2>
              <button
                type="button"
                onClick={() => setPublishModalOpen(false)}
                className="p-1.5 rounded-full text-slate-500 hover:text-heading hover:bg-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-4 rounded-2xl bg-[#F4F9FD] border border-sky-200 text-xs text-body leading-relaxed">
                Publishing updates <strong className="text-heading">{pageTitle}</strong> ({pageSlug})
                immediately for all live visitors across the website with zero redeploy required.
              </div>

              <div>
                <label htmlFor="publish-note" className="block text-xs font-bold text-heading mb-1.5">
                  Revision Note (Optional)
                </label>
                <input
                  id="publish-note"
                  type="text"
                  value={publishNote}
                  onChange={(e) => setPublishNote(e.target.value)}
                  placeholder="e.g. Updated hero CTA copy and seasonal offer"
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-sm text-heading outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPublishModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-slate-200 text-xs font-bold text-body hover:text-heading cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={publishing}
                  onClick={handleConfirmPublish}
                  className="inline-flex items-center gap-2 pl-5 pr-2 py-1.5 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold disabled:opacity-50 cursor-pointer"
                >
                  {publishing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Publishing...</span>
                    </>
                  ) : (
                    <>
                      <span>Publish Now</span>
                      <span className="w-7 h-7 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center">
                        <Rocket className="w-3.5 h-3.5" />
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
