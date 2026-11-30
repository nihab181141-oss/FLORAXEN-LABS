import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight, Bot, MessageSquare, Users, Workflow, Mail, Calendar, Target,
  BrainCircuit, Code2, Globe, Wrench, RefreshCw, Wand2, Share2, Send,
  UserCog, Database, Settings2, Rocket, Stethoscope, Linkedin, Twitter,
} from 'lucide-react';
import { SiWhatsapp, SiFacebook, SiInstagram } from 'react-icons/si';
import type { IconType } from 'react-icons';

interface Service {
  icon?: typeof Bot;
  Icon?: IconType; // for react-icons/si brand marks
  brandColor?: string;
  title: string;
  who: string; // WHO this is for + WHAT problem it solves + WHAT Floraxen does
  benefits: string[];
}

const services: Service[] = [
  // ---- Websites ----
  {
    icon: Globe,
    title: 'Website Development',
    who: 'For new and existing businesses without a website. We design and build a modern, fast site that turns visitors into customers.',
    benefits: ['Custom design', 'Mobile-responsive', 'SEO-ready structure', 'Fast load times', 'Launch-ready in weeks'],
  },
  {
    icon: Wrench,
    title: 'Website Fix & Technical Consultation',
    who: 'For businesses with a broken, slow, or outdated site. We diagnose the issue and fix it, or advise on the right technical path forward.',
    benefits: ['Bug & error fixes', 'Performance audit', 'Technical consultation', 'Hosting & domain support'],
  },
  {
    icon: RefreshCw,
    title: 'Website Redesign',
    who: "For businesses whose site no longer reflects their brand. We modernize the design and experience without starting from zero.",
    benefits: ['Modern visual refresh', 'Improved UX & navigation', 'Mobile optimization', 'Preserves existing content'],
  },
  {
    icon: Wand2,
    title: 'Existing Website Automation',
    who: 'For businesses with a website that just sits there. We add AI chat, lead capture, and workflows to a site you already have.',
    benefits: ['AI chat integration', 'Lead capture automation', 'Form & CRM sync', 'No rebuild required'],
  },
  // ---- AI Systems ----
  {
    icon: Bot,
    title: 'AI Chatbots',
    who: 'For businesses fielding the same customer questions all day. We build a chatbot that answers instantly, any time, in multiple languages.',
    benefits: ['Website chatbot', 'FAQ automation', 'Lead capture', 'Customer support', 'Multi-language support']
  },
  {
    icon: BrainCircuit,
    title: 'AI Agents',
    who: 'For teams that need more than a chatbot. We build task-specific AI agents that handle sales, support, research, or internal work end-to-end.',
    benefits: ['Sales Agent', 'Customer Support Agent', 'Internal Knowledge Agent', 'Research Agent', 'Workflow Assistant']
  },
  {
    icon: MessageSquare,
    title: 'AI Knowledge Base',
    who: 'For companies where staff or customers keep asking the same documented questions. We turn your existing docs into an instant-answer assistant.',
    benefits: ['Internal documentation', 'Employee search', 'Company knowledge assistant']
  },
  {
    icon: UserCog,
    title: 'Custom AI Assistant',
    who: 'For individuals or businesses with a specific, repeatable workflow. We build a personal or business AI assistant shaped around exactly that.',
    benefits: ['Built around your workflow', 'Personal or business use', 'Connects to your tools', 'Ongoing refinement'],
  },
  {
    icon: Code2,
    title: 'Custom AI Solutions',
    who: 'For businesses with a need that doesn\'t fit a template. We design and build tailor-made AI systems and API integrations from scratch.',
    benefits: ['Tailor-made automations', 'Enterprise integrations', 'API development', 'AI consulting']
  },
  // ---- Channel Automation ----
  {
    Icon: SiWhatsapp,
    brandColor: '#25D366',
    title: 'WhatsApp Automation',
    who: 'For businesses that get most inquiries on WhatsApp. We automate replies, bookings, and order updates so nothing sits unanswered.',
    benefits: ['Auto replies', 'Lead qualification', 'Appointment booking', 'Order updates', 'Customer notifications']
  },
  {
    Icon: SiFacebook,
    brandColor: '#1877F2',
    title: 'Facebook Automation',
    who: 'For businesses running Facebook Pages or ads. We automate comment replies, inbox management, and lead collection.',
    benefits: ['Instant replies', 'Comment automation', 'Inbox management', 'Lead collection']
  },
  {
    Icon: SiInstagram,
    brandColor: '#E4405F',
    title: 'Instagram Automation',
    who: 'For businesses growing through Instagram DMs and comments. We automate replies and nurture leads without losing the personal feel.',
    benefits: ['DM automation', 'Auto replies', 'Lead nurturing', 'FAQ handling']
  },
  {
    icon: Linkedin,
    brandColor: '#0A66C2',
    title: 'LinkedIn Automation',
    who: 'For B2B businesses and professionals building a pipeline through LinkedIn. We automate outreach and inbound message handling.',
    benefits: ['Connection outreach', 'Message automation', 'Lead qualification', 'Inbox management'],
  },
  {
    icon: Twitter,
    brandColor: '#000000',
    title: 'X / Twitter Automation',
    who: 'For brands and creators active on X. We automate replies, mentions, and lead capture from your audience.',
    benefits: ['Reply automation', 'Mention monitoring', 'Lead capture', 'Engagement workflows'],
  },
  {
    icon: Mail,
    title: 'Email Automation',
    who: 'For businesses relying on manual follow-up emails. We automate sequences so every lead and customer gets a timely, relevant message.',
    benefits: ['Welcome emails', 'Follow-up sequences', 'Marketing campaigns', 'Support emails']
  },
  {
    icon: Share2,
    title: 'Omnichannel Communication Automation',
    who: 'For businesses juggling WhatsApp, Instagram, Facebook, email, and more separately. We unify them into one automated communication system.',
    benefits: ['One system, multiple channels', 'Consistent responses everywhere', 'Centralized lead capture', 'Scales with your business'],
  },
  // ---- Operations & Growth ----
  {
    icon: Users,
    title: 'CRM Automation',
    who: 'For sales teams manually updating spreadsheets or a CRM. We automate lead tracking, pipeline stages, and sales notifications.',
    benefits: ['Lead tracking', 'Pipeline automation', 'Contact management', 'Sales notifications']
  },
  {
    icon: Database,
    title: 'Custom CRM',
    who: "For businesses whose sales process doesn't fit off-the-shelf CRM software. We build a CRM shaped around how your team actually works.",
    benefits: ['Built around your process', 'Custom fields & pipelines', 'Team & role management', 'Reporting dashboards'],
  },
  {
    icon: Workflow,
    title: 'Workflow Automation',
    who: 'For teams repeating the same internal steps every day. We automate tasks, document handling, and approval chains.',
    benefits: ['Task automation', 'Document automation', 'Employee workflows', 'Approval systems']
  },
  {
    icon: Settings2,
    title: 'Custom Business Automation',
    who: 'For businesses with processes spanning multiple tools and departments. We design a bespoke automation system across your whole operation.',
    benefits: ['Cross-department automation', 'Multi-tool orchestration', 'Scoped to your operations', 'Built to scale with you'],
  },
  {
    icon: Calendar,
    title: 'Appointment Automation',
    who: 'For service businesses juggling bookings by phone or DM. We automate scheduling, reminders, and follow-ups end-to-end.',
    benefits: ['Online booking', 'Calendar sync', 'Reminders', 'Follow-up messages']
  },
  {
    icon: Target,
    title: 'Lead Generation Systems',
    who: 'For businesses that get traffic but struggle to convert it. We build systems that capture, qualify, and route leads automatically.',
    benefits: ['AI lead qualification', 'Contact forms', 'Sales funnels', 'CRM integration']
  },
  {
    icon: Send,
    title: 'Sales Automation',
    who: 'For businesses needing to reach more prospects than their team has time for. We run AI-powered outreach and messaging across platforms.',
    benefits: ['Multi-platform outreach', 'AI-personalized messaging', 'Lead follow-up sequences', '3-month engagement'],
  },
  {
    icon: Rocket,
    title: 'Full Business Automation',
    who: 'For one-person businesses and lean teams ready to operate like a much bigger company. We build the AI employees that run the day-to-day.',
    benefits: ['End-to-end automation', 'AI-powered "employees"', 'Custom-scoped implementation', 'Built to your operations'],
  },
  {
    icon: Stethoscope,
    title: 'Doctor Portfolio / Digital Doctor Profile',
    who: 'For doctors and clinicians without a professional online presence. We build a complete digital profile — bio, credentials, and booking, in one place.',
    benefits: ['Professional bio & credentials', 'Chamber & clinic details', 'Appointment booking', 'SEO-ready profile'],
  },
];

export default function ServiceGrid() {
  return (
    <section className="py-24 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="sr-only">Core AI &amp; Automation Services</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, idx) => {
            const Icon = service.icon;
            const BrandIcon = service.Icon;
            return (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: (idx % 6) * 0.05 }}
                className="group p-8 rounded-3xl border border-border bg-surface hover:border-primary/30 shadow-sm hover:shadow-[0_8px_30px_rgba(59,91,255,0.08)] transition-all duration-300 flex flex-col"
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-colors duration-300 ${
                    service.brandColor
                      ? ''
                      : 'bg-surface-secondary text-heading group-hover:text-primary group-hover:bg-primary/10'
                  }`}
                  style={service.brandColor ? { backgroundColor: `${service.brandColor}1A`, color: service.brandColor } : undefined}
                >
                  {BrandIcon ? <BrandIcon className="w-6 h-6" /> : Icon ? <Icon className="w-7 h-7" /> : null}
                </div>

                <h3 className="text-xl font-bold text-heading mb-3">{service.title}</h3>
                <p className="text-sm text-body leading-relaxed mb-5">{service.who}</p>

                <ul className="space-y-2 mb-8 flex-1">
                  {service.benefits.map((benefit, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-body">
                      <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-primary/60 mt-1.5 flex-shrink-0" />
                      {benefit}
                    </li>
                  ))}
                </ul>
                
                <Link to="/book" className="inline-flex items-center gap-1 text-sm font-semibold text-heading group-hover:text-primary transition-colors">
                  Book Consultation
                  <ArrowRight className="w-4 h-4 opacity-80 group-hover:translate-x-1 transition-all" aria-hidden="true" />
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  );
}
