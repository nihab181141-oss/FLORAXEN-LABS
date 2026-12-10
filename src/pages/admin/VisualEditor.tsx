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
} from 'lucide-react';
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
    setConflictState(null);
    setLocalData(null);

    ensurePageDraftExists(pageId)
      .then((initial) => {
        if (!active || !initial) return;
        setDraftDoc(initial);
        setLocalData(initial.draftData);
        setLocalVersion(initial.draftVersion || 1);
        setPuckInstanceKey((k) => k + 1);
        hasHydratedRef.current = true;
        setSaveState('saved');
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
    if (dataFromPuck) {
      setLocalData(dataFromPuck);
    }
    setPublishModalOpen(true);
  };

  const handleConfirmPublish = async () => {
    if (!localData || !draftDoc) return;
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
    setRestoringId(rev.id);
    try {
      await restoreRevisionToDraft(pageId, rev);
      setLocalData(rev.data);
      setPuckInstanceKey((k) => k + 1);
      setSaveState('saved');
      setHistoryOpen(false);
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : 'Restore failed.');
    } finally {
      setRestoringId(null);
    }
  };

  if (loading || !localData || !draftDoc) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface text-body text-sm">
        <Loader2 className="w-5 h-5 animate-spin mr-2 text-primary" />
        Loading Floraxen Visual Editor...
      </div>
    );
  }

  const pageTitle = activePageMeta?.title || draftDoc.title;
  const pageSlug = activePageMeta?.slug || draftDoc.slug;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Studio Top Bar */}
      <header className="h-14 border-b border-slate-200 bg-white px-3 sm:px-4 flex items-center justify-between gap-2 shrink-0 z-30">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            to="/admin/pages"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-heading shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Pages</span>
          </Link>

          <select
            aria-label="Switch page in visual editor"
            value={pageId}
            onChange={(e) => navigate(`/admin/editor/${e.target.value}`)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-bold text-heading outline-none focus:border-primary max-w-[180px] sm:max-w-[240px]"
          >
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.slug})
              </option>
            ))}
          </select>

          <span className="hidden lg:inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
            {saveState === 'saving' && (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                Saving draft...
              </>
            )}
            {saveState === 'saved' && (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                {saveMessage || `Draft v${localVersion} saved`}
              </>
            )}
            {saveState === 'unsaved' && (
              <>
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                Unsaved edits...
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
        <div className="hidden md:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setPreviewTab('editor')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              previewTab === 'editor' ? 'bg-white text-heading shadow-xs' : 'text-slate-600 hover:text-heading'
            }`}
          >
            Visual Edit
          </button>
          <button
            type="button"
            onClick={() => setPreviewTab('draft-preview')}
            className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              previewTab === 'draft-preview' ? 'bg-white text-heading shadow-xs' : 'text-slate-600 hover:text-heading'
            }`}
          >
            <Eye className="w-3 h-3" />
            Draft Preview
          </button>
          <button
            type="button"
            onClick={() => setPreviewTab('live-preview')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              previewTab === 'live-preview' ? 'bg-white text-heading shadow-xs' : 'text-slate-600 hover:text-heading'
            }`}
          >
            Published State
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-heading cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Revisions</span>
          </button>

          <button
            type="button"
            onClick={handleManualSave}
            disabled={saveState === 'saving'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-heading disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Save Draft</span>
          </button>

          <Link
            to={pageSlug}
            target="_blank"
            rel="noopener noreferrer"
            title="Open live page"
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => handleOpenPublishModal()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            <Rocket className="w-3.5 h-3.5" />
            Publish
          </button>
        </div>
      </header>

      {/* Optimistic Conflict Banner */}
      {conflictState && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900">
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Co-Admin Update Detected:</strong> {conflictState.author} saved Draft v
              {conflictState.latestDraft.draftVersion}. Choose how to resolve before saving.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLoadRemoteDraft}
              className="px-3 py-1 rounded-lg bg-white border border-amber-300 font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
            >
              Load Their Changes
            </button>
            <button
              type="button"
              onClick={handleOverwriteWithMine}
              className="px-3 py-1 rounded-lg bg-amber-800 text-white font-bold hover:bg-amber-900 cursor-pointer"
            >
              Keep Mine & Overwrite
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
            <div className="bg-sky-50 border-b border-sky-200 px-4 py-2 text-center text-xs font-semibold text-[#0284C7]">
              Draft Preview — Showing unpublished edits for {pageTitle} ({pageSlug})
            </div>
            <Render config={puckConfig} data={localData} />
          </div>
        )}

        {previewTab === 'live-preview' && (
          <div className="bg-white min-h-[calc(100vh-56px)] overflow-y-auto">
            <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 text-center text-xs font-semibold text-emerald-800">
              {activePageMeta?.publishedData
                ? `Published Snapshot (v${activePageMeta.publishedVersion}) currently served to visitors`
                : 'No CMS override published yet — visitors currently see the built-in template.'}
            </div>
            {activePageMeta?.publishedData ? (
              <Render config={puckConfig} data={activePageMeta.publishedData} />
            ) : (
              <div className="py-20 text-center text-sm text-muted">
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
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-heading">Revision History</h2>
                <p className="text-xs text-muted">Restore any published version back into your draft.</p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="p-1.5 rounded-lg text-muted hover:text-heading cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {revisions.length === 0 ? (
                <p className="text-xs text-muted py-8 text-center">
                  No revision snapshots yet. Publishing creates an immutable snapshot automatically.
                </p>
              ) : (
                revisions.map((rev) => {
                  const dt = (rev.createdAt as { toDate?: () => Date } | undefined)?.toDate?.();
                  return (
                    <div
                      key={rev.id}
                      className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-heading uppercase">
                          {rev.kind} · v{rev.version}
                        </span>
                        <span className="text-[11px] text-muted">
                          {dt ? dt.toLocaleString() : 'Just now'}
                        </span>
                      </div>
                      <p className="text-xs text-body">{rev.note || 'Snapshot saved'}</p>
                      <p className="text-[11px] text-muted">By {rev.authorEmail}</p>
                      <button
                        type="button"
                        disabled={restoringId === rev.id}
                        onClick={() => handleRestoreRevision(rev)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-primary text-xs font-semibold text-heading cursor-pointer disabled:opacity-50"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {restoringId === rev.id ? 'Restoring...' : 'Restore to Draft'}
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
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-lg font-bold text-heading">Publish Live Changes</h2>
              <button
                type="button"
                onClick={() => setPublishModalOpen(false)}
                className="p-1.5 rounded-lg text-muted hover:text-heading cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-xs text-slate-700 leading-relaxed">
                Publishing updates <strong className="text-heading">{pageTitle}</strong> ({pageSlug})
                immediately for all live visitors across the website with zero redeploy required.
              </div>

              <div>
                <label htmlFor="publish-note" className="block text-xs font-semibold text-heading mb-1.5">
                  Revision Note (Optional)
                </label>
                <input
                  id="publish-note"
                  type="text"
                  value={publishNote}
                  onChange={(e) => setPublishNote(e.target.value)}
                  placeholder="e.g. Updated hero CTA copy and seasonal offer"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-heading outline-none focus:border-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPublishModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-body hover:text-heading cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={publishing}
                  onClick={handleConfirmPublish}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
                >
                  {publishing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    <>
                      <Rocket className="w-4 h-4" />
                      Publish Now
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
