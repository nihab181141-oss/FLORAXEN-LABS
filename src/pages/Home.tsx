import { lazy, Suspense } from 'react';
import Seo from '@/components/Seo';
import Hero from '@/components/home/Hero';
import TechMarquee from '@/components/home/TechMarquee';
import LiveProjectsMarquee from '@/components/home/LiveProjectsMarquee';
import WebAndAppShowcase from '@/components/home/WebAndAppShowcase';
import WhyAutomation from '@/components/home/WhyAutomation';
import ServicesPreview from '@/components/home/ServicesPreview';
import VoiceAgentsShowcase from '@/components/home/VoiceAgentsShowcase';
import HowItWorks from '@/components/home/HowItWorks';
import Pricing from '@/components/home/Pricing';

const WorkflowDemo = lazy(() => import('@/components/home/WorkflowDemo'));
const FAQ = lazy(() => import('@/components/home/FAQ'));
const AffiliatePromoSection = lazy(() => import('@/components/home/AffiliatePromoSection'));
const FinalCTA = lazy(() => import('@/components/home/FinalCTA'));

function SectionFallback() {
  return <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[120px]" aria-hidden="true" />;
}

export default function Home() {
  return (
    <>
      <Seo
        title="Best Website Development Agency in Bangladesh | Floraxen Labs"
        description="Floraxen Labs is Bangladesh's top website development, web & mobile app, and AI automation agency — building custom websites, e-commerce, SaaS, CRMs, and 24/7 AI systems for any business."
        path="/"
        keywords={['best website development agency in Bangladesh', 'web development Bangladesh', 'Floraxen Labs', 'custom web app development', 'mobile app development Bangladesh', 'e-commerce development', 'AI automation agency', 'custom CRM', 'AI chatbots']}
      />

      <Hero />
      <section className="bg-white border-y border-slate-200/80 overflow-hidden">
        <TechMarquee showExtendedRows />
      </section>
      <LiveProjectsMarquee />
      <WebAndAppShowcase />
      <ServicesPreview />
      <VoiceAgentsShowcase />
      <div className="cv-auto">
        <Suspense fallback={<SectionFallback />}>
          <WorkflowDemo />
        </Suspense>
      </div>
      <div className="cv-auto">
        <WhyAutomation />
      </div>
      <div className="cv-auto">
        <HowItWorks />
      </div>
      <div className="cv-auto">
        <Pricing />
      </div>
      <div className="cv-auto">
        <Suspense fallback={<SectionFallback />}>
          <FAQ />
        </Suspense>
      </div>
      <div className="cv-auto">
        <Suspense fallback={<SectionFallback />}>
          <AffiliatePromoSection />
        </Suspense>
      </div>
      <div className="cv-auto">
        <Suspense fallback={<SectionFallback />}>
          <FinalCTA />
        </Suspense>
      </div>
    </>
  );
}
