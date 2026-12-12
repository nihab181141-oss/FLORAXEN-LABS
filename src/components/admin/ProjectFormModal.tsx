import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FolderOpen,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import WebsitePreviewFrame from '@/components/projects/WebsitePreviewFrame';
import { MediaPickerModal } from '@/pages/admin/MediaManager';
import { uploadMediaAsset } from '@/lib/mediaStorage';
import { validateImageFile } from '@/lib/sanitize';
import {
  PROJECT_CATEGORIES,
  validateAndNormalizeProjectUrl,
  validateThumbnailUrl,
} from '@/lib/projectUrl';
import {
  createProject,
  updateProject,
  type ShowcaseProject,
} from '@/lib/projectsService';

interface ProjectFormModalProps {
  isOpen: boolean;
  project: ShowcaseProject | null;
  nextDisplayOrder: number;
  onClose: () => void;
  onSaved?: (message: string) => void;
}

const CUSTOM_CATEGORY_VALUE = '__custom__';

export default function ProjectFormModal({
  isOpen,
  project,
  nextDisplayOrder,
  onClose,
  onSaved,
}: ProjectFormModalProps) {
  const isEditing = Boolean(project);

  const [title, setTitle] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [description, setDescription] = useState('');
  const [categorySelect, setCategorySelect] = useState<string>(PROJECT_CATEGORIES[0]);
  const [customCategory, setCustomCategory] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [featured, setFeatured] = useState(false);
  const [published, setPublished] = useState(true);

  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [isDraggingThumb, setIsDraggingThumb] = useState(false);
  const [thumbNotice, setThumbNotice] = useState('');
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (project) {
      setTitle(project.title);
      setUrlInput(project.url);
      setPreviewUrl(project.url);
      setDescription(project.description);

      const matchedPreset = (PROJECT_CATEGORIES as readonly string[]).includes(project.category);
      if (matchedPreset) {
        setCategorySelect(project.category);
        setCustomCategory('');
      } else {
        setCategorySelect(CUSTOM_CATEGORY_VALUE);
        setCustomCategory(project.category);
      }

      setThumbnail(project.thumbnail || '');
      setFeatured(Boolean(project.featured));
      setPublished(Boolean(project.published));
    } else {
      setTitle('');
      setUrlInput('');
      setPreviewUrl('');
      setDescription('');
      setCategorySelect(PROJECT_CATEGORIES[0]);
      setCustomCategory('');
      setThumbnail('');
      setFeatured(false);
      setPublished(true);
    }

    setError('');
    setThumbNotice('');
    setSaving(false);
    setUploadingThumb(false);
    setShowMediaPicker(false);
  }, [isOpen, project]);

  // Automatically trigger live preview shortly after typing a valid URL
  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      setPreviewUrl(urlInput.trim());
    }, 450);
    return () => window.clearTimeout(timer);
  }, [isOpen, urlInput]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !showMediaPicker && !saving) {
        onClose();
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, showMediaPicker, saving, onClose]);

  const urlStatus = useMemo(() => {
    if (!urlInput.trim()) return null;
    return validateAndNormalizeProjectUrl(urlInput);
  }, [urlInput]);

  const effectiveCategory =
    categorySelect === CUSTOM_CATEGORY_VALUE ? customCategory.trim() : categorySelect;

  if (!isOpen) return null;

  const handleThumbUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const fileError = validateImageFile(file);
    if (fileError) {
      setError(fileError);
      return;
    }

    setError('');
    setThumbNotice('');
    setUploadingThumb(true);
    try {
      const asset = await uploadMediaAsset(file, title.trim() || file.name);
      setThumbnail(asset.url);
      setThumbNotice('Thumbnail uploaded to Firebase Storage.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload thumbnail image.');
    } finally {
      setUploadingThumb(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter a project name.');
      return;
    }

    const urlValidation = validateAndNormalizeProjectUrl(urlInput);
    if (!urlValidation.valid) {
      setError(urlValidation.error || 'Please enter a valid website URL.');
      return;
    }

    const trimmedDesc = description.trim();
    if (!trimmedDesc) {
      setError('Please enter a short project description.');
      return;
    }

    if (!effectiveCategory) {
      setError('Please select or enter a project category.');
      return;
    }

    const thumbValidation = validateThumbnailUrl(thumbnail);
    if (!thumbValidation.valid) {
      setError(thumbValidation.error || 'Please provide a valid https:// thumbnail URL or upload an image.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: trimmedTitle,
        url: urlValidation.normalizedUrl,
        description: trimmedDesc,
        category: effectiveCategory,
        thumbnail: thumbValidation.normalizedUrl,
        featured,
        published,
        displayOrder: project ? project.displayOrder : nextDisplayOrder,
      };

      if (project) {
        await updateProject(project.id, payload);
        onSaved?.(`Updated project "${trimmedTitle}".`);
      } else {
        await createProject(payload);
        onSaved?.(
          published
            ? `Published "${trimmedTitle}" to the public Projects showcase.`
            : `Saved "${trimmedTitle}" as a draft.`
        );
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save project. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isEditing ? `Edit ${project?.title}` : 'Add new project'}
        className="fixed inset-0 z-[90] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5"
        onClick={() => {
          if (!saving) onClose();
        }}
      >
        <div
          className="w-full max-w-6xl max-h-[94vh] bg-white rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="px-4 sm:px-6 py-4 bg-[#F4F9FD] border-b border-slate-200/90 flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
                {isEditing ? 'Edit Project Entry' : 'New Showcase Project'}
              </p>
              <h2 className="font-krisha text-2xl sm:text-3xl text-heading tracking-wide truncate">
                {isEditing ? project?.title : 'Add Project & Live Preview'}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              aria-label="Close project form"
              className="w-10 h-10 rounded-full bg-white border border-slate-200 text-body hover:text-heading hover:border-slate-300 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 disabled:opacity-50"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Form + Live Preview Split */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto flex flex-col">
            <div className="p-4 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 flex-1">
              {/* Left Column: Project Details */}
              <div className="xl:col-span-5 space-y-5">
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Project Name */}
                <div className="space-y-1.5">
                  <label htmlFor="project-title" className="block text-xs font-bold text-heading">
                    Project Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="project-title"
                    type="text"
                    required
                    maxLength={160}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Nexus AI Revenue Copilot"
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-[#F4F9FD]/60 focus:bg-white text-sm text-heading outline-none focus:ring-2 focus:ring-[#0284C7] min-h-[44px]"
                  />
                </div>

                {/* Project Website URL */}
                <div className="space-y-1.5">
                  <label htmlFor="project-url" className="block text-xs font-bold text-heading">
                    Website URL <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="project-url"
                    type="text"
                    required
                    inputMode="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onBlur={() => setPreviewUrl(urlInput.trim())}
                    placeholder="https://example.com"
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-[#F4F9FD]/60 focus:bg-white text-sm text-heading outline-none focus:ring-2 focus:ring-[#0284C7] min-h-[44px]"
                  />
                  {urlStatus && !urlStatus.valid && (
                    <p className="text-xs text-amber-700 font-medium">{urlStatus.error}</p>
                  )}
                  {urlStatus && urlStatus.valid && (
                    <p className="text-[11px] text-emerald-700 font-semibold">
                      Validated URL: {urlStatus.normalizedUrl}
                    </p>
                  )}
                </div>

                {/* Category */}
                <div className="space-y-2">
                  <label htmlFor="project-category" className="block text-xs font-bold text-heading">
                    Project Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="project-category"
                    value={categorySelect}
                    onChange={(e) => setCategorySelect(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-[#F4F9FD]/60 focus:bg-white text-sm text-heading outline-none focus:ring-2 focus:ring-[#0284C7] min-h-[44px]"
                  >
                    {PROJECT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    <option value={CUSTOM_CATEGORY_VALUE}>Custom Category...</option>
                  </select>

                  {categorySelect === CUSTOM_CATEGORY_VALUE && (
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      placeholder="Enter custom category name"
                      aria-label="Custom category name"
                      className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-white text-sm text-heading outline-none focus:ring-2 focus:ring-[#0284C7] min-h-[44px]"
                    />
                  )}
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="project-description" className="block text-xs font-bold text-heading">
                      Short Description <span className="text-red-500">*</span>
                    </label>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {description.length}/1200
                    </span>
                  </div>
                  <textarea
                    id="project-description"
                    required
                    rows={4}
                    maxLength={1200}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Summarize what Floraxen Labs built, the automation or platform architecture, and business outcome..."
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-[#F4F9FD]/60 focus:bg-white text-sm text-heading outline-none focus:ring-2 focus:ring-[#0284C7] resize-y"
                  />
                </div>

                {/* Thumbnail Upload + Media Library Picker */}
                <div className="space-y-2.5 p-4 rounded-2xl bg-[#F4F9FD] border border-slate-200/85">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-heading flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                      <span>Thumbnail Image (Optional)</span>
                    </span>
                    {thumbnail && (
                      <button
                        type="button"
                        onClick={() => {
                          setThumbnail('');
                          setThumbNotice('');
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Recommended when a target website blocks iframe previews or when you want a custom hero screenshot on the public card.
                  </p>

                  {thumbnail && (
                    <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white aspect-[16/9]">
                      <img
                        src={thumbnail}
                        alt={title || 'Project thumbnail preview'}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                    className="hidden"
                    onChange={(e) => void handleThumbUpload(e.target.files)}
                  />

                  <div
                    onDragEnter={(e) => {
                      e.preventDefault();
                      setIsDraggingThumb(true);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingThumb(true);
                    }}
                    onDragLeave={() => setIsDraggingThumb(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingThumb(false);
                      void handleThumbUpload(e.dataTransfer.files);
                    }}
                    className={`rounded-2xl border-2 border-dashed p-3 transition-colors ${
                      isDraggingThumb
                        ? 'border-[#0284C7] bg-[#E0F2FE]/60'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={uploadingThumb}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-50 min-h-[40px]"
                      >
                        {uploadingThumb ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#075985]" />
                            <span>Uploading...</span>
                          </>
                        ) : (
                          <>
                            <UploadCloud className="w-3.5 h-3.5 text-[#075985]" aria-hidden="true" />
                            <span>Upload Thumbnail</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowMediaPicker(true)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F4F9FD] hover:bg-[#E0F2FE] border border-slate-200 text-heading text-xs font-bold transition-colors cursor-pointer min-h-[40px]"
                      >
                        <FolderOpen className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                        <span>Media Library</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <input
                      type="url"
                      value={thumbnail}
                      onChange={(e) => {
                        setThumbnail(e.target.value);
                        setThumbNotice('');
                      }}
                      placeholder="Or paste an https:// thumbnail URL..."
                      aria-label="Optional thumbnail https URL"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs text-heading outline-none focus:ring-2 focus:ring-[#0284C7]"
                    />
                  </div>

                  {thumbNotice && (
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{thumbNotice}</span>
                    </div>
                  )}
                </div>

                {/* Featured & Publish Switches */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl border border-slate-200 bg-white flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-heading flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                        <span>Featured</span>
                      </p>
                      <p className="text-[11px] text-slate-500">Highlight card on showcase</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={featured}
                      aria-label="Toggle Featured Project"
                      onClick={() => setFeatured((prev) => !prev)}
                      className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                        featured ? 'bg-[#CEFB3D]' : 'bg-slate-200'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                          featured ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-3.5 rounded-2xl border border-slate-200 bg-white flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-heading">Publish Live</p>
                      <p className="text-[11px] text-slate-500">
                        {published ? 'Visible on /projects' : 'Saved as hidden draft'}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={published}
                      aria-label="Toggle Publish Live"
                      onClick={() => setPublished((prev) => !prev)}
                      className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                        published ? 'bg-[#0284C7]' : 'bg-slate-200'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                          published ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: Automatic Live Website Preview */}
              <div className="xl:col-span-7 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-krisha text-xl text-heading tracking-wide">
                      Automatic Live Preview
                    </h3>
                    <p className="text-xs text-slate-500">
                      Test desktop, tablet, and mobile framing. Sites blocking iframes still save &amp; publish cleanly.
                    </p>
                  </div>
                </div>

                <WebsitePreviewFrame
                  url={previewUrl}
                  title={title.trim() || 'Project Preview'}
                  thumbnail={thumbnail}
                  active={isOpen && !showMediaPicker}
                  showDeviceSwitcher
                  showUploadOption
                  onRequestThumbnailUpload={() => fileInputRef.current?.click()}
                  heightClass="h-[340px] sm:h-[460px] xl:h-[520px]"
                />
              </div>
            </div>

            {/* Sticky Modal Footer */}
            <div className="px-4 sm:px-6 py-4 bg-[#F4F9FD] border-t border-slate-200/90 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <p className="text-xs text-slate-500">
                {published
                  ? 'Changes go live immediately on floraxen-labs /projects upon saving.'
                  : 'Saved as Draft — visible only in Admin Studio until published.'}
              </p>

              <div className="flex items-center gap-2.5 ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={saving}
                  className="px-4 py-2.5 rounded-full border border-slate-200 bg-white hover:border-slate-300 text-xs sm:text-sm font-bold text-body hover:text-heading transition-colors cursor-pointer min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingThumb}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-extrabold shadow-xs transition-colors cursor-pointer disabled:opacity-50 min-h-[44px]"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>{isEditing ? 'Save Changes' : published ? 'Publish Project' : 'Save Draft'}</span>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <MediaPickerModal
        isOpen={showMediaPicker}
        onClose={() => setShowMediaPicker(false)}
        onSelect={(asset) => {
          setThumbnail(asset.url);
          setThumbNotice(`Selected "${asset.name}" from Media Library.`);
        }}
      />
    </>
  );
}
