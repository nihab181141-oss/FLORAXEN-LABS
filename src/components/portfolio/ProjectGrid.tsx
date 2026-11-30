import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, Filter, Layers, Clock } from 'lucide-react';
import { categories, serviceCategories, projects } from '@/data/projects';

export default function ProjectGrid() {
  const [industryFilter, setIndustryFilter] = useState('All');
  const [serviceFilter, setServiceFilter] = useState('All');

  const filteredProjects = projects.filter((p) => {
    const industryMatch = industryFilter === 'All' || p.industry === industryFilter;
    const serviceMatch = serviceFilter === 'All' || p.serviceTags.includes(serviceFilter);
    return industryMatch && serviceMatch;
  });

  return (
    <section className="py-24 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Filter System */}
        <div className="mb-12 space-y-5">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-heading font-semibold shrink-0">
              <Filter className="w-5 h-5 text-primary" />
              <span>Filter by Industry:</span>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setIndustryFilter(cat)}
                  className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                    industryFilter === cat 
                      ? 'bg-primary text-white shadow-md' 
                      : 'bg-surface border border-border text-body hover:border-primary/50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-5 border-t border-border">
            <div className="flex items-center gap-2 text-heading font-semibold shrink-0">
              <Layers className="w-5 h-5 text-primary" />
              <span>Filter by Service:</span>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {serviceCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setServiceFilter(cat)}
                  className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                    serviceFilter === cat 
                      ? 'bg-primary text-white shadow-md' 
                      : 'bg-surface border border-border text-body hover:border-primary/50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        <h2 className="sr-only">Featured Case Studies</h2>

        {/* Results count */}
        <p className="text-sm text-body mb-8 text-center md:text-left">
          Showing {filteredProjects.length} of {projects.length} projects
        </p>

        {/* Projects Grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="group bg-surface rounded-3xl border border-border overflow-hidden hover:shadow-[0_12px_40px_rgba(59,91,255,0.12)] hover:border-primary/30 hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                <div className="relative h-60 overflow-hidden bg-surface-secondary">
                  <div className="absolute inset-0 bg-heading/20 group-hover:bg-heading/0 transition-colors duration-300 z-10" />
                  <img 
                    src={project.image} 
                    alt={project.title} 
                    width={800}
                    height={600}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4 z-20 bg-surface/95 px-3 py-1 rounded-full text-xs font-bold text-heading">
                    {project.industry}
                  </div>
                  <div className="absolute top-4 right-4 z-20 flex items-center gap-1 bg-surface/95 px-3 py-1 rounded-full text-xs font-semibold text-body">
                    <Clock className="w-3 h-3" aria-hidden="true" />
                    {project.duration}
                  </div>
                </div>
                
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="text-xl font-bold text-heading mb-2 line-clamp-2">{project.title}</h3>
                  <p className="text-sm text-body leading-relaxed mb-4 line-clamp-2">{project.solutionIntro}</p>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {project.serviceTags.map((tag) => (
                      <span key={tag} className="text-xs font-semibold text-primary bg-primary/5 px-2.5 py-1 rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="space-y-2 mb-6 flex-1">
                    <p className="text-sm text-body"><span className="font-semibold text-heading">Tech:</span> {project.tech}</p>
                    <p className="text-sm font-medium text-primary bg-primary/5 inline-block px-3 py-1 rounded-lg mt-1">{project.result}</p>
                  </div>
                  
                  <Link 
                    to={`/case-study/${project.id}`}
                    className="inline-flex items-center justify-center gap-2 w-full py-3 px-6 rounded-full text-center font-semibold bg-surface-secondary group-hover:bg-primary group-hover:text-white text-heading transition-all"
                  >
                    View Case Study
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredProjects.length === 0 && (
          <div className="text-center py-16">
            <p className="text-body">No projects match these filters yet — try a different combination.</p>
          </div>
        )}

      </div>
    </section>
  );
}
