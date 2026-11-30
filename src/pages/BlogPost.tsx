import { FormEvent, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'motion/react';
import { Calendar, Clock, Twitter, Linkedin, Facebook, ArrowLeft, Link2, Check } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import FinalCTA from '@/components/home/FinalCTA';
import Breadcrumbs from '@/components/Breadcrumbs';
import Seo, { SITE_URL } from '@/components/Seo';
import { posts } from '@/data/blogPosts';
import NotFound from './NotFound';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function BlogPost() {
  const { slug } = useParams();
  const post = posts.find((p) => p.slug === slug);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const [copied, setCopied] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterState, setNewsletterState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  if (!post) return <NotFound />;

  const canonicalUrl = `${SITE_URL}/blog/${post.slug}`;
  const absoluteImage = post.image.startsWith('http') ? post.image : `${SITE_URL}${post.image}`;
  const encodedUrl = encodeURIComponent(canonicalUrl);
  const encodedTitle = encodeURIComponent(post.title);

  const shareTargets = [
    {
      name: 'Twitter / X',
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      Icon: Twitter,
    },
    {
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      Icon: Linkedin,
    },
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      Icon: Facebook,
    },
  ];

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleNewsletterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!EMAIL_REGEX.test(trimmed)) {
      setNewsletterState('error');
      setNewsletterMsg('Please enter a valid email address.');
      return;
    }

    setNewsletterState('submitting');
    setNewsletterMsg('');
    try {
      if (db) {
        await addDoc(collection(db, 'newsletter_subscribers'), {
          email: trimmed,
          source: `blog:${post.slug}`,
          createdAt: serverTimestamp(),
        });
      }
      setNewsletterState('success');
      setNewsletterMsg('Subscribed! Watch your inbox for our next AI & automation guide.');
      setNewsletterEmail('');
    } catch {
      setNewsletterState('error');
      setNewsletterMsg('Unable to subscribe right now. Please try again shortly.');
    }
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: SITE_URL + '/blog' },
      { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl },
    ],
  };

  const blogPostingSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: [absoluteImage],
    datePublished: new Date(post.date).toISOString().slice(0, 10),
    articleSection: post.category,
    mainEntityOfPage: canonicalUrl,
    author: { '@type': 'Organization', name: 'Floraxen Labs', url: SITE_URL },
    publisher: {
      '@type': 'Organization',
      name: 'Floraxen Labs',
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/brand/floraxen-mark.webp` },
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
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-1 bg-primary z-50 origin-left"
        style={{ scaleX }}
      />

      <article className="pt-28 sm:pt-32 pb-24 bg-surface">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

          <Breadcrumbs
            items={[
              { label: 'Blog', to: '/blog' },
              { label: post.title },
            ]}
            className="mb-6"
          />

          <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-body hover:text-primary mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Blog
          </Link>

          {/* Header */}
          <div className="mb-12 text-center">
            <div className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold uppercase tracking-wider mb-6">
              {post.category}
            </div>
            <h1 className="text-3xl md:text-5xl font-bold text-heading mb-6 leading-tight [text-wrap:balance]">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-sm font-medium text-body">
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="w-8 h-8 rounded-full bg-surface-secondary flex items-center justify-center font-bold text-heading">
                  {post.author.charAt(0)}
                </span>
                {post.author}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" aria-hidden="true" />
                {post.date}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" aria-hidden="true" />
                {post.readTime}
              </span>
            </div>
          </div>

          {/* Hero Image */}
          <div className="aspect-[16/9] md:aspect-[21/9] rounded-3xl overflow-hidden mb-12 shadow-lg bg-surface-secondary">
            <img
              src={post.image}
              alt={post.title}
              width={1200}
              height={600}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-col lg:flex-row gap-12">

            {/* Share Sidebar (Desktop) */}
            <div className="hidden lg:block w-12 shrink-0 space-y-4 sticky top-32 h-fit">
              <p className="text-xs font-bold text-body uppercase tracking-widest rotate-180" style={{ writingMode: 'vertical-rl' }}>
                Share
              </p>
              <div className="w-px h-12 bg-border mx-auto my-4" />
              {shareTargets.map(({ name, href, Icon }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Share "${post.title}" on ${name}`}
                  className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center text-body hover:text-primary hover:border-primary transition-colors"
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </a>
              ))}
              <button
                type="button"
                onClick={handleCopyLink}
                aria-label={copied ? 'Article link copied' : 'Copy article link'}
                title={copied ? 'Copied!' : 'Copy link'}
                className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center text-body hover:text-primary hover:border-primary transition-colors"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" /> : <Link2 className="w-4 h-4" aria-hidden="true" />}
              </button>
            </div>

            {/* Structured Content (safe JSX rendering, no innerHTML) */}
            <div className="flex-1 min-w-0">
              <div className="prose prose-lg md:prose-xl max-w-none mb-12">
                {post.sections.map((section, idx) => (
                  <section key={idx} className="mb-8 last:mb-0">
                    {section.heading && (section.headingLevel === 3 ? (
                      <h3>{section.heading}</h3>
                    ) : (
                      <h2>{section.heading}</h2>
                    ))}

                    {section.paragraphs?.map((paragraph, pIdx) => (
                      <p key={pIdx}>{paragraph}</p>
                    ))}

                    {section.bullets && (
                      <ul>
                        {section.bullets.map((bullet, bIdx) => (
                          <li key={bIdx}>
                            <strong>{bullet.lead}</strong> {bullet.text}
                          </li>
                        ))}
                      </ul>
                    )}

                    {section.quote && (
                      <blockquote>{section.quote}</blockquote>
                    )}
                  </section>
                ))}
              </div>

              {/* Share (Mobile) */}
              <div className="lg:hidden flex flex-wrap items-center gap-4 py-6 border-y border-border mb-12">
                <span className="font-bold text-heading">Share this article:</span>
                <div className="flex items-center gap-2">
                  {shareTargets.map(({ name, href, Icon }) => (
                    <a
                      key={name}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Share "${post.title}" on ${name}`}
                      className="w-11 h-11 rounded-full bg-surface border border-border flex items-center justify-center text-body hover:text-primary hover:border-primary transition-colors"
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </a>
                  ))}
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    aria-label={copied ? 'Article link copied' : 'Copy article link'}
                    className="w-11 h-11 rounded-full bg-surface border border-border flex items-center justify-center text-body hover:text-primary hover:border-primary transition-colors"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" /> : <Link2 className="w-4 h-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>

              {/* Newsletter Sub */}
              <div className="bg-surface border border-border p-8 md:p-12 rounded-3xl text-heading text-center relative overflow-hidden">
                <div aria-hidden="true" className="hidden md:block absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[80px] -z-10" />
                <h2 className="text-2xl font-bold mb-4">Never Miss an Update</h2>
                <p className="text-body mb-8 max-w-md mx-auto">
                  Get our latest insights on AI and business automation delivered straight to your inbox.
                </p>
                <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto" onSubmit={handleNewsletterSubmit} noValidate>
                  <label htmlFor="newsletter-email" className="sr-only">Email address</label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    className="flex-1 px-4 py-3 rounded-full bg-surface border border-border text-heading placeholder:text-body/60 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <button
                    type="submit"
                    disabled={newsletterState === 'submitting'}
                    className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-full font-semibold transition-colors disabled:opacity-60"
                  >
                    {newsletterState === 'submitting' ? 'Subscribing...' : 'Subscribe'}
                  </button>
                </form>
                {newsletterMsg && (
                  <p
                    role="status"
                    className={`mt-4 text-sm font-medium ${newsletterState === 'error' ? 'text-danger' : 'text-success'}`}
                  >
                    {newsletterMsg}
                  </p>
                )}
              </div>

            </div>
          </div>
        </div>
      </article>

      <FinalCTA />
    </>
  );
}
