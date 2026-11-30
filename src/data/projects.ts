export interface Project {
  id: number;
  title: string;
  industry: string;
  services: string;
  serviceTags: string[];
  tech: string;
  result: string;
  duration: string;
  image: string;
  challenge: string;
  solutionIntro: string;
  solutionPoints: string[];
  stats: { value: string; label: string }[];
  testimonial: {
    quote: string;
    name: string;
    role: string;
  };
}

export const categories = ['All', 'Healthcare', 'Restaurant', 'Real Estate', 'E-commerce', 'Education', 'Agency'];

export const serviceCategories = [
  'All',
  'AI Chatbot',
  'AI Agents',
  'WhatsApp Automation',
  'Facebook Automation',
  'CRM Automation',
  'Email Automation',
  'Appointment Automation',
  'Lead Generation',
  'AI Knowledge Base',
  'Workflow Automation',
];

export const projects: Project[] = [
  {
    id: 1,
    title: 'Automated Patient Intake & Support',
    industry: 'Healthcare',
    services: 'WhatsApp Automation, CRM Sync',
    serviceTags: ['WhatsApp Automation', 'CRM Automation'],
    tech: 'OpenAI, Make, WhatsApp API',
    result: 'Reduced no-shows by 40%',
    duration: 'Completed in 3 weeks',
    image: 'https://images.unsplash.com/photo-1538108149393-cecf8dac4423?auto=format&fit=crop&q=80&w=800&h=600',
    challenge: "The clinic was struggling with high call volumes. Front-desk staff spent most of their time answering repetitive questions about hours, location, and accepted insurance, leaving less time for patient care. Manual appointment reminders were often missed, leading to a high no-show rate.",
    solutionIntro: 'We implemented a comprehensive WhatsApp AI automation system integrated directly with their existing CRM and booking software.',
    solutionPoints: [
      'WhatsApp AI chatbot to handle 24/7 patient FAQs.',
      'Automated smart reminders sent 24 hours and 2 hours before appointments.',
      'Direct CRM integration to log all conversations securely.',
      'Seamless human handoff for complex medical queries.',
    ],
    stats: [
      { value: '-40%', label: 'Reduction in appointment no-shows' },
      { value: '15h', label: 'Saved weekly for front-desk staff' },
      { value: '24/7', label: 'Instant response time for new inquiries' },
    ],
    testimonial: {
      quote: "Floraxen Labs completely changed how we operate. Our patients love getting instant answers on WhatsApp, and our staff is finally relaxed. The system paid for itself in the first month just from the saved no-shows.",
      name: 'Practice Manager',
      role: 'Healthcare Clinic',
    },
  },
  {
    id: 2,
    title: 'Smart Restaurant Reservation System',
    industry: 'Restaurant',
    services: 'AI Chatbot, Appointment Booking',
    serviceTags: ['AI Chatbot', 'Appointment Automation'],
    tech: 'Anthropic, Custom API',
    result: '24/7 automated bookings',
    duration: 'Completed in 2 weeks',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=800&h=600',
    challenge: "The restaurant relied on phone calls for every reservation, which meant missed bookings during busy service hours and no way for guests to reserve a table outside of business hours.",
    solutionIntro: 'We built an always-on AI reservation assistant that handles bookings, party-size changes, and special requests without staff involvement.',
    solutionPoints: [
      'AI chatbot embedded on the website and Instagram DMs for instant bookings.',
      'Automatic table-availability checks against the reservation calendar.',
      'Confirmation and reminder messages sent automatically.',
      'Escalation to staff for large parties or special events.',
    ],
    stats: [
      { value: '24/7', label: 'Automated booking availability' },
      { value: '3x', label: 'Faster average booking time' },
      { value: '0', label: 'Missed calls during peak hours' },
    ],
    testimonial: {
      quote: "We used to lose bookings every Friday night because the phones were busy. Now guests just message us anytime and it's handled instantly.",
      name: 'General Manager',
      role: 'Restaurant Group',
    },
  },
  {
    id: 3,
    title: 'Real Estate Lead Qualification',
    industry: 'Real Estate',
    services: 'Facebook Messenger, Lead Gen',
    serviceTags: ['Facebook Automation', 'Lead Generation'],
    tech: 'Gemini, Zapier',
    result: '3x increase in qualified leads',
    duration: 'Completed in 4 weeks',
    image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=800&h=600',
    challenge: "The agency was generating plenty of Facebook ad leads, but agents were spending hours manually qualifying unserious inquiries instead of closing deals.",
    solutionIntro: 'We deployed an AI agent that qualifies every inbound lead automatically before it ever reaches a human agent.',
    solutionPoints: [
      'Facebook Messenger AI agent that asks budget, timeline, and location questions.',
      'Automatic lead scoring synced to the CRM via Zapier.',
      'Only qualified, high-intent leads routed to agents.',
      'Follow-up sequences for leads that need more nurturing.',
    ],
    stats: [
      { value: '3x', label: 'Increase in qualified leads' },
      { value: '-60%', label: 'Time spent on unqualified inquiries' },
      { value: '5min', label: 'Average lead response time' },
    ],
    testimonial: {
      quote: "Our agents now only talk to buyers who are actually ready to move forward. The quality of leads coming through has completely changed the way we work.",
      name: 'Sales Director',
      role: 'Real Estate Agency',
    },
  },
  {
    id: 4,
    title: 'E-commerce Support & Cart Recovery',
    industry: 'E-commerce',
    services: 'Email Automation, AI Agent',
    serviceTags: ['Email Automation', 'AI Agents'],
    tech: 'OpenAI, n8n',
    result: 'Recovered 25% of abandoned carts',
    duration: 'Completed in 3 weeks',
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=800&h=600',
    challenge: "The store had a high cart-abandonment rate and a small support team that couldn't keep up with pre-purchase questions during sales events.",
    solutionIntro: 'We combined an AI support agent with automated, personalized cart-recovery sequences.',
    solutionPoints: [
      'AI shopping assistant answering product and shipping questions instantly.',
      'Automated abandoned-cart email/SMS sequences triggered via n8n.',
      'Dynamic discount offers for high-value abandoned carts.',
      'Order-status lookups handled entirely by the AI agent.',
    ],
    stats: [
      { value: '25%', label: 'Of abandoned carts recovered' },
      { value: '-45%', label: 'Reduction in support ticket volume' },
      { value: '24/7', label: 'Instant pre-purchase support' },
    ],
    testimonial: {
      quote: "The cart recovery automation alone paid for the entire project within the first six weeks. It just runs quietly in the background now.",
      name: 'Ecommerce Manager',
      role: 'Online Retailer',
    },
  },
  {
    id: 5,
    title: 'University Admissions Chatbot',
    industry: 'Education',
    services: 'AI Chatbot, Knowledge Base',
    serviceTags: ['AI Chatbot', 'AI Knowledge Base'],
    tech: 'Anthropic, Pinecone',
    result: 'Handled 10,000+ student queries',
    duration: 'Completed in 6 weeks',
    image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&q=80&w=800&h=600',
    challenge: "During admissions season, the university's small support team was overwhelmed with thousands of repetitive questions about deadlines, requirements, and financial aid.",
    solutionIntro: 'We built a knowledge-base-backed AI chatbot trained on the university\'s full admissions documentation.',
    solutionPoints: [
      'AI chatbot with a searchable knowledge base covering all admissions FAQs.',
      'Personalized guidance based on program and applicant type.',
      'Seamless handoff to admissions counselors for edge cases.',
      'Multilingual support for international applicants.',
    ],
    stats: [
      { value: '10k+', label: 'Student queries handled' },
      { value: '-70%', label: 'Reduction in support team workload' },
      { value: '92%', label: 'Query resolution without human help' },
    ],
    testimonial: {
      quote: "We could not have handled this year's application volume without the chatbot. It answers instantly, at any hour, in multiple languages.",
      name: 'Admissions Director',
      role: 'University Admissions Office',
    },
  },
  {
    id: 6,
    title: 'Marketing Agency Client Onboarding',
    industry: 'Agency',
    services: 'Workflow Automation',
    serviceTags: ['Workflow Automation'],
    tech: 'Make, Google Workspace',
    result: 'Saved 15 hours per client',
    duration: 'Completed in 2 weeks',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=800&h=600',
    challenge: "Every new client meant hours of manual setup across contracts, shared drives, project boards, and kickoff scheduling — work that pulled the team away from client strategy.",
    solutionIntro: 'We automated the entire onboarding workflow from signed contract to kickoff call.',
    solutionPoints: [
      'Automatic contract-to-workspace setup across Google Workspace.',
      'Project board and task templates generated per client automatically.',
      'Kickoff call scheduling and welcome sequence triggered on signature.',
      'Internal Slack notifications keeping the team in sync.',
    ],
    stats: [
      { value: '15h', label: 'Saved per client onboarded' },
      { value: '-80%', label: 'Reduction in manual setup steps' },
      { value: '1 day', label: 'From signed contract to kickoff-ready' },
    ],
    testimonial: {
      quote: "Onboarding used to eat up an entire day per client. Now it just happens automatically the moment a contract is signed.",
      name: 'Operations Lead',
      role: 'Marketing Agency',
    },
  },
];
