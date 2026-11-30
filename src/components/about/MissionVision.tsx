import { motion } from 'motion/react';
import { Target, Eye } from 'lucide-react';

export default function MissionVision() {
  return (
    <section className="py-24 bg-surface-secondary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-surface p-10 rounded-3xl border border-border shadow-sm flex flex-col items-center text-center group hover:border-primary/50 transition-colors"
          >
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <Target className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-heading mb-4">Our Mission</h2>
            <p className="text-lg text-body leading-relaxed max-w-md">
              Help businesses around the world leverage AI to save time, reduce costs, improve customer experiences, and unlock sustainable growth.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-surface border border-border p-10 rounded-3xl text-heading flex flex-col items-center text-center relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10" />
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-[40px] -z-10" />
            
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <Eye className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold mb-4">Our Vision</h2>
            <p className="text-lg text-body leading-relaxed max-w-md">
              Become one of the world's most trusted AI Automation companies by delivering intelligent, scalable, and human-centered solutions.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
