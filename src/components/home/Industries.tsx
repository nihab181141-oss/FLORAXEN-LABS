import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Building2, Briefcase, GraduationCap, HeartPulse, Scale, ShoppingBag, Utensils, Hotel } from 'lucide-react';

const industries = [
  { icon: HeartPulse, name: 'Healthcare', desc: 'Eliminate front-desk backlogs with instant patient booking and FAQs.', bg: 'bg-[#E0F2FE] border-sky-200', iconCls: 'bg-[#0284C7] text-white' },
  { icon: Building2, name: 'Real Estate', desc: 'Qualify buyer intent fast and book property viewings automatically.', bg: 'bg-[#CEFB3D] border-lime-400', iconCls: 'bg-[#075985] text-[#CEFB3D]' },
  { icon: ShoppingBag, name: 'E-commerce', desc: 'Recover abandoned carts and resolve order questions without delay.', bg: 'bg-white border-slate-200/90', iconCls: 'bg-[#E0F2FE] text-[#0284C7]' },
  { icon: Scale, name: 'Law Firms', desc: 'Streamline client intake, consultation scheduling, and case updates.', bg: 'bg-[#075985] border-[#075985] text-white', iconCls: 'bg-[#CEFB3D] text-heading', dark: true },
  { icon: Briefcase, name: 'Agencies', desc: 'Speed up client onboarding, lead scoring, and weekly reporting.', bg: 'bg-[#F4F9FD] border-slate-200/90', iconCls: 'bg-white text-[#0284C7]' },
  { icon: Utensils, name: 'Restaurants', desc: 'Capture every table reservation and menu inquiry even during rush hours.', bg: 'bg-white border-slate-200/90', iconCls: 'bg-[#0284C7] text-white' },
  { icon: Hotel, name: 'Hotels', desc: 'Assist guests 24/7 with room availability, concierge help, and bookings.', bg: 'bg-[#E0F2FE] border-sky-200', iconCls: 'bg-[#075985] text-[#CEFB3D]' },
  { icon: GraduationCap, name: 'Education', desc: 'Respond to student admissions inquiries and book campus tours faster.', bg: 'bg-[#CEFB3D] border-lime-400', iconCls: 'bg-[#075985] text-[#CEFB3D]' },
];

export default function Industries() {
  return (
    <section id="industries" className="py-14 sm:py-20 bg-[#FFFFFF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12 gap-5">
          <div className="max-w-2xl text-center md:text-left mx-auto md:mx-0">
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading mb-3 leading-[0.98] sm:leading-[0.95] [text-wrap:balance]">
              Industries We{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">transform</span>
            </h2>
            <p className="text-sm sm:text-base text-body font-medium leading-relaxed">
              Custom-built workflows shaped around how your industry captures leads, serves clients, and drives repeat business.
            </p>
          </div>
          <Link
            to="/industries"
            className="mx-auto md:mx-0 inline-flex items-center gap-1.5 text-sm font-bold text-heading hover:text-[#0284C7] transition-colors whitespace-nowrap"
          >
            <span>See all 22+ industries</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {industries.map((ind, idx) => {
            const Icon = ind.icon;
            return (
              <motion.div
                key={ind.name}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.22, delay: idx * 0.02 }}
                className={`bento-tile group p-6 sm:p-7 flex flex-col justify-between ${ind.bg}`}
              >
                <div className="min-w-0">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center mb-4 ${ind.iconCls}`}>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className={`font-krisha text-2xl tracking-wide leading-[1.15] mb-2 break-words ${ind.dark ? 'text-white' : 'text-heading'}`}>
                    {ind.name}
                  </h3>
                  <p className={`text-sm leading-relaxed mb-5 ${ind.dark ? 'text-sky-100/90' : 'text-body font-medium'}`}>
                    {ind.desc}
                  </p>
                </div>
                <Link
                  to="/industries"
                  className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                    ind.dark ? 'text-[#CEFB3D] hover:text-white' : 'text-heading hover:text-[#0284C7]'
                  } transition-colors`}
                >
                  <span>View playbook</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
