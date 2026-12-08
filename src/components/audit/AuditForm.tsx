import UniversalInquiryForm from '@/components/forms/UniversalInquiryForm';

export default function AuditForm() {
  return (
    <section className="py-12 sm:py-16 bg-surface">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <UniversalInquiryForm mode="audit" initialInquiryType="audit" />
      </div>
    </section>
  );
}
