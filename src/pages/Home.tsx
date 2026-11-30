import { lazy, Suspense } from 'react';
import Seo from '@/components/Seo';
import Hero from '@/components/home/Hero';
import TrustSection from '@/components/home/TrustSection';
import WhyAutomation from '@/components/home/WhyAutomation';
import ServicesPreview from '@/components/home/ServicesPreview';
import Industries from '@/components/home/Industries';
import WhyFloraxen from '@/components/home/WhyFloraxen';
import Features from '@/components/home/Features';
import HowItWorks from '@/components/home/HowItWorks';
import Pricing from '@/components/home/Pricing';

const WorkflowDemo = lazy(() => import('@/components/home/WorkflowDemo'));
const Testimonials = lazy(() => import('@/components/home/Testimonials'));
const FAQ = lazy(() => import('@/components/home/FAQ'));
const FinalCTA = lazy(() => import('@/components/home/FinalCTA'));
const OurCompanies = lazy(() => import('@/components/home/OurCompanies'));

function SectionFallback() {
  return <div className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[280px]" aria-hidden="true" />;
}

export default function Home() {
  return (
    <>
      <Seo
        title="Floraxen Labs | AI Automation & Business Systems"
        description="Floraxen Labs is an AI automation and digital solutions studio building AI agents, chatbots, custom websites, and connected business systems for growing businesses."
        path="/"
        keywords={['Floraxen Labs', 'AI automation agency', 'AI agents', 'AI chatbots', 'business automation', 'custom website development', 'CRM automation', 'workflow automation']}
      />

      <Hero />
      <TrustSection />
      <WhyAutomation />
      <ServicesPreview />
      <div className="cv-auto">
        <Suspense fallback={<SectionFallback />}>
          <WorkflowDemo />
        </Suspense>
      </div>
      <div className="cv-auto">
        <Industries />
      </div>
      <div className="cv-auto">
        <WhyFloraxen />
      </div>
      <div className="cv-auto">
        <Features />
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
          <FinalCTA />
        </Suspense>
      </div>
      <div className="cv-auto">
        <Suspense fallback={<SectionFallback />}>
          <OurCompanies />
        </Suspense>
      </div>
    </>
  );
}
