import Seo from '@/components/Seo';
import BookingHero from '@/components/booking/BookingHero';
import BookingForm from '@/components/booking/BookingForm';
import ContactMethods from '@/components/booking/ContactMethods';
import TrustSection from '@/components/booking/TrustSection';
import FinalCTA from '@/components/home/FinalCTA';

export default function BookConsultationPage() {
  return (
    <>
      <Seo
        title="Book a Consultation | Floraxen Labs"
        description="Book a consultation with Floraxen Labs to discuss AI automation, custom website development, chatbots, and connected business systems."
        path="/book"
      />

      <BookingHero />
      <div className="bg-surface py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
            <div className="lg:col-span-2">
              <BookingForm />
            </div>
            <div className="lg:col-span-1 space-y-8">
              <ContactMethods />
              <TrustSection />
            </div>
          </div>
        </div>
      </div>
      <FinalCTA />
    </>
  );
}
