import Seo from '@/components/Seo';
import PortfolioHero from '@/components/portfolio/PortfolioHero';
import ProjectGrid from '@/components/portfolio/ProjectGrid';
import FinalCTA from '@/components/home/FinalCTA';

export default function PortfolioPage() {
  return (
    <>
      <Seo
        title="Projects & Case Studies | Floraxen Labs"
        description="Explore Floraxen Labs project examples and case studies across AI chatbots, lead qualification, customer support, reservations, and workflow automation."
        path="/portfolio"
      />

      <PortfolioHero />
      <ProjectGrid />
      <FinalCTA />
    </>
  );
}
