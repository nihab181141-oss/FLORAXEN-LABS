import { useSearchParams } from 'react-router-dom';
import UniversalInquiryForm from '@/components/forms/UniversalInquiryForm';
import type { InquiryType } from '@/lib/contactApi';

export default function ContactFormSection() {
  const [searchParams] = useSearchParams();
  const serviceParam = searchParams.get('service') || '';
  const typeParam = searchParams.get('type');
  const initialInquiryType: InquiryType | undefined =
    typeParam === 'quote' || typeParam === 'strategy' ? typeParam : undefined;

  return (
    <UniversalInquiryForm
      mode="contact"
      initialInterest={serviceParam}
      initialInquiryType={initialInquiryType}
    />
  );
}
