import Seo, { SITE_URL } from '@/components/Seo';
import ServicesHero from '@/components/services/ServicesHero';
import ServiceGrid from '@/components/services/ServiceGrid';
import WhyOurServices from '@/components/services/WhyOurServices';
import TechnologyStack from '@/components/services/TechnologyStack';
import FinalCTA from '@/components/home/FinalCTA';

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'AI Automation, Chatbots & Custom Web Development Services',
  serviceType: 'AI Automation & Digital Systems Engineering',
  description:
    'Custom AI agents, AI chatbots, WhatsApp and social automation, CRM integrations, workflow automation, and modern website development by Floraxen Labs.',
  url: `${SITE_URL}/services`,
  provider: {
    '@id': `${SITE_URL}/#organization`,
  },
  areaServed: 'Worldwide',
};

export default function Services() {
  return (
    <>
      <Seo
        title="AI Automation Services | Floraxen Labs"
        description="Explore Floraxen Labs services: custom AI agents, WhatsApp & social automation, CRM pipelines, and bespoke workflows to automate anything you run — plus web development, social media, and branding."
        path="/services"
        jsonLd={serviceSchema}
      />

      <ServicesHero />
      <ServiceGrid />
      <WhyOurServices />
      <TechnologyStack />
      <FinalCTA />
    </>
  );
}
