import { useState } from 'react';
import { ArrowUpRight, Eye, Globe, Sparkles } from 'lucide-react';
import type { ShowcaseProject } from '@/lib/projectsService';
import { validateAndNormalizeProjectUrl } from '@/lib/projectUrl';

interface PublicProjectCardProps {
  project: ShowcaseProject;
  onOpenPreview: (project: ShowcaseProject) => void;
}

export default function PublicProjectCard({
  project,
  onOpenPreview,
}: PublicProjectCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const urlCheck = validateAndNormalizeProjectUrl(project.url);
  const safeHref = urlCheck.valid ? urlCheck.normalizedUrl : '#';
  const hostname = urlCheck.hostname || 'Website';
  const hasThumbnail = Boolean(project.thumbnail && !imageFailed);

  return (
    <article
      className={`group bento-tile bg-white overflow-hidden flex flex-col ${
        project.featured
          ? 'ring-1 ring-[#0284C7]/35 shadow-[0_12px_32px_rgba(2,132,199,0.12)]'
          : 'shadow-xs'
      }`}
    >
      {/* Card Visual: Uploaded Thumbnail or Branded Domain Poster (Zero Eager Iframes) */}
      <div className="relative aspect-[16/10] bg-[#F4F9FD] border-b border-slate-200/80 overflow-hidden">
        <a
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open live project ${project.title}`}
          className="block w-full h-full focus-visible:outline-none"
        >
          {hasThumbnail ? (
            <img
              src={project.thumbnail}
              alt={`${project.title} showcase thumbnail`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full flex flex-col justify-between p-5 bg-gradient-to-br from-[#075985] via-[#0284C7] to-[#0EA5E9] text-white">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-sky-100/90">
                <span className="inline-flex items-center gap-1.5 truncate">
                  <Globe className="w-3.5 h-3.5 text-[#CEFB3D] shrink-0" aria-hidden="true" />
                  <span className="truncate">{hostname}</span>
                </span>
                <ArrowUpRight
                  className="w-4 h-4 text-[#CEFB3D] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </div>

              <div className="my-auto py-2">
                <p className="font-sugo text-3xl sm:text-4xl font-black uppercase tracking-tight leading-[0.94] text-white line-clamp-2 [text-wrap:balance]">
                  {project.title}
                </p>
              </div>

              <div className="text-[11px] font-bold text-[#CEFB3D] truncate">
                {project.category}
              </div>
            </div>
          )}
        </a>

        {/* Quick Live Preview Trigger (Single On-Demand Sandboxed Iframe Modal) */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onOpenPreview(project);
          }}
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 hover:bg-[#CEFB3D] text-heading text-xs font-extrabold shadow-sm border border-slate-200/80 transition-colors cursor-pointer min-h-[36px]"
        >
          <Eye className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
          <span>Live Preview</span>
        </button>
      </div>

      {/* Card Body */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col">
        {/* Clean Unboxed Metadata Line (Zero Pill Clutter) */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-[#0284C7] mb-2">
          <span>{project.category}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="text-slate-500 font-semibold truncate max-w-[190px]">{hostname}</span>
          {project.featured && (
            <>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="inline-flex items-center gap-1 text-heading">
                <Sparkles className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                <span>Featured</span>
              </span>
            </>
          )}
        </div>

        <h2 className="font-krisha text-2xl text-heading tracking-wide leading-tight mb-2 line-clamp-2">
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#0284C7] transition-colors"
          >
            {project.title}
          </a>
        </h2>

        <p className="text-sm text-body leading-relaxed line-clamp-3 mb-5 flex-1">
          {project.description}
        </p>

        <div className="pt-4 border-t border-slate-200/80 flex items-center gap-2.5">
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap min-h-[42px]"
          >
            <span>View Live Project</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => onOpenPreview(project)}
            aria-label={`Preview ${project.title} inside modal`}
            className="inline-flex items-center justify-center px-3.5 py-2.5 rounded-full bg-[#F4F9FD] hover:bg-[#E0F2FE] border border-slate-200/90 text-heading text-xs font-bold transition-colors cursor-pointer whitespace-nowrap min-h-[42px]"
          >
            Preview
          </button>
        </div>
      </div>
    </article>
  );
}
