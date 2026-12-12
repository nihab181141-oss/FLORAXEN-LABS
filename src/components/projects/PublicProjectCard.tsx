import { useEffect, useState } from 'react';
import { ArrowUpRight, Eye, Globe, Sparkles } from 'lucide-react';
import type { ShowcaseProject } from '@/lib/projectsService';
import { validateAndNormalizeProjectUrl } from '@/lib/projectUrl';
import SmartProjectImage from '@/components/projects/SmartProjectImage';

interface PublicProjectCardProps {
  project: ShowcaseProject;
  onOpenPreview: (project: ShowcaseProject) => void;
}

export default function PublicProjectCard({
  project,
  onOpenPreview,
}: PublicProjectCardProps) {
  const [imageStatus, setImageStatus] = useState<'loading' | 'loaded' | 'failed'>(
    project.thumbnail ? 'loading' : 'failed'
  );

  useEffect(() => {
    setImageStatus(project.thumbnail?.trim() ? 'loading' : 'failed');
  }, [project.thumbnail]);

  const urlCheck = validateAndNormalizeProjectUrl(project.url);
  const safeHref = urlCheck.valid ? urlCheck.normalizedUrl : '#';
  const hostname = urlCheck.hostname || 'Website';
  const showImage = Boolean(project.thumbnail?.trim()) && imageStatus !== 'failed';

  return (
    <article
      className={`group rounded-3xl bg-white border transition-all duration-300 overflow-hidden flex flex-col hover:-translate-y-1 ${
        project.featured
          ? 'border-[#0284C7]/45 ring-1 ring-[#0284C7]/20 shadow-[0_14px_34px_rgba(2,132,199,0.12)] hover:shadow-[0_20px_44px_rgba(2,132,199,0.18)]'
          : 'border-slate-200/90 shadow-[0_6px_22px_rgba(15,23,42,0.05)] hover:border-[#0284C7]/40 hover:shadow-[0_16px_36px_rgba(2,132,199,0.12)]'
      }`}
    >
      {/* Framed Showcase Browser Header + 16:10 Interactive Preview Stage */}
      <div className="bg-[#F4F9FD] border-b border-slate-200/85">
        <div className="px-3.5 py-2 flex items-center justify-between gap-2 border-b border-slate-200/75 bg-white/80">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-slate-300" />
            <span className="w-2 h-2 rounded-full bg-slate-300" />
            <span className="w-2 h-2 rounded-full bg-[#0284C7]/55" />
          </div>

          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F4F9FD] border border-slate-200/80 text-[11px] font-semibold text-slate-600 hover:text-[#0284C7] hover:border-[#0284C7]/40 transition-colors min-w-0 max-w-[72%]"
          >
            <Globe className="w-3 h-3 text-[#0284C7] shrink-0" aria-hidden="true" />
            <span className="truncate">{hostname}</span>
          </a>

          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Visit ${project.title} in new tab`}
            className="p-1 rounded-full text-slate-400 hover:text-[#0284C7] transition-colors shrink-0"
          >
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="relative aspect-[16/10] bg-[#E8F3FC] overflow-hidden">
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open live project ${project.title}`}
            className="block w-full h-full focus-visible:outline-none"
          >
            {showImage ? (
              <SmartProjectImage
                src={project.thumbnail}
                alt={`${project.title} showcase thumbnail`}
                loading="lazy"
                onStatusChange={(nextStatus) => setImageStatus(nextStatus)}
                className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
            ) : (
              <div className="relative w-full h-full flex flex-col justify-between p-5 bg-gradient-to-br from-[#075985] via-[#0284C7] to-[#0EA5E9] text-white overflow-hidden">
                {/* Subtle Architectural Grid & Glow */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-[#CEFB3D]/20 blur-2xl"
                />

                {/* Stylised Interface Wireframe Preview Motif */}
                <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] font-bold text-sky-100/90">
                  <span className="truncate">{project.category}</span>
                  <span className="text-[#CEFB3D] font-extrabold">{hostname}</span>
                </div>

                <div className="relative z-10 my-auto rounded-2xl bg-white/10 backdrop-blur-xs border border-white/20 p-3.5 shadow-inner space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="h-2 w-20 rounded-full bg-[#CEFB3D]" />
                    <div className="h-2 w-8 rounded-full bg-white/40" />
                  </div>
                  <p className="font-sugo text-2xl sm:text-3xl font-black uppercase tracking-tight leading-[0.95] text-white line-clamp-2 [text-wrap:balance]">
                    {project.title}
                  </p>
                  <div className="grid grid-cols-3 gap-1.5 pt-1" aria-hidden="true">
                    <div className="h-1.5 rounded-full bg-white/30 col-span-2" />
                    <div className="h-1.5 rounded-full bg-white/20" />
                  </div>
                </div>
              </div>
            )}

            {showImage && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/45 via-slate-950/10 to-transparent opacity-60 group-hover:opacity-85 transition-opacity duration-300"
              />
            )}
          </a>

          {/* Sleek Live Preview Trigger */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onOpenPreview(project);
            }}
            className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-950/80 hover:bg-[#CEFB3D] backdrop-blur-xs text-white hover:text-heading text-xs font-extrabold shadow-md border border-white/20 hover:border-[#CEFB3D] transition-all duration-200 cursor-pointer min-h-[36px]"
          >
            <Eye className="w-3.5 h-3.5 text-[#CEFB3D] group-hover:text-current" aria-hidden="true" />
            <span>Live Preview</span>
          </button>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col">
        {/* Clean Unboxed Metadata Line */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-[#0284C7] mb-2">
          <span>{project.category}</span>
          {project.featured && (
            <>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="inline-flex items-center gap-1 text-[#075985]">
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
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#F4F9FD] hover:bg-[#E0F2FE] border border-slate-200/90 text-heading text-xs font-bold transition-colors cursor-pointer whitespace-nowrap min-h-[42px]"
          >
            <Eye className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
            <span>Preview</span>
          </button>
        </div>
      </div>
    </article>
  );
}
