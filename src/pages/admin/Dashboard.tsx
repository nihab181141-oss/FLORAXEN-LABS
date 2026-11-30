import { Users, FileText, CheckCircle, MessageSquare, ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getCountFromServer, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface RecentItem {
  id: string;
  title: string;
  subtitle: string;
  kind: 'Consultation' | 'Audit' | 'Message';
  dateLabel: string;
}

export default function Dashboard() {
  const [counts, setCounts] = useState({
    consultations: 0,
    messages: 0,
    audits: 0,
    total: 0,
  });
  const [recentItems, setRecentItems] = useState<RecentItem[]>([]);
  const [loading, setLoading] = useState(Boolean(db));

  useEffect(() => {
    if (!db) {
      setLoading(false);
      return;
    }
    const dbInstance = db;

    async function fetchOverview() {
      try {
        const [
          consultationsSnap,
          messagesSnap,
          auditsSnap,
          recentConsultations,
          recentAudits,
          recentMessages,
        ] = await Promise.all([
          getCountFromServer(collection(dbInstance, 'consultations')),
          getCountFromServer(collection(dbInstance, 'contact_messages')),
          getCountFromServer(collection(dbInstance, 'free_audits')),
          getDocs(query(collection(dbInstance, 'consultations'), orderBy('createdAt', 'desc'), limit(3))),
          getDocs(query(collection(dbInstance, 'free_audits'), orderBy('createdAt', 'desc'), limit(3))),
          getDocs(query(collection(dbInstance, 'contact_messages'), orderBy('createdAt', 'desc'), limit(3))),
        ]);

        const consultations = consultationsSnap.data().count;
        const messages = messagesSnap.data().count;
        const audits = auditsSnap.data().count;

        setCounts({
          consultations,
          messages,
          audits,
          total: consultations + messages + audits,
        });

        const combined: Array<RecentItem & { ts: number }> = [
          ...recentConsultations.docs.map((item) => {
            const d = item.data();
            const created = d.createdAt?.toDate ? d.createdAt.toDate() : null;
            return {
              id: `c-${item.id}`,
              title: `${d.firstName || ''} ${d.lastName || ''}`.trim() || d.email || 'Consultation Lead',
              subtitle: d.company || d.email || 'Consultation booking',
              kind: 'Consultation' as const,
              dateLabel: created ? created.toLocaleDateString() : 'Recent',
              ts: created ? created.getTime() : 0,
            };
          }),
          ...recentAudits.docs.map((item) => {
            const d = item.data();
            const created = d.createdAt?.toDate ? d.createdAt.toDate() : null;
            return {
              id: `a-${item.id}`,
              title: d.name || d.email || 'Audit Request',
              subtitle: d.company || d.website || 'Free automation audit',
              kind: 'Audit' as const,
              dateLabel: created ? created.toLocaleDateString() : 'Recent',
              ts: created ? created.getTime() : 0,
            };
          }),
          ...recentMessages.docs.map((item) => {
            const d = item.data();
            const created = d.createdAt?.toDate ? d.createdAt.toDate() : null;
            return {
              id: `m-${item.id}`,
              title: d.name || d.email || 'Contact Inquiry',
              subtitle: d.subject || d.email || 'Contact message',
              kind: 'Message' as const,
              dateLabel: created ? created.toLocaleDateString() : 'Recent',
              ts: created ? created.getTime() : 0,
            };
          }),
        ];

        combined.sort((a, b) => b.ts - a.ts);
        setRecentItems(combined.slice(0, 6).map(({ ts: _ts, ...rest }) => rest));
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchOverview();
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold text-heading mb-8">Dashboard Overview</h1>

      {!db && (
        <div className="mb-6 bg-amber-50 border border-amber-200 text-amber-800 px-5 py-4 rounded-2xl text-sm">
          Firestore is not configured in this environment. Counts below are placeholders until Firebase variables are provided.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-surface p-6 rounded-2xl border border-border shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Users className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm text-body font-medium">Total Inquiries</p>
              <p className="text-2xl font-bold text-heading">{counts.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-surface p-6 rounded-2xl border border-border shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
              <FileText className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm text-body font-medium">Consultations</p>
              <p className="text-2xl font-bold text-heading">{counts.consultations}</p>
            </div>
          </div>
        </div>

        <div className="bg-surface p-6 rounded-2xl border border-border shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600">
              <CheckCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm text-body font-medium">Audits Requested</p>
              <p className="text-2xl font-bold text-heading">{counts.audits}</p>
            </div>
          </div>
        </div>

        <div className="bg-surface p-6 rounded-2xl border border-border shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-700">
              <MessageSquare className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm text-body font-medium">Messages</p>
              <p className="text-2xl font-bold text-heading">{counts.messages}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-heading">Recent Inbound Activity</h2>
          <div className="flex items-center gap-4 text-sm font-semibold">
            <Link to="/admin/leads" className="text-primary hover:underline inline-flex items-center gap-1">
              View Leads <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link to="/admin/messages" className="text-primary hover:underline inline-flex items-center gap-1">
              View Messages <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="divide-y divide-border">
          {loading ? (
            <div className="p-6 text-sm text-body">Loading recent submissions...</div>
          ) : recentItems.length === 0 ? (
            <div className="p-6 text-sm text-body">No recent submissions recorded yet.</div>
          ) : (
            recentItems.map((item) => (
              <div key={item.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-heading">{item.title}</div>
                  <div className="text-sm text-body">{item.subtitle}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary">
                    {item.kind}
                  </span>
                  <span className="text-xs text-body">{item.dateLabel}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
