import { motion } from 'motion/react';
import { Facebook, Mail, Instagram, MessageSquare, ArrowUpRight } from 'lucide-react';
import { CONTACT_INFO, buildMailtoUrl } from '@/config/contact';

export default function SocialConnect() {
  const socials = [
    {
      title: 'Email Us',
      description: `Reach Floraxen Labs at ${CONTACT_INFO.email} — we reply within 24 hours.`,
      icon: Mail,
      link: buildMailtoUrl('Contact Floraxen Labs'),
      isMailto: true,
      cardStyle: 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white',
      iconBox: 'bg-white/20 text-[#CEFB3D]',
    },
    {
      title: 'WhatsApp',
      description: `Message us directly on WhatsApp at ${CONTACT_INFO.whatsappDisplay} for quick project scoping.`,
      icon: MessageSquare,
      link: CONTACT_INFO.whatsappUrl,
      isMailto: false,
      cardStyle: 'bg-[#075985] border-sky-800/40 text-white',
      iconBox: 'bg-white/15 text-[#CEFB3D]',
    },
    {
      title: 'Facebook',
      description: 'Follow Floraxen Labs for AI updates, automation insights, and announcements.',
      icon: Facebook,
      link: CONTACT_INFO.facebookUrl,
      isMailto: false,
      cardStyle: 'bg-white border-sky-100 text-[#000000]',
      iconBox: 'bg-blue-50 text-[#1877F2]',
    },
    {
      title: 'Instagram',
      description: 'Follow Floraxen Labs for AI content and behind-the-scenes builds.',
      icon: Instagram,
      link: CONTACT_INFO.instagramUrl,
      isMailto: false,
      cardStyle: 'bg-[#ECFCCB] border-lime-300/70 text-[#000000]',
      iconBox: 'bg-white text-[#E1306C]',
    },
  ];

  return (
    <section className="py-12 sm:py-16 bg-surface relative overflow-hidden border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-9">
          <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase tracking-tight text-heading leading-[0.9] mb-2">
            Connect With{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">floraxen labs</span>
          </h2>
          <p className="text-sm sm:text-base text-body max-w-2xl mx-auto">
            Stay connected with our engineering studio and product releases across channels.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {socials.map((social, idx) => {
            const Icon = social.icon;
            const isLightText = social.cardStyle.includes('text-white');

            return (
              <motion.a
                key={social.title}
                href={social.link}
                {...(social.isMailto ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className={`group block text-left w-full h-full border rounded-3xl p-6 shadow-sm bento-tile cursor-pointer ${social.cardStyle}`}
              >
                <div className="flex items-start justify-between mb-5">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${social.iconBox}`}>
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                      isLightText
                        ? 'bg-white/15 text-white group-hover:bg-[#CEFB3D] group-hover:text-[#000000]'
                        : 'bg-sky-50 text-heading group-hover:bg-[#0284C7] group-hover:text-white'
                    }`}
                  >
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </div>
                </div>

                <h3 className="font-krisha text-xl sm:text-2xl tracking-wide mb-2">{social.title}</h3>
                <p className={`text-sm leading-relaxed ${isLightText ? 'text-sky-100/90' : 'text-body'}`}>
                  {social.description}
                </p>
              </motion.a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
