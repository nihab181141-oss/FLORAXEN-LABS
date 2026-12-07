import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, Filter, Layers, Clock, TrendingUp } from 'lucide-react';
import { categories, serviceCategories, projects } from '@/data/projects';

const bannerStyles = [
  'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] text-white',
  'bg-[#CEFB3D] text-[#000000]',
  'bg-[#075985] text-white',
  'bg-sky-100 text-[#000000]',
  'bg-emerald-600 text-white',
  'bg-sky-500 text-white',
];

export default function ProjectGrid() {
  const [industryFilter, setIndustryFilter] = useState('All');
  const [serviceFilter, setServiceFilter] = useState('All');

  const filteredProjects = projects.filter((p) => {
    const industryMatch = industryFilter === 'All' || p.industry === industryFilter;
    const serviceMatch = serviceFilter === 'All' || p.serviceTags.includes(serviceFilter);
    return industryMatch && serviceMatch;
  });

  return (
    <section className="py-12 sm:py-16 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Filter System */}
        <div className="mb-8 space-y-4 bg-sky-50/70 border border-sky-100 rounded-3xl p-5 sm:p-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-heading font-motor text-sm shrink-0">
              <Filter className="w-4 h-4 text-primary" aria-hidden="true" />
              <span>Filter by Industry:</span>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setIndustryFilter(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-motor tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                    industryFilter === cat
                      ? 'bg-[#0284C7] text-white shadow-sm'
                      : 'bg-white border border-sky-200/80 text-body hover:border-sky-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-3 pt-4 border-t border-sky-200/70">
            <div className="flex items-center gap-2 text-heading font-motor text-sm shrink-0">
              <Layers className="w-4 h-4 text-primary" aria-hidden="true" />
              <span>Filter by Service:</span>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {serviceCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setServiceFilter(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-motor tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                    serviceFilter === cat
                      ? 'bg-[#CEFB3D] text-[#000000] shadow-sm'
                      : 'bg-white border border-sky-200/80 text-body hover:border-sky-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        <h2 className="sr-only">Featured Case Studies</h2>

        <p className="text-xs font-ethno uppercase tracking-wider text-muted mb-5 text-center md:text-left">
          Showing {filteredProjects.length} of {projects.length} projects
        </p>

        {/* Typographic Bento Projects Grid (Zero Images) */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, idx) => {
              const banner = bannerStyles[idx % bannerStyles.length];
              return (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className="group bg-white rounded-3xl border border-sky-100 overflow-hidden shadow-sm bento-tile flex flex-col"
                >
                  {/* Colorful Typographic KPI Banner */}
                  <div className={`p-5 ${banner}`}>
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold opacity-90 mb-3">
                      <span className="font-ethno text-[10px] uppercase tracking-wider">{project.industry}</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {project.duration}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <TrendingUp className="w-4 h-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
                      <p className="font-motor text-sm sm:text-base font-bold leading-snug">{project.result}</p>
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col">
                    <h3 className="font-motor text-xl font-bold text-heading mb-2 line-clamp-2">
                      {project.title}
                    </h3>
                    <p className="text-sm text-body leading-relaxed mb-4 line-clamp-3">
                      {project.solutionIntro}
                    </p>

                    <div className="text-xs text-muted mb-2">
                      <span className="font-semibold text-heading">Stack:</span> {project.tech}
                    </div>
                    <div className="text-xs font-semibold text-primary mb-5">
                      {project.serviceTags.join(' • ')}
                    </div>

                    <Link
                      to={`/case-study/${project.id}`}
                      className="mt-auto inline-flex items-center justify-center gap-2 w-full py-3 px-6 rounded-full font-motor text-xs tracking-wide bg-sky-50 group-hover:bg-[#0284C7] group-hover:text-white text-heading transition-all whitespace-nowrap"
                    >
                      View Case Study
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {filteredProjects.length === 0 && (
          <div className="text-center py-12">
            <p className="text-body">No projects match these filters yet — try a different combination.</p>
          </div>
        )}
      </div>
    </section>
  );
}
