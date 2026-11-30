import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Building2, Briefcase, GraduationCap, HeartPulse, Scale, ShoppingBag, Utensils, Hotel, Stethoscope } from 'lucide-react';

const industries = [
  { icon: HeartPulse, name: 'Healthcare', desc: 'Patient onboarding, appointment scheduling, and FAQs.' },
  { icon: Building2, name: 'Real Estate', desc: 'Lead qualification, property matching, and automated follow-ups.' },
  { icon: Utensils, name: 'Restaurants', desc: 'Table reservations, order taking, and customer feedback.' },
  { icon: Hotel, name: 'Hotels', desc: 'Room booking, concierge services, and guest support.' },
  { icon: GraduationCap, name: 'Education', desc: 'Student enrollment, course inquiries, and automated tutoring.' },
  { icon: Scale, name: 'Law Firms', desc: 'Client intake forms, case updates, and document collection.' },
  { icon: ShoppingBag, name: 'E-commerce', desc: 'Order tracking, product recommendations, and cart recovery.' },
  { icon: Briefcase, name: 'Agencies', desc: 'Client reporting, lead scoring, and workflow integrations.' },
];

export default function Industries() {
  return (
    <section id="industries" className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">
            Industries We Transform
          </h2>
          <p className="text-lg text-body">
            Custom AI solutions engineered for the specific demands of your sector.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {industries.map((ind, idx) => {
            const Icon = ind.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="group relative glass p-6 rounded-2xl border border-border hover:shadow-xl hover:shadow-primary/5 hover:border-primary/20 transition-all duration-300 overflow-hidden"
              >
                {/* Background Decor */}
                <div className="absolute -right-6 -top-6 w-24 h-24 bg-surface-secondary rounded-full group-hover:bg-primary/5 transition-colors duration-500" />
                
                <div className="relative z-10">
                  <Icon className="w-8 h-8 text-heading mb-4 group-hover:text-mint transition-colors" />
                  <h3 className="text-lg font-bold text-heading mb-2">{ind.name}</h3>
                  <p className="text-sm text-body mb-4">{ind.desc}</p>
                  <Link to="/industries" className="inline-flex items-center gap-1 text-sm font-semibold text-primary opacity-0 -translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all">
                    See Case Studies
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
