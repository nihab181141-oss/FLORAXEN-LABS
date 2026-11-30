import Seo from '@/components/Seo';
import BlogHero from '@/components/blog/BlogHero';
import BlogGrid from '@/components/blog/BlogGrid';
import FinalCTA from '@/components/home/FinalCTA';

export default function Blog() {
  return (
    <>
      <Seo
        title="AI & Automation Insights | Floraxen Labs"
        description="Read practical articles from Floraxen Labs on AI agents, customer support automation, business workflow design, and automation tools."
        path="/blog"
      />

      <BlogHero />
      <BlogGrid />
      <FinalCTA />
    </>
  );
}
