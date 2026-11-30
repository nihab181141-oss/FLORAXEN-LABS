import Seo from '@/components/Seo';
import AuditHero from '@/components/audit/AuditHero';
import AuditForm from '@/components/audit/AuditForm';
import FinalCTA from '@/components/home/FinalCTA';

export default function FreeAuditPage() {
  return (
    <>
      <Seo
        title="Free AI Automation Audit | Floraxen Labs"
        description="Request a free AI automation audit from Floraxen Labs and identify repetitive business processes that could be streamlined with automation."
        path="/audit"
      />

      <AuditHero />
      <AuditForm />
      <FinalCTA />
    </>
  );
}
