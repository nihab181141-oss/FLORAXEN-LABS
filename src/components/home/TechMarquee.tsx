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
import { Sparkles, Twitter } from 'lucide-react';
import type { IconType } from 'react-icons';

interface TechLogo {
  name: string;
  /** Optional: Simple Icons removed the OpenAI mark from their library
   *  (a brand/trademark takedown, not a bug), so OpenAI falls back to a
   *  neutral generic icon instead of pinning a stale package version. */
  Icon?: IconType | typeof Sparkles;
  /** Official (or closest well-known) brand color, used instead of a flat
   *  monochrome tint so each mark reads as its real logo. */
  color: string;
  /** Used for the Lumora Studio mark, which is a raster asset rather than
   *  an icon-font glyph, and is shown at a slightly smaller scale. */
  imageSrc?: string;
  smaller?: boolean;
}

// The technologies Floraxen Labs actually builds automations with —
// not clients or partners.
const techLogos: TechLogo[] = [
  { name: 'OpenAI', color: '#10A37F' },
  { name: 'Anthropic', Icon: SiAnthropic, color: '#181818' },
  { name: 'Google AI', Icon: SiGooglegemini, color: '#4285F4' },
  { name: 'Meta AI', Icon: SiMeta, color: '#0081FB' },
  { name: 'n8n', Icon: SiN8N, color: '#EA4B71' },
  { name: 'Zapier', Icon: SiZapier, color: '#FF4A00' },
  { name: 'Make', Icon: SiMake, color: '#6D00CC' },
  { name: 'LangChain', Icon: SiLangchain, color: '#1C3C3C' },
  { name: 'Firebase', Icon: SiFirebase, color: '#FFCA28' },
  { name: 'Vercel', Icon: SiVercel, color: '#000000' },
  { name: 'Cloudflare', Icon: SiCloudflare, color: '#F38020' },
  { name: 'Supabase', Icon: SiSupabase, color: '#3ECF8E' },
  { name: 'GitHub', Icon: SiGithub, color: '#181717' },
  { name: 'Docker', Icon: SiDocker, color: '#2496ED' },
  { name: 'Node.js', Icon: SiNodedotjs, color: '#339933' },
  { name: 'Next.js', Icon: SiNextdotjs, color: '#000000' },
  { name: 'Slack', Icon: SiSlack, color: '#4A154B' },
  { name: 'WhatsApp', Icon: SiWhatsapp, color: '#25D366' },
  { name: 'Telegram', Icon: SiTelegram, color: '#26A5E4' },
  { name: 'Discord', Icon: SiDiscord, color: '#5865F2' },
  { name: 'Instagram', Icon: SiInstagram, color: '#E4405F' },
  { name: 'Facebook', Icon: SiFacebook, color: '#1877F2' },
  { name: 'X', Icon: Twitter, color: '#000000' },
  { name: 'HubSpot', Icon: SiHubspot, color: '#FF7A59' },
  { name: 'Notion', Icon: SiNotion, color: '#000000' },
  { name: 'Airtable', Icon: SiAirtable, color: '#18BFFF' },
  { name: 'Stripe', Icon: SiStripe, color: '#635BFF' },
  { name: 'Lumora Studio', imageSrc: '/brand/lumora-studio-mark.webp', color: '#1E1B2E', smaller: true },
];

function LogoItem({ name, Icon, color, imageSrc, smaller }: TechLogo) {
  return (
    <div
      title={name}
      className="group flex items-center gap-3 shrink-0 select-none"
    >
      {imageSrc ? (
        <img
          src={imageSrc}
          alt={name}
          width={smaller ? 28 : 36}
          height={smaller ? 28 : 36}
          loading="lazy"
          decoding="async"
          className={`${smaller ? 'w-6 h-6 md:w-7 md:h-7' : 'w-8 h-8 md:w-9 md:h-9'} object-contain opacity-85 group-hover:opacity-100 transition-all duration-300 group-hover:scale-110`}
        />
      ) : Icon ? (
        <Icon
          aria-hidden="true"
          style={{ color }}
          className="w-8 h-8 md:w-9 md:h-9 opacity-85 group-hover:opacity-100 transition-all duration-300 group-hover:scale-110"
        />
      ) : (
        <Sparkles
          aria-hidden="true"
          style={{ color }}
          className="w-8 h-8 md:w-9 md:h-9 opacity-85 group-hover:opacity-100 transition-all duration-300 group-hover:scale-110"
        />
      )}
      <span className="text-base md:text-lg font-semibold text-body group-hover:text-heading whitespace-nowrap transition-colors duration-300">
        {name}
      </span>
    </div>
  );
}

export default function TechMarquee() {
  return (
    <div className="relative w-full overflow-hidden">
      {/* Edge fade masks so the loop reads seamless, no hard cut */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 md:w-32 z-10 bg-gradient-to-r from-surface-secondary to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 md:w-32 z-10 bg-gradient-to-l from-surface-secondary to-transparent" />

      {/* Single flex row: content duplicated twice back-to-back, then
          translated exactly -50% so the loop point is invisible. */}
      <div className="flex w-max items-center gap-12 md:gap-16 pr-12 md:pr-16 animate-marquee hover:[animation-play-state:paused]">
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
