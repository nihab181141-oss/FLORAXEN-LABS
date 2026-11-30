import Seo from '@/components/Seo';
import IndustriesHero from '@/components/industries/IndustriesHero';
import IndustryCards from '@/components/industries/IndustryCards';
import SmallBusinessFocus from '@/components/industries/SmallBusinessFocus';
import CaseExamples from '@/components/industries/CaseExamples';
import IndustryFAQ from '@/components/industries/IndustryFAQ';
import FinalCTA from '@/components/home/FinalCTA';

export default function IndustriesPage() {
  return (
    <>
      <Seo
        title="AI Automation by Industry | Floraxen Labs"
        description="See how Floraxen Labs applies AI automation to healthcare, restaurants, real estate, e-commerce, education, and service businesses."
        path="/industries"
      />

      <IndustriesHero />
      <IndustryCards />
      <SmallBusinessFocus />
      <CaseExamples />
      <IndustryFAQ />
      <FinalCTA />
    </>
  );
}
