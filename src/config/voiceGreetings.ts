export interface PageVoiceGreeting {
  route: string;
  pageLabel: string;
  audioSrc: string;
  transcript: string;
}

export const PAGE_VOICE_GREETINGS: Record<string, PageVoiceGreeting> = {
  '/voice-agents': {
    route: '/voice-agents',
    pageLabel: 'Voice Agents',
    audioSrc: '/audio/greeting-voice-agents.mp3',
    transcript:
      '“Hello, and welcome to Floraxen Labs Voice Agents. I’m Ava, your AI Voice Assistant. You’ve just stepped into a custom voice automation infrastructure built exclusively for serious clients and committed business owners who refuse to let incoming opportunities slip through missed calls. Here, intelligent agents answer phone lines 24/7, hold natural conversations, schedule appointments, manage reservations, qualify buyers, update your CRM, and transfer complex calls to your human team smoothly.”',
  },
  '/': {
    route: '/',
    pageLabel: 'Home',
    audioSrc: '/audio/greeting-home.mp3',
    transcript:
      '“Hello, and welcome to Floraxen Labs. I’m Ava, your AI Voice Concierge. Floraxen Labs is an AI automation and digital engineering studio built to automate repetitive workflows — spanning 24/7 Voice Agents, WhatsApp and social automation, high-converting websites, custom CRMs, social media growth, and visual branding.”',
  },
  '/services': {
    route: '/services',
    pageLabel: 'Services',
    audioSrc: '/audio/greeting-services.mp3',
    transcript:
      '“Welcome to the Floraxen Labs Services directory. I’m Ava, your AI Voice Concierge. Across AI systems, Voice Agents, social communication channels, internal CRM operations, and full website engineering, every division here is built to work together seamlessly as one connected business engine.”',
  },
  '/ai-automation': {
    route: '/ai-automation',
    pageLabel: 'AI Automation',
    audioSrc: '/audio/greeting-ai-automation.mp3',
    transcript:
      '“Welcome to Floraxen Labs AI Automation. I’m Ava, your AI Voice Concierge. Whether your team handles WhatsApp inquiries, Instagram DMs, website leads, or manual CRM updates, our custom AI agents respond in seconds, qualify serious buyers, and keep your pipeline synced around the clock.”',
  },
  '/web-development': {
    route: '/web-development',
    pageLabel: 'Web Development',
    audioSrc: '/audio/greeting-web-development.mp3',
    transcript:
      '“Welcome to Floraxen Labs Web Development. I’m Ava, your AI Voice Concierge. We design and engineer fast, conversion-focused websites, custom web platforms, and tailor-made CRM applications integrated cleanly with AI chat, automated lead capture, and your daily software stack.”',
  },
  '/projects': {
    route: '/projects',
    pageLabel: 'Projects Showcase',
    audioSrc: '/audio/greeting-projects.mp3',
    transcript:
      '“Welcome to the Floraxen Labs Projects Showcase. I’m Ava, your AI Voice Concierge. Inspect live digital experiences, bespoke platforms, and client solutions crafted by our studio.”',
  },
  '/social-media': {
    route: '/social-media',
    pageLabel: 'Social Media',
    audioSrc: '/audio/greeting-social-media.mp3',
    transcript:
      '“Welcome to Floraxen Labs Social Media Marketing. I’m Ava, your AI Voice Concierge. Explore our creative content production, strategic management plans, and automated social funnel integrations designed to grow your brand authority.”',
  },
  '/logo-branding': {
    route: '/logo-branding',
    pageLabel: 'Logo & Branding',
    audioSrc: '/audio/greeting-logo-branding.mp3',
    transcript:
      '“Welcome to Floraxen Labs Logo Design and Brand Identity. I’m Ava, your AI Voice Concierge. Review our cohesive identity packages and share your brand vision when you’re ready to elevate how customers recognize your business.”',
  },
  '/pricing': {
    route: '/pricing',
    pageLabel: 'Pricing',
    audioSrc: '/audio/greeting-pricing.mp3',
    transcript:
      '“Welcome to Floraxen Labs Pricing. I’m Ava, your AI Voice Concierge. Compare transparent introductory plans live across BDT, USD, and EUR, or request a custom technical proposal for bespoke systems and Voice Agents.”',
  },
  '/book': {
    route: '/book',
    pageLabel: 'Strategy Consultation',
    audioSrc: '/audio/greeting-book.mp3',
    transcript:
      '“Welcome to Floraxen Labs Strategy Consulting. I’m Ava, your AI Voice Concierge. Share your business goals and preferred consultation window here so our senior team can prepare focused recommendations for your session.”',
  },
  '/about': {
    route: '/about',
    pageLabel: 'About Floraxen',
    audioSrc: '/audio/greeting-about.mp3',
    transcript:
      '“Welcome to Floraxen Labs. I’m Ava, your AI Voice Concierge. Explore our story, engineering standards, and how we partner with ambitious founders and growing teams worldwide to replace manual bottlenecks with reliable systems.”',
  },
  '/contact': {
    route: '/contact',
    pageLabel: 'Contact Studio',
    audioSrc: '/audio/greeting-contact.mp3',
    transcript:
      '“Welcome to Floraxen Labs Contact Studio. I’m Ava, your AI Voice Concierge. Share your inquiry directly through our form or connect with our studio on WhatsApp and email.”',
  },
};

export function getVoiceGreetingForPath(rawPathname: string): PageVoiceGreeting | null {
  const normalized = rawPathname === '/' ? '/' : rawPathname.replace(/\/+$/, '');
  return PAGE_VOICE_GREETINGS[normalized] ?? null;
}
