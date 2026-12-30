import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, deleteDoc, doc, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { buildWhatsAppUrl } from '@/config/contact';
import { buildSafeMailtoHref, sanitizeEmailAddress } from '@/lib/sanitize';
import { Loader2, Mail, MessageSquare, MessageCircle, Search, Trash2, AlertCircle } from 'lucide-react';

interface ContactMessageRecord {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  inquiryType?: string;
  interest?: string;
  budgetRange?: string;
  subject?: string;
  message?: string;
  sourcePage?: string;
  createdAt?: { toDate?: () => Date };
}

type TypeFilter =
  | 'all'
  | 'contact'
  | 'quote'
  | 'logo-branding'
  | 'social-media'
  | 'ai-automation'
  | 'web-development';

export default function Messages() {
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [loading, setLoading] = useState(Boolean(db));
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((msg) => {
      if (typeFilter === 'quote' && msg.inquiryType !== 'quote') return false;
      if (
        typeFilter === 'contact' &&
        msg.inquiryType &&
        msg.inquiryType !== 'contact'
      ) {
        return false;
      }
      if (
        (typeFilter === 'logo-branding' ||
          typeFilter === 'social-media' ||
          typeFilter === 'ai-automation' ||
          typeFilter === 'web-development') &&
        msg.inquiryType !== typeFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        (msg.name || '').toLowerCase().includes(q) ||
        (msg.email || '').toLowerCase().includes(q) ||
        (msg.company || '').toLowerCase().includes(q) ||
        (msg.message || '').toLowerCase().includes(q) ||
        (msg.interest || '').toLowerCase().includes(q)
      );
    });
  }, [messages, searchQuery, typeFilter]);

  const handleDelete = async (id: string) => {
    if (!db) return;
    setError('');
    setDeletingId(id);
    try {
      await deleteDoc(doc(db, 'contact_messages', id));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete contact message.');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#0284C7]" aria-label="Loading messages" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-[#F4F9FD] border border-sky-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium text-slate-700">
          <strong className="text-[#075985]">Legacy CMS Bridge:</strong> Manage direct Gmail SMTP replies and persistent thread history inside Business &amp; CRM.
        </p>
        <Link to="/admin/crm/conversations" className="text-xs font-bold text-[#0284C7] hover:underline whitespace-nowrap">
          Open Client Conversations →
        </Link>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-sans text-2xl sm:text-[28px] font-extrabold text-slate-900 leading-tight tracking-[-0.025em]">
            Site <span className="text-[#0284C7]">Messages</span>
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">
            Inbound inquiries, service briefs, and custom project quote requests submitted on the website.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 text-heading text-xs font-bold tabular-nums">
          <MessageSquare className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
          <span>{messages.length} total messages</span>
        </span>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-2xl text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search messages by name, email, or keyword..."
            aria-label="Search messages"
            className="w-full pl-10 pr-4 py-2.5 rounded-full border border-slate-200 bg-white text-sm text-heading outline-none focus:ring-2 focus:ring-[#0284C7]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-white border border-slate-200" role="group" aria-label="Filter messages">
          {([
            { id: 'all', label: 'All' },
            { id: 'logo-branding', label: 'Logo' },
            { id: 'social-media', label: 'Social' },
            { id: 'ai-automation', label: 'AI Auto' },
            { id: 'web-development', label: 'Web Dev' },
            { id: 'contact', label: 'Contact' },
            { id: 'quote', label: 'Quotes' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTypeFilter(tab.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                typeFilter === tab.id ? 'bg-[#0284C7] text-white' : 'text-body hover:text-heading'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredMessages.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center text-body">
          <MessageSquare className="w-9 h-9 text-[#0284C7]/40 mx-auto mb-2" aria-hidden="true" />
          <p className="font-bold text-heading">No matching messages found</p>
          <p className="text-xs text-slate-500 mt-1">Inbound inquiries from Contact and Quote forms appear here automatically.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredMessages.map((msg) => (
            <article key={msg.id} className="bento-tile bg-white p-6 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-krisha text-2xl text-heading tracking-wide leading-tight">
                    {msg.name || 'Unnamed sender'}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
                    {sanitizeEmailAddress(msg.email) ? (
                      <a href={buildSafeMailtoHref(msg.email)} className="inline-flex items-center gap-1 text-[#0284C7] hover:underline font-bold">
                        <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{msg.email}</span>
                      </a>
                    ) : msg.email ? (
                      <span className="inline-flex items-center gap-1 text-slate-600 font-semibold">
                        <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{msg.email}</span>
                      </span>
                    ) : null}
                    {msg.phone && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-heading tabular-nums">{msg.phone}</span>
                      </>
                    )}
                    {msg.company && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{msg.company}</span>
                      </>
                    )}
                    {msg.inquiryType && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-[#075985] uppercase">{msg.inquiryType}</span>
                      </>
                    )}
                  </div>
                </div>

                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  {msg.createdAt?.toDate ? msg.createdAt.toDate().toLocaleString() : 'Recent'}
                </span>
              </div>

              {(msg.subject || msg.interest || msg.budgetRange) && (
                <div className="p-3 rounded-2xl bg-[#F4F9FD] text-xs font-semibold text-heading flex flex-wrap items-center gap-x-4 gap-y-1">
                  {msg.subject && <span>Topic: {msg.subject}</span>}
                  {msg.interest && <span>Service: {msg.interest}</span>}
                  {msg.budgetRange && <span>Budget: {msg.budgetRange}</span>}
                </div>
              )}

              <p className="text-sm text-body leading-relaxed whitespace-pre-line">
                {msg.message || 'No message body provided.'}
              </p>

              <div className="pt-3 border-t border-slate-200/75 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {sanitizeEmailAddress(msg.email) && (
                    <a
                      href={buildSafeMailtoHref(msg.email, 'Re: Your inquiry with Floraxen Labs')}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0284C7] text-white text-xs font-bold"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Reply Email</span>
                    </a>
                  )}
                  <a
                    href={buildWhatsAppUrl(
                      `Hello ${msg.name || 'there'}, thank you for messaging Floraxen Labs!`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#CEFB3D] text-heading text-xs font-extrabold"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#075985]" />
                    <span>Reply WhatsApp</span>
                  </a>
                </div>

                {confirmDeleteId === msg.id ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={deletingId === msg.id}
                      onClick={() => void handleDelete(msg.id)}
                      className="px-3.5 py-1.5 rounded-full bg-red-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1.5 rounded-full border border-slate-200 text-xs text-body cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(msg.id)}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
