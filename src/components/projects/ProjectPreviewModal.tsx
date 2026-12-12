import { useEffect } from 'react';
import { ExternalLink, Sparkles, X } from 'lucide-react';
import type { ShowcaseProject } from '@/lib/projectsService';
import WebsitePreviewFrame from '@/components/projects/WebsitePreviewFrame';
import { validateAndNormalizeProjectUrl } from '@/lib/projectUrl';

interface ProjectPreviewModalProps {
  project: ShowcaseProject | null;
  onClose: () => void;
}

export default function ProjectPreviewModal({ project, onClose }: ProjectPreviewModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  const urlCheck = validateAndNormalizeProjectUrl(project.url);
  const safeHref = urlCheck.valid ? urlCheck.normalizedUrl : '#';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Live preview of ${project.title}`}
      className="fixed inset-0 z-[100] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl max-h-[92vh] bg-white rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-6 py-4 bg-[#F4F9FD] border-b border-slate-200/90 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#0284C7]">
              <span>{project.category}</span>
              {project.featured && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-heading">
                    <Sparkles className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                    Featured Project
                  </span>
                </>
              )}
            </div>
            <h2 className="font-krisha text-2xl sm:text-3xl text-heading tracking-wide truncate mt-0.5">
              {project.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {urlCheck.valid && (
              <a
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs sm:text-sm font-extrabold transition-colors min-h-[40px]"
              >
                <span>Open Website</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close live preview"
              className="w-10 h-10 rounded-full bg-white border border-slate-200 text-body hover:text-heading hover:border-slate-300 inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-3.5 sm:p-5 overflow-y-auto flex-1 space-y-4 bg-white">
          <WebsitePreviewFrame
            url={project.url}
            title={project.title}
            thumbnail={project.thumbnail}
            active={Boolean(project)}
            showDeviceSwitcher
            heightClass="h-[54vh] min-h-[320px] max-h-[620px]"
          />

          <p className="text-sm text-body leading-relaxed px-1">{project.description}</p>
        </div>
      </div>
    </div>
  );
}
