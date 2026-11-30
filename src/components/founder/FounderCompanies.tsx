import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { companies } from '@/data/companies';

export default function FounderCompanies() {
  return (
    <section className="py-24 bg-surface">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-heading tracking-tight">Building Beyond Floraxen</h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {companies.map((company, idx) => {
            const CardInner = (
              <>
                <img
                  src={company.logoSrc}
                  alt={company.name}
                  width={40}
                  height={40}
                  loading="lazy"
                  decoding="async"
                  className="w-10 h-10 object-contain mb-5 opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
                />
                <h3 className="font-bold text-heading mb-1.5 flex items-center gap-1.5">
                  {company.name}
                  {company.external && (
                    <ArrowUpRight className="w-4 h-4 text-body group-hover:text-primary transition-colors" aria-hidden="true" />
                  )}
                </h3>
                <p className="text-sm text-body leading-relaxed">{company.shortDescription}</p>
              </>
            );

            const className = 'group bg-surface-secondary p-7 rounded-3xl border border-border hover:border-primary/30 hover:shadow-sm transition-all duration-300 block';

            return company.external ? (
              <motion.a
                key={company.name}
                href={company.href}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className={className}
              >
                {CardInner}
              </motion.a>
            ) : (
              <motion.div
                key={company.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
              >
                <Link to={company.href} className={className}>
                  {CardInner}
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
