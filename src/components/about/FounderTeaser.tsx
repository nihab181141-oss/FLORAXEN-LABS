import { motion } from 'motion/react';
import { ArrowRight, User } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function FounderTeaser() {
  return (
    <section className="py-24 bg-surface">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-surface-secondary rounded-3xl border border-border p-8 sm:p-10 flex flex-col sm:flex-row items-center gap-8 text-center sm:text-left"
        >
          <div className="w-20 h-20 rounded-full bg-surface border border-border flex items-center justify-center text-body/60 shrink-0">
            <User className="w-9 h-9" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold tracking-widest text-primary uppercase mb-2">Behind Floraxen Labs</p>
            <h3 className="text-xl font-bold text-heading mb-2">Nihab Al Mahjabin, Founder</h3>
            <p className="text-body leading-relaxed">
              Driven by a vision to help businesses grow smarter through AI automation and intelligent systems.
            </p>
          </div>
          <Link
            to="/founder"
            className="shrink-0 inline-flex items-center gap-2 bg-surface hover:bg-white text-heading border border-border hover:border-primary/50 px-6 py-3 rounded-full font-semibold transition-all shadow-sm whitespace-nowrap"
          >
            Meet the Founder
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
