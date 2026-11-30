import Seo from '@/components/Seo';
import Hero from "@/components/home/Hero";
import TrustSection from '@/components/home/TrustSection';
import WhyAutomation from '@/components/home/WhyAutomation';
import ServicesPreview from '@/components/home/ServicesPreview';
import WorkflowDemo from '@/components/home/WorkflowDemo';
import Industries from '@/components/home/Industries';
import WhyFloraxen from '@/components/home/WhyFloraxen';
import Features from '@/components/home/Features';
import HowItWorks from '@/components/home/HowItWorks';
import Pricing from '@/components/home/Pricing';
import Testimonials from '@/components/home/Testimonials';
import FAQ from '@/components/home/FAQ';
import FinalCTA from '@/components/home/FinalCTA';
import OurCompanies from '@/components/home/OurCompanies';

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
      <WorkflowDemo />
      <Industries />
      <WhyFloraxen />
      <Features />
      <HowItWorks />
      <Pricing />
      <Testimonials />
      <FAQ />
      <FinalCTA />
      <OurCompanies />
    </>
  );
}
