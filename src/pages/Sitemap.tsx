import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Seo from '@/components/Seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import { projects } from '@/data/projects';
import { posts } from '@/data/blogPosts';

const corePages = [
  { label: 'Home', to: '/', desc: 'AI automation, custom websites, and connected business systems.' },
  { label: 'Services', to: '/services', desc: '25+ website, AI agent, chatbot, and workflow automation services.' },
  { label: 'Solutions', to: '/solutions', desc: 'Ready-to-deploy systems for support, sales, and operations.' },
  { label: 'Industries', to: '/industries', desc: 'Automation blueprints tailored across 22+ business sectors.' },
  { label: 'Pricing', to: '/pricing', desc: 'Transparent setup and monthly plan pricing in BDT, USD, and EUR.' },
  { label: 'Portfolio', to: '/portfolio', desc: 'Verified automation case studies and measurable outcomes.' },
  { label: 'Book a Consultation', to: '/book', desc: 'Schedule a discovery call to plan your website or automation.' },
  { label: 'Free AI Audit', to: '/audit', desc: 'Get a workflow assessment identifying high-ROI automation wins.' },
  { label: 'About Floraxen Labs', to: '/about', desc: 'Our mission, methodology, and engineering approach.' },
  { label: 'Meet the Founder', to: '/founder', desc: 'Nihab Al Mahjabin — founder story, principles, and companies.' },
  { label: 'Blog & Insights', to: '/blog', desc: 'Practical guides on AI agents, support automation, and ROI.' },
  { label: 'Careers', to: '/careers', desc: 'Culture, collaboration models, and how to send a general application.' },
  { label: 'Contact', to: '/contact', desc: 'Direct email, social channels, and office hours.' },
];

const legalPages = [
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms' },
  { label: 'Cookie Policy', to: '/cookie-policy' },
];

export default function Sitemap() {
  return (
    <>
      <Seo
        title="HTML Sitemap | Floraxen Labs"
        description="Browse the complete directory of Floraxen Labs pages, AI automation services, industry guides, case studies, and blog insights."
        path="/sitemap"
      />

      <section className="pt-32 pb-16 bg-surface-secondary border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'HTML Sitemap' }]} className="mb-6" />
          <h1 className="text-4xl md:text-5xl font-bold text-heading tracking-tight mb-4">
            Website Sitemap
          </h1>
          <p className="text-lg text-body max-w-2xl">
            Navigate every public page, case study, and article across Floraxen Labs.
          </p>
        </div>
      </section>

      <section className="py-20 bg-surface">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div>
            <h2 className="text-2xl font-bold text-heading mb-6">Core Pages</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {corePages.map((page) => (
                <Link
                  key={page.to}
                  to={page.to}
                  className="group p-6 rounded-2xl border border-border bg-surface hover:border-primary/40 hover:shadow-sm transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-bold text-heading group-hover:text-primary transition-colors">
                        {page.label}
                      </span>
                      <ArrowRight className="w-4 h-4 text-body group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                    <p className="text-sm text-body leading-relaxed">{page.desc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-8 border-t border-border">
            <div>
              <h2 className="text-2xl font-bold text-heading mb-6">Case Studies</h2>
              <ul className="space-y-3">
                {projects.map((project) => (
                  <li key={project.id}>
                    <Link
                      to={`/case-study/${project.id}`}
                      className="inline-flex items-center gap-2 text-body hover:text-primary font-medium transition-colors"
                    >
                      <ArrowRight className="w-4 h-4 text-primary shrink-0" />
                      <span>{project.title} ({project.industry})</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-heading mb-6">Blog Articles & Legal</h2>
              <ul className="space-y-3 mb-8">
                {posts.map((post) => (
                  <li key={post.slug}>
                    <Link
                      to={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-2 text-body hover:text-primary font-medium transition-colors"
                    >
                      <ArrowRight className="w-4 h-4 text-primary shrink-0" />
                      <span>{post.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <h3 className="text-lg font-bold text-heading mb-3">Legal & Resources</h3>
              <ul className="flex flex-wrap gap-x-6 gap-y-2">
                {legalPages.map((page) => (
                  <li key={page.to}>
                    <Link to={page.to} className="text-sm text-body hover:text-primary font-medium transition-colors">
                      {page.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a href="/sitemap.xml" className="text-sm text-body hover:text-primary font-medium transition-colors">
                    XML Sitemap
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
