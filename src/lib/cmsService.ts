import type { Data } from '@puckeditor/core';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, OperationType, handleFirestoreError } from '@/lib/firebase';
import { DEFAULT_GLOBAL_SETTINGS, type GlobalSiteSettings } from '@/config/designTokens';
import { normalizeSlug, sanitizeText, sanitizeUrl, slugToPageId } from '@/lib/sanitize';
import {
  createBlankPageData,
  SYSTEM_PAGE_SEEDS,
  type PageSeoMeta,
} from '@/puck/defaultPages';

export interface CmsPageRecord {
  id: string;
  slug: string;
  title: string;
  status: 'draft' | 'published';
  isSystemPage: boolean;
  publishedVersion: number;
  draftVersion: number;
  publishedData?: Data;
  seo?: PageSeoMeta;
  updatedBy: string;
  publishedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  publishedAt?: unknown;
}

export interface CmsDraftRecord {
  pageId: string;
  slug: string;
  title: string;
  draftData: Data;
  draftSeo?: PageSeoMeta;
  draftVersion: number;
  lastSavedBy: string;
  activeEditorEmail?: string;
  activeEditorAt?: unknown;
  updatedAt?: unknown;
}

export interface CmsRevisionRecord {
  id: string;
  pageId: string;
  version: number;
  kind: 'draft' | 'publish' | 'restore';
  note?: string;
  data: Data;
  seo?: PageSeoMeta;
  authorEmail: string;
  createdAt?: unknown;
}

export interface AdminLogRecord {
  id: string;
  actorEmail: string;
  action: string;
  targetId: string;
  summary: string;
  createdAt?: unknown;
}

function getCurrentAdminEmail(): string {
  const email = auth?.currentUser?.email?.trim().toLowerCase();
  if (!email) {
    throw new Error('Administrator authentication is required.');
  }
  return email;
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val !== undefined) {
        out[key] = stripUndefined(val);
      }
    }
    return out as T;
  }
  return value;
}

function sanitizeSeo(seo: Partial<PageSeoMeta> | undefined, slug: string, fallbackTitle: string): PageSeoMeta {
  const baseSlug = normalizeSlug(slug);
  return {
    title: sanitizeText(seo?.title || `${fallbackTitle} | Floraxen Labs`, 160),
    description: sanitizeText(
      seo?.description || DEFAULT_GLOBAL_SETTINGS.seoDefaults.defaultDescription,
      320
    ),
    canonicalUrl: sanitizeUrl(
      seo?.canonicalUrl || `${DEFAULT_GLOBAL_SETTINGS.seoDefaults.canonicalBase}${baseSlug === '/' ? '/' : baseSlug}`,
      `${DEFAULT_GLOBAL_SETTINGS.seoDefaults.canonicalBase}${baseSlug}`
    ),
    ogImage: sanitizeUrl(
      seo?.ogImage || DEFAULT_GLOBAL_SETTINGS.seoDefaults.defaultOgImage,
      DEFAULT_GLOBAL_SETTINGS.seoDefaults.defaultOgImage
    ),
    robots: seo?.robots === 'noindex, nofollow' ? 'noindex, nofollow' : 'index, follow',
  };
}

export async function logAdminAction(
  action: string,
  targetId: string,
  summary: string
): Promise<void> {
  if (!db) return;
  const actorEmail = getCurrentAdminEmail();
  const logId = `log_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  try {
    await setDoc(doc(db, 'admin_logs', logId), {
      actorEmail,
      action: sanitizeText(action, 80),
      targetId: sanitizeText(targetId, 160),
      summary: sanitizeText(summary, 300),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admin_logs/${logId}`);
  }
}

export async function ensureCmsInitialized(): Promise<void> {
  if (!db) return;
  const adminEmail = getCurrentAdminEmail();

  // 1. Seed global settings if missing
  try {
    const settingsRef = doc(db, 'cms_settings', 'global');
    const settingsSnap = await getDoc(settingsRef);
    if (!settingsSnap.exists()) {
      await setDoc(settingsRef, {
        ...stripUndefined(DEFAULT_GLOBAL_SETTINGS),
        updatedBy: adminEmail,
        version: 2,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'cms_settings/global');
  }

  // 2. Seed any missing system page metadata & drafts
  try {
    const existingPagesSnap = await getDocs(collection(db, 'cms_pages'));
    const existingIds = new Set(existingPagesSnap.docs.map((d) => d.id));
    const missingSeeds = SYSTEM_PAGE_SEEDS.filter((seed) => !existingIds.has(seed.id));

    if (missingSeeds.length > 0) {
      const batch = writeBatch(db);
      for (const seed of missingSeeds) {
        batch.set(doc(db, 'cms_pages', seed.id), {
          id: seed.id,
          slug: seed.slug,
          title: seed.title,
          status: 'draft',
          isSystemPage: true,
          publishedVersion: 0,
          draftVersion: 1,
          seo: stripUndefined(seed.seo),
          updatedBy: adminEmail,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'cms_drafts', seed.id), {
          pageId: seed.id,
          slug: seed.slug,
          title: seed.title,
          draftData: stripUndefined(seed.data),
          draftSeo: stripUndefined(seed.seo),
          draftVersion: 1,
          lastSavedBy: adminEmail,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'cms_pages');
  }
}

export async function ensurePageDraftExists(pageId: string): Promise<CmsDraftRecord | null> {
  if (!db) return null;
  const adminEmail = getCurrentAdminEmail();
  const draftRef = doc(db, 'cms_drafts', pageId);

  try {
    const snap = await getDoc(draftRef);
    if (snap.exists()) {
      return snap.data() as CmsDraftRecord;
    }

    const seed = SYSTEM_PAGE_SEEDS.find((s) => s.id === pageId);
    const pageSnap = await getDoc(doc(db, 'cms_pages', pageId));
    const pageData = pageSnap.exists() ? (pageSnap.data() as CmsPageRecord) : null;

    if (!seed && !pageData) {
      return null;
    }

    const title = pageData?.title || seed?.title || 'Untitled Page';
    const slug = pageData?.slug || seed?.slug || `/${pageId}`;
    const draftPayload: CmsDraftRecord = {
      pageId,
      slug,
      title,
      draftData: stripUndefined(pageData?.publishedData || seed?.data || createBlankPageData(title)),
      draftSeo: stripUndefined(pageData?.seo || seed?.seo || sanitizeSeo(undefined, slug, title)),
      draftVersion: pageData?.draftVersion || 1,
      lastSavedBy: adminEmail,
      updatedAt: serverTimestamp(),
    };

    if (!pageSnap.exists() && seed) {
      await setDoc(doc(db, 'cms_pages', pageId), {
        id: pageId,
        slug,
        title,
        status: 'draft',
        isSystemPage: seed.isSystemPage,
        publishedVersion: 0,
        draftVersion: 1,
        seo: draftPayload.draftSeo,
        updatedBy: adminEmail,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await setDoc(draftRef, draftPayload);
    return draftPayload;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `cms_drafts/${pageId}`);
  }
}

export interface SaveDraftResult {
  saved: boolean;
  conflict: boolean;
  newVersion: number;
  conflictAuthor?: string;
  latestDraft?: CmsDraftRecord;
}

export async function savePageDraft(params: {
  pageId: string;
  title: string;
  slug: string;
  draftData: Data;
  draftSeo?: PageSeoMeta;
  expectedVersion: number;
  forceOverwrite?: boolean;
}): Promise<SaveDraftResult> {
  if (!db) {
    throw new Error('Firestore is not initialized.');
  }
  const adminEmail = getCurrentAdminEmail();
  const cleanTitle = sanitizeText(params.title, 160) || 'Untitled Page';
  const cleanSlug = normalizeSlug(params.slug);
  const cleanData = stripUndefined(params.draftData);
  const cleanSeo = stripUndefined(sanitizeSeo(params.draftSeo, cleanSlug, cleanTitle));

  const draftRef = doc(db, 'cms_drafts', params.pageId);
  const pageRef = doc(db, 'cms_pages', params.pageId);

  try {
    const result = await runTransaction(db, async (tx) => {
      const draftSnap = await tx.get(draftRef);
      const pageSnap = await tx.get(pageRef);

      if (draftSnap.exists()) {
        const current = draftSnap.data() as CmsDraftRecord;
        if (
          !params.forceOverwrite &&
          current.draftVersion > params.expectedVersion &&
          current.lastSavedBy &&
          current.lastSavedBy !== adminEmail
        ) {
          return {
            saved: false,
            conflict: true,
            newVersion: current.draftVersion,
            conflictAuthor: current.lastSavedBy,
            latestDraft: current,
          };
        }

        const nextVersion = Math.max(current.draftVersion, params.expectedVersion) + 1;
        tx.update(draftRef, {
          title: cleanTitle,
          slug: cleanSlug,
          draftData: cleanData,
          draftSeo: cleanSeo,
          draftVersion: nextVersion,
          lastSavedBy: adminEmail,
          activeEditorEmail: adminEmail,
          activeEditorAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        if (pageSnap.exists()) {
          tx.update(pageRef, {
            title: cleanTitle,
            slug: cleanSlug,
            draftVersion: nextVersion,
            seo: cleanSeo,
            updatedBy: adminEmail,
            updatedAt: serverTimestamp(),
          });
        }

        return {
          saved: true,
          conflict: false,
          newVersion: nextVersion,
        };
      }

      const initialVersion = Math.max(1, params.expectedVersion);
      tx.set(draftRef, {
        pageId: params.pageId,
        slug: cleanSlug,
        title: cleanTitle,
        draftData: cleanData,
        draftSeo: cleanSeo,
        draftVersion: initialVersion,
        lastSavedBy: adminEmail,
        activeEditorEmail: adminEmail,
        activeEditorAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return {
        saved: true,
        conflict: false,
        newVersion: initialVersion,
      };
    });

    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `cms_drafts/${params.pageId}`);
  }
}

export async function publishCmsPage(params: {
  pageId: string;
  title: string;
  slug: string;
  data: Data;
  seo?: PageSeoMeta;
  note?: string;
}): Promise<number> {
  if (!db) throw new Error('Firestore is not initialized.');
  const adminEmail = getCurrentAdminEmail();
  const cleanTitle = sanitizeText(params.title, 160) || 'Untitled Page';
  const cleanSlug = normalizeSlug(params.slug);
  const cleanData = stripUndefined(params.data);
  const cleanSeo = stripUndefined(sanitizeSeo(params.seo, cleanSlug, cleanTitle));

  const pageRef = doc(db, 'cms_pages', params.pageId);
  const draftRef = doc(db, 'cms_drafts', params.pageId);

  let newPublishedVersion = 1;

  try {
    await runTransaction(db, async (tx) => {
      const pageSnap = await tx.get(pageRef);
      const draftSnap = await tx.get(draftRef);

      const prevPublishedVersion = pageSnap.exists()
        ? Number((pageSnap.data() as CmsPageRecord).publishedVersion || 0)
        : 0;
      const prevDraftVersion = draftSnap.exists()
        ? Number((draftSnap.data() as CmsDraftRecord).draftVersion || 1)
        : 1;

      newPublishedVersion = prevPublishedVersion + 1;
      const nextDraftVersion = prevDraftVersion + 1;

      if (pageSnap.exists()) {
        tx.update(pageRef, {
          title: cleanTitle,
          slug: cleanSlug,
          status: 'published',
          publishedVersion: newPublishedVersion,
          draftVersion: nextDraftVersion,
          publishedData: cleanData,
          seo: cleanSeo,
          updatedBy: adminEmail,
          publishedBy: adminEmail,
          updatedAt: serverTimestamp(),
          publishedAt: serverTimestamp(),
        });
      } else {
        tx.set(pageRef, {
          id: params.pageId,
          slug: cleanSlug,
          title: cleanTitle,
          status: 'published',
          isSystemPage: SYSTEM_PAGE_SEEDS.some((s) => s.id === params.pageId),
          publishedVersion: newPublishedVersion,
          draftVersion: nextDraftVersion,
          publishedData: cleanData,
          seo: cleanSeo,
          updatedBy: adminEmail,
          publishedBy: adminEmail,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          publishedAt: serverTimestamp(),
        });
      }

      if (draftSnap.exists()) {
        tx.update(draftRef, {
          title: cleanTitle,
          slug: cleanSlug,
          draftData: cleanData,
          draftSeo: cleanSeo,
          draftVersion: nextDraftVersion,
          lastSavedBy: adminEmail,
          activeEditorEmail: adminEmail,
          activeEditorAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.set(draftRef, {
          pageId: params.pageId,
          slug: cleanSlug,
          title: cleanTitle,
          draftData: cleanData,
          draftSeo: cleanSeo,
          draftVersion: nextDraftVersion,
          lastSavedBy: adminEmail,
          activeEditorEmail: adminEmail,
          activeEditorAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    });

    const revId = `rev_${Date.now().toString(36)}_v${newPublishedVersion}`;
    await setDoc(doc(db, 'cms_pages', params.pageId, 'revisions', revId), {
      pageId: params.pageId,
      version: newPublishedVersion,
      kind: 'publish',
      note: sanitizeText(params.note || `Published v${newPublishedVersion}`, 240),
      data: cleanData,
      seo: cleanSeo,
      authorEmail: adminEmail,
      createdAt: serverTimestamp(),
    });

    await logAdminAction(
      'publish_page',
      params.pageId,
      `Published "${cleanTitle}" (${cleanSlug}) v${newPublishedVersion}`
    );

    return newPublishedVersion;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `cms_pages/${params.pageId}`);
  }
}

export async function restoreRevisionToDraft(
  pageId: string,
  revision: CmsRevisionRecord
): Promise<number> {
  if (!db) return 1;
  const adminEmail = getCurrentAdminEmail();
  const pageSnap = await getDoc(doc(db, 'cms_pages', pageId)).catch((err) =>
    handleFirestoreError(err, OperationType.GET, `cms_pages/${pageId}`)
  );
  if (!pageSnap.exists()) {
    throw new Error('Target page no longer exists.');
  }
  const page = pageSnap.data() as CmsPageRecord;

  const saveResult = await savePageDraft({
    pageId,
    title: page.title,
    slug: page.slug,
    draftData: revision.data,
    draftSeo: revision.seo || page.seo,
    expectedVersion: page.draftVersion || 1,
    forceOverwrite: true,
  });

  const revId = `rev_${Date.now().toString(36)}_restore`;
  try {
    await setDoc(doc(db, 'cms_pages', pageId, 'revisions', revId), {
      pageId,
      version: saveResult.newVersion,
      kind: 'restore',
      note: sanitizeText(`Restored from v${revision.version} (${revision.kind})`, 240),
      data: stripUndefined(revision.data),
      ...(revision.seo ? { seo: stripUndefined(revision.seo) } : {}),
      authorEmail: adminEmail,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `cms_pages/${pageId}/revisions/${revId}`);
  }

  await logAdminAction(
    'restore_revision',
    pageId,
    `Restored revision v${revision.version} into draft for "${page.title}"`
  );

  return saveResult.newVersion;
}

export async function unpublishCmsPage(pageId: string): Promise<void> {
  if (!db) return;
  const adminEmail = getCurrentAdminEmail();
  const pageRef = doc(db, 'cms_pages', pageId);
  const pageSnap = await getDoc(pageRef).catch((err) =>
    handleFirestoreError(err, OperationType.GET, `cms_pages/${pageId}`)
  );
  if (!pageSnap.exists()) return;
  const page = pageSnap.data() as CmsPageRecord;

  try {
    await setDoc(
      pageRef,
      {
        status: 'draft',
        updatedBy: adminEmail,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `cms_pages/${pageId}`);
  }

  await logAdminAction('unpublish_page', pageId, `Unpublished "${page.title}" (${page.slug}) to draft`);
}

export async function updatePageTitle(pageId: string, title: string): Promise<void> {
  if (!db) return;
  const adminEmail = getCurrentAdminEmail();
  const cleanTitle = sanitizeText(title, 160);
  if (!cleanTitle) {
    throw new Error('Page title cannot be empty.');
  }

  const pageRef = doc(db, 'cms_pages', pageId);
  const draftRef = doc(db, 'cms_drafts', pageId);

  try {
    await setDoc(
      pageRef,
      {
        title: cleanTitle,
        updatedBy: adminEmail,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    const draftSnap = await getDoc(draftRef);
    if (draftSnap.exists()) {
      await setDoc(
        draftRef,
        {
          title: cleanTitle,
          lastSavedBy: adminEmail,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `cms_pages/${pageId}`);
  }

  await logAdminAction('rename_page', pageId, `Renamed page ${pageId} to "${cleanTitle}"`);
}

export async function createCustomPage(params: {
  title: string;
  slug: string;
}): Promise<string> {
  if (!db) throw new Error('Firestore is not initialized.');
  const adminEmail = getCurrentAdminEmail();
  const cleanTitle = sanitizeText(params.title, 160) || 'New Custom Page';
  const cleanSlug = normalizeSlug(params.slug);
  const pageId = slugToPageId(cleanSlug);

  if (!pageId || pageId === 'home') {
    throw new Error('Please choose a unique page path such as /special-offer.');
  }

  const existing = await getDoc(doc(db, 'cms_pages', pageId)).catch((err) =>
    handleFirestoreError(err, OperationType.GET, `cms_pages/${pageId}`)
  );
  if (existing.exists()) {
    throw new Error(`A page with slug "${cleanSlug}" already exists.`);
  }

  const blankData = stripUndefined(createBlankPageData(cleanTitle));
  const initialSeo = stripUndefined(sanitizeSeo(undefined, cleanSlug, cleanTitle));

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'cms_pages', pageId), {
      id: pageId,
      slug: cleanSlug,
      title: cleanTitle,
      status: 'draft',
      isSystemPage: false,
      publishedVersion: 0,
      draftVersion: 1,
      seo: initialSeo,
      updatedBy: adminEmail,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'cms_drafts', pageId), {
      pageId,
      slug: cleanSlug,
      title: cleanTitle,
      draftData: blankData,
      draftSeo: initialSeo,
      draftVersion: 1,
      lastSavedBy: adminEmail,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `cms_pages/${pageId}`);
  }

  await logAdminAction('create_page', pageId, `Created page "${cleanTitle}" (${cleanSlug})`);
  return pageId;
}

export async function duplicateCmsPage(sourcePageId: string): Promise<string> {
  if (!db) throw new Error('Firestore is not initialized.');
  const adminEmail = getCurrentAdminEmail();

  const sourceDraft = await ensurePageDraftExists(sourcePageId);
  const sourcePageSnap = await getDoc(doc(db, 'cms_pages', sourcePageId)).catch((err) =>
    handleFirestoreError(err, OperationType.GET, `cms_pages/${sourcePageId}`)
  );

  if (!sourcePageSnap.exists() || !sourceDraft) {
    throw new Error('Source page could not be found.');
  }

  const sourcePage = sourcePageSnap.data() as CmsPageRecord;
  const suffix = Date.now().toString(36).slice(-4);
  const cleanTitle = sanitizeText(`${sourcePage.title} (Copy)`, 160);
  const baseSlug = sourcePage.slug === '/' ? '/home' : sourcePage.slug;
  const cleanSlug = normalizeSlug(`${baseSlug}-copy-${suffix}`);
  const newPageId = slugToPageId(cleanSlug);
  const initialSeo = stripUndefined(sanitizeSeo(sourceDraft.draftSeo, cleanSlug, cleanTitle));

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'cms_pages', newPageId), {
      id: newPageId,
      slug: cleanSlug,
      title: cleanTitle,
      status: 'draft',
      isSystemPage: false,
      publishedVersion: 0,
      draftVersion: 1,
      seo: initialSeo,
      updatedBy: adminEmail,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'cms_drafts', newPageId), {
      pageId: newPageId,
      slug: cleanSlug,
      title: cleanTitle,
      draftData: stripUndefined(sourceDraft.draftData),
      draftSeo: initialSeo,
      draftVersion: 1,
      lastSavedBy: adminEmail,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `cms_pages/${newPageId}`);
  }

  await logAdminAction('duplicate_page', newPageId, `Duplicated "${sourcePage.title}" as "${cleanTitle}"`);
  return newPageId;
}

export async function deleteCustomPage(pageId: string): Promise<void> {
  if (!db) return;
  const pageSnap = await getDoc(doc(db, 'cms_pages', pageId)).catch((err) =>
    handleFirestoreError(err, OperationType.GET, `cms_pages/${pageId}`)
  );
  if (!pageSnap.exists()) return;
  const page = pageSnap.data() as CmsPageRecord;
  if (page.isSystemPage) {
    throw new Error('Core system pages cannot be deleted. You can unpublish overrides or reset to default template.');
  }

  try {
    const revsSnap = await getDocs(collection(db, 'cms_pages', pageId, 'revisions'));
    for (const revDoc of revsSnap.docs) {
      await deleteDoc(revDoc.ref);
    }
    await deleteDoc(doc(db, 'cms_drafts', pageId)).catch(() => undefined);
    await deleteDoc(doc(db, 'cms_pages', pageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `cms_pages/${pageId}`);
  }

  await logAdminAction('delete_page', pageId, `Deleted custom page "${page.title}" (${page.slug})`);
}

export async function revertSystemPageToDefault(pageId: string): Promise<void> {
  if (!db) return;
  const adminEmail = getCurrentAdminEmail();
  const seed = SYSTEM_PAGE_SEEDS.find((s) => s.id === pageId);
  if (!seed) return;

  const pageRef = doc(db, 'cms_pages', pageId);
  const draftRef = doc(db, 'cms_drafts', pageId);

  try {
    const pageSnap = await getDoc(pageRef);
    if (pageSnap.exists()) {
      await setDoc(
        pageRef,
        {
          slug: seed.slug,
          title: seed.title,
          status: 'draft',
          publishedVersion: 0,
          draftVersion: 1,
          publishedData: stripUndefined(seed.data),
          seo: stripUndefined(seed.seo),
          updatedBy: adminEmail,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } else {
      await setDoc(pageRef, {
        id: pageId,
        slug: seed.slug,
        title: seed.title,
        status: 'draft',
        isSystemPage: true,
        publishedVersion: 0,
        draftVersion: 1,
        seo: stripUndefined(seed.seo),
        updatedBy: adminEmail,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await setDoc(draftRef, {
      pageId,
      slug: seed.slug,
      title: seed.title,
      draftData: stripUndefined(seed.data),
      draftSeo: stripUndefined(seed.seo),
      draftVersion: 1,
      lastSavedBy: adminEmail,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `cms_pages/${pageId}`);
  }

  await logAdminAction('reset_page', pageId, `Reverted "${seed.title}" back to built-in default template`);
}

export async function updatePageSeo(pageId: string, seo: PageSeoMeta): Promise<void> {
  if (!db) return;
  const adminEmail = getCurrentAdminEmail();
  const pageSnap = await getDoc(doc(db, 'cms_pages', pageId)).catch((err) =>
    handleFirestoreError(err, OperationType.GET, `cms_pages/${pageId}`)
  );
  if (!pageSnap.exists()) {
    throw new Error('Selected page was not found.');
  }
  const page = pageSnap.data() as CmsPageRecord;
  const cleanSeo = stripUndefined(sanitizeSeo(seo, page.slug, page.title));

  try {
    await setDoc(
      doc(db, 'cms_pages', pageId),
      {
        seo: cleanSeo,
        updatedBy: adminEmail,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    const draftRef = doc(db, 'cms_drafts', pageId);
    const draftSnap = await getDoc(draftRef);
    if (draftSnap.exists()) {
      await setDoc(
        draftRef,
        {
          draftSeo: cleanSeo,
          lastSavedBy: adminEmail,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `cms_pages/${pageId}`);
  }

  await logAdminAction('update_seo', pageId, `Updated SEO metadata for "${page.title}" (${page.slug})`);
}

export async function publishPageSeoLive(pageId: string, seo: PageSeoMeta): Promise<number> {
  const draft = await ensurePageDraftExists(pageId);
  if (!draft) {
    throw new Error('Unable to load page template for publishing SEO.');
  }
  return publishCmsPage({
    pageId,
    title: draft.title,
    slug: draft.slug,
    data: draft.draftData,
    seo,
    note: 'Updated & published SEO metadata',
  });
}

export async function saveGlobalSiteSettings(settings: GlobalSiteSettings): Promise<void> {
  if (!db) return;
  const adminEmail = getCurrentAdminEmail();
  const cleanSettings: GlobalSiteSettings = {
    theme: stripUndefined(settings.theme),
    navigation: {
      links: (settings.navigation.links || []).slice(0, 10).map((l) => ({
        name: sanitizeText(l.name, 40),
        href: sanitizeUrl(l.href, '/'),
      })),
      ctaLabel: sanitizeText(settings.navigation.ctaLabel, 40) || 'Get Started',
      ctaHref: sanitizeUrl(settings.navigation.ctaHref, '/book'),
      footerDescription: sanitizeText(settings.navigation.footerDescription, 400),
      footerColumns: (settings.navigation.footerColumns || []).slice(0, 4).map((col) => ({
        title: sanitizeText(col.title, 40),
        links: (col.links || []).slice(0, 10).map((l) => ({
          name: sanitizeText(l.name, 50),
          href: sanitizeUrl(l.href, '/'),
        })),
      })),
      copyrightText: sanitizeText(settings.navigation.copyrightText, 160),
    },
    announcement: {
      enabled: Boolean(settings.announcement.enabled),
      badge: sanitizeText(settings.announcement.badge, 40),
      text: sanitizeText(settings.announcement.text, 200),
      ctaLabel: sanitizeText(settings.announcement.ctaLabel, 40),
      ctaHref: sanitizeUrl(settings.announcement.ctaHref, '/audit'),
      variant: settings.announcement.variant || 'lime',
    },
    seoDefaults: {
      siteName: sanitizeText(settings.seoDefaults.siteName, 80) || 'Floraxen Labs',
      titleTemplate: sanitizeText(settings.seoDefaults.titleTemplate, 100) || '%s | Floraxen Labs',
      defaultDescription: sanitizeText(settings.seoDefaults.defaultDescription, 320),
      defaultOgImage: sanitizeUrl(
        settings.seoDefaults.defaultOgImage,
        DEFAULT_GLOBAL_SETTINGS.seoDefaults.defaultOgImage
      ),
      canonicalBase: sanitizeUrl(
        settings.seoDefaults.canonicalBase,
        DEFAULT_GLOBAL_SETTINGS.seoDefaults.canonicalBase
      ),
    },
    updatedBy: adminEmail,
    version: Math.max(1, Number(settings.version || 1) + 1),
  };

  try {
    await setDoc(doc(db, 'cms_settings', 'global'), {
      ...stripUndefined(cleanSettings),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'cms_settings/global');
  }

  await logAdminAction('update_settings', 'global', 'Updated global theme, navigation, and site settings');
}

/* Subscriptions */

export function subscribePublishedPages(
  onPages: (pages: CmsPageRecord[]) => void
): Unsubscribe {
  if (!db) {
    onPages([]);
    return () => {};
  }

  const q = query(collection(db, 'cms_pages'), where('status', '==', 'published'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        ...(d.data() as CmsPageRecord),
        id: d.id,
      }));
      onPages(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'cms_pages');
      } catch {
        // Logged cleanly
      }
    }
  );
}

export function subscribeAllCmsPages(
  onPages: (pages: CmsPageRecord[]) => void
): Unsubscribe {
  if (!db) {
    onPages([]);
    return () => {};
  }

  const q = query(collection(db, 'cms_pages'), orderBy('updatedAt', 'desc'), limit(150));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        ...(d.data() as CmsPageRecord),
        id: d.id,
      }));
      onPages(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'cms_pages');
      } catch {
        // Logged cleanly
      }
    }
  );
}

export function subscribeDraftDocument(
  pageId: string,
  onDraft: (draft: CmsDraftRecord | null) => void
): Unsubscribe {
  if (!db || !pageId) {
    onDraft(null);
    return () => {};
  }

  return onSnapshot(
    doc(db, 'cms_drafts', pageId),
    (snap) => {
      onDraft(snap.exists() ? (snap.data() as CmsDraftRecord) : null);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, `cms_drafts/${pageId}`);
      } catch {
        // Logged cleanly
      }
    }
  );
}

export function subscribePageRevisions(
  pageId: string,
  onRevs: (revs: CmsRevisionRecord[]) => void
): Unsubscribe {
  if (!db || !pageId) {
    onRevs([]);
    return () => {};
  }

  const q = query(
    collection(db, 'cms_pages', pageId, 'revisions'),
    orderBy('createdAt', 'desc'),
    limit(25)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        ...(d.data() as Omit<CmsRevisionRecord, 'id'>),
        id: d.id,
      }));
      onRevs(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, `cms_pages/${pageId}/revisions`);
      } catch {
        // Logged cleanly
      }
    }
  );
}

export function subscribeGlobalSettings(
  onSettings: (settings: GlobalSiteSettings) => void
): Unsubscribe {
  if (!db) {
    onSettings(DEFAULT_GLOBAL_SETTINGS);
    return () => {};
  }

  return onSnapshot(
    doc(db, 'cms_settings', 'global'),
    (snap) => {
      if (!snap.exists()) {
        onSettings(DEFAULT_GLOBAL_SETTINGS);
        return;
      }
      const data = snap.data() as Partial<GlobalSiteSettings>;
      const savedLinks = data.navigation?.links || [];
      const hasDedicatedServiceLinks = savedLinks.some((l) => l.href === '/logo-branding');
      const hasProjectsLink = savedLinks.some((l) => l.href === '/projects');
      const hasVoiceAgentsLink = savedLinks.some((l) => l.href === '/voice-agents');
      const isLegacyNav = (data.version || 1) < 2 && !hasDedicatedServiceLinks;
      const shouldAppendProjects = (data.version || 1) < 3 && !isLegacyNav && !hasProjectsLink;
      const shouldAppendVoiceAgents = (data.version || 1) < 4 && !isLegacyNav && !hasVoiceAgentsLink;

      let resolvedLinks = isLegacyNav
        ? DEFAULT_GLOBAL_SETTINGS.navigation.links
        : shouldAppendProjects
          ? [
              ...savedLinks.slice(0, 2),
              { name: 'Projects', href: '/projects' },
              ...savedLinks.slice(2),
            ]
          : savedLinks.length > 0
            ? savedLinks
            : DEFAULT_GLOBAL_SETTINGS.navigation.links;

      if (shouldAppendVoiceAgents && !resolvedLinks.some((l) => l.href === '/voice-agents')) {
        resolvedLinks = [
          ...resolvedLinks.slice(0, 1),
          { name: 'Voice Agents', href: '/voice-agents' },
          ...resolvedLinks.slice(1),
        ];
      }

      const resolvedFooterColumns = isLegacyNav
        ? DEFAULT_GLOBAL_SETTINGS.navigation.footerColumns
        : (data.navigation?.footerColumns || DEFAULT_GLOBAL_SETTINGS.navigation.footerColumns).map(
            (col, idx) => {
              let nextLinks = col.links;
              if (idx === 0 && shouldAppendVoiceAgents && !nextLinks.some((l) => l.href === '/voice-agents')) {
                nextLinks = [
                  ...nextLinks.slice(0, 1),
                  { name: 'Voice Agents', href: '/voice-agents' },
                  ...nextLinks.slice(1),
                ];
              }
              if (idx === 1 && shouldAppendProjects && !nextLinks.some((l) => l.href === '/projects')) {
                nextLinks = [{ name: 'Our Projects', href: '/projects' }, ...nextLinks];
              }
              return nextLinks === col.links ? col : { ...col, links: nextLinks };
            }
          );

      onSettings({
        theme: { ...DEFAULT_GLOBAL_SETTINGS.theme, ...data.theme },
        navigation: {
          ...DEFAULT_GLOBAL_SETTINGS.navigation,
          ...data.navigation,
          links: resolvedLinks,
          footerColumns: resolvedFooterColumns,
        },
        announcement: { ...DEFAULT_GLOBAL_SETTINGS.announcement, ...data.announcement },
        seoDefaults: { ...DEFAULT_GLOBAL_SETTINGS.seoDefaults, ...data.seoDefaults },
        updatedBy: data.updatedBy || DEFAULT_GLOBAL_SETTINGS.updatedBy,
        version: data.version || 4,
        updatedAt: data.updatedAt,
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, 'cms_settings/global');
      } catch {
        // Logged cleanly
      }
    }
  );
}

export function subscribeAdminLogs(onLogs: (logs: AdminLogRecord[]) => void): Unsubscribe {
  if (!db) {
    onLogs([]);
    return () => {};
  }

  const q = query(collection(db, 'admin_logs'), orderBy('createdAt', 'desc'), limit(40));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        ...(d.data() as Omit<AdminLogRecord, 'id'>),
        id: d.id,
      }));
      onLogs(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'admin_logs');
      } catch {
        // Logged cleanly
      }
    }
  );
}
