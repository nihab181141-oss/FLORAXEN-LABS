import Seo from '@/components/Seo';
import ServicesHero from '@/components/services/ServicesHero';
import ServiceGrid from '@/components/services/ServiceGrid';
import WhyOurServices from '@/components/services/WhyOurServices';
import TechnologyStack from '@/components/services/TechnologyStack';
import FinalCTA from '@/components/home/FinalCTA';

export default function Services() {
  return (
    <>
      <Seo
        title="AI Automation Services | Floraxen Labs"
        description="Explore Floraxen Labs services: AI agents, chatbots, WhatsApp and social automation, CRM integrations, and workflow automation for growing businesses."
        path="/services"
      />

      <ServicesHero />
      <ServiceGrid />
      <WhyOurServices />
      <TechnologyStack />
      <FinalCTA />
    </>
  );
}
