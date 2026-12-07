import { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Calendar } from 'lucide-react';
import { categories, posts } from '@/data/blogPosts';

const topBands = [
  'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] text-white',
  'bg-[#CEFB3D] text-[#000000]',
  'bg-[#075985] text-white',
  'bg-sky-100 text-[#000000]',
];

export default function BlogGrid() {
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredPosts =
    activeCategory === 'All' ? posts : posts.filter((p) => p.category === activeCategory);

  return (
    <section className="py-12 sm:py-16 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Categories */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap min-h-[38px] ${
                activeCategory === cat
                  ? 'bg-[#0284C7] text-white shadow-sm'
                  : 'bg-sky-50 text-heading border border-sky-200/80 hover:border-sky-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <h2 className="sr-only">Latest Articles</h2>

        {/* Typographic Bento Grid (Zero Images) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredPosts.map((post, idx) => {
            const band = topBands[idx % topBands.length];
            return (
              <motion.article
                key={post.slug}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="bg-white border border-sky-100 rounded-3xl overflow-hidden shadow-sm bento-tile group flex flex-col"
              >
                <Link to={`/blog/${post.slug}`} className={`block p-6 ${band}`}>
                  <div className="flex items-center justify-between gap-2 text-xs font-bold opacity-90 mb-3">
                    <span className="uppercase tracking-wider">{post.category}</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {post.readTime}
                    </span>
                  </div>
                  <h3 className="font-krisha text-xl sm:text-2xl tracking-wide leading-tight line-clamp-2">{post.title}</h3>
                </Link>

                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-xs font-medium text-muted mb-3">
                    <Calendar className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                    <span>{post.date}</span>
                  </div>

                  <p className="text-body text-sm leading-relaxed mb-5 line-clamp-3 flex-1">
                    {post.excerpt}
                  </p>

                  <div className="mt-auto flex items-center justify-between pt-3 border-t border-sky-100">
                    <span className="text-xs font-semibold text-heading">By {post.author}</span>
                    <Link
                      to={`/blog/${post.slug}`}
                      aria-label={`Read article: ${post.title}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sky-50 group-hover:bg-[#0284C7] text-heading group-hover:text-white text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap min-h-[38px]"
                    >
                      Read
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
