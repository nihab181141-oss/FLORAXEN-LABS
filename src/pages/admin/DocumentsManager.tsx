import { useEffect, useState } from 'react';
import { FolderOpen, Plus, ExternalLink, Trash2, Upload } from 'lucide-react';
import { auth } from '@/lib/firebase';
import {
  createPortalDocument,
  deletePortalDocument,
  subscribeAllDocuments,
  subscribeEmployees,
  uploadPortalDocumentFile,
  writePortalAuditLog,
} from '@/lib/portalService';
import { formatShortDate, makeSafeId } from '@/lib/portalFinance';
import type { DocumentCategory, EmployeeRecord, PortalDocumentRecord } from '@/types/portal';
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

const DOC_CATEGORIES: DocumentCategory[] = ['Policy', 'Contract', 'Guideline', 'Training', 'Offer Letter', 'Other'];

export default function DocumentsManager() {
  const [docs, setDocs] = useState<PortalDocumentRecord[]>([]);
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('Policy');
  const [visibility, setVisibility] = useState<'all' | 'employee'>('all');
  const [employeeId, setEmployeeId] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [fileObj, setFileObj] = useState<File | null>(null);
  const [description, setDescription] = useState('');

  useEffect(() => {
    const u1 = subscribeAllDocuments(setDocs);
    const u2 = subscribeEmployees(setEmployees);
    return () => {
      u1();
      u2();
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const adminUser = auth?.currentUser;
    if (!adminUser?.email) return;
    if (visibility === 'employee' && !employeeId) {
      setNotice({ type: 'error', message: 'Please select an employee for a private document.' });
      return;
    }
    if (!fileObj && !fileUrl.trim().startsWith('https://')) {
      setNotice({ type: 'error', message: 'Upload a file or provide a valid https:// document URL.' });
      return;
    }

    setSaving(true);
    try {
      const id = makeSafeId('doc');
      let resolvedUrl = fileUrl.trim();
      let storagePath = '';
      let fileType = '';
      let sizeBytes = 0;

      if (fileObj) {
        try {
          const uploaded = await uploadPortalDocumentFile(fileObj, visibility, id, employeeId || undefined);
          resolvedUrl = uploaded.url;
          storagePath = uploaded.storagePath;
          fileType = fileObj.type;
          sizeBytes = fileObj.size;
        } catch (storageErr) {
          setNotice({
            type: 'error',
            message:
              'Storage upload failed (deploy storage.rules via Firebase CLI/Console to enable direct file uploads, or paste an https:// document link instead).',
          });
          console.error('Storage upload error:', storageErr);
          setSaving(false);
          return;
        }
      }

      await createPortalDocument({
        id,
        title: title.trim(),
        category,
        visibility,
        employeeId: visibility === 'employee' ? employeeId : undefined,
        fileUrl: resolvedUrl,
        storagePath: storagePath || undefined,
        fileType: fileType || undefined,
        sizeBytes: sizeBytes || undefined,
        description: description.trim() || undefined,
        uploadedBy: adminUser.email.toLowerCase(),
      });

      await writePortalAuditLog({
        actorId: adminUser.uid,
        actorEmail: adminUser.email,
        actorRole: 'admin',
        action: 'document_uploaded',
        entityType: 'document',
        entityId: id,
        summary: `Shared document "${title.trim()}" (${visibility === 'all' ? 'All Employees' : 'Private Employee'}).`,
      });

      setOpen(false);
      setTitle('');
      setFileUrl('');
      setFileObj(null);
      setDescription('');
      setNotice({ type: 'success', message: 'Document published successfully.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to save document.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Authorized Library"
        title="Company"
        accent="documents"
        subtitle="Share company policies, contracts, offer letters, guidelines, and training materials with controlled access."
        actions={
          <button type="button" onClick={() => setOpen(true)} className={BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            <span>Add Document</span>
          </button>
        }
      />

      {notice && <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
        {docs.length === 0 ? (
          <EmptyState
            icon={<FolderOpen className="w-6 h-6" />}
            title="No documents shared yet"
            description="Upload company-wide policies or private employee contracts to make them available in employee portals."
            action={<button type="button" onClick={() => setOpen(true)} className={BTN_PRIMARY}><Plus className="w-4 h-4" /><span>Add First Document</span></button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F9FD] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="text-left px-5 py-3">Title</th>
                  <th className="text-left px-4 py-3">Category</th>
                  <th className="text-left px-4 py-3">Audience</th>
                  <th className="text-left px-4 py-3">Added</th>
                  <th className="text-right px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {docs.map((d) => {
                  const targetEmp = d.employeeId ? employees.find((e) => e.id === d.employeeId) : null;
                  return (
                    <tr key={d.id} className="hover:bg-[#F4F9FD]/60">
                      <td className="px-5 py-3">
                        <p className="font-bold text-heading">{d.title}</p>
                        {d.description && <p className="text-xs text-slate-500 truncate max-w-md">{d.description}</p>}
                      </td>
                      <td className="px-4 py-3"><StatusTag label={d.category} /></td>
                      <td className="px-4 py-3 text-xs font-semibold text-body">
                        {d.visibility === 'all' ? 'All Employees' : targetEmp?.fullName || 'Private Employee'}
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-slate-500">{formatShortDate(d.createdAt)}</td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-1.5">
                          <a
                            href={d.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg text-[#0284C7] hover:bg-[#E0F2FE]"
                            title="Open Document"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => void deletePortalDocument(d.id)}
                            className="p-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <PortalModal open={open} onClose={() => setOpen(false)} title="Add Portal Document" size="md">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>Document Title *</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as DocumentCategory)} className={INPUT_CLASS}>
                {DOC_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Visibility</label>
              <select value={visibility} onChange={(e) => setVisibility(e.target.value as 'all' | 'employee')} className={INPUT_CLASS}>
                <option value="all">All Employees</option>
                <option value="employee">Specific Employee</option>
              </select>
            </div>
          </div>
          {visibility === 'employee' && (
            <div>
              <label className={LABEL_CLASS}>Select Employee *</label>
              <select required value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className={INPUT_CLASS}>
                <option value="">Choose employee...</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.fullName} ({e.employeeCode})</option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className={LABEL_CLASS}>External HTTPS Document Link (Google Drive / PDF URL)</label>
            <input
              type="url"
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
              className={INPUT_CLASS}
              placeholder="https://..."
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Or Upload File (requires deployed storage.rules, max 10MB)</label>
            <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-slate-300 bg-[#F4F9FD] text-xs font-bold text-slate-600 cursor-pointer hover:border-[#0284C7]">
              <Upload className="w-4 h-4 text-[#0284C7]" />
              <span>{fileObj ? fileObj.name : 'Choose PDF, Image, or Office Document'}</span>
              <input
                type="file"
                className="sr-only"
                accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xlsx,.pptx,.txt"
                onChange={(e) => setFileObj(e.target.files?.[0] || null)}
              />
            </label>
          </div>
          <div>
            <label className={LABEL_CLASS}>Description</label>
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" disabled={saving} className={BTN_PRIMARY}>{saving ? 'Saving...' : 'Publish Document'}</button>
          </div>
        </form>
      </PortalModal>
    </div>
  );
}
