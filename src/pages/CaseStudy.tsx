import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import FinalCTA from '@/components/home/FinalCTA';
import Breadcrumbs from '@/components/Breadcrumbs';
import Seo, { SITE_URL } from '@/components/Seo';
import { projects } from '@/data/projects';
import NotFound from './NotFound';

export default function CaseStudyPage() {
  const { id } = useParams();
  const project = projects.find((p) => p.id === Number(id));
  if (!project) return <NotFound />;

  const seoDescription = `Discover how Floraxen Labs engineered a ${project.industry.toLowerCase()} automation solution using ${project.tech}, achieving ${project.result.toLowerCase()} in ${project.duration}.`;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' },
      { '@type': 'ListItem', position: 2, name: 'Portfolio', item: SITE_URL + '/portfolio' },
      { '@type': 'ListItem', position: 3, name: project.title, item: `${SITE_URL}/case-study/${project.id}` },
    ],
  };

  return (
    <>
      <Seo
        title={`${project.title} | Floraxen Labs Case Study`}
        description={seoDescription}
        path={`/case-study/${project.id}`}
        image={project.image}
        imageAlt={project.title}
        imageWidth={800}
        imageHeight={600}
        type="article"
        jsonLd={breadcrumbSchema}
      />

      {/* Hero */}
      <section className="pt-28 sm:pt-32 pb-20 bg-surface-secondary border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Portfolio', to: '/portfolio' },
              { label: project.title },
            ]}
            className="mb-6"
          />
          <Link to="/portfolio" className="inline-flex items-center gap-2 text-sm font-medium text-body hover:text-primary transition-colors mb-8">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to Portfolio
          </Link>
          <div className="flex items-center gap-3 mb-4">
            <span className="px-3 py-1 bg-surface border border-border rounded-full text-xs font-bold text-heading">{project.industry}</span>
            <span className="text-sm text-body font-medium">{project.duration}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-heading mb-6 [text-wrap:balance]">{project.title}</h1>
          <p className="text-xl text-body leading-relaxed mb-8">
            {project.result} — built with {project.tech}.
          </p>
          <div className="rounded-3xl overflow-hidden border border-border shadow-sm aspect-[4/3] max-h-[440px] w-full bg-surface">
            <img
              src={project.image}
              alt={project.title}
              width={800}
              height={600}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-24 bg-surface">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          
          <div>
            <h2 className="text-2xl font-bold text-heading mb-4">The Challenge</h2>
            <p className="text-body leading-relaxed">
              {project.challenge}
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-heading mb-4">The Solution</h2>
            <p className="text-body leading-relaxed mb-6">
              {project.solutionIntro}
            </p>
            <ul className="space-y-3">
              {project.solutionPoints.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-body">
                  <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-surface border border-border rounded-3xl p-8 md:p-12 text-heading">
            <h2 className="text-2xl font-bold mb-8">The Results</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              {project.stats.map((stat, i) => (
                <div key={i}>
                  <div className="text-4xl font-bold text-primary mb-2">{stat.value}</div>
                  <div className="text-body text-sm">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Testimonial */}
          <div className="bg-surface p-8 rounded-3xl border border-border shadow-sm">
            <div className="flex gap-1 mb-6" aria-label="5 out of 5 stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg key={star} aria-hidden="true" className="w-5 h-5 text-amber-500 fill-current" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <p className="text-lg font-medium text-heading italic mb-6">
              "{project.testimonial.quote}"
            </p>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-lg">
                {project.testimonial.name.charAt(0)}
              </div>
              <div>
                <div className="font-bold text-heading">{project.testimonial.name}</div>
                <div className="text-sm text-body">{project.testimonial.role}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FinalCTA />
    </>
  );
}
