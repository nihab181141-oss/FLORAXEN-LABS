import Seo, { SITE_URL } from '@/components/Seo';
import SolutionsHero from '@/components/solutions/SolutionsHero';
import SolutionCategories from '@/components/solutions/SolutionCategories';
import FinalCTA from '@/components/home/FinalCTA';

const solutionsServiceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Business AI Solutions & Workflow Systems',
  serviceType: 'Business Automation & AI Systems Integration',
  description:
    'Customer support automation, AI lead qualification, appointment workflows, CRM pipelines, and connected business systems tailored for growing teams.',
  url: `${SITE_URL}/solutions`,
  provider: {
    '@id': `${SITE_URL}/#organization`,
  },
  areaServed: 'Worldwide',
};

export default function Solutions() {
  return (
    <>
      <Seo
        title="Business AI Solutions | Floraxen Labs"
        description="Discover practical AI solutions from Floraxen Labs, including customer support automation, lead qualification, appointment workflows, and connected business systems."
        path="/solutions"
        jsonLd={solutionsServiceSchema}
      />

      <SolutionsHero />
      <SolutionCategories />
      <FinalCTA />
    </>
  );
}
