import { Users, FileText, CheckCircle, MessageSquare } from 'lucide-react';
import { useEffect, useState } from 'react';
import { collection, getCountFromServer } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function Dashboard() {
  const [counts, setCounts] = useState({
    consultations: 0,
    messages: 0,
    audits: 0,
    total: 0
  });

  useEffect(() => {
    async function fetchCounts() {
      try {
        const [consultationsSnap, messagesSnap, auditsSnap] = await Promise.all([
          getCountFromServer(collection(db, 'consultations')),
          getCountFromServer(collection(db, 'contact_messages')),
          getCountFromServer(collection(db, 'free_audits'))
        ]);
        
        const consultations = consultationsSnap.data().count;
        const messages = messagesSnap.data().count;
        const audits = auditsSnap.data().count;

        setCounts({
          consultations,
          messages,
          audits,
          total: consultations + messages + audits
        });
      } catch (error) {
        console.error("Failed to fetch counts:", error);
      }
    }
    
    fetchCounts();
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold text-heading mb-8">Dashboard Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-surface p-6 rounded-2xl border border-border shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-body font-medium">Total Leads</p>
              <p className="text-2xl font-bold text-heading">{counts.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-surface p-6 rounded-2xl border border-border shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-body font-medium">Consultations</p>
              <p className="text-2xl font-bold text-heading">{counts.consultations}</p>
            </div>
          </div>
        </div>

        <div className="bg-surface p-6 rounded-2xl border border-border shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-body font-medium">Audits Requested</p>
              <p className="text-2xl font-bold text-heading">{counts.audits}</p>
            </div>
          </div>
        </div>

        <div className="bg-surface p-6 rounded-2xl border border-border shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-600">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-body font-medium">Messages</p>
              <p className="text-2xl font-bold text-heading">{counts.messages}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border">
          <h2 className="text-lg font-bold text-heading">Recent Activity</h2>
        </div>
        <div className="p-6">
          <p className="text-body">Activity feed will go here...</p>
        </div>
      </div>
    </div>
  );
}
