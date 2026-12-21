import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import type { User } from 'firebase/auth';
import {
  KeyRound,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  UserX,
} from 'lucide-react';
import type { AffiliateAccountStatus, AffiliateRecord } from '@/types/affiliate';
import {
  subscribeAllAffiliateReferrals,
  subscribeAllAffiliates,
  updateAffiliateAccountStatus,
  updateAffiliateAdminDetails,
} from '@/lib/affiliateService';
import { sendEmployeePasswordReset } from '@/lib/portalAuth';
import { formatShortDate } from '@/lib/portalFinance';
import {
  BTN_DANGER,
  BTN_OUTLINE,
  BTN_PRIMARY,
  EmptyState,
  INPUT_CLASS,
  LABEL_CLASS,
  PortalModal,
  PortalNotice,
  PortalPageHeader,
  StatusTag,
} from '@/components/portal/PortalUi';

export default function AffiliateAccountsAdmin() {
  const { user } = useOutletContext<{ user: User }>();
  const [affiliates, setAffiliates] = useState<AffiliateRecord[]>([]);
  const [referralCounts, setReferralCounts] = useState<Record<string, number>>({});
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AffiliateAccountStatus>('ALL');
  const [selected, setSelected] = useState<AffiliateRecord | null>(null);
  const [editBkash, setEditBkash] = useState('');
  const [editWhatsapp, setEditWhatsapp] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const u1 = subscribeAllAffiliates(setAffiliates);
    const u2 = subscribeAllAffiliateReferrals((refs) => {
      const counts: Record<string, number> = {};
      for (const r of refs) counts[r.affiliateUid] = (counts[r.affiliateUid] || 0) + 1;
      setReferralCounts(counts);
    });
    return () => {
      u1();
      u2();
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return affiliates.filter((a) => {
      if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.fullName.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.affiliateCode.toLowerCase().includes(q) ||
        a.bkashNumber.toLowerCase().includes(q) ||
        a.country.toLowerCase().includes(q)
      );
    });
  }, [affiliates, search, statusFilter]);

  const adminActor = { uid: user.uid, email: user.email || 'admin' };

  const openProfile = (aff: AffiliateRecord) => {
    setSelected(aff);
    setEditBkash(aff.bkashNumber);
    setEditWhatsapp(aff.whatsapp);
    setEditNotes(aff.notes || '');
  };

  const handleStatusChange = async (aff: AffiliateRecord, nextStatus: AffiliateAccountStatus) => {
    setBusy(true);
    setNotice(null);
    try {
      await updateAffiliateAccountStatus(aff, nextStatus, adminActor);
      setNotice({
        type: 'success',
        message: `${aff.fullName} (${aff.affiliateCode}) is now "${nextStatus}". Historical records remain preserved.`,
      });
      if (selected?.id === aff.id) {
        setSelected({ ...aff, status: nextStatus });
      }
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Status update failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setBusy(true);
    setNotice(null);
    try {
      await updateAffiliateAdminDetails(
        selected,
        { bkashNumber: editBkash, whatsapp: editWhatsapp, notes: editNotes },
        adminActor
      );
      setSelected({ ...selected, bkashNumber: editBkash, whatsapp: editWhatsapp, notes: editNotes });
      setNotice({ type: 'success', message: `Saved updated details for ${selected.affiliateCode}.` });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Update failed.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSendResetEmail = async (aff: AffiliateRecord) => {
    setBusy(true);
    setNotice(null);
    try {
      const res = await sendEmployeePasswordReset(aff.email);
      if (res.ok) {
        setNotice({
          type: 'success',
          message: `Admin-initiated password recovery email sent to ${aff.email}.`,
        });
      } else {
        setNotice({ type: 'error', message: res.error || 'Could not send reset email.' });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PortalPageHeader
        eyebrow="Global Partner Directory"
        title="Affiliate"
        accent="accounts"
        subtitle="Manage registered affiliates, verify bKash numbers, trigger assisted password recovery, or suspend/soft-remove accounts without deleting financial history."
      />

      {notice && (
        <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, FLX ID, Gmail, bKash, or country..."
            className={`${INPUT_CLASS} pl-10`}
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'active', 'suspended', 'removed'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-2 rounded-xl text-xs font-bold capitalize border cursor-pointer transition-colors ${
                statusFilter === st
                  ? 'bg-[#075985] text-[#CEFB3D] border-[#075985]'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-[#0284C7]'
              }`}
            >
              {st === 'ALL' ? 'All' : st}
            </button>
          ))}
        </div>
      </div>

      <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Users className="w-5 h-5" />}
            title="No affiliates found"
            description="Registered partners from /affiliate/register appear here instantly."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm min-w-[780px]">
              <thead className="bg-[#F4F9FD] text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Partner</th>
                  <th className="px-4 py-3">ID &amp; Country</th>
                  <th className="px-4 py-3">bKash / Payout</th>
                  <th className="px-4 py-3">Referrals</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((aff) => (
                  <tr key={aff.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-heading">{aff.fullName}</p>
                      <p className="text-xs text-slate-500">{aff.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-xs font-bold text-[#0284C7]">{aff.affiliateCode}</p>
                      <p className="text-xs text-slate-500">{aff.country}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-xs font-bold text-heading">{aff.bkashNumber}</p>
                      {aff.altPaymentMethod && (
                        <p className="text-[11px] text-slate-500">{aff.altPaymentMethod}</p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-extrabold tabular-nums text-heading">
                      {referralCounts[aff.id] || 0}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusTag label={aff.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openProfile(aff)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#0284C7] text-xs font-bold text-heading cursor-pointer"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <PortalModal
        open={Boolean(selected)}
        title={selected ? `${selected.fullName} (${selected.affiliateCode})` : ''}
        subtitle={selected ? `Joined ${formatShortDate(selected.createdAt)} · ${selected.email}` : ''}
        onClose={() => setSelected(null)}
        size="lg"
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#F4F9FD] rounded-2xl p-4 border border-slate-200/80">
              <div>
                <p className="text-slate-500 font-bold uppercase">Country</p>
                <p className="font-bold text-heading mt-0.5">{selected.country}</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase">Status</p>
                <div className="mt-0.5"><StatusTag label={selected.status} /></div>
              </div>
              <div className="sm:col-span-2">
                <p className="text-slate-500 font-bold uppercase">Facebook Profile</p>
                <p className="font-semibold text-[#0284C7] break-all mt-0.5">{selected.facebookUrl}</p>
              </div>
              {selected.altPaymentMethod && (
                <div className="sm:col-span-2">
                  <p className="text-slate-500 font-bold uppercase">Alternative Payout</p>
                  <p className="font-semibold text-heading mt-0.5">
                    {selected.altPaymentMethod} — {selected.altPaymentAccount || '—'}
                  </p>
                </div>
              )}
              {selected.clientPlan && (
                <div className="sm:col-span-2">
                  <p className="text-slate-500 font-bold uppercase">Client Plan</p>
                  <p className="text-slate-700 mt-0.5">{selected.clientPlan}</p>
                </div>
              )}
            </div>

            <form onSubmit={handleSaveDetails} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>bKash Account Number</label>
                  <input
                    type="text"
                    value={editBkash}
                    onChange={(e) => setEditBkash(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>WhatsApp Number</label>
                  <input
                    type="text"
                    value={editWhatsapp}
                    onChange={(e) => setEditWhatsapp(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>Admin Notes</label>
                  <textarea
                    rows={2}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="submit" disabled={busy} className={BTN_PRIMARY}>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Save Details</span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleSendResetEmail(selected)}
                  className={BTN_OUTLINE}
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Send Password Recovery Email</span>
                </button>
              </div>
            </form>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
              {selected.status !== 'active' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleStatusChange(selected, 'active')}
                  className={BTN_PRIMARY}
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Reactivate Account</span>
                </button>
              )}
              {selected.status === 'active' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleStatusChange(selected, 'suspended')}
                  className={BTN_OUTLINE}
                >
                  <UserX className="w-4 h-4 text-amber-600" />
                  <span>Suspend</span>
                </button>
              )}
              {selected.status !== 'removed' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleStatusChange(selected, 'removed')}
                  className={BTN_DANGER}
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Soft-Remove (Keep Ledger)</span>
                </button>
              )}
            </div>
          </div>
        )}
      </PortalModal>
    </div>
  );
}
