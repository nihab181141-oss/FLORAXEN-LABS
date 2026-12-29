import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import Seo from '@/components/Seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import AiAutomationInquiryForm from '@/components/forms/AiAutomationInquiryForm';
import WebDevInquiryForm from '@/components/forms/WebDevInquiryForm';
import SocialMediaInquiryForm from '@/components/forms/SocialMediaInquiryForm';
import LogoInquiryForm from '@/components/forms/LogoInquiryForm';
import VoiceConsultationForm from '@/components/voice-agents/VoiceConsultationForm';

export type InquiryServiceKey =
  | 'ai-automation'
  | 'web-development'
  | 'social-media'
  | 'logo-branding'
  | 'voice-agents';

interface ServiceMeta {
  seoTitle: string;
  seoDescription: string;
  parentLabel: string;
  parentPath: string;
  eyebrow: string;
  titlePrefix: string;
  titleHighlight: string;
  subtitle: string;
  path: string;
}

const SERVICE_META: Record<InquiryServiceKey, ServiceMeta> = {
  'ai-automation': {
    seoTitle: 'Start AI Automation Project | Floraxen Labs',
    seoDescription:
      'Submit your AI automation channels, goals, and workflow requirements to Floraxen Labs.',
    parentLabel: 'AI Automation',
    parentPath: '/ai-automation',
    eyebrow: 'Technical Scope Request',
    titlePrefix: 'Design Your',
    titleHighlight: 'automation stack',
    subtitle:
      'Tell us which channels and repetitive workflows you want automated. Our engineering team will map out your integrations cleanly.',
    path: '/ai-automation/inquire',
  },
  'web-development': {
    seoTitle: 'Start a Web Development Project | Floraxen Labs',
    seoDescription:
      'Share your website goals, page count, required integrations, and reference links with Floraxen Labs.',
    parentLabel: 'Web Development',
    parentPath: '/web-development',
    eyebrow: 'Project Architecture Brief',
    titlePrefix: 'Scope Your',
    titleHighlight: 'web project',
    subtitle:
      'Share your website category, page count, required integrations, and reference links. We will send an accurate build plan via email and WhatsApp.',
    path: '/web-development/inquire',
  },
  'social-media': {
    seoTitle: 'Start Social Media Plan | Floraxen Labs',
    seoDescription:
      'Select your target social platforms, content goals, and preferred monthly tier with Floraxen Labs.',
    parentLabel: 'Social Media',
    parentPath: '/social-media',
    eyebrow: 'Campaign Onboarding Brief',
    titlePrefix: 'Tell Us About Your',
    titleHighlight: 'channels',
    subtitle:
      'Select your target platforms, content & ads needs, and preferred monthly tier. We will respond directly via email and WhatsApp.',
    path: '/social-media/inquire',
  },
  'logo-branding': {
    seoTitle: 'Start Brand Identity Brief | Floraxen Labs',
    seoDescription:
      'Submit your logo and brand identity direction, deliverables, and timeline to Floraxen Labs.',
    parentLabel: 'Logo & Branding',
    parentPath: '/logo-branding',
    eyebrow: 'Project Discovery Brief',
    titlePrefix: 'Submit Your',
    titleHighlight: 'brand brief',
    subtitle:
      'Share your brand direction, preferred deliverables, and timeline. Submissions route directly to our studio via email and WhatsApp.',
    path: '/logo-branding/inquire',
  },
  'voice-agents': {
    seoTitle: 'Book Voice Agent Strategy Meeting | Floraxen Labs',
    seoDescription:
      'Share your industry, call volume, languages, and desired integrations for a custom AI Voice Agent.',
    parentLabel: 'Voice Agents',
    parentPath: '/voice-agents',
    eyebrow: 'Strategy Meeting & Custom Quotation',
    titlePrefix: 'Design Your Custom',
    titleHighlight: 'voice agent',
    subtitle:
      'Share your industry, call volume, languages, and desired integrations. Our team will evaluate your requirements and schedule a strategy conversation.',
    path: '/voice-agents/inquire',
  },
};

export default function ServiceInquiryPage({ service }: { service: InquiryServiceKey }) {
  const [searchParams] = useSearchParams();
  const meta = SERVICE_META[service];
  const pkgParam = searchParams.get('package') || undefined;
  const categoryParam = searchParams.get('category') || undefined;

  return (
    <>
      <Seo
        title={meta.seoTitle}
        description={meta.seoDescription}
        path={meta.path}
      />

      <section className="relative pt-24 pb-10 sm:pt-28 sm:pb-12 overflow-hidden sky-hero-compact text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <Breadcrumbs
            items={[
              { label: meta.parentLabel, to: meta.parentPath },
              { label: 'Project Brief' },
            ]}
            light
            className="mb-4"
          />

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#CEFB3D] mb-2.5">
              {meta.eyebrow}
            </p>
            <h1 className="font-sugo text-[2.5rem] sm:text-6xl font-black uppercase leading-[0.95] tracking-tight mb-3.5 text-white [text-wrap:balance]">
              {meta.titlePrefix}{' '}
              <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                {meta.titleHighlight}
              </span>
            </h1>
            <p className="text-sm sm:text-base text-white/92 font-medium leading-relaxed max-w-2xl mx-auto">
              {meta.subtitle}
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-10 sm:py-16 bg-[#F4F9FD] min-h-[60vh]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <Link
              to={meta.parentPath}
              className="inline-flex items-center gap-2 text-sm font-bold text-[#075985] hover:text-[#0284C7] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to {meta.parentLabel}</span>
            </Link>
          </div>

          {service === 'ai-automation' && (
            <AiAutomationInquiryForm selectedPackageProp={pkgParam} />
          )}
          {service === 'web-development' && (
            <WebDevInquiryForm
              selectedPackageProp={pkgParam}
              selectedCategoryProp={categoryParam}
            />
          )}
          {service === 'social-media' && (
            <SocialMediaInquiryForm selectedPackageProp={pkgParam} />
          )}
          {service === 'logo-branding' && (
            <LogoInquiryForm selectedPackageProp={pkgParam} />
          )}
          {service === 'voice-agents' && <VoiceConsultationForm />}
        </div>
      </section>
    </>
  );
}
