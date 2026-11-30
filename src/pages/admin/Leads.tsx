import { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';

interface LeadRecord {
  id: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  company?: string;
  website?: string;
  source: 'Consultation' | 'Free Audit';
  createdAt?: { toDate?: () => Date };
}

export default function Leads() {
  const [consultations, setConsultations] = useState<LeadRecord[]>([]);
  const [audits, setAudits] = useState<LeadRecord[]>([]);
  const [filter, setFilter] = useState<'all' | 'Consultation' | 'Free Audit'>('all');
  const [loading, setLoading] = useState(Boolean(db));

  useEffect(() => {
    if (!db) {
      setLoading(false);
      return;
    }

    const qConsultations = query(collection(db, 'consultations'), orderBy('createdAt', 'desc'));
    const qAudits = query(collection(db, 'free_audits'), orderBy('createdAt', 'desc'));

    let resolvedCount = 0;
    const markResolved = () => {
      resolvedCount += 1;
      if (resolvedCount >= 2) setLoading(false);
    };

    const unsubConsultations = onSnapshot(
      qConsultations,
      (snapshot) => {
        setConsultations(
          snapshot.docs.map((item) => ({
            id: `c-${item.id}`,
            ...(item.data() as Omit<LeadRecord, 'id' | 'source'>),
            source: 'Consultation' as const,
          }))
        );
        markResolved();
      },
      (error) => {
        console.error(error);
        markResolved();
      }
    );

    const unsubAudits = onSnapshot(
      qAudits,
      (snapshot) => {
        setAudits(
          snapshot.docs.map((item) => ({
            id: `a-${item.id}`,
            ...(item.data() as Omit<LeadRecord, 'id' | 'source'>),
            source: 'Free Audit' as const,
          }))
        );
        markResolved();
      },
      (error) => {
        console.error(error);
        markResolved();
      }
    );

    return () => {
      unsubConsultations();
      unsubAudits();
    };
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" aria-label="Loading leads" />
      </div>
    );
  }

  const allLeads = [...consultations, ...audits].sort((a, b) => {
    const tA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : 0;
    const tB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : 0;
    return tB - tA;
  });

  const visibleLeads =
    filter === 'all' ? allLeads : allLeads.filter((lead) => lead.source === filter);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-heading">Lead Management</h1>
          <p className="text-sm text-body mt-1">Consultations and free automation audit submissions.</p>
        </div>

        <div className="flex items-center gap-2" role="group" aria-label="Filter leads by type">
          {(['all', 'Consultation', 'Free Audit'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFilter(option)}
              aria-pressed={filter === option}
              className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                filter === option
                  ? 'bg-primary text-white border-primary'
                  : 'bg-surface text-body border-border hover:text-heading'
              }`}
            >
              {option === 'all' ? 'All Leads' : option}
            </button>
          ))}
        </div>
      </div>

      {!db && (
        <div className="mb-6 bg-amber-50 border border-amber-200 text-amber-800 px-5 py-4 rounded-2xl text-sm">
          Firestore is not configured in this environment. Configure VITE_FIREBASE_* variables to view saved leads.
        </div>
      )}

      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-secondary text-heading text-sm uppercase tracking-wider">
                <th scope="col" className="p-4 font-semibold">Name</th>
                <th scope="col" className="p-4 font-semibold">Email</th>
                <th scope="col" className="p-4 font-semibold">Company / Site</th>
                <th scope="col" className="p-4 font-semibold">Date</th>
                <th scope="col" className="p-4 font-semibold">Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visibleLeads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-body">
                    No leads found.
                  </td>
                </tr>
              ) : (
                visibleLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-surface-secondary/50 transition-colors">
                    <td className="p-4 text-heading font-medium">
                      {lead.name || `${lead.firstName || ''} ${lead.lastName || ''}`.trim() || 'Unnamed'}
                    </td>
                    <td className="p-4 text-body">{lead.email || 'N/A'}</td>
                    <td className="p-4 text-body">{lead.company || lead.website || '—'}</td>
                    <td className="p-4 text-body">
                      {lead.createdAt?.toDate ? lead.createdAt.toDate().toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          lead.source === 'Consultation'
                            ? 'bg-primary/10 text-primary'
                            : 'bg-accent/10 text-accent'
                        }`}
                      >
                        {lead.source}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
