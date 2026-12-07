import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import FinalCTA from '@/components/home/FinalCTA';
import Breadcrumbs from '@/components/Breadcrumbs';
import Seo, { SITE_URL } from '@/components/Seo';
import { projects } from '@/data/projects';
import NotFound from './NotFound';

const kpiStyles = [
  'bg-white/95 text-[#000000]',
  'bg-[#CEFB3D] text-[#000000]',
  'bg-[#075985] text-white border border-sky-300/25',
];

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

      {/* Centered Sky Hero Header + 3 KPI Bento Cards (Zero Images) */}
      <section className="pt-28 pb-12 sm:pt-32 sm:pb-14 sky-hero-compact text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <Breadcrumbs
            items={[
              { label: 'Portfolio', to: '/portfolio' },
              { label: project.title },
            ]}
            light
            className="mb-5"
          />

          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#CEFB3D] mb-3">
            {project.industry} &bull; {project.duration}
          </p>
          <h1 className="font-sugo text-3xl sm:text-5xl font-black uppercase leading-[0.95] text-white mb-4 [text-wrap:balance]">
            {project.title}
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-sky-50/95 leading-relaxed max-w-2xl mx-auto mb-6">
            {project.result} — engineered with {project.tech}.
          </p>

          <div className="mb-8">
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-bold transition-colors min-h-[40px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to Portfolio
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-4xl mx-auto">
            {project.stats.map((stat, i) => (
              <div key={stat.label} className={`rounded-3xl p-5 shadow-sm ${kpiStyles[i % kpiStyles.length]}`}>
                <div className="font-sugo text-4xl sm:text-5xl font-black tabular-nums leading-none mb-1.5">
                  {stat.value}
                </div>
                <div className="text-xs font-bold opacity-85">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 sm:py-16 bg-surface">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            <div className="bg-sky-50/80 border border-sky-200 rounded-3xl p-6 sm:p-7">
              <h2 className="font-krisha text-2xl text-heading tracking-wide mb-3">The Challenge</h2>
              <p className="text-sm sm:text-base text-body leading-relaxed">{project.challenge}</p>
            </div>

            <div className="bg-white border border-sky-100 rounded-3xl p-6 sm:p-7 shadow-sm">
              <h2 className="font-krisha text-2xl text-heading tracking-wide mb-3">The Solution</h2>
              <p className="text-sm sm:text-base text-body leading-relaxed mb-4">{project.solutionIntro}</p>
              <ul className="space-y-2.5">
                {project.solutionPoints.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-body">
                    <CheckCircle2 className="w-4 h-4 text-[#0284C7] flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Testimonial Bento Card */}
          <div className="bg-[#ECFCCB] p-7 sm:p-9 rounded-3xl border border-lime-300/80 shadow-sm text-[#000000]">
            <div className="flex gap-1 mb-4" aria-label="5 out of 5 stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg key={star} aria-hidden="true" className="w-5 h-5 text-amber-500 fill-current" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <p className="text-lg sm:text-xl font-bold italic mb-5 leading-snug">
              &ldquo;{project.testimonial.quote}&rdquo;
            </p>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-[#0284C7] rounded-full flex items-center justify-center text-white font-bold text-base">
                {project.testimonial.name.charAt(0)}
              </div>
              <div>
                <div className="text-sm font-extrabold">{project.testimonial.name}</div>
                <div className="text-xs text-[#000000]/75">{project.testimonial.role}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FinalCTA />
    </>
  );
}
