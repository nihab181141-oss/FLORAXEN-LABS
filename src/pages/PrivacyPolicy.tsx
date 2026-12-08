import Seo from '@/components/Seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import { motion } from 'motion/react';

export default function PrivacyPolicy() {
  return (
    <>
      <Seo
        title="Privacy Policy | Floraxen Labs"
        description="Read the Floraxen Labs privacy policy to understand how we collect, use, and protect your data."
        path="/privacy-policy"
        noindex
      />

      <section className="relative pt-24 pb-11 sm:pt-28 sm:pb-14 overflow-hidden sky-hero-compact text-white text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Breadcrumbs items={[{ label: 'Privacy Policy' }]} light className="mb-4" />
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-black uppercase leading-[0.9] text-white mb-3">
              Privacy <span className="font-kage lowercase italic text-[#CEFB3D]">policy</span>
            </h1>
            <p className="text-sky-100 text-sm sm:text-base font-medium">Last updated: October 2026</p>
          </motion.div>
        </div>
      </section>

      <div className="py-12 sm:py-16 bg-surface">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-lg prose-headings:text-heading prose-p:text-body prose-li:text-body prose-a:text-primary hover:prose-a:text-primary-hover max-w-none">
            <p>At Floraxen Labs, we take your privacy seriously. This Privacy Policy describes how your personal information is collected, used, and shared when you visit or make a purchase from our website.</p>
            
            <h2>Personal Information We Collect</h2>
            <p>When you visit the Site, we automatically collect certain information about your device, including information about your web browser, IP address, time zone, and some of the cookies that are installed on your device.</p>
            <p>Additionally, when you fill out a contact form or book a consultation, we collect:</p>
            <ul>
              <li>Your Name</li>
              <li>Company Name</li>
              <li>Email Address</li>
              <li>Phone Number (optional)</li>
              <li>Any information you provide in the message</li>
            </ul>

            <h2>How We Use Your Personal Information</h2>
            <p>We use the Information that we collect generally to fulfill any requests placed through the Site. Additionally, we use this Information to:</p>
            <ul>
              <li>Communicate with you;</li>
              <li>Screen our requests for potential risk or fraud; and</li>
              <li>When in line with the preferences you have shared with us, provide you with information or advertising relating to our products or services.</li>
            </ul>

            <h2>Sharing Your Personal Information</h2>
            <p>We share your Personal Information with third parties to help us use your Personal Information, as described above. We use Firebase for backend database services and analytics.</p>
            <p>Finally, we may also share your Personal Information to comply with applicable laws and regulations, to respond to a subpoena, search warrant or other lawful request for information we receive, or to otherwise protect our rights.</p>

            <h2>Your Rights</h2>
            <p>If you are a European resident, you have the right to access personal information we hold about you and to ask that your personal information be corrected, updated, or deleted. If you would like to exercise this right, please contact us.</p>

            <h2>Data Retention</h2>
            <p>When you place a request through the Site, we will maintain your Information for our records unless and until you ask us to delete this information.</p>

            <h2>Contact Us</h2>
            <p>For more information about our privacy practices, if you have questions, or if you would like to make a complaint, please contact us by email at <a href="mailto:floraxenlabs@gmail.com">floraxenlabs@gmail.com</a>.</p>
          </div>
        </div>
      </div>
    </>
  );
}
