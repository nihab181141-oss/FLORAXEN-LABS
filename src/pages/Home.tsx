import { lazy, Suspense } from 'react';
import Seo from '@/components/Seo';
import Hero from '@/components/home/Hero';
import TrustSection from '@/components/home/TrustSection';
import WhyAutomation from '@/components/home/WhyAutomation';
import ServicesPreview from '@/components/home/ServicesPreview';
import VoiceAgentsShowcase from '@/components/home/VoiceAgentsShowcase';
import Industries from '@/components/home/Industries';
import HowItWorks from '@/components/home/HowItWorks';
import Pricing from '@/components/home/Pricing';

const WorkflowDemo = lazy(() => import('@/components/home/WorkflowDemo'));
const Testimonials = lazy(() => import('@/components/home/Testimonials'));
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
        title="Floraxen Labs | AI Automation Agency — Automate Anything"
        description="Floraxen Labs is an AI automation agency built to automate anything your business runs — custom AI agents, WhatsApp & social bots, CRM pipelines, and end-to-end workflows, plus web, social & branding."
        path="/"
        keywords={['Floraxen Labs', 'AI automation agency', 'automate anything', 'custom AI agents', 'AI chatbots', 'WhatsApp automation', 'CRM automation', 'workflow automation', 'web development', 'social media marketing']}
      />

      <Hero />
      <TrustSection />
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
        <Industries />
      </div>
      <div className="cv-auto">
        <HowItWorks />
      </div>
      <div className="cv-auto">
        <Pricing />
      </div>
      <div className="cv-auto">
        <Suspense fallback={<SectionFallback />}>
          <Testimonials />
        </Suspense>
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
