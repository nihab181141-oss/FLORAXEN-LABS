import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight, Building2, Briefcase, GraduationCap, HeartPulse, Scale, ShoppingBag,
  Utensils, Hotel, Server, Zap, LineChart, Compass, Cloud, Landmark, Sparkles,
  Dumbbell, Plane, HardHat, Home, Car, MapPin, UserCircle, Check,
} from 'lucide-react';

const industryData = [
  { icon: HeartPulse, name: 'Healthcare', examples: ['Appointment booking', 'Patient inquiries', 'Follow-ups', 'FAQs'], wide: true },
  { icon: Building2, name: 'Real Estate', examples: ['Lead capture', 'Property inquiries', 'Viewing scheduling'] },
  { icon: Utensils, name: 'Restaurants', examples: ['Reservations', 'Menu chatbot', 'Order updates'] },
  { icon: Hotel, name: 'Hotels', examples: ['Booking assistance', 'Guest support', 'FAQs'] },
  { icon: GraduationCap, name: 'Education', examples: ['Student inquiries', 'Admissions', 'Class scheduling'] },
  { icon: Scale, name: 'Law Firms', examples: ['Client intake', 'Appointment booking', 'FAQ automation'] },
  { icon: ShoppingBag, name: 'E-commerce', examples: ['Order tracking', 'Product recommendations', 'Cart recovery', 'Customer support'], wide: true },
  { icon: Briefcase, name: 'Agencies', examples: ['Lead management', 'Client onboarding', 'Internal workflows'] },
  { icon: Zap, name: 'Startups', examples: ['AI customer support', 'Growth automation', 'Sales automation'] },
  { icon: LineChart, name: 'SMEs', examples: ['Business process automation', 'CRM', 'Email automation'] },
  { icon: Server, name: 'Corporate', examples: ['Enterprise AI', 'Internal knowledge', 'Workflow automation'] },
  { icon: Compass, name: 'Coaching & Consulting', examples: ['Client intake', 'Booking automation', 'Follow-up sequences'] },
  { icon: Cloud, name: 'SaaS & Technology', examples: ['Onboarding automation', 'Support chatbot', 'Internal knowledge base'], wide: true },
  { icon: Landmark, name: 'Finance & Accounting', examples: ['Client intake', 'Document workflows', 'Appointment scheduling'] },
  { icon: Sparkles, name: 'Beauty & Wellness', examples: ['Booking automation', 'Reminders', 'Instagram DM automation'] },
  { icon: Dumbbell, name: 'Fitness & Gyms', examples: ['Class booking', 'Membership inquiries', 'Renewal reminders'] },
  { icon: Plane, name: 'Travel & Hospitality', examples: ['Booking assistance', 'Itinerary support', 'Guest FAQs'] },
  { icon: HardHat, name: 'Construction', examples: ['Quote requests', 'Project inquiries', 'Client scheduling'] },
  { icon: Home, name: 'Home Services', examples: ['Booking automation', 'Quote requests', 'Job reminders'] },
  { icon: Car, name: 'Automotive', examples: ['Service booking', 'Inquiry handling', 'Follow-up reminders'] },
  { icon: MapPin, name: 'Local Businesses', examples: ['WhatsApp automation', 'Booking & inquiries', 'Customer FAQs'] },
  { icon: UserCircle, name: 'Personal Brands', examples: ['Professional profile', 'DM automation', 'Booking & inquiries'] },
];

const cardVariants = [
  'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white',
  'bg-white border-sky-100 text-[#000000]',
  'bg-[#ECFCCB] border-lime-300/70 text-[#000000]',
  'bg-sky-50 border-sky-200 text-[#000000]',
  'bg-[#075985] border-sky-800/40 text-white',
  'bg-white border-slate-200 text-[#000000]',
];

export default function IndustryCards() {
  return (
    <section className="py-12 sm:py-16 bg-surface-secondary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="font-ethno text-[11px] uppercase tracking-[0.2em] text-primary mb-2">
            Sector Playbooks
          </p>
          <h2 className="font-sugo text-3xl sm:text-4xl font-bold text-heading">
            Built Around How <span className="font-kage text-primary">Your Industry</span> Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {industryData.map((ind, idx) => {
            const Icon = ind.icon;
            const style = cardVariants[idx % cardVariants.length];
            const isLightText = style.includes('text-white');

            return (
              <motion.div
                key={ind.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: (idx % 4) * 0.05 }}
                className={`group p-6 rounded-3xl border shadow-sm bento-tile flex flex-col h-full ${style} ${
                  ind.wide ? 'md:col-span-2' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                      isLightText ? 'bg-white/15 text-[#CEFB3D]' : 'bg-sky-100 text-[#0284C7]'
                    }`}
                  >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <span
                    className={`font-krisha text-sm font-bold opacity-50 tabular-nums ${
                      isLightText ? 'text-sky-100' : 'text-[#000000]'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                <h3 className="font-motor text-xl font-bold mb-3">{ind.name}</h3>

                <ul className={`mb-5 flex-1 ${ind.wide ? 'grid grid-cols-1 sm:grid-cols-2 gap-2' : 'space-y-2'}`}>
                  {ind.examples.map((ex) => (
                    <li
                      key={ex}
                      className={`flex items-start gap-2 text-xs sm:text-sm font-medium ${
                        isLightText ? 'text-sky-100/95' : 'text-body'
                      }`}
                    >
                      <Check
                        className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                          isLightText ? 'text-[#CEFB3D]' : 'text-[#0284C7]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{ex}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  to="/book"
                  className={`mt-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full font-motor text-xs tracking-wide transition-all whitespace-nowrap ${
                    isLightText
                      ? 'bg-[#CEFB3D] text-[#000000] hover:bg-[#BEF264]'
                      : 'bg-sky-100 text-[#000000] hover:bg-[#0284C7] hover:text-white'
                  }`}
                >
                  Discuss Solutions
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
