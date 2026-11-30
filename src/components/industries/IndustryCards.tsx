import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight, Building2, Briefcase, GraduationCap, HeartPulse, Scale, ShoppingBag,
  Utensils, Hotel, Server, Zap, LineChart, Compass, Cloud, Landmark, Sparkles,
  Dumbbell, Plane, HardHat, Home, Car, MapPin, UserCircle,
} from 'lucide-react';

const industryData = [
  {
    icon: HeartPulse,
    name: 'Healthcare',
    examples: ['Appointment booking', 'Patient inquiries', 'Follow-ups', 'FAQs']
  },
  {
    icon: Building2,
    name: 'Real Estate',
    examples: ['Lead capture', 'Property inquiries', 'Viewing scheduling']
  },
  {
    icon: Utensils,
    name: 'Restaurants',
    examples: ['Reservations', 'Menu chatbot', 'Order updates']
  },
  {
    icon: Hotel,
    name: 'Hotels',
    examples: ['Booking assistance', 'Guest support', 'FAQs']
  },
  {
    icon: GraduationCap,
    name: 'Education',
    examples: ['Student inquiries', 'Admissions', 'Class scheduling']
  },
  {
    icon: Scale,
    name: 'Law Firms',
    examples: ['Client intake', 'Appointment booking', 'FAQ automation']
  },
  {
    icon: ShoppingBag,
    name: 'E-commerce',
    examples: ['Order tracking', 'Product recommendations', 'Cart recovery', 'Customer support']
  },
  {
    icon: Briefcase,
    name: 'Agencies',
    examples: ['Lead management', 'Client onboarding', 'Internal workflows']
  },
  {
    icon: Zap,
    name: 'Startups',
    examples: ['AI customer support', 'Growth automation', 'Sales automation']
  },
  {
    icon: LineChart,
    name: 'SMEs',
    examples: ['Business process automation', 'CRM', 'Email automation']
  },
  {
    icon: Server,
    name: 'Corporate',
    examples: ['Enterprise AI', 'Internal knowledge', 'Workflow automation']
  },
  {
    icon: Compass,
    name: 'Coaching & Consulting',
    examples: ['Client intake', 'Booking automation', 'Follow-up sequences']
  },
  {
    icon: Cloud,
    name: 'SaaS & Technology',
    examples: ['Onboarding automation', 'Support chatbot', 'Internal knowledge base']
  },
  {
    icon: Landmark,
    name: 'Finance & Accounting',
    examples: ['Client intake', 'Document workflows', 'Appointment scheduling']
  },
  {
    icon: Sparkles,
    name: 'Beauty & Wellness',
    examples: ['Booking automation', 'Reminders', 'Instagram DM automation']
  },
  {
    icon: Dumbbell,
    name: 'Fitness & Gyms',
    examples: ['Class booking', 'Membership inquiries', 'Renewal reminders']
  },
  {
    icon: Plane,
    name: 'Travel & Hospitality',
    examples: ['Booking assistance', 'Itinerary support', 'Guest FAQs']
  },
  {
    icon: HardHat,
    name: 'Construction',
    examples: ['Quote requests', 'Project inquiries', 'Client scheduling']
  },
  {
    icon: Home,
    name: 'Home Services',
    examples: ['Booking automation', 'Quote requests', 'Job reminders']
  },
  {
    icon: Car,
    name: 'Automotive',
    examples: ['Service booking', 'Inquiry handling', 'Follow-up reminders']
  },
  {
    icon: MapPin,
    name: 'Local Businesses',
    examples: ['WhatsApp automation', 'Booking & inquiries', 'Customer FAQs']
  },
  {
    icon: UserCircle,
    name: 'Personal Brands',
    examples: ['Professional profile', 'DM automation', 'Booking & inquiries']
  }
];

export default function IndustryCards() {
  return (
    <section className="py-24 bg-surface-secondary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="sr-only">Industries We Serve</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {industryData.map((ind, idx) => {
            const Icon = ind.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: (idx % 4) * 0.1 }}
                className="group bg-surface p-8 rounded-3xl border border-border hover:shadow-[0_8px_30px_rgba(59,91,255,0.06)] hover:border-primary/20 transition-all duration-300 flex flex-col h-full"
              >
                <div className="w-14 h-14 rounded-full bg-surface-secondary flex items-center justify-center text-heading mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-heading mb-6">{ind.name}</h3>
                
                <ul className="space-y-3 mb-8 flex-1">
                  {ind.examples.map((ex, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-body">
                      <ArrowRight className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      {ex}
                    </li>
                  ))}
                </ul>
                
                <Link to="/book" className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-heading group-hover:text-primary transition-colors">
                  Discuss Solutions
                  <ArrowRight className="w-4 h-4 opacity-80 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  );
}
