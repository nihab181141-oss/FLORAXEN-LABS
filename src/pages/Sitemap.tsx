import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Seo from '@/components/Seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import seoPagesConfig from '@/config/seoPages.json';
import { projects } from '@/data/projects';
import { posts } from '@/data/blogPosts';

const corePages = seoPagesConfig.publicPages.filter((p) => p.path !== '/sitemap');
const legalPages = seoPagesConfig.legalPages;

export default function Sitemap() {
  return (
    <>
      <Seo
        title="HTML Sitemap & Directory | Floraxen Labs"
        description="Browse the complete directory of Floraxen Labs pages, AI automation services, voice agents, pricing, affiliate program, careers, case studies, and blog insights."
        path="/sitemap"
      />

      <section className="relative pt-24 pb-11 sm:pt-28 sm:pb-14 overflow-hidden sky-hero-compact text-white text-center">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Breadcrumbs items={[{ label: 'HTML Sitemap' }]} light className="mb-4" />
          <h1 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-black uppercase leading-[0.9] tracking-tight text-white mb-4 [text-wrap:balance]">
            Website{' '}
            <span className="font-kage lowercase italic text-[#CEFB3D]">sitemap</span>
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-sky-50/95 max-w-2xl mx-auto leading-relaxed">
            Navigate every public page, service, partner program, case study, and article across Floraxen Labs.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-[#FFFFFF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
          <div>
            <h2 className="font-sugo text-3xl sm:text-4xl font-black uppercase text-heading mb-6">
              Core <span className="font-kage lowercase italic text-[#0284C7]">pages</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {corePages.map((page) => (
                <Link
                  key={page.path}
                  to={page.path}
                  className="group bento-tile p-6 bg-white hover:bg-[#F4F9FD] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-krisha text-xl text-heading tracking-wide group-hover:text-[#0284C7] transition-colors">
                        {page.label}
                      </span>
                      <span className="w-7 h-7 rounded-full bg-[#CEFB3D] text-heading flex items-center justify-center shrink-0">
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                      </span>
                    </div>
                    <p className="text-sm text-body leading-relaxed">{page.shortDesc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 pt-8 border-t border-slate-200/80">
            <div className="bento-tile bg-[#F4F9FD] p-6 sm:p-8">
              <h2 className="font-sugo text-2xl sm:text-3xl font-black uppercase text-heading mb-5">
                Case <span className="font-kage lowercase italic text-[#0284C7]">studies</span>
              </h2>
              <ul className="space-y-3">
                {projects.map((project) => (
                  <li key={project.id}>
                    <Link
                      to={`/case-study/${project.id}`}
                      className="inline-flex items-start gap-2.5 text-sm sm:text-base text-body hover:text-[#0284C7] font-semibold transition-colors"
                    >
                      <ArrowRight className="w-4 h-4 text-[#0284C7] shrink-0 mt-1" aria-hidden="true" />
                      <span>
                        {project.title} ({project.industry})
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bento-tile bg-white p-6 sm:p-8">
              <h2 className="font-sugo text-2xl sm:text-3xl font-black uppercase text-heading mb-5">
                Blog Articles &amp; <span className="font-kage lowercase italic text-[#0284C7]">legal</span>
              </h2>
              <ul className="space-y-3 mb-7">
                {posts.map((post) => (
                  <li key={post.slug}>
                    <Link
                      to={`/blog/${post.slug}`}
                      className="inline-flex items-start gap-2.5 text-sm sm:text-base text-body hover:text-[#0284C7] font-semibold transition-colors"
                    >
                      <ArrowRight className="w-4 h-4 text-[#0284C7] shrink-0 mt-1" aria-hidden="true" />
                      <span>{post.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <h3 className="font-krisha text-lg text-heading tracking-wide mb-3">Legal &amp; Crawler Resources</h3>
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {legalPages.map((page) => (
                  <li key={page.path}>
                    <Link to={page.path} className="text-sm text-body hover:text-[#0284C7] font-semibold transition-colors">
                      {page.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a href="/sitemap.xml" className="text-sm text-body hover:text-[#0284C7] font-semibold transition-colors">
                    XML Sitemap
                  </a>
                </li>
                <li>
                  <a href="/llms.txt" className="text-sm text-body hover:text-[#0284C7] font-semibold transition-colors">
                    AI / LLMs Directory
                  </a>
                </li>
                <li>
                  <a href="/robots.txt" className="text-sm text-body hover:text-[#0284C7] font-semibold transition-colors">
                    robots.txt
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
