import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight, Bot, MessageSquare, Users, Workflow, Mail, Calendar, Target,
  BrainCircuit, Code2, Globe, Wrench, RefreshCw, Wand2, Share2, Send, PhoneCall,
  UserCog, Database, Settings2, Rocket, Stethoscope, Linkedin, Twitter, Check,
} from 'lucide-react';
import { SiWhatsapp, SiFacebook, SiInstagram } from 'react-icons/si';
import type { IconType } from 'react-icons';

type Category = 'All' | 'Websites' | 'AI Systems' | 'Channels' | 'Operations';

interface Service {
  icon?: typeof Bot;
  Icon?: IconType;
  brandColor?: string;
  category: Exclude<Category, 'All'>;
  title: string;
  who: string;
  benefits: string[];
  href?: string;
  ctaLabel?: string;
}

const services: Service[] = [
  // ---- AI Systems ----
  {
    icon: Bot,
    category: 'AI Systems',
    title: 'AI Chatbots',
    who: 'For businesses fielding the same customer questions all day. We build a chatbot that answers instantly, any time, in multiple languages.',
    benefits: ['Website chatbot', 'FAQ automation', 'Lead capture', 'Customer support', 'Multi-language support'],
  },
  {
    icon: BrainCircuit,
    category: 'AI Systems',
    title: 'AI Agents',
    who: 'For teams that need more than a chatbot. We build task-specific AI agents that handle sales, support, research, or internal work end-to-end.',
    benefits: ['Sales Agent', 'Customer Support Agent', 'Internal Knowledge Agent', 'Research Agent', 'Workflow Assistant'],
  },
  {
    icon: PhoneCall,
    category: 'AI Systems',
    title: 'AI Voice Agents',
    who: 'Intelligent AI voice agents built to answer calls, assist customers, schedule appointments, manage reservations, and escalate to human teams 24/7.',
    benefits: ['24/7 AI call answering', 'Appointment & reservation logic', 'CRM & calendar sync', 'Human call transfer'],
    href: '/voice-agents',
    ctaLabel: 'Explore Voice Agents',
  },
  {
    icon: MessageSquare,
    category: 'AI Systems',
    title: 'AI Knowledge Base',
    who: 'For companies where staff or customers keep asking the same documented questions. We turn your existing docs into an instant-answer assistant.',
    benefits: ['Internal documentation', 'Employee search', 'Company knowledge assistant'],
  },
  {
    icon: UserCog,
    category: 'AI Systems',
    title: 'Custom AI Assistant',
    who: 'For individuals or businesses with a specific, repeatable workflow. We build a personal or business AI assistant shaped around exactly that.',
    benefits: ['Built around your workflow', 'Personal or business use', 'Connects to your tools', 'Ongoing refinement'],
  },
  {
    icon: Code2,
    category: 'AI Systems',
    title: 'Custom AI Solutions',
    who: 'If you can describe the workflow, we can automate it. We design and engineer tailor-made AI systems and custom API integrations from scratch.',
    benefits: ['Automate anything repeatable', 'Enterprise integrations', 'API development', 'AI consulting'],
  },
  // ---- Channel Automation ----
  {
    Icon: SiWhatsapp,
    brandColor: '#25D366',
    category: 'Channels',
    title: 'WhatsApp Automation',
    who: 'For businesses that get most inquiries on WhatsApp. We automate replies, bookings, and order updates so nothing sits unanswered.',
    benefits: ['Auto replies', 'Lead qualification', 'Appointment booking', 'Order updates', 'Customer notifications'],
  },
  {
    Icon: SiFacebook,
    brandColor: '#1877F2',
    category: 'Channels',
    title: 'Facebook Automation',
    who: 'For businesses running Facebook Pages or ads. We automate comment replies, inbox management, and lead collection.',
    benefits: ['Instant replies', 'Comment automation', 'Inbox management', 'Lead collection'],
  },
  {
    Icon: SiInstagram,
    brandColor: '#E4405F',
    category: 'Channels',
    title: 'Instagram Automation',
    who: 'For businesses growing through Instagram DMs and comments. We automate replies and nurture leads without losing the personal feel.',
    benefits: ['DM automation', 'Auto replies', 'Lead nurturing', 'FAQ handling'],
  },
  {
    icon: Linkedin,
    brandColor: '#0A66C2',
    category: 'Channels',
    title: 'LinkedIn Automation',
    who: 'For B2B businesses and professionals building a pipeline through LinkedIn. We automate outreach and inbound message handling.',
    benefits: ['Connection outreach', 'Message automation', 'Lead qualification', 'Inbox management'],
  },
  {
    icon: Twitter,
    brandColor: '#075985',
    category: 'Channels',
    title: 'X / Twitter Automation',
    who: 'For brands and creators active on X. We automate replies, mentions, and lead capture from your audience.',
    benefits: ['Reply automation', 'Mention monitoring', 'Lead capture', 'Engagement workflows'],
  },
  {
    icon: Mail,
    category: 'Channels',
    title: 'Email Automation',
    who: 'For businesses relying on manual follow-up emails. We automate sequences so every lead and customer gets a timely, relevant message.',
    benefits: ['Welcome emails', 'Follow-up sequences', 'Marketing campaigns', 'Support emails'],
  },
  {
    icon: Share2,
    category: 'Channels',
    title: 'Omnichannel Communication Automation',
    who: 'For businesses juggling WhatsApp, Instagram, Facebook, email, and more separately. We unify them into one automated communication system.',
    benefits: ['One system, multiple channels', 'Consistent responses everywhere', 'Centralized lead capture', 'Scales with your business'],
  },
  // ---- Operations & Growth ----
  {
    icon: Users,
    category: 'Operations',
    title: 'CRM Automation',
    who: 'For sales teams manually updating spreadsheets or a CRM. We automate lead tracking, pipeline stages, and sales notifications.',
    benefits: ['Lead tracking', 'Pipeline automation', 'Contact management', 'Sales notifications'],
  },
  {
    icon: Database,
    category: 'Operations',
    title: 'Custom CRM',
    who: "For businesses whose sales process doesn't fit off-the-shelf CRM software. We build a CRM shaped around how your team actually works.",
    benefits: ['Built around your process', 'Custom fields & pipelines', 'Team & role management', 'Reporting dashboards'],
  },
  {
    icon: Workflow,
    category: 'Operations',
    title: 'Workflow Automation',
    who: 'For teams repeating the same internal steps every day. We automate tasks, document handling, and approval chains.',
    benefits: ['Task automation', 'Document automation', 'Employee workflows', 'Approval systems'],
  },
  {
    icon: Settings2,
    category: 'Operations',
    title: 'Custom Business Automation',
    who: 'We can automate anything across multiple tools and departments — bespoke AI workflows engineered around your exact daily operations.',
    benefits: ['Cross-department automation', 'Multi-tool orchestration', 'Scoped to your operations', 'Built to scale with you'],
  },
  {
    icon: Calendar,
    category: 'Operations',
    title: 'Appointment Automation',
    who: 'For service businesses juggling bookings by phone or DM. We automate scheduling, reminders, and follow-ups end-to-end.',
    benefits: ['Online booking', 'Calendar sync', 'Reminders', 'Follow-up messages'],
  },
  {
    icon: Target,
    category: 'Operations',
    title: 'Lead Generation Systems',
    who: 'For businesses that get traffic but struggle to convert it. We build systems that capture, qualify, and route leads automatically.',
    benefits: ['AI lead qualification', 'Contact forms', 'Sales funnels', 'CRM integration'],
  },
  {
    icon: Send,
    category: 'Operations',
    title: 'Sales Automation',
    who: 'For businesses needing to reach more prospects than their team has time for. We run AI-powered outreach and messaging across platforms.',
    benefits: ['Multi-platform outreach', 'AI-personalized messaging', 'Lead follow-up sequences', '3-month engagement'],
  },
  {
    icon: Rocket,
    category: 'Operations',
    title: 'Full Business Automation',
    who: 'For one-person businesses and lean teams ready to operate like a much bigger company. We build the AI employees that run the day-to-day.',
    benefits: ['End-to-end automation', 'AI-powered "employees"', 'Custom-scoped implementation', 'Built to your operations'],
  },
  {
    icon: Stethoscope,
    category: 'Operations',
    title: 'Doctor Portfolio / Digital Doctor Profile',
    who: 'For doctors and clinicians without a professional online presence. We build a complete digital profile — bio, credentials, and booking, in one place.',
    benefits: ['Professional bio & credentials', 'Chamber & clinic details', 'Appointment booking', 'SEO-ready profile'],
  },
  // ---- Websites ----
  {
    icon: Globe,
    category: 'Websites',
    title: 'Website Development',
    who: 'For new and existing businesses without a website. We design and build a modern, fast site that turns visitors into customers.',
    benefits: ['Custom design', 'Mobile-responsive', 'SEO-ready structure', 'Fast load times', 'Launch-ready in weeks'],
  },
  {
    icon: Wrench,
    category: 'Websites',
    title: 'Website Fix & Technical Consultation',
    who: 'For businesses with a broken, slow, or outdated site. We diagnose the issue and fix it, or advise on the right technical path forward.',
    benefits: ['Bug & error fixes', 'Performance audit', 'Technical consultation', 'Hosting & domain support'],
  },
  {
    icon: RefreshCw,
    category: 'Websites',
    title: 'Website Redesign',
    who: 'For businesses whose site no longer reflects their brand. We modernize the design and experience without starting from zero.',
    benefits: ['Modern visual refresh', 'Improved UX & navigation', 'Mobile optimization', 'Preserves existing content'],
  },
  {
    icon: Wand2,
    category: 'Websites',
    title: 'Existing Website Automation',
    who: 'For businesses with a website that just sits there. We add AI chat, lead capture, and workflows to a site you already have.',
    benefits: ['AI chat integration', 'Lead capture automation', 'Form & CRM sync', 'No rebuild required'],
  },
];

const categories: Category[] = ['All', 'AI Systems', 'Channels', 'Operations', 'Websites'];

const surfacePalette = [
  'bg-white border-sky-100 text-[#000000]',
  'bg-sky-50/90 border-sky-200 text-[#000000]',
  'bg-[#ECFCCB] border-lime-300/70 text-[#000000]',
  'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white',
  'bg-white border-slate-200 text-[#000000]',
  'bg-[#075985] border-sky-800/40 text-white',
];

export default function ServiceGrid() {
  const [activeCategory, setActiveCategory] = useState<Category>('All');

  const visibleServices =
    activeCategory === 'All' ? services : services.filter((s) => s.category === activeCategory);

  return (
    <section className="py-14 sm:py-20 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] mb-5 [text-wrap:balance]">
            Every System You Need to{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">automate &amp; grow</span>
          </h2>
          <div className="flex flex-wrap justify-center gap-2.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer min-h-[40px] ${
                  activeCategory === cat
                    ? 'bg-[#0284C7] text-white shadow-md'
                    : 'bg-sky-50 text-[#000000] border border-sky-200/80 hover:border-sky-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {visibleServices.map((service, idx) => {
            const Icon = service.icon;
            const BrandIcon = service.Icon;
            const surface = surfacePalette[idx % surfacePalette.length];
            const isDarkSurface = surface.includes('text-white');

            return (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: (idx % 6) * 0.04 }}
                className={`group p-6 sm:p-7 rounded-3xl border shadow-sm bento-tile flex flex-col min-w-0 ${surface}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      isDarkSurface
                        ? 'bg-white/15 text-[#CEFB3D]'
                        : service.brandColor
                        ? ''
                        : 'bg-sky-100 text-[#0284C7]'
                    }`}
                    style={
                      !isDarkSurface && service.brandColor
                        ? { backgroundColor: `${service.brandColor}1A`, color: service.brandColor }
                        : undefined
                    }
                  >
                    {BrandIcon ? <BrandIcon className="w-5 h-5" /> : Icon ? <Icon className="w-6 h-6" /> : null}
                  </div>
                  <span
                    className={`text-[11px] font-extrabold uppercase tracking-[0.14em] ${
                      isDarkSurface ? 'text-[#CEFB3D]' : 'text-[#0284C7]'
                    }`}
                  >
                    {service.category}
                  </span>
                </div>

                <h3 className="font-krisha text-xl sm:text-2xl tracking-wide mb-2 leading-[1.12] break-words">{service.title}</h3>
                <p className={`text-sm leading-relaxed mb-5 ${isDarkSurface ? 'text-sky-100/90' : 'text-body'}`}>
                  {service.who}
                </p>

                <ul className="space-y-2 mb-6 flex-1">
                  {service.benefits.map((benefit, i) => (
                    <li
                      key={i}
                      className={`flex items-start gap-2 text-xs font-medium leading-snug ${
                        isDarkSurface ? 'text-white/95' : 'text-body'
                      }`}
                    >
                      <Check
                        className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${
                          isDarkSurface ? 'text-[#CEFB3D]' : 'text-[#0284C7]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  to={service.href || '/book'}
                  className={`mt-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-extrabold transition-all text-center leading-snug min-h-[42px] ${
                    isDarkSurface
                      ? 'bg-[#CEFB3D] text-[#000000] hover:bg-[#BEF264]'
                      : 'bg-sky-100/90 text-[#000000] hover:bg-[#0284C7] hover:text-white'
                  }`}
                >
                  <span>{service.ctaLabel || 'Start Your Project'}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
