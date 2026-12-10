import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image as ImageIcon,
  UploadCloud,
  Search,
  Copy,
  Check,
  Trash2,
  Loader2,
  X,
  AlertCircle,
} from 'lucide-react';
import {
  subscribeMediaLibrary,
  uploadMediaAsset,
  updateMediaAltText,
  deleteMediaAsset,
  type MediaAsset,
} from '@/lib/mediaStorage';
import { validateImageFile } from '@/lib/sanitize';

interface MediaLibraryPanelProps {
  onSelectAsset?: (asset: MediaAsset) => void;
  pickerMode?: boolean;
}

export function MediaLibraryPanel({ onSelectAsset, pickerMode = false }: MediaLibraryPanelProps) {
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [altDraft, setAltDraft] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingAltId, setEditingAltId] = useState<string | null>(null);
  const [editingAltValue, setEditingAltValue] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeMediaLibrary(
      (list) => {
        setItems(list);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.altText.toLowerCase().includes(q) ||
        item.uploadedBy.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError('');
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const validationErr = validateImageFile(file);
        if (validationErr) {
          throw new Error(`${file.name}: ${validationErr}`);
        }
        const created = await uploadMediaAsset(file, altDraft);
        if (pickerMode && onSelectAsset) {
          onSelectAsset(created);
          break;
        }
      }
      setAltDraft('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleCopyUrl = async (asset: MediaAsset) => {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopiedId(asset.id);
      setTimeout(() => setCopiedId((prev) => (prev === asset.id ? null : prev)), 1800);
    } catch {
      setError('Unable to copy URL to clipboard.');
    }
  };

  const handleSaveAlt = async (asset: MediaAsset) => {
    try {
      await updateMediaAltText(asset.id, editingAltValue);
      setEditingAltId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save alt text.');
    }
  };

  const handleDelete = async (asset: MediaAsset) => {
    try {
      await deleteMediaAsset(asset);
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete media item.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Dropzone */}
      <div className="bg-surface border border-border rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4 justify-between">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-heading flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-primary" aria-hidden="true" />
              Upload Brand Images
            </h2>
            <p className="text-xs text-muted">
              PNG, JPG, WebP, GIF, or AVIF up to 5 MB. Stored securely in Firebase Storage with alt text metadata.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="text"
              value={altDraft}
              onChange={(e) => setAltDraft(e.target.value)}
              placeholder="Optional SEO alt text..."
              aria-label="Alt text for uploaded image"
              className="px-3.5 py-2.5 rounded-xl border border-border bg-surface-secondary text-sm text-heading outline-none focus:ring-2 focus:ring-primary"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
              multiple={!pickerMode}
              className="hidden"
              onChange={(e) => handleUploadFiles(e.target.files)}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold text-sm transition-colors disabled:opacity-50 cursor-pointer shrink-0"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <UploadCloud className="w-4 h-4" />
                  Select Image
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by filename, alt text, or uploader..."
            aria-label="Search media library"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-surface text-sm text-heading outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <p className="text-xs font-medium text-muted">
          {filteredItems.length} {filteredItems.length === 1 ? 'asset' : 'assets'}
        </p>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="py-16 flex items-center justify-center text-body text-sm">
          <Loader2 className="w-5 h-5 animate-spin mr-2 text-primary" />
          Loading media library...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="py-16 text-center bg-surface border border-border rounded-3xl p-8">
          <ImageIcon className="w-10 h-10 text-muted mx-auto mb-3 opacity-60" aria-hidden="true" />
          <h3 className="text-base font-bold text-heading">No matching media assets</h3>
          <p className="text-xs text-muted mt-1">
            Upload your first brand graphic, screenshot, or founder portrait above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((asset) => {
            const isEditingAlt = editingAltId === asset.id;
            const isConfirmingDelete = confirmDeleteId === asset.id;

            return (
              <div
                key={asset.id}
                className="bg-surface border border-border rounded-2xl overflow-hidden flex flex-col justify-between group"
              >
                <div className="relative aspect-[16/10] bg-surface-secondary overflow-hidden border-b border-border/60">
                  <img
                    src={asset.url}
                    alt={asset.altText || asset.name}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  {asset.width && asset.height ? (
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/75 text-white text-[10px] font-mono">
                      {asset.width}×{asset.height}
                    </span>
                  ) : null}
                </div>

                <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-bold text-heading truncate" title={asset.name}>
                      {asset.name}
                    </p>
                    <p className="text-[11px] text-muted mt-0.5">
                      {(asset.sizeBytes / 1024).toFixed(0)} KB · {asset.contentType.replace('image/', '').toUpperCase()}
                    </p>

                    {isEditingAlt ? (
                      <div className="mt-2 flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editingAltValue}
                          onChange={(e) => setEditingAltValue(e.target.value)}
                          placeholder="SEO alt description"
                          className="flex-1 min-w-0 px-2.5 py-1 rounded-lg border border-primary text-xs bg-surface outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveAlt(asset)}
                          className="px-2.5 py-1 rounded-lg bg-primary text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAltId(asset.id);
                          setEditingAltValue(asset.altText || '');
                        }}
                        className="mt-1.5 text-left text-[11px] text-body hover:text-primary line-clamp-2 cursor-pointer"
                        title="Click to edit alt text"
                      >
                        Alt: {asset.altText || <span className="italic text-muted">Click to add alt text</span>}
                      </button>
                    )}
                  </div>

                  <div className="pt-2 border-t border-border/60 flex items-center justify-between gap-2">
                    {pickerMode && onSelectAsset ? (
                      <button
                        type="button"
                        onClick={() => onSelectAsset(asset)}
                        className="flex-1 py-1.5 px-3 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Use Image
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleCopyUrl(asset)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface-secondary hover:bg-primary/10 text-xs font-semibold text-heading transition-colors cursor-pointer"
                      >
                        {copiedId === asset.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy URL
                          </>
                        )}
                      </button>
                    )}

                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDelete(asset)}
                          className="px-2 py-1 rounded-lg bg-red-600 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 rounded-lg border border-border text-[11px] text-body cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(asset.id)}
                        aria-label={`Delete ${asset.name}`}
                        className="p-1.5 rounded-lg text-muted hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (asset: MediaAsset) => void;
}

export function MediaPickerModal({ isOpen, onClose, onSelect }: MediaPickerModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Choose or upload image"
    >
      <div className="bg-surface border border-border rounded-3xl shadow-2xl w-full max-w-5xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-heading">Media Library Picker</h2>
            <p className="text-xs text-muted">Select an uploaded brand image or upload a new asset.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="p-2 rounded-xl border border-border text-body hover:text-heading hover:bg-surface-secondary cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 bg-surface-secondary/30">
          <MediaLibraryPanel
            pickerMode
            onSelectAsset={(asset) => {
              onSelect(asset);
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default function MediaManager() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-heading tracking-tight">Media Library</h1>
        <p className="text-sm text-body mt-1">
          Upload, organize, and manage SEO alt text for Floraxen Labs images stored in Firebase Storage.
        </p>
      </div>

      <MediaLibraryPanel />
    </div>
  );
}
