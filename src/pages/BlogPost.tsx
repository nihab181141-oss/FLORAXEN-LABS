import { FormEvent, useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'motion/react';
import { Calendar, Clock, Twitter, Linkedin, Facebook, ArrowLeft, Link2, Check } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import FinalCTA from '@/components/home/FinalCTA';
import Breadcrumbs from '@/components/Breadcrumbs';
import Seo, { DEFAULT_OG_IMAGE, SITE_URL } from '@/components/Seo';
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
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!post) return <NotFound />;

  const canonicalUrl = `${SITE_URL}/blog/${post.slug}`;
  const rawImage = post.image.startsWith('http') ? post.image : `${SITE_URL}${post.image}`;
  const absoluteImage = /\.svg(\?.*)?$/i.test(rawImage) ? DEFAULT_OG_IMAGE : rawImage;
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
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2000);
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
        image={absoluteImage}
        imageAlt={post.title}
        imageWidth={1200}
        imageHeight={630}
        type="article"
        jsonLd={[breadcrumbSchema, blogPostingSchema]}
      />

      {/* Reading Progress Bar */}
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-1 bg-[#CEFB3D] z-50 origin-left"
        style={{ scaleX }}
      />

      {/* Sky Hero Article Header */}
      <section className="pt-24 pb-11 sm:pt-28 sm:pb-14 sky-hero-compact text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <Breadcrumbs
            items={[
              { label: 'Blog', to: '/blog' },
              { label: post.title },
            ]}
            light
            className="mb-4"
          />

          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#CEFB3D] mb-2">
            {post.category}
          </p>
          <h1 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-white mb-5 leading-[0.95] [text-wrap:balance]">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-sm font-medium text-sky-100 mb-6">
            <span className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="w-7 h-7 rounded-full bg-[#CEFB3D] text-[#000000] flex items-center justify-center font-bold text-xs"
              >
                {post.author.charAt(0)}
              </span>
              {post.author}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#CEFB3D]" aria-hidden="true" />
              {post.date}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#CEFB3D]" aria-hidden="true" />
              {post.readTime}
            </span>
          </div>

          <Link
            to="/blog"
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-bold transition-colors min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Blog
          </Link>
        </div>
      </section>

      <article className="py-12 sm:py-16 bg-surface">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Typographic Executive Summary Bento Card (Zero Images) */}
          <div className="rounded-3xl bg-[#ECFCCB] border border-lime-300/80 p-6 sm:p-8 mb-10 text-[#000000]">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#075985] mb-2">
              Article Summary
            </p>
            <p className="text-base sm:text-lg font-semibold leading-relaxed">{post.excerpt}</p>
          </div>

          <div className="flex flex-col lg:flex-row gap-10">
            {/* Share Sidebar (Desktop) */}
            <div className="hidden lg:block w-12 shrink-0 space-y-3 sticky top-28 h-fit">
              <p
                className="text-[10px] font-extrabold text-body uppercase tracking-widest rotate-180"
                style={{ writingMode: 'vertical-rl' }}
              >
                Share
              </p>
              <div className="w-px h-10 bg-sky-200 mx-auto my-3" />
              {shareTargets.map(({ name, href, Icon }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Share "${post.title}" on ${name}`}
                  className="w-10 h-10 rounded-full bg-sky-50 border border-sky-200 flex items-center justify-center text-body hover:text-white hover:bg-[#0284C7] hover:border-[#0284C7] transition-colors"
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </a>
              ))}
              <button
                type="button"
                onClick={handleCopyLink}
                aria-label={copied ? 'Article link copied' : 'Copy article link'}
                title={copied ? 'Copied!' : 'Copy link'}
                className="w-10 h-10 rounded-full bg-sky-50 border border-sky-200 flex items-center justify-center text-body hover:text-white hover:bg-[#0284C7] hover:border-[#0284C7] transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" /> : <Link2 className="w-4 h-4" aria-hidden="true" />}
              </button>
            </div>

            {/* Structured Content */}
            <div className="flex-1 min-w-0">
              <div className="prose prose-lg max-w-none mb-10">
                {post.sections.map((section, idx) => (
                  <section key={idx} className="mb-7 last:mb-0">
                    {section.heading &&
                      (section.headingLevel === 3 ? <h3>{section.heading}</h3> : <h2>{section.heading}</h2>)}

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

                    {section.quote && <blockquote>{section.quote}</blockquote>}
                  </section>
                ))}
              </div>

              {/* Share (Mobile) */}
              <div className="lg:hidden flex flex-wrap items-center gap-3 py-5 border-y border-sky-100 mb-10">
                <span className="text-sm font-extrabold text-heading">Share this article:</span>
                <div className="flex items-center gap-2">
                  {shareTargets.map(({ name, href, Icon }) => (
                    <a
                      key={name}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Share "${post.title}" on ${name}`}
                      className="w-10 h-10 rounded-full bg-sky-50 border border-sky-200 flex items-center justify-center text-body hover:text-white hover:bg-[#0284C7] transition-colors"
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </a>
                  ))}
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    aria-label={copied ? 'Article link copied' : 'Copy article link'}
                    className="w-10 h-10 rounded-full bg-sky-50 border border-sky-200 flex items-center justify-center text-body hover:text-white hover:bg-[#0284C7] transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" /> : <Link2 className="w-4 h-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>

              {/* Newsletter Sub */}
              <div className="rounded-[32px] bg-gradient-to-br from-[#075985] via-[#0284C7] to-[#0EA5E9] p-7 sm:p-10 text-white text-center shadow-[0_18px_42px_rgba(30,73,99,0.18)]">
                <h2 className="font-sugo text-3xl sm:text-4xl font-black uppercase mb-2">Never Miss an Update</h2>
                <p className="text-sky-100 text-sm sm:text-base mb-6 max-w-md mx-auto">
                  Get our latest playbooks on AI and business automation delivered straight to your inbox.
                </p>
                <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={handleNewsletterSubmit} noValidate>
                  <label htmlFor="newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    className="flex-1 px-4 py-3 rounded-full bg-white text-[#000000] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#CEFB3D]"
                  />
                  <button
                    type="submit"
                    disabled={newsletterState === 'submitting'}
                    className="bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] px-6 py-3 rounded-full text-sm font-extrabold transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap min-h-[44px]"
                  >
                    {newsletterState === 'submitting' ? 'Subscribing...' : 'Subscribe'}
                  </button>
                </form>
                {newsletterMsg && (
                  <p
                    role="status"
                    className={`mt-4 text-sm font-medium ${
                      newsletterState === 'error' ? 'text-amber-200' : 'text-[#CEFB3D]'
                    }`}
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
