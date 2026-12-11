import { motion } from 'motion/react';
import { Star } from 'lucide-react';

const testimonials = [
  {
    name: 'Sarah Jenkins',
    company: 'Apex Clinics',
    industry: 'Healthcare',
    review: 'Floraxen Labs completely transformed how we handle patient bookings. The AI agent handles 80% of our inquiries, saving our front desk hours every day.',
    bg: 'bg-[#E0F2FE] border-sky-200',
    badge: 'bg-[#0284C7] text-white',
  },
  {
    name: 'Michael Chen',
    company: 'Elevate Real Estate',
    industry: 'Real Estate',
    review: 'We used to miss leads after hours. Now, the AI instantly qualifies them and books showings straight into our calendar. It paid for itself in week one.',
    bg: 'bg-[#CEFB3D] border-lime-400',
    badge: 'bg-[#075985] text-[#CEFB3D]',
  },
  {
    name: 'David Rossi',
    company: 'Rossi Legal Group',
    industry: 'Law Firm',
    review: 'The workflow automation they built for our client intake is flawless. What used to take 3 days of back-and-forth now happens in 10 minutes.',
    bg: 'bg-white border-slate-200/90',
    badge: 'bg-[#075985] text-white',
  },
];

export default function Testimonials() {
  return (
    <section className="py-14 sm:py-20 bg-[#F4F9FD] border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] mb-3">
            Trusted by Growing{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">teams</span>
          </h2>
          <p className="text-sm sm:text-base text-body font-medium leading-relaxed">
            Verified outcomes from service businesses that replaced manual follow-ups with Floraxen Labs systems.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {testimonials.map((test, idx) => (
            <motion.div
              key={test.name}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.22, delay: idx * 0.03 }}
              className={`bento-tile p-6 sm:p-7 flex flex-col justify-between ${test.bg}`}
            >
              <div>
                <div className="flex items-center gap-1 mb-3.5 text-amber-600" aria-label="5 out of 5 stars">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} aria-hidden="true" className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm sm:text-base text-heading font-semibold leading-relaxed mb-5">
                  &ldquo;{test.review}&rdquo;
                </p>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-heading/10">
                <div aria-hidden="true" className={`w-10 h-10 rounded-full font-sugo font-black text-base flex items-center justify-center shrink-0 ${test.badge}`}>
                  {test.name.split(' ').map((n) => n[0]).join('')}
                </div>
                <div>
                  <h3 className="font-krisha text-xl text-heading tracking-wide leading-none">{test.name}</h3>
                  <p className="text-xs text-body font-semibold mt-0.5">{test.company} · {test.industry}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
