import { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Calendar } from 'lucide-react';
import { categories, posts } from '@/data/blogPosts';

export default function BlogGrid() {
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredPosts = activeCategory === 'All' 
    ? posts 
    : posts.filter(p => p.category === activeCategory);

  return (
    <section className="py-24 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Categories */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-2 rounded-full text-sm font-semibold transition-all ${
                activeCategory === cat 
                  ? 'bg-primary text-white shadow-md' 
                  : 'bg-surface text-heading border border-border hover:border-primary/50 hover:text-primary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <h2 className="sr-only">Latest Articles</h2>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.map((post, idx) => (
            <motion.article
              key={post.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className="bg-surface border border-border rounded-3xl overflow-hidden shadow-sm hover:shadow-lg hover:border-primary/20 transition-all duration-300 group flex flex-col"
            >
              <Link to={`/blog/${post.slug}`} className="block relative aspect-[4/3] overflow-hidden bg-surface-secondary">
                <img 
                  src={post.image} 
                  alt={post.title} 
                  width={800}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute top-4 left-4 bg-surface/95 px-3 py-1 rounded-full text-xs font-bold text-heading">
                  {post.category}
                </div>
              </Link>
              
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center gap-4 text-xs font-medium text-body mb-4">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                    {post.date}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" aria-hidden="true" />
                    {post.readTime}
                  </div>
                </div>
                
                <Link to={`/blog/${post.slug}`}>
                  <h3 className="text-xl font-bold text-heading mb-3 group-hover:text-primary transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                </Link>
                
                <p className="text-body text-sm leading-relaxed mb-6 line-clamp-3 flex-1">
                  {post.excerpt}
                </p>
                
                <div className="mt-auto flex items-center justify-between">
                  <span className="text-sm font-medium text-heading">By {post.author}</span>
                  <Link
                    to={`/blog/${post.slug}`}
                    aria-label={`Read article: ${post.title}`}
                    className="w-11 h-11 rounded-full bg-surface-secondary flex items-center justify-center text-heading group-hover:bg-primary group-hover:text-white transition-colors"
                  >
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
