import type { ApplicationDocKey, UploadedDraftDoc } from '@/types/application';

const MAX_DOC_BYTES = 600_000; // Safely below Firestore 1 MiB document ceiling after base64 overhead
const ALLOWED_CV_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const base64 = dataUrl.slice(commaIdx + 1);
  return Math.floor((base64.length * 3) / 4);
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Unable to read the selected file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file from your device.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(
        new Error(
          'This image format could not be decoded by your browser. Please select a JPG, PNG, or WebP photo (or take a new screenshot).'
        )
      );
    img.src = src;
  });
}

function renderToCompressedJpeg(
  img: HTMLImageElement,
  maxDimension: number,
  targetBytes: number
): string {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Your browser does not support image optimization.');
  }

  let scale = Math.min(1, maxDimension / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const qualities = [0.82, 0.72, 0.62, 0.52, 0.42, 0.34];

  for (let pass = 0; pass < 3; pass += 1) {
    const w = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
    const h = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
    canvas.width = w;
    canvas.height = h;
    // White background so transparent PNGs convert cleanly to JPEG
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    for (const q of qualities) {
      const candidate = canvas.toDataURL('image/jpeg', q);
      if (estimateDataUrlBytes(candidate) <= targetBytes) {
        return candidate;
      }
    }
    scale *= 0.78;
  }

  return canvas.toDataURL('image/jpeg', 0.32);
}

/**
 * Optimizes ANY smartphone or desktop photo (even 12–20 MB originals) into a crisp,
 * legible JPEG safely under Firestore document size limits so uploads never fail.
 */
export async function optimizeApplicationImage(
  file: File,
  docKey: ApplicationDocKey,
  options?: { maxDimension?: number; targetBytes?: number }
): Promise<UploadedDraftDoc> {
  if (!file) {
    throw new Error('No file selected.');
  }
  if (file.size > 25 * 1024 * 1024) {
    throw new Error('File is larger than 25 MB. Please select a smaller photo or screenshot.');
  }

  const maxDimension = options?.maxDimension ?? (docKey === 'portrait_photo' ? 760 : 1280);
  const targetBytes = options?.targetBytes ?? (docKey === 'portrait_photo' ? 220_000 : 380_000);

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const dataUrl = renderToCompressedJpeg(img, maxDimension, targetBytes);
    const sizeBytes = estimateDataUrlBytes(dataUrl);

    if (sizeBytes <= 0 || sizeBytes > MAX_DOC_BYTES) {
      throw new Error('Could not optimize this photo enough. Please crop it slightly and try again.');
    }

    const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9._ -]/g, '').slice(0, 80) || docKey;
    return {
      docKey,
      fileName: `${baseName}.jpg`,
      mimeType: 'image/jpeg',
      sizeBytes,
      dataUrl,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Handles CV / Resume uploads: optimizes images automatically or accepts compact PDF/DOC/DOCX files.
 */
export async function processApplicationCvFile(file: File): Promise<UploadedDraftDoc> {
  if (!file) {
    throw new Error('No CV file selected.');
  }

  if (file.type.startsWith('image/')) {
    return optimizeApplicationImage(file, 'cv_file', { maxDimension: 1400, targetBytes: 420_000 });
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const inferredMime =
    file.type ||
    (ext === 'pdf'
      ? 'application/pdf'
      : ext === 'doc'
        ? 'application/msword'
        : ext === 'docx'
          ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          : '');

  if (!ALLOWED_CV_MIMES.has(inferredMime)) {
    throw new Error('Please upload a PDF, DOC, DOCX, or clear image of your CV/Resume.');
  }

  if (file.size > MAX_DOC_BYTES) {
    throw new Error(
      `This document is ${(file.size / 1024).toFixed(0)} KB. Direct upload supports PDF/DOC up to 580 KB — please compress it or paste a Google Drive / Dropbox link below instead.`
    );
  }

  const dataUrl = await readFileAsDataUrl(file);
  const normalizedDataUrl = dataUrl.startsWith('data:')
    ? dataUrl
    : `data:${inferredMime};base64,${dataUrl}`;
  const sizeBytes = estimateDataUrlBytes(normalizedDataUrl);
  if (sizeBytes > MAX_DOC_BYTES) {
    throw new Error('CV file exceeds 580 KB after encoding. Please compress it or paste a Drive link below.');
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._ -]/g, '').slice(0, 140) || 'resume.pdf';
  return {
    docKey: 'cv_file',
    fileName: safeName,
    mimeType: inferredMime,
    sizeBytes,
    dataUrl: normalizedDataUrl,
  };
}

/**
 * Generates a crisp white-background JPEG signature data URL from a drawn HTML5 Canvas.
 */
export function exportSignatureCanvas(canvas: HTMLCanvasElement, signerName: string): UploadedDraftDoc {
  const out = document.createElement('canvas');
  const targetW = 720;
  const targetH = 220;
  out.width = targetW;
  out.height = targetH;
  const ctx = out.getContext('2d');
  if (!ctx) throw new Error('Unable to capture signature.');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(canvas, 0, 0, targetW, targetH);
  const dataUrl = out.toDataURL('image/jpeg', 0.85);
  const sizeBytes = estimateDataUrlBytes(dataUrl);
  const safeName = signerName.trim().replace(/[^a-zA-Z0-9]/g, '_').slice(0, 40) || 'applicant';
  return {
    docKey: 'signature',
    fileName: `signature_${safeName}.jpg`,
    mimeType: 'image/jpeg',
    sizeBytes,
    dataUrl,
  };
}

/**
 * Generates a clean legal typed-signature image when an applicant prefers typing their name.
 */
export function renderTypedSignature(signerName: string): UploadedDraftDoc {
  const clean = signerName.trim();
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 220;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to render typed signature.');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle baseline
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, 168);
  ctx.lineTo(canvas.width - 48, 168);
  ctx.stroke();

  // Signature lettering
  ctx.fillStyle = '#075985';
  ctx.font = 'italic 600 58px Georgia, "Times New Roman", serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(clean.slice(0, 32), 56, 148);

  // Caption
  ctx.fillStyle = '#64748B';
  ctx.font = '500 18px sans-serif';
  ctx.fillText(`Signed electronically on ${new Date().toLocaleDateString('en-US')}`, 56, 198);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  const sizeBytes = estimateDataUrlBytes(dataUrl);
  return {
    docKey: 'signature',
    fileName: `signature_typed.jpg`,
    mimeType: 'image/jpeg',
    sizeBytes,
    dataUrl,
  };
}

export function formatBytesCompact(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
