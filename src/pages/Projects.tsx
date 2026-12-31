import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, FolderKanban, Search, Sparkles } from 'lucide-react';
import Seo from '@/components/Seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import FinalCTA from '@/components/home/FinalCTA';
import PublicProjectCard from '@/components/projects/PublicProjectCard';
import ProjectPreviewModal from '@/components/projects/ProjectPreviewModal';
import { type ShowcaseProject } from '@/lib/projectsService';
import {
  getInitialCachedProjects,
  subscribePublishedProjectsCached,
} from '@/lib/projectsPrefetch';

const PAGE_SIZE = 12;

export default function ProjectsPage() {
  const initialCached = getInitialCachedProjects();
  const [projects, setProjects] = useState<ShowcaseProject[]>(() => initialCached ?? []);
  const [loading, setLoading] = useState(() => initialCached === null);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [previewProject, setPreviewProject] = useState<ShowcaseProject | null>(null);

  useEffect(() => {
    setError('');
    const unsubscribe = subscribePublishedProjectsCached(
      (items) => {
        setProjects(items);
        setLoading(false);
      },
      (err) => {
        setError(err.message || 'Unable to load published projects right now.');
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const project of projects) {
      if (project.category.trim()) unique.add(project.category.trim());
    }
    return ['All', ...Array.from(unique)];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      if (featuredOnly && !project.featured) return false;
      if (selectedCategory !== 'All' && project.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q) ||
        project.url.toLowerCase().includes(q)
      );
    });
  }, [projects, featuredOnly, selectedCategory, searchQuery]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [selectedCategory, featuredOnly, searchQuery]);

  const displayedProjects = useMemo(
    () => filteredProjects.slice(0, visibleCount),
    [filteredProjects, visibleCount]
  );

  const featuredCount = useMemo(
    () => projects.filter((p) => p.featured).length,
    [projects]
  );

  return (
    <>
      <Seo
        title="Live Websites, Apps & AI Projects | Floraxen Labs"
        description="Explore verified websites, web & mobile apps, e-commerce platforms, and AI systems built by Bangladesh's best web development agency — Floraxen Labs."
        path="/projects"
      />

      {/* Hero matching Floraxen Labs sky-hero-compact signature */}
      <section className="relative pt-24 pb-11 sm:pt-28 sm:pb-14 overflow-hidden sky-hero-compact text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <Breadcrumbs items={[{ label: 'Projects' }]} light className="mb-4" />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <h1 className="font-sugo text-[clamp(2.35rem,5.8vw,4.5rem)] font-black uppercase leading-[0.93] tracking-tight mb-3.5 [text-wrap:balance] text-white max-w-4xl mx-auto">
              Built By Bangladesh&apos;s Best{' '}
              <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                web studio
              </span>
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-white/92 font-medium leading-relaxed max-w-2xl mx-auto">
              Explore live websites, web applications, mobile-ready platforms, and AI systems we&apos;ve crafted for real businesses.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Real-Time Projects Showcase */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Interactive Search & Category Filter Controls */}
          <div className="rounded-3xl bg-[#F4F9FD] border border-slate-200/85 p-4 sm:p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects by name, category, or URL..."
                  aria-label="Search published projects"
                  className="w-full pl-10 pr-4 py-2.5 rounded-full border border-slate-200 bg-white text-sm text-heading outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {featuredCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setFeaturedOnly((prev) => !prev)}
                    aria-pressed={featuredOnly}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                      featuredOnly
                        ? 'bg-[#CEFB3D] text-heading shadow-xs'
                        : 'bg-white border border-slate-200 text-body hover:border-[#0284C7]'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                    <span>Featured Only ({featuredCount})</span>
                  </button>
                )}

                <span className="text-xs font-bold text-slate-500 tabular-nums px-2">
                  {filteredProjects.length}{' '}
                  {filteredProjects.length === 1 ? 'project' : 'projects'}
                </span>
              </div>
            </div>

            {categories.length > 1 && (
              <div
                role="tablist"
                aria-label="Filter projects by category"
                className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-200/80"
              >
                {categories.map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap min-h-[38px] ${
                        isActive
                          ? 'bg-[#0284C7] text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-body hover:border-[#0284C7]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Loading, Error, Empty & Populated States */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-3xl border border-slate-200/85 bg-white overflow-hidden animate-pulse"
                >
                  <div className="aspect-[16/10] bg-slate-100" />
                  <div className="p-6 space-y-3">
                    <div className="h-3 w-28 bg-slate-100 rounded" />
                    <div className="h-6 w-3/4 bg-slate-100 rounded" />
                    <div className="h-4 w-full bg-slate-100 rounded" />
                    <div className="h-4 w-2/3 bg-slate-100 rounded" />
                    <div className="h-10 w-full bg-slate-100 rounded-full mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-3xl border border-red-200 bg-red-50 p-6 sm:p-8 flex items-start gap-3 text-red-800"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <h2 className="font-bold text-base">Unable to load projects</h2>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="rounded-3xl border border-slate-200/90 bg-[#F4F9FD] p-10 sm:p-14 text-center max-w-2xl mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center mx-auto mb-3">
                <FolderKanban className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="font-krisha text-2xl sm:text-3xl text-heading tracking-wide">
                {projects.length === 0 ? 'No Published Projects Yet' : 'No Projects Match Your Filter'}
              </h2>
              <p className="text-sm text-body mt-2">
                {projects.length === 0
                  ? 'New live client builds and platforms published from Floraxen Studio will appear here automatically.'
                  : 'Try clearing your search or selecting another category to view all published builds.'}
              </p>
              {projects.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setFeaturedOnly(false);
                    setSearchQuery('');
                  }}
                  className="mt-5 inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer min-h-[42px]"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
                {displayedProjects.map((project, index) => (
                  <PublicProjectCard
                    key={project.id}
                    project={project}
                    priority={index < 6}
                    onOpenPreview={setPreviewProject}
                  />
                ))}
              </div>

              {visibleCount < filteredProjects.length && (
                <div className="pt-4 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#F4F9FD] hover:bg-[#E0F2FE] border border-slate-200 text-heading text-sm font-extrabold transition-colors cursor-pointer min-h-[44px]"
                  >
                    <span>
                      Load More Projects ({filteredProjects.length - visibleCount} remaining)
                    </span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <FinalCTA />

      <ProjectPreviewModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />
    </>
  );
}
