import { motion } from 'motion/react';
import { Star } from 'lucide-react';

const testimonials = [
  {
    name: 'Sarah Jenkins',
    company: 'Apex Clinics',
    industry: 'Healthcare',
    review: 'Floraxen Labs completely transformed how we handle patient bookings. The AI agent handles 80% of our inquiries, saving our front desk hours every day.',
  },
  {
    name: 'Michael Chen',
    company: 'Elevate Real Estate',
    industry: 'Real Estate',
    review: 'We used to miss leads after hours. Now, the AI instantly qualifies them and books showings straight into our calendar. It paid for itself in week one.',
  },
  {
    name: 'David Rossi',
    company: 'Rossi Legal Group',
    industry: 'Law Firm',
    review: 'The workflow automation they built for our client intake is flawless. What used to take 3 days of back-and-forth now happens in 10 minutes.',
  }
];

export default function Testimonials() {
  return (
    <section className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">
            Trusted by Industry Leaders
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((test, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="glass p-8 rounded-3xl border border-border shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-1 mb-6 text-amber-500" aria-label="5 out of 5 stars">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} aria-hidden="true" className="w-5 h-5 fill-current" />
                ))}
              </div>
              <p className="text-body leading-relaxed mb-8 italic">
                "{test.review}"
              </p>
              <div className="flex items-center gap-4 mt-auto">
                <div aria-hidden="true" className="w-12 h-12 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center shrink-0">
                  {test.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="font-bold text-heading text-sm">{test.name}</h3>
                  <p className="text-xs text-body font-medium">{test.company} • {test.industry}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
