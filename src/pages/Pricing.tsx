import Seo from '@/components/Seo';
import PricingHero from '@/components/pricing/PricingHero';
import PricingModel from '@/components/pricing/PricingModel';
import WhySubscribe from '@/components/pricing/WhySubscribe';
import ROICalculator from '@/components/pricing/ROICalculator';
import FinalCTA from '@/components/home/FinalCTA';

export default function PricingPage() {
  return (
    <>
      <Seo
        title="AI Automation & Agency Pricing | Floraxen Labs"
        description="Explore transparent BDT, USD, and EUR pricing for AI automation, omnichannel bots, custom AI systems, websites, social media management, and brand identity from Floraxen Labs."
        path="/pricing"
      />

      <PricingHero />
      <PricingModel />
      <WhySubscribe />
      <ROICalculator />
      <FinalCTA />
    </>
  );
}
