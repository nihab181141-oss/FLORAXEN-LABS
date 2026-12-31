import {
  SiAnthropic,
  SiGooglegemini,
  SiMeta,
  SiN8N,
  SiZapier,
  SiMake,
  SiLangchain,
  SiFirebase,
  SiVercel,
  SiCloudflare,
  SiSupabase,
  SiGithub,
  SiDocker,
  SiNodedotjs,
  SiNextdotjs,
  SiSlack,
  SiWhatsapp,
  SiTelegram,
  SiDiscord,
  SiInstagram,
  SiFacebook,
  SiHubspot,
  SiNotion,
  SiAirtable,
  SiStripe,
} from 'react-icons/si';
import { Layers, Sparkles, Twitter } from 'lucide-react';
import type { IconType } from 'react-icons';

interface TechLogo {
  name: string;
  Icon?: IconType | typeof Sparkles;
  color: string;
}

const techLogos: TechLogo[] = [
  { name: 'OpenAI', color: '#059669' },
  { name: 'Anthropic', Icon: SiAnthropic, color: '#0B192C' },
  { name: 'Google AI', Icon: SiGooglegemini, color: '#0284C7' },
  { name: 'Meta AI', Icon: SiMeta, color: '#0081FB' },
  { name: 'n8n', Icon: SiN8N, color: '#EA4B71' },
  { name: 'Zapier', Icon: SiZapier, color: '#F97316' },
  { name: 'Make', Icon: SiMake, color: '#0284C7' },
  { name: 'LangChain', Icon: SiLangchain, color: '#0F766E' },
  { name: 'Firebase', Icon: SiFirebase, color: '#D97706' },
  { name: 'Vercel', Icon: SiVercel, color: '#0B192C' },
  { name: 'Cloudflare', Icon: SiCloudflare, color: '#EA580C' },
  { name: 'Supabase', Icon: SiSupabase, color: '#059669' },
  { name: 'GitHub', Icon: SiGithub, color: '#0B192C' },
  { name: 'Docker', Icon: SiDocker, color: '#0284C7' },
  { name: 'Node.js', Icon: SiNodedotjs, color: '#15803D' },
  { name: 'Next.js', Icon: SiNextdotjs, color: '#0B192C' },
  { name: 'Slack', Icon: SiSlack, color: '#0369A1' },
  { name: 'WhatsApp', Icon: SiWhatsapp, color: '#16A34A' },
  { name: 'Telegram', Icon: SiTelegram, color: '#0EA5E9' },
  { name: 'Discord', Icon: SiDiscord, color: '#0284C7' },
  { name: 'Instagram', Icon: SiInstagram, color: '#E11D48' },
  { name: 'Facebook', Icon: SiFacebook, color: '#1D4ED8' },
  { name: 'X', Icon: Twitter, color: '#0B192C' },
  { name: 'HubSpot', Icon: SiHubspot, color: '#EA580C' },
  { name: 'Notion', Icon: SiNotion, color: '#0B192C' },
  { name: 'Airtable', Icon: SiAirtable, color: '#0284C7' },
  { name: 'Stripe', Icon: SiStripe, color: '#0369A1' },
  { name: 'Lumora Studio', Icon: Layers, color: '#0284C7' },
];

function LogoItem({ name, Icon, color }: TechLogo & { compactMobile?: boolean }) {
  return (
    <div title={name} className="group flex items-center gap-3.5 sm:gap-4 shrink-0 select-none">
      {Icon ? (
        <Icon
          aria-hidden="true"
          style={{ color }}
          className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 opacity-90 group-hover:opacity-100 transition-transform duration-300 ease-out group-hover:scale-110"
        />
      ) : (
        <Sparkles
          aria-hidden="true"
          style={{ color }}
          className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 opacity-90 group-hover:opacity-100 transition-transform duration-300 ease-out group-hover:scale-110"
        />
      )}
      <span className="font-krisha text-2xl sm:text-3xl md:text-4xl font-bold tracking-wide text-heading/85 group-hover:text-heading whitespace-nowrap transition-colors">
        {name}
      </span>
    </div>
  );
}

interface EditorialStatement {
  primary: string;
  accent: string;
}

const editorialStatements: EditorialStatement[] = [
  { primary: 'BEST WEB DEV AGENCY IN BANGLADESH', accent: 'we build the best' },
  { primary: 'CUSTOM WEBSITES & E-COMMERCE', accent: 'any business, any scale' },
  { primary: 'WEB & MOBILE APPS', accent: 'engineered to convert' },
  { primary: 'AI AUTOMATION & AGENTS', accent: 'running 24/7' },
  { primary: 'CUSTOM CRMS & PORTALS', accent: 'zero manual work' },
  { primary: 'BRANDING & SOCIAL GROWTH', accent: 'complete digital authority' },
];

interface BenchmarkItem {
  metric: string;
  label: string;
  detail: string;
}

const benchmarkItems: BenchmarkItem[] = [
  { metric: '#1 Quality', label: 'Web & App Engineering', detail: 'Best-in-class Bangladesh studio' },
  { metric: '99+ Score', label: 'Website Performance', detail: 'Fast, mobile-first & SEO ready' },
  { metric: '< 2s', label: 'AI Response Speed', detail: 'Instant WhatsApp & DM replies' },
  { metric: 'Any Build', label: 'Sites · Apps · CRMs', detail: 'Custom built for your business' },
  { metric: '7–14 Days', label: 'Rapid Delivery', detail: 'From blueprint to live launch' },
  { metric: '4.9/5', label: 'Client Satisfaction', detail: '50+ websites, apps & AI systems' },
];

export default function TechMarquee({ showExtendedRows = false }: { showExtendedRows?: boolean }) {
  return (
    <div className="w-full overflow-hidden">
      {/* Row 1: Crisp Tech Brand Logos & Wordmarks (Left Scroll · White Surface) */}
      <div className={showExtendedRows ? 'relative w-full overflow-hidden bg-white py-4 sm:py-6' : 'relative w-full overflow-hidden py-3'}>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-14 sm:w-16 md:w-32 z-10 bg-gradient-to-r from-[#FFFFFF] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-14 sm:w-16 md:w-32 z-10 bg-gradient-to-l from-[#FFFFFF] to-transparent" />

        <div
          className={
            showExtendedRows
              ? 'flex w-max items-center gap-16 sm:gap-24 md:gap-32 pr-16 sm:pr-24 md:pr-32 animate-marquee-slow hover:[animation-play-state:paused]'
              : 'flex w-max items-center gap-12 sm:gap-16 md:gap-20 pr-12 sm:pr-16 md:pr-20 animate-marquee hover:[animation-play-state:paused]'
          }
        >
          {techLogos.map((logo, idx) => (
            <LogoItem key={`a-${logo.name}-${idx}`} {...logo} />
          ))}
          {techLogos.map((logo, idx) => (
            <LogoItem key={`b-${logo.name}-${idx}`} {...logo} />
          ))}
        </div>
      </div>

      {showExtendedRows && (
        <>
          {/* Row 2: Editorial Kinetic Typography Ribbon (Reverse Right Scroll · Deep Ocean Cobalt) */}
          <div className="relative w-full overflow-hidden bg-[#075985] text-white border-y border-[#0284C7]/40 py-3.5 sm:py-5">
            <div className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-14 md:w-28 z-10 bg-gradient-to-r from-[#075985] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-14 md:w-28 z-10 bg-gradient-to-l from-[#075985] to-transparent" />

            <div className="flex w-max items-center gap-14 sm:gap-20 md:gap-24 pr-14 sm:pr-20 md:pr-24 animate-marquee-reverse hover:[animation-play-state:paused]">
              {[...editorialStatements, ...editorialStatements].map((item, idx) => (
                <div key={`ed-${idx}`} className="flex items-center gap-10 sm:gap-14 md:gap-16 shrink-0 select-none">
                  <div className="flex items-baseline gap-3 sm:gap-4">
                    <span className="font-sugo text-xl sm:text-3xl font-black uppercase tracking-normal text-white whitespace-nowrap leading-none">
                      {item.primary}
                    </span>
                    <span className="font-kage lowercase italic font-extrabold text-base sm:text-xl text-[#CEFB3D] whitespace-nowrap leading-none">
                      {item.accent}
                    </span>
                  </div>
                  <span className="text-sky-200/45 font-light text-lg sm:text-xl select-none" aria-hidden="true">
                    /
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Row 3: Quantified Service & Delivery Benchmarks Tape (Medium Left Scroll · Ice Sky Mist) */}
          <div className="relative w-full overflow-hidden bg-[#F4F9FD] py-3.5 sm:py-5">
            <div className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-14 md:w-28 z-10 bg-gradient-to-r from-[#F4F9FD] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-14 md:w-28 z-10 bg-gradient-to-l from-[#F4F9FD] to-transparent" />

            <div className="flex w-max items-center gap-14 sm:gap-20 md:gap-24 pr-14 sm:pr-20 md:pr-24 animate-marquee-medium hover:[animation-play-state:paused]">
              {[...benchmarkItems, ...benchmarkItems].map((item, idx) => (
                <div key={`bm-${idx}`} className="flex items-center gap-12 sm:gap-16 md:gap-20 shrink-0 select-none">
                  <div className="flex items-baseline gap-3 sm:gap-4">
                    <span className="font-sugo tabular-nums text-xl sm:text-3xl font-black text-[#0284C7] leading-none whitespace-nowrap">
                      {item.metric}
                    </span>
                    <div className="flex items-baseline gap-2 text-xs sm:text-sm whitespace-nowrap">
                      <span className="font-extrabold text-heading">{item.label}</span>
                      <span className="text-slate-400" aria-hidden="true">·</span>
                      <span className="font-medium text-slate-600">{item.detail}</span>
                    </div>
                  </div>
                  <span className="h-5 w-px bg-slate-300/80 shrink-0" aria-hidden="true" />
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
