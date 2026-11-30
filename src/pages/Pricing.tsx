import Seo from '@/components/Seo';
import PricingHero from '@/components/pricing/PricingHero';
import PricingModel from '@/components/pricing/PricingModel';
import WhySubscribe from '@/components/pricing/WhySubscribe';
import ROICalculator from '@/components/pricing/ROICalculator';
import FinalCTA from '@/components/home/FinalCTA';
import { CurrencyProvider } from '@/context/CurrencyContext';

export default function PricingPage() {
  return (
    <>
      <Seo
        title="AI Automation & Website Pricing | Floraxen Labs"
        description="Explore transparent pricing for custom websites, AI automation, chatbots, and business systems from Floraxen Labs. Compare project and ongoing service options."
        path="/pricing"
      />

      <PricingHero />
      <CurrencyProvider>
        <PricingModel />
        <WhySubscribe />
        <ROICalculator />
      </CurrencyProvider>
      <FinalCTA />
    </>
  );
}
