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
  CheckCircle2,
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
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [altDraft, setAltDraft] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingAltId, setEditingAltId] = useState<string | null>(null);
  const [editingAltValue, setEditingAltValue] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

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
    return () => {
      unsubscribe();
      if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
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
    }, 3000);
  };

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
    setNotice('');
    setUploading(true);
    let uploadedCount = 0;

    try {
      for (const file of Array.from(files)) {
        const validationErr = validateImageFile(file);
        if (validationErr) {
          throw new Error(`${file.name}: ${validationErr}`);
        }
        const created = await uploadMediaAsset(file, altDraft);
        uploadedCount += 1;
        if (pickerMode && onSelectAsset) {
          onSelectAsset(created);
          break;
        }
      }
      setAltDraft('');
      if (uploadedCount > 0 && !pickerMode) {
        flashNotice(`Uploaded ${uploadedCount} ${uploadedCount === 1 ? 'image' : 'images'} to Firebase Storage.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void handleUploadFiles(e.dataTransfer.files);
    }
  };

  const handleCopyUrl = async (asset: MediaAsset) => {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopiedId(asset.id);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId((prev) => (prev === asset.id ? null : prev));
        copyTimerRef.current = null;
      }, 1800);
    } catch {
      setError('Unable to copy URL to clipboard.');
    }
  };

  const handleSaveAlt = async (asset: MediaAsset) => {
    setError('');
    try {
      await updateMediaAltText(asset.id, editingAltValue);
      setEditingAltId(null);
      flashNotice('Image alt text updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save alt text.');
    }
  };

  const handleDelete = async (asset: MediaAsset) => {
    setError('');
    try {
      await deleteMediaAsset(asset);
      setConfirmDeleteId(null);
      flashNotice(`Deleted "${asset.name}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete media item.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Dropzone */}
      <div
        onDragEnter={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`bg-white border-2 rounded-3xl p-5 sm:p-6 transition-colors ${
          isDragging ? 'border-[#0284C7] bg-[#E0F2FE]/40' : 'border-dashed border-slate-200'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center gap-4 justify-between">
          <div className="space-y-1">
            <h2 className="font-krisha text-2xl text-heading tracking-wide flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-[#0284C7]" aria-hidden="true" />
              <span>Upload or Drop Brand Images</span>
            </h2>
            <p className="text-xs text-slate-500">
              Drag &amp; drop or choose PNG, JPG, WebP, GIF, or AVIF up to 5 MB. Stored securely in Firebase Storage.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="text"
              value={altDraft}
              onChange={(e) => setAltDraft(e.target.value)}
              placeholder="Optional SEO alt text..."
              aria-label="Alt text for uploaded image"
              className="px-4 py-2.5 rounded-full border border-slate-200 bg-[#F4F9FD] text-sm text-heading outline-none focus:ring-2 focus:ring-[#0284C7]"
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
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading font-extrabold text-sm transition-colors disabled:opacity-50 cursor-pointer shrink-0 min-h-[44px]"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#075985]" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-4 h-4 text-[#075985]" />
                  <span>Select Image</span>
                </>
              )}
            </button>
          </div>
        </div>

        {notice && (
          <div className="mt-4 flex items-center gap-2 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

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
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by filename, alt text, or uploader..."
            aria-label="Search media library"
            className="w-full pl-10 pr-4 py-2.5 rounded-full border border-slate-200 bg-white text-sm text-heading outline-none focus:ring-2 focus:ring-[#0284C7]"
          />
        </div>
        <p className="text-xs font-bold text-slate-500 tabular-nums">
          {filteredItems.length} {filteredItems.length === 1 ? 'asset' : 'assets'}
        </p>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="py-16 flex items-center justify-center text-body text-sm">
          <Loader2 className="w-5 h-5 animate-spin mr-2 text-[#0284C7]" />
          Loading media library...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="py-16 text-center bg-white border border-slate-200/90 rounded-3xl p-8">
          <ImageIcon className="w-10 h-10 text-[#0284C7]/50 mx-auto mb-3" aria-hidden="true" />
          <h3 className="font-krisha text-2xl text-heading tracking-wide">No matching media assets</h3>
          <p className="text-xs text-slate-500 mt-1">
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
                className="bento-tile bg-white overflow-hidden flex flex-col justify-between group"
              >
                <div className="relative aspect-[16/10] bg-[#F4F9FD] overflow-hidden border-b border-slate-200/80">
                  <img
                    src={asset.url}
                    alt={asset.altText || asset.name}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  {asset.width && asset.height ? (
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/75 text-white text-[10px] font-mono tabular-nums">
                      {asset.width}×{asset.height}
                    </span>
                  ) : null}
                </div>

                <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-bold text-heading truncate" title={asset.name}>
                      {asset.name}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                      {(asset.sizeBytes / 1024).toFixed(0)} KB · {asset.contentType.replace('image/', '').toUpperCase()}
                    </p>

                    {isEditingAlt ? (
                      <div className="mt-2 flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editingAltValue}
                          onChange={(e) => setEditingAltValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              void handleSaveAlt(asset);
                            }
                          }}
                          placeholder="SEO alt description"
                          className="flex-1 min-w-0 px-2.5 py-1 rounded-xl border border-[#0284C7] text-xs bg-[#F4F9FD] outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveAlt(asset)}
                          className="px-2.5 py-1 rounded-full bg-[#0284C7] text-white text-[11px] font-bold cursor-pointer"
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
                        className="mt-1.5 text-left text-[11px] text-body hover:text-[#0284C7] line-clamp-2 cursor-pointer"
                        title="Click to edit alt text"
                      >
                        Alt: {asset.altText || <span className="italic text-slate-400">Click to add alt text</span>}
                      </button>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2">
                    {pickerMode && onSelectAsset ? (
                      <button
                        type="button"
                        onClick={() => onSelectAsset(asset)}
                        className="flex-1 py-1.5 px-3 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold transition-colors cursor-pointer"
                      >
                        Use Image
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleCopyUrl(asset)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F9FD] hover:bg-[#E0F2FE] text-xs font-bold text-heading transition-colors cursor-pointer"
                      >
                        {copiedId === asset.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-[#0284C7]" />
                            <span>Copy URL</span>
                          </>
                        )}
                      </button>
                    )}

                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDelete(asset)}
                          className="px-2.5 py-1 rounded-full bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1 rounded-full border border-slate-200 text-[11px] text-body cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(asset.id)}
                        aria-label={`Delete ${asset.name}`}
                        className="p-1.5 rounded-full text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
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
      <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl w-full max-w-5xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-[#F4F9FD]">
          <div>
            <h2 className="font-krisha text-2xl text-heading tracking-wide">Media Library Picker</h2>
            <p className="text-xs text-slate-500">Select an uploaded brand image or upload a new asset.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="p-2 rounded-full border border-slate-200 bg-white text-body hover:text-heading cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 bg-[#F4F9FD]/40">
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
        <h1 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.9] tracking-tight">
          Media{' '}
          <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
            library
          </span>
        </h1>
        <p className="text-sm text-body mt-2">
          Upload, drag-and-drop, and manage SEO alt text for Floraxen Labs images stored in Firebase Storage.
        </p>
      </div>

      <MediaLibraryPanel />
    </div>
  );
}
