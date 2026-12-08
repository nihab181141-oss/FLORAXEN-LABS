import { useSearchParams } from 'react-router-dom';
import UniversalInquiryForm from '@/components/forms/UniversalInquiryForm';

export default function BookingForm() {
  const [searchParams] = useSearchParams();
  const typeParam = searchParams.get('type');
  const initialInquiryType = typeParam === 'strategy' ? 'strategy' : 'consultation';

  return (
    <UniversalInquiryForm
      mode="consultation"
      initialInquiryType={initialInquiryType}
    />
  );
}
