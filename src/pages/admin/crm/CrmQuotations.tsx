import { useEffect, useState } from 'react';
import { FileSpreadsheet, Plus, Download, Trash2 } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  deleteCrmQuotation,
  saveCrmQuotation,
  subscribeCrmQuotations,
} from '@/lib/crmService';
import { formatMoney } from '@/lib/portalFinance';
import type { CrmQuotationItem, CrmQuotationRecord, CrmQuotationStatus } from '@/types/crm';
import type { PortalCurrency } from '@/types/portal';
import {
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

function exportQuotePdf(q: CrmQuotationRecord) {
  const doc = new jsPDF();
  doc.setFontSize(20);
  doc.setTextColor(7, 89, 133);
  doc.text('FLORAXEN LABS', 14, 20);
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(`Quotation: ${q.quoteNumber}`, 14, 28);
  doc.text(`Valid Until: ${q.validUntil}`, 14, 34);
  doc.text(`Prepared For: ${q.clientName}${q.company ? ` (${q.company})` : ''}`, 14, 42);
  doc.text(`Email: ${q.clientEmail}`, 14, 48);
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(q.title, 14, 60);

  autoTable(doc, {
    startY: 66,
    head: [['Description', 'Qty', 'Unit Price', 'Line Total']],
    body: q.items.map((it) => [
      it.description,
      String(it.quantity),
      formatMoney(it.unitPrice, q.currency),
      formatMoney(it.quantity * it.unitPrice, q.currency),
    ]),
    styles: { fontSize: 10 },
    headStyles: { fillColor: [2, 132, 199] },
  });

  const lastY = (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 120;
  doc.setFontSize(10);
  doc.text(`Subtotal: ${formatMoney(q.subtotal, q.currency)}`, 140, lastY + 12);
  doc.text(`Discount: ${formatMoney(q.discount, q.currency)}`, 140, lastY + 18);
  doc.text(`Tax: ${formatMoney(q.tax, q.currency)}`, 140, lastY + 24);
  doc.setFontSize(12);
  doc.text(`Total: ${formatMoney(q.total, q.currency)}`, 140, lastY + 32);
  if (q.notes) {
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text(q.notes.slice(0, 600), 14, lastY + 46, { maxWidth: 180 });
  }
  doc.save(`${q.quoteNumber}.pdf`);
}

export default function CrmQuotations() {
  const [quotes, setQuotes] = useState<CrmQuotationRecord[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CrmQuotationRecord | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [company, setCompany] = useState('');
  const [currency, setCurrency] = useState<PortalCurrency>('USD');
  const [validUntil, setValidUntil] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 10);
  });
  const [status, setStatus] = useState<CrmQuotationStatus>('draft');
  const [discount, setDiscount] = useState('0');
  const [tax, setTax] = useState('0');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<CrmQuotationItem[]>([
    { description: 'Core Implementation', quantity: 1, unitPrice: 1000 },
  ]);

  useEffect(() => subscribeCrmQuotations(setQuotes), []);

  const subtotal = items.reduce((s, i) => s + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0), 0);
  const computedTotal = Math.max(0, subtotal - (Number(discount) || 0) + (Number(tax) || 0));

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setClientName('');
    setClientEmail('');
    setCompany('');
    setCurrency('USD');
    setStatus('draft');
    setDiscount('0');
    setTax('0');
    setNotes('');
    setItems([{ description: 'Core Implementation', quantity: 1, unitPrice: 1000 }]);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveCrmQuotation({
        id: editing?.id,
        quoteNumber: editing?.quoteNumber || `FLX-QT-${String(quotes.length + 1).padStart(3, '0')}`,
        title,
        clientName,
        clientEmail,
        company,
        currency,
        items,
        subtotal,
        discount: Number(discount) || 0,
        tax: Number(tax) || 0,
        total: computedTotal,
        validUntil,
        status,
        notes,
      });
      setModalOpen(false);
      setNotice({ type: 'success', message: 'Quotation saved successfully.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to save quote.' });
    }
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Business & CRM"
        title="Quotations &"
        accent="Proposals"
        subtitle="Create itemized client proposals, track acceptance status, and export branded PDFs."
        actions={
          <button type="button" onClick={openNew} className={BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            <span>New Quotation</span>
          </button>
        }
      />

      {notice && (
        <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />
      )}

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {quotes.length === 0 ? (
          <EmptyState
            icon={<FileSpreadsheet className="w-6 h-6" />}
            title="No quotations created yet"
            description="Build your first itemized proposal and export it directly as a Floraxen Labs PDF."
            action={
              <button type="button" onClick={openNew} className={BTN_PRIMARY}>
                Create First Quotation
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                <tr>
                  <th className="px-4 py-3">Quote #</th>
                  <th className="px-4 py-3">Title & Client</th>
                  <th className="px-4 py-3">Valid Until</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {quotes.map((q) => (
                  <tr key={q.id} className="hover:bg-[#F4F9FD] h-[44px]">
                    <td className="px-4 py-2 font-mono font-semibold text-slate-700">{q.quoteNumber}</td>
                    <td className="px-4 py-2">
                      <div className="font-semibold text-slate-900">{q.title}</div>
                      <div className="text-[11px] text-slate-500">{q.clientName} · {q.clientEmail}</div>
                    </td>
                    <td className="px-4 py-2 tabular-nums text-slate-600">{q.validUntil}</td>
                    <td className="px-4 py-2"><StatusTag label={q.status} /></td>
                    <td className="px-4 py-2 text-right font-bold tabular-nums text-slate-900">
                      {formatMoney(q.total, q.currency)}
                    </td>
                    <td className="px-4 py-2 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => exportQuotePdf(q)}
                          className="p-1.5 rounded-lg border border-slate-200 bg-white hover:border-[#0284C7] text-[#0284C7] cursor-pointer"
                          title="Download PDF"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteCrmQuotation(q.id)}
                          className="p-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <PortalModal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Quotation" size="xl">
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>Proposal Title *</label>
              <input required value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as CrmQuotationStatus)} className={INPUT_CLASS}>
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="viewed">Viewed</option>
                <option value="accepted">Accepted</option>
                <option value="declined">Declined</option>
                <option value="expired">Expired</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Client Name *</label>
              <input required value={clientName} onChange={(e) => setClientName(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Client Email *</label>
              <input required type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Currency</label>
              <select value={currency} onChange={(e) => setCurrency(e.target.value as PortalCurrency)} className={INPUT_CLASS}>
                <option value="USD">USD ($)</option>
                <option value="BDT">BDT (৳)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Valid Until</label>
              <input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className={INPUT_CLASS} />
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Line Items</span>
              <button
                type="button"
                onClick={() => setItems((prev) => [...prev, { description: '', quantity: 1, unitPrice: 0 }])}
                className="text-xs font-semibold text-[#0284C7] hover:underline cursor-pointer"
              >
                + Add Item
              </button>
            </div>
            {items.map((it, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  required
                  placeholder="Deliverable description"
                  value={it.description}
                  onChange={(e) =>
                    setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, description: e.target.value } : r)))
                  }
                  className={`${INPUT_CLASS} col-span-6`}
                />
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={it.quantity}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, quantity: Number(e.target.value) || 0 } : r))
                    )
                  }
                  className={`${INPUT_CLASS} col-span-2 tabular-nums`}
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={it.unitPrice}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, unitPrice: Number(e.target.value) || 0 } : r))
                    )
                  }
                  className={`${INPUT_CLASS} col-span-3 tabular-nums`}
                />
                <button
                  type="button"
                  onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                  disabled={items.length <= 1}
                  className="col-span-1 text-red-600 disabled:opacity-30 cursor-pointer flex justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F4F9FD] border border-slate-200 rounded-xl p-3">
            <div>
              <label className={LABEL_CLASS}>Discount</label>
              <input type="number" min="0" step="0.01" value={discount} onChange={(e) => setDiscount(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Tax</label>
              <input type="number" min="0" step="0.01" value={tax} onChange={(e) => setTax(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div className="flex flex-col justify-end text-right">
              <span className="text-[11px] font-semibold text-slate-500">Grand Total</span>
              <span className="text-xl font-extrabold tabular-nums text-[#075985]">
                {formatMoney(computedTotal, currency)}
              </span>
            </div>
          </div>

          <div>
            <label className={LABEL_CLASS}>Terms / Notes</label>
            <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className={INPUT_CLASS} />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>Save Quotation</button>
          </div>
        </form>
      </PortalModal>
    </div>
  );
}
