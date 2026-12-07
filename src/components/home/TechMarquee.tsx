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

function LogoItem({ name, Icon, color }: TechLogo) {
  return (
    <div title={name} className="group flex items-center gap-3.5 sm:gap-4 shrink-0 select-none">
      {Icon ? (
        <Icon
          aria-hidden="true"
          style={{ color }}
          className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 opacity-90 group-hover:opacity-100 transition-transform duration-300 ease-out group-hover:scale-110"
        />
      ) : (
        <Sparkles
          aria-hidden="true"
          style={{ color }}
          className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 opacity-90 group-hover:opacity-100 transition-transform duration-300 ease-out group-hover:scale-110"
        />
      )}
      <span className="font-krisha text-2xl sm:text-3xl md:text-4xl font-bold tracking-wide text-heading/85 group-hover:text-heading whitespace-nowrap transition-colors">
        {name}
      </span>
    </div>
  );
}

export default function TechMarquee() {
  return (
    <div className="relative w-full overflow-hidden py-2">
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 md:w-32 z-10 bg-gradient-to-r from-[#FFFFFF] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 md:w-32 z-10 bg-gradient-to-l from-[#FFFFFF] to-transparent" />

      <div className="flex w-max items-center gap-12 sm:gap-16 md:gap-20 pr-12 sm:pr-16 md:pr-20 animate-marquee hover:[animation-play-state:paused]">
        {techLogos.map((logo, idx) => (
          <LogoItem key={`a-${logo.name}-${idx}`} {...logo} />
        ))}
        {techLogos.map((logo, idx) => (
          <LogoItem key={`b-${logo.name}-${idx}`} {...logo} />
        ))}
      </div>
    </div>
  );
}
