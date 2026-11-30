import Seo from '@/components/Seo';
import SolutionsHero from '@/components/solutions/SolutionsHero';
import SolutionCategories from '@/components/solutions/SolutionCategories';
import FinalCTA from '@/components/home/FinalCTA';

export default function Solutions() {
  return (
    <>
      <Seo
        title="Business AI Solutions | Floraxen Labs"
        description="Discover practical AI solutions from Floraxen Labs, including customer support automation, lead qualification, appointment workflows, and connected business systems."
        path="/solutions"
      />

      <SolutionsHero />
      <SolutionCategories />
      <FinalCTA />
    </>
  );
}
