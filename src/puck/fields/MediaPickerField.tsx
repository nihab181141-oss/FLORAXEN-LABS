import { useState } from 'react';
import type { CustomFieldRender } from '@puckeditor/core';
import { Image as ImageIcon, UploadCloud, Trash2 } from 'lucide-react';
import { MediaPickerModal } from '@/pages/admin/MediaManager';
import { sanitizeUrl } from '@/lib/sanitize';

export const MediaPickerFieldRender: CustomFieldRender<string> = ({
  field,
  name,
  value,
  onChange,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const safePreview = sanitizeUrl(value, '');

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-700">
        {field.label || name}
      </label>

      {safePreview ? (
        <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50 aspect-[16/9]">
          <img
            src={safePreview}
            alt="Selected asset preview"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => onChange('')}
            title="Remove image"
            className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/75 text-white hover:bg-red-600 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 py-5 px-3 text-center">
          <ImageIcon className="w-5 h-5 text-slate-400 mx-auto mb-1" />
          <p className="text-[11px] text-slate-500">No image selected</p>
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <UploadCloud className="w-3.5 h-3.5" />
          Choose / Upload
        </button>
      </div>

      <input
        type="url"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://... or /images/..."
        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 bg-white outline-none focus:border-[#0284C7]"
      />

      <MediaPickerModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSelect={(asset) => onChange(asset.url)}
      />
    </div>
  );
};
