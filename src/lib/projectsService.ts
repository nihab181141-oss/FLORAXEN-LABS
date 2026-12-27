import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, OperationType, handleFirestoreError } from '@/lib/firebase';
import { logAdminAction } from '@/lib/cmsService';
import { sanitizeText } from '@/lib/sanitize';
import { validateAndNormalizeProjectUrl, validateThumbnailUrl } from '@/lib/projectUrl';

export interface ShowcaseProject {
  id: string;
  title: string;
  url: string;
  description: string;
  category: string;
  thumbnail: string;
  featured: boolean;
  published: boolean;
  displayOrder: number;
  updatedBy: string;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface ProjectInput {
  title: string;
  url: string;
  description: string;
  category: string;
  thumbnail?: string;
  featured: boolean;
  published: boolean;
  displayOrder?: number;
}

function getCurrentAdminEmail(): string {
  const email = auth?.currentUser?.email?.trim().toLowerCase();
  if (!email) {
    throw new Error('Administrator authentication is required.');
  }
  return email;
}

function toTimestampMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'object' && value !== null && 'toMillis' in value && typeof (value as { toMillis?: unknown }).toMillis === 'function') {
    return (value as { toMillis: () => number }).toMillis();
  }
  if (typeof value === 'object' && value !== null && 'seconds' in value && typeof (value as { seconds?: unknown }).seconds === 'number') {
    return (value as { seconds: number }).seconds * 1000;
  }
  return 0;
}

export function sortProjects(items: ShowcaseProject[]): ShowcaseProject[] {
  return [...items].sort((a, b) => {
    const orderDiff = (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
    if (orderDiff !== 0) return orderDiff;
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return toTimestampMillis(b.createdAt) - toTimestampMillis(a.createdAt);
  });
}

function buildValidatedPayload(input: ProjectInput, fallbackOrder = 0) {
  const title = sanitizeText(input.title, 160).trim();
  if (!title) {
    throw new Error('Please enter a project title.');
  }

  const urlCheck = validateAndNormalizeProjectUrl(input.url);
  if (!urlCheck.valid) {
    throw new Error(urlCheck.error || 'Please enter a valid website URL.');
  }

  const description = sanitizeText(input.description, 1200).trim();
  if (!description) {
    throw new Error('Please enter a concise project description.');
  }

  const category = sanitizeText(input.category, 80).trim();
  if (!category) {
    throw new Error('Please select a project category.');
  }

  const thumbCheck = validateThumbnailUrl(input.thumbnail || '');
  if (!thumbCheck.valid) {
    throw new Error(thumbCheck.error || 'Thumbnail URL must use https://.');
  }

  const rawOrder = Number.isFinite(input.displayOrder) ? Math.round(Number(input.displayOrder)) : fallbackOrder;
  const displayOrder = Math.max(0, Math.min(100000, rawOrder));

  return {
    title,
    url: urlCheck.normalizedUrl,
    description,
    category,
    thumbnail: thumbCheck.normalizedUrl,
    featured: Boolean(input.featured),
    published: Boolean(input.published),
    displayOrder,
  };
}

function createProjectId(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  return `${slug || 'project'}-${suffix}`.slice(0, 120);
}

/**
 * Real-time public subscription returning ONLY published projects (enforced in Firestore rules).
 * Avoids composite index requirements by filtering on `published` and sorting in-memory by displayOrder.
 */
export function subscribePublishedProjects(
  onProjects: (projects: ShowcaseProject[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  if (!db) {
    onProjects([]);
    return () => {};
  }

  const q = query(
    collection(db, 'projects'),
    where('published', '==', true),
    limit(300)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        ...(d.data() as Omit<ShowcaseProject, 'id'>),
        id: d.id,
      }));
      onProjects(sortProjects(items));
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, 'projects');
      } catch {
        // Logged by handleFirestoreError
      }
    }
  );
}

/**
 * Real-time admin subscription returning all projects (drafts + published).
 */
export function subscribeAdminProjects(
  onProjects: (projects: ShowcaseProject[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  if (!db) {
    onProjects([]);
    return () => {};
  }

  const q = query(
    collection(db, 'projects'),
    orderBy('displayOrder', 'asc'),
    limit(300)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        ...(d.data() as Omit<ShowcaseProject, 'id'>),
        id: d.id,
      }));
      onProjects(sortProjects(items));
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, 'projects');
      } catch {
        // Logged by handleFirestoreError
      }
    }
  );
}

export async function createProject(input: ProjectInput): Promise<string> {
  if (!db) throw new Error('Firestore is not initialized.');
  const adminEmail = getCurrentAdminEmail();
  const validated = buildValidatedPayload({ ...input, displayOrder: 0 }, 0);
  const projectId = createProjectId(validated.title);

  try {
    // Load existing projects so the new entry is always placed at position #1 (displayOrder: 0)
    // while preserving the exact relative manual order of all existing projects below it.
    const existingSnap = await getDocs(
      query(collection(db, 'projects'), orderBy('displayOrder', 'asc'), limit(300))
    );
    const existingSorted = sortProjects(
      existingSnap.docs.map((d) => ({
        ...(d.data() as Omit<ShowcaseProject, 'id'>),
        id: d.id,
      }))
    );

    const batch = writeBatch(db);
    existingSorted.forEach((existingProject, idx) => {
      const nextOrder = idx + 1;
      if (existingProject.displayOrder !== nextOrder) {
        batch.update(doc(db, 'projects', existingProject.id), {
          displayOrder: nextOrder,
          updatedBy: adminEmail,
          updatedAt: serverTimestamp(),
        });
      }
    });

    batch.set(doc(db, 'projects', projectId), {
      id: projectId,
      ...validated,
      displayOrder: 0,
      updatedBy: adminEmail,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `projects/${projectId}`);
  }

  await logAdminAction(
    'create_project',
    projectId,
    `Created project "${validated.title}" at top (${validated.published ? 'published' : 'draft'})`
  ).catch(() => undefined);

  return projectId;
}

export async function updateProject(projectId: string, input: ProjectInput): Promise<void> {
  if (!db) throw new Error('Firestore is not initialized.');
  const adminEmail = getCurrentAdminEmail();
  const validated = buildValidatedPayload(input, input.displayOrder ?? 0);

  try {
    await updateDoc(doc(db, 'projects', projectId), {
      ...validated,
      updatedBy: adminEmail,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `projects/${projectId}`);
  }

  await logAdminAction(
    'update_project',
    projectId,
    `Updated project "${validated.title}"`
  ).catch(() => undefined);
}

export async function toggleProjectPublished(project: ShowcaseProject): Promise<void> {
  if (!db) throw new Error('Firestore is not initialized.');
  const adminEmail = getCurrentAdminEmail();
  const nextPublished = !project.published;

  try {
    await updateDoc(doc(db, 'projects', project.id), {
      published: nextPublished,
      updatedBy: adminEmail,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `projects/${project.id}`);
  }

  await logAdminAction(
    nextPublished ? 'publish_project' : 'unpublish_project',
    project.id,
    `${nextPublished ? 'Published' : 'Unpublished'} project "${project.title}"`
  ).catch(() => undefined);
}

export async function toggleProjectFeatured(project: ShowcaseProject): Promise<void> {
  if (!db) throw new Error('Firestore is not initialized.');
  const adminEmail = getCurrentAdminEmail();
  const nextFeatured = !project.featured;

  try {
    await updateDoc(doc(db, 'projects', project.id), {
      featured: nextFeatured,
      updatedBy: adminEmail,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `projects/${project.id}`);
  }

  await logAdminAction(
    'feature_project',
    project.id,
    `${nextFeatured ? 'Featured' : 'Unfeatured'} project "${project.title}"`
  ).catch(() => undefined);
}

export async function reorderProjects(orderedProjects: ShowcaseProject[]): Promise<void> {
  if (!db) throw new Error('Firestore is not initialized.');
  const adminEmail = getCurrentAdminEmail();
  const batch = writeBatch(db);
  let changeCount = 0;

  orderedProjects.forEach((project, index) => {
    if (project.displayOrder !== index) {
      changeCount += 1;
      batch.update(doc(db, 'projects', project.id), {
        displayOrder: index,
        updatedBy: adminEmail,
        updatedAt: serverTimestamp(),
      });
    }
  });

  if (changeCount === 0) return;

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'projects/reorder');
  }

  await logAdminAction(
    'reorder_projects',
    'projects',
    `Reordered ${changeCount} project positions`
  ).catch(() => undefined);
}

export async function deleteProject(project: ShowcaseProject): Promise<void> {
  if (!db) throw new Error('Firestore is not initialized.');
  try {
    await deleteDoc(doc(db, 'projects', project.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projects/${project.id}`);
  }

  await logAdminAction(
    'delete_project',
    project.id,
    `Deleted project "${project.title}"`
  ).catch(() => undefined);
}
