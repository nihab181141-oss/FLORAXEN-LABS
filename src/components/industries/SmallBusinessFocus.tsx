import { motion } from 'motion/react';
import { User, Briefcase, MapPin, FileText, CalendarDays, Megaphone, Package, IdCard, Stethoscope, Layout } from 'lucide-react';

const siteTypes = [
  { icon: User, name: 'Personal Websites' },
  { icon: Layout, name: 'Portfolio Websites' },
  { icon: Briefcase, name: 'Service Websites' },
  { icon: MapPin, name: 'Local Business Websites' },
  { icon: FileText, name: 'Landing Pages' },
  { icon: CalendarDays, name: 'Event Websites' },
  { icon: Megaphone, name: 'Campaign Pages' },
  { icon: Package, name: 'Product Showcase Websites' },
  { icon: IdCard, name: 'Professional Profiles' },
  { icon: Stethoscope, name: 'Doctor Portfolios' },
];

export default function SmallBusinessFocus() {
  return (
    <section className="py-20 bg-surface border-t border-border">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-sm font-semibold tracking-widest text-primary uppercase mb-3">Not Just Enterprise</p>
          <h2 className="text-2xl md:text-3xl font-bold text-heading mb-4">
            Also Built for Smaller Businesses &amp; Professionals
          </h2>
          <p className="text-body max-w-2xl mx-auto mb-10">
            You don't need to be a large company to work with Floraxen Labs. We build focused, affordable websites for individuals and small teams too.
          </p>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-3">
          {siteTypes.map((type, idx) => (
            <motion.div
              key={type.name}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className="flex items-center gap-2 px-4 py-2.5 bg-surface-secondary border border-border rounded-full text-sm font-semibold text-heading hover:border-primary/40 hover:text-primary transition-colors"
            >
              <type.icon className="w-4 h-4" />
              {type.name}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
