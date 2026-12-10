import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  limit,
  type Unsubscribe,
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, storage, OperationType, handleFirestoreError } from '@/lib/firebase';
import { sanitizeText, validateImageFile } from '@/lib/sanitize';

export interface MediaAsset {
  id: string;
  name: string;
  storagePath: string;
  url: string;
  altText: string;
  contentType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  uploadedBy: string;
  createdAt?: unknown;
}

function readImageDimensions(file: File): Promise<{ width?: number; height?: number }> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const result = { width: img.naturalWidth || 0, height: img.naturalHeight || 0 };
      URL.revokeObjectURL(objectUrl);
      resolve(result);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({});
    };
    img.src = objectUrl;
  });
}

function buildSafeStorageFilename(originalName: string): string {
  const clean = originalName
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
  const stamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 7);
  return `${stamp}-${rand}-${clean || 'image'}`;
}

export async function uploadMediaAsset(file: File, altText = ''): Promise<MediaAsset> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  if (!storage || !db || !auth?.currentUser?.email) {
    throw new Error('Firebase Storage and administrator authentication are required to upload media.');
  }

  const safeName = buildSafeStorageFilename(file.name);
  const storagePath = `cms-media/${safeName}`;
  const storageRef = ref(storage, storagePath);

  await uploadBytes(storageRef, file, {
    contentType: file.type,
    customMetadata: {
      uploadedBy: auth.currentUser.email.toLowerCase(),
    },
  });

  const url = await getDownloadURL(storageRef);
  const dims = await readImageDimensions(file);
  const mediaId = `med_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

  const payload = {
    name: sanitizeText(file.name, 160) || safeName,
    storagePath,
    url,
    altText: sanitizeText(altText || file.name.replace(/\.[^.]+$/, ''), 240),
    contentType: file.type,
    sizeBytes: file.size,
    ...(typeof dims.width === 'number' ? { width: dims.width } : {}),
    ...(typeof dims.height === 'number' ? { height: dims.height } : {}),
    uploadedBy: auth.currentUser.email.toLowerCase(),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'cms_media', mediaId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `cms_media/${mediaId}`);
  }

  return {
    id: mediaId,
    ...payload,
  };
}

export async function updateMediaAltText(mediaId: string, altText: string, name?: string): Promise<void> {
  if (!db) return;
  try {
    await updateDoc(doc(db, 'cms_media', mediaId), {
      altText: sanitizeText(altText, 240),
      ...(name !== undefined ? { name: sanitizeText(name, 180) || 'image' } : {}),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `cms_media/${mediaId}`);
  }
}

export async function deleteMediaAsset(asset: MediaAsset): Promise<void> {
  if (!db || !storage) return;
  try {
    await deleteObject(ref(storage, asset.storagePath)).catch(() => {
      // Allow deleting orphaned index records if storage blob was already removed
    });
    await deleteDoc(doc(db, 'cms_media', asset.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `cms_media/${asset.id}`);
  }
}

export function subscribeMediaLibrary(
  onItems: (items: MediaAsset[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  if (!db) {
    onItems([]);
    return () => {};
  }

  const q = query(collection(db, 'cms_media'), orderBy('createdAt', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<MediaAsset, 'id'>),
      }));
      onItems(list);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, 'cms_media');
      } catch {
        // Logged by handleFirestoreError
      }
    }
  );
}
