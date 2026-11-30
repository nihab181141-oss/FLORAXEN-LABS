import Seo from '@/components/Seo';
import AboutHero from '@/components/about/AboutHero';
import OurStory from '@/components/about/OurStory';
import MissionVision from '@/components/about/MissionVision';
import Methodology from '@/components/about/Methodology';
import CoreValues from '@/components/about/CoreValues';
import WhyChooseUs from '@/components/about/WhyChooseUs';
import TechApproach from '@/components/about/TechApproach';
import OurProcess from '@/components/about/OurProcess';
import FounderTeaser from '@/components/about/FounderTeaser';
import CompanyStats from '@/components/about/CompanyStats';
import FinalCTA from '@/components/home/FinalCTA';

export default function About() {
  return (
    <>
      <Seo
        title="About Floraxen Labs | AI Automation Studio"
        description="Learn about Floraxen Labs, a digital solutions studio focused on AI automation, modern websites, and connected systems that help businesses operate more effectively."
        path="/about"
      />

      <AboutHero />
      <OurStory />
      <MissionVision />
      <Methodology />
      <CoreValues />
      <WhyChooseUs />
      <TechApproach />
      <OurProcess />
      <FounderTeaser />
      <CompanyStats />
      <FinalCTA />
    </>
  );
}
