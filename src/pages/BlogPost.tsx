import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'motion/react';
import { Calendar, Clock, Share2, Twitter, Linkedin, Facebook, ArrowLeft } from 'lucide-react';
import FinalCTA from '@/components/home/FinalCTA';
import Seo, { SITE_URL } from '@/components/Seo';
import { posts } from '@/data/blogPosts';
import NotFound from './NotFound';

export default function BlogPost() {
  const { slug } = useParams();
  const post = posts.find((p) => p.slug === slug);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  useEffect(() => {
    if (post) window.scrollTo(0, 0);
  }, [slug, post]);

  if (!post) return <NotFound />;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: SITE_URL + '/blog' },
      { '@type': 'ListItem', position: 3, name: post.title, item: `${SITE_URL}/blog/${post.slug}` },
    ],
  };

  const blogPostingSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: [post.image],
    datePublished: new Date(post.date).toISOString().slice(0, 10),
    articleSection: post.category,
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
    author: { '@type': 'Organization', name: 'Floraxen Labs', url: SITE_URL },
    publisher: {
      '@type': 'Organization',
      name: 'Floraxen Labs',
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/brand/floraxen-mark.png` },
    },
    inLanguage: 'en',
  };

  return (
    <>
      <Seo
        title={`${post.title} | Floraxen Labs Blog`}
        description={post.excerpt}
        path={`/blog/${post.slug}`}
        image={post.image}
        imageAlt={post.title}
        imageWidth={1200}
        imageHeight={600}
        type="article"
        jsonLd={[breadcrumbSchema, blogPostingSchema]}
      />

      {/* Reading Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-primary z-50 origin-left"
        style={{ scaleX }}
      />

      <article className="pt-32 pb-24 bg-surface">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-body hover:text-primary mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Blog
          </Link>

          {/* Header */}
          <div className="mb-12 text-center">
            <div className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold uppercase tracking-wider mb-6">
              {post.category}
            </div>
            <h1 className="text-3xl md:text-5xl font-bold text-heading mb-6 leading-tight">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-sm font-medium text-body">
              <span className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-surface-secondary flex items-center justify-center font-bold text-heading">{post.author.charAt(0)}</div>
                {post.author}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {post.date}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {post.readTime}
              </span>
            </div>
          </div>

          {/* Hero Image */}
          <div className="aspect-[16/9] md:aspect-[21/9] rounded-3xl overflow-hidden mb-12 shadow-lg">
            <img src={post.image} alt={post.title} loading="eager" fetchPriority="high" className="w-full h-full object-cover" />
          </div>

          <div className="flex flex-col lg:flex-row gap-12">
            
            {/* Share Sidebar (Desktop) */}
            <div className="hidden lg:block w-12 shrink-0 space-y-4 sticky top-32 h-fit">
              <p className="text-xs font-bold text-body uppercase tracking-widest rotate-180" style={{ writingMode: 'vertical-rl' }}>Share</p>
              <div className="w-px h-12 bg-border mx-auto my-4" />
              <button aria-label="Share on Social Media" className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center text-body hover:text-primary hover:border-primary transition-colors">
                <Twitter className="w-4 h-4" />
              </button>
              <button aria-label="Share on Social Media" className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center text-body hover:text-primary hover:border-primary transition-colors">
                <Linkedin className="w-4 h-4" />
              </button>
              <button aria-label="Share on Social Media" className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center text-body hover:text-primary hover:border-primary transition-colors">
                <Facebook className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1">
              <div 
                className="prose prose-lg md:prose-xl prose-headings:text-heading prose-p:text-body prose-a:text-primary hover:prose-a:text-primary-hover prose-strong:text-heading prose-li:text-body prose-blockquote:border-l-primary prose-blockquote:bg-primary/5 prose-blockquote:p-6 prose-blockquote:rounded-r-2xl prose-blockquote:not-italic prose-blockquote:font-medium max-w-none mb-12"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />

              {/* Share (Mobile) */}
              <div className="lg:hidden flex items-center gap-4 py-6 border-y border-border mb-12">
                <span className="font-bold text-heading">Share this article:</span>
                <div className="flex items-center gap-2">
                  <button aria-label="Share on Social Media" className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center text-body hover:text-primary hover:border-primary transition-colors">
                    <Twitter className="w-4 h-4" />
                  </button>
                  <button aria-label="Share on Social Media" className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center text-body hover:text-primary hover:border-primary transition-colors">
                    <Linkedin className="w-4 h-4" />
                  </button>
                  <button aria-label="Share on Social Media" className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center text-body hover:text-primary hover:border-primary transition-colors">
                    <Facebook className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Newsletter Sub */}
              <div className="bg-surface border border-border p-8 md:p-12 rounded-3xl text-heading text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[80px] -z-10" />
                <h3 className="text-2xl font-bold mb-4">Never Miss an Update</h3>
                <p className="text-body mb-8 max-w-md mx-auto">Get our latest insights on AI and business automation delivered straight to your inbox.</p>
                <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
                  <input type="email" placeholder="Enter your email" required className="flex-1 px-4 py-3 rounded-full bg-surface border border-border text-heading placeholder-body/50 focus:outline-none focus:ring-2 focus:ring-primary" />
                  <button type="submit" className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-full font-semibold transition-colors">Subscribe</button>
                </form>
              </div>

            </div>
          </div>
        </div>
      </article>

      <FinalCTA />
    </>
  );
}
