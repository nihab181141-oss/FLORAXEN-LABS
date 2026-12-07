import Seo from '@/components/Seo';
import ContactHero from '@/components/contact/ContactHero';
import ContactFormSection from '@/components/contact/ContactFormSection';
import ContactCards from '@/components/contact/ContactCards';
import ContactFAQ from '@/components/contact/ContactFAQ';
import GlobalPresence from '@/components/contact/GlobalPresence';
import SocialConnect from '@/components/contact/SocialConnect';

export default function Contact() {
  return (
    <>
      <Seo
        title="Contact Floraxen Labs | AI & Web Solutions"
        description="Contact Floraxen Labs to discuss AI automation, custom website development, chatbots, CRM integrations, or a tailored digital solution for your business."
        path="/contact"
      />

      <ContactHero />
      <div className="bg-surface py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
            <div className="w-full lg:w-2/3">
              <ContactFormSection />
            </div>
            <div className="w-full lg:w-1/3">
              <ContactCards />
            </div>
          </div>
        </div>
      </div>
      <SocialConnect />
      <GlobalPresence />
      <ContactFAQ />
    </>
  );
}
