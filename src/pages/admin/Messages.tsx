import { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Loader2, Mail, MessageSquare } from 'lucide-react';

interface ContactMessageRecord {
  id: string;
  name?: string;
  email?: string;
  company?: string;
  subject?: string;
  message?: string;
  createdAt?: { toDate?: () => Date };
}

export default function Messages() {
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [loading, setLoading] = useState(Boolean(db));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!db) {
      setLoading(false);
      return;
    }

    const q = query(collection(db, 'contact_messages'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((item) => ({
          id: item.id,
          ...(item.data() as Omit<ContactMessageRecord, 'id'>),
        }));
        setMessages(data);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setError('Unable to load contact messages. Please check Firestore permissions.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" aria-label="Loading messages" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-heading">Contact Messages</h1>
          <p className="text-sm text-body mt-1">Inbound inquiries submitted from the website contact form.</p>
        </div>
        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold">
          <MessageSquare className="w-4 h-4" aria-hidden="true" />
          {messages.length} total
        </span>
      </div>

      {!db && (
        <div className="mb-6 bg-amber-50 border border-amber-200 text-amber-800 px-5 py-4 rounded-2xl text-sm">
          Firebase is not configured in this environment. Configure VITE_FIREBASE_* environment variables to view live submissions.
        </div>
      )}

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-2xl text-sm">
          {error}
        </div>
      )}

      {messages.length === 0 ? (
        <div className="bg-surface rounded-2xl border border-border p-12 text-center text-body">
          No contact messages found yet.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <article key={msg.id} className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                <div>
                  <h2 className="text-lg font-bold text-heading">{msg.name || 'Unnamed sender'}</h2>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-body mt-1">
                    {msg.email && (
                      <a href={`mailto:${msg.email}`} className="inline-flex items-center gap-1.5 text-primary hover:underline font-medium">
                        <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                        {msg.email}
                      </a>
                    )}
                    {msg.company && <span>• {msg.company}</span>}
                  </div>
                </div>
                <span className="text-xs font-medium text-body bg-surface-secondary px-3 py-1 rounded-full border border-border">
                  {msg.createdAt?.toDate ? msg.createdAt.toDate().toLocaleDateString() : 'N/A'}
                </span>
              </div>
              {msg.subject && (
                <div className="text-sm font-semibold text-heading mb-2">
                  Topic: {msg.subject}
                </div>
              )}
              <p className="text-sm text-body leading-relaxed whitespace-pre-line">
                {msg.message || 'No message body provided.'}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
