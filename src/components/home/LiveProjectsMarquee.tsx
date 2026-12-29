import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { ShowcaseProject } from '@/lib/projectsService';
import {
  getInitialCachedProjects,
  subscribePublishedProjectsCached,
} from '@/lib/projectsPrefetch';
import { validateAndNormalizeProjectUrl } from '@/lib/projectUrl';
import SmartProjectImage from '@/components/projects/SmartProjectImage';

interface MarqueeCardProps {
  project: ShowcaseProject;
  isDuplicate?: boolean;
}

function MarqueeProjectCard({ project, isDuplicate = false }: MarqueeCardProps) {
  const [imageStatus, setImageStatus] = useState<'loading' | 'loaded' | 'failed'>(
    project.thumbnail?.trim() ? 'loading' : 'failed'
  );

  useEffect(() => {
    setImageStatus(project.thumbnail?.trim() ? 'loading' : 'failed');
  }, [project.thumbnail]);

  const urlCheck = validateAndNormalizeProjectUrl(project.url);
  const safeHref = urlCheck.valid ? urlCheck.normalizedUrl : '#';
  const hostname = urlCheck.hostname || 'Live Project';
  const showImage = Boolean(project.thumbnail?.trim()) && imageStatus !== 'failed';

  return (
    <a
      href={safeHref}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={isDuplicate ? -1 : undefined}
      aria-hidden={isDuplicate ? true : undefined}
      aria-label={isDuplicate ? undefined : `Open live project ${project.title}`}
      className="group shrink-0 w-[238px] sm:w-[268px] mr-4 sm:mr-5 rounded-2xl bg-white border border-slate-200/85 overflow-hidden shadow-[0_4px_16px_rgba(7,89,133,0.05)] hover:border-[#0284C7]/55 hover:shadow-[0_12px_28px_rgba(2,132,199,0.12)] hover:-translate-y-0.5 transition-all duration-300 flex flex-col"
    >
      <div className="relative aspect-[16/10] w-full bg-[#E8F3FC] overflow-hidden border-b border-slate-100">
        {showImage ? (
          <SmartProjectImage
            src={project.thumbnail}
            alt={isDuplicate ? '' : `${project.title} preview`}
            loading="eager"
            onStatusChange={(status) => setImageStatus(status)}
            className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="relative w-full h-full flex flex-col justify-between p-4 bg-gradient-to-br from-[#075985] via-[#0284C7] to-[#0EA5E9] text-white overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:14px_14px]"
            />
            <span className="relative z-10 text-[10px] font-bold uppercase tracking-wider text-sky-100/90 truncate">
              {project.category}
            </span>
            <p className="relative z-10 font-sugo text-2xl font-black uppercase leading-[0.95] text-white line-clamp-2">
              {project.title}
            </p>
            <span className="relative z-10 text-[10px] font-bold text-[#CEFB3D] truncate">
              {hostname}
            </span>
          </div>
        )}
      </div>

      <div className="px-3.5 py-3 flex items-center justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-[11px] font-bold text-[#0284C7] truncate leading-tight">
            {project.category}
          </p>
          <h3 className="font-krisha text-[1.05rem] sm:text-lg tracking-wide text-heading leading-tight truncate mt-0.5 group-hover:text-[#0284C7] transition-colors">
            {project.title}
          </h3>
        </div>
        <span className="w-7 h-7 rounded-full bg-[#F4F9FD] border border-slate-200/80 text-[#0284C7] flex items-center justify-center shrink-0 group-hover:bg-[#CEFB3D] group-hover:border-[#CEFB3D] group-hover:text-heading transition-colors">
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      </div>
    </a>
  );
}

export default function LiveProjectsMarquee() {
  const initialCached = getInitialCachedProjects();
  const [projects, setProjects] = useState<ShowcaseProject[]>(() => initialCached ?? []);
  const [loading, setLoading] = useState(() => initialCached === null);

  useEffect(() => {
    const unsubscribe = subscribePublishedProjectsCached(
      (items) => {
        setProjects(items);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  // Build one seamless half-track that is always wide enough for large desktop monitors
  const baseTrack = useMemo(() => {
    if (projects.length === 0) return [];
    const targetMin = 6;
    if (projects.length >= targetMin) return projects;
    const repeated: ShowcaseProject[] = [];
    while (repeated.length < targetMin) {
      repeated.push(...projects);
    }
    return repeated;
  }, [projects]);

  const durationSeconds = useMemo(
    () => Math.max(14, Math.round(baseTrack.length * 3.4)),
    [baseTrack.length]
  );

  // Hide cleanly when finished loading with zero published projects
  if (!loading && projects.length === 0) {
    return null;
  }

  return (
    <section
      id="projects"
      aria-label="Live Projects Showcase"
      className="py-10 sm:py-12 bg-white border-b border-slate-200/80 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-sugo text-3xl sm:text-4xl lg:text-[2.75rem] font-black uppercase text-heading leading-[0.95] tracking-tight">
            Projects We Have{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
              done
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-body font-medium mt-1.5">
            Live AI systems, automation workflows, and websites built by Floraxen Labs.
          </p>
        </div>

        <Link
          to="/projects"
          className="inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-xs sm:text-sm font-extrabold shadow-xs hover:-translate-y-0.5 transition-all whitespace-nowrap min-h-[42px] group"
        >
          <span>View All Our Projects</span>
          <span className="w-7 h-7 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </Link>
      </div>

      {loading ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-4 overflow-hidden">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="shrink-0 w-[238px] sm:w-[268px] rounded-2xl border border-slate-200/80 bg-white overflow-hidden animate-pulse"
            >
              <div className="aspect-[16/10] bg-slate-100" />
              <div className="px-3.5 py-3 space-y-1.5">
                <div className="h-2.5 w-20 rounded bg-slate-100" />
                <div className="h-4 w-36 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="projects-marquee-viewport w-full py-1">
          <div
            className="projects-marquee-track"
            style={
              {
                '--projects-marquee-duration': `${durationSeconds}s`,
              } as CSSProperties
            }
          >
            <div className="flex items-stretch shrink-0">
              {baseTrack.map((project, idx) => (
                <MarqueeProjectCard
                  key={`a-${project.id}-${idx}`}
                  project={project}
                />
              ))}
            </div>
            <div className="flex items-stretch shrink-0" aria-hidden="true">
              {baseTrack.map((project, idx) => (
                <MarqueeProjectCard
                  key={`b-${project.id}-${idx}`}
                  project={project}
                  isDuplicate
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
