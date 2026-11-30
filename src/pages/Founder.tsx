import Seo from '@/components/Seo';
import FounderHero from '@/components/founder/FounderHero';
import FounderIntro from '@/components/founder/FounderIntro';
import FounderTimeline from '@/components/founder/FounderTimeline';
import FounderWhy from '@/components/founder/FounderWhy';
import FounderWhatIBuild from '@/components/founder/FounderWhatIBuild';
import FounderHowIThink from '@/components/founder/FounderHowIThink';
import FounderBeliefs from '@/components/founder/FounderBeliefs';
import FounderMethodology from '@/components/founder/FounderMethodology';
import FounderCompanies from '@/components/founder/FounderCompanies';
import FounderHowIBuild from '@/components/founder/FounderHowIBuild';
import FounderBeyond from '@/components/founder/FounderBeyond';
import FounderVision from '@/components/founder/FounderVision';
import FounderStatement from '@/components/founder/FounderStatement';
import FounderCTA from '@/components/founder/FounderCTA';

export default function FounderPage() {
  return (
    <>
      <Seo
        title="Meet the Founder | Floraxen Labs"
        description="Meet Nihab Al Mahjabin, founder of Floraxen Labs, building modern websites, AI systems, and automation for businesses."
        path="/founder"
      />

      <FounderHero />
      <FounderIntro />
      <FounderTimeline />
      <FounderWhy />
      <FounderWhatIBuild />
      <FounderHowIThink />
      <FounderBeliefs />
      <FounderMethodology />
      <FounderCompanies />
      <FounderHowIBuild />
      <FounderBeyond />
      <FounderVision />
      <FounderStatement />
      <FounderCTA />
    </>
  );
}
