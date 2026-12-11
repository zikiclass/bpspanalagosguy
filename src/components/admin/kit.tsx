'use client';
import { useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ImagePlus, Loader2, Trash2, X } from 'lucide-react';
import { uploadImage } from '@/lib/api';
import { useSite } from '@/components/SiteProvider';

export function PageTitle({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div><h1 className="text-4xl" data-testid="admin-page-title">{title}</h1>{sub && <p className="mt-1 text-sm text-muted">{sub}</p>}</div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide = false, testid }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean; testid?: string }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-charcoal/50 p-4 backdrop-blur-sm md:p-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={e => e.target === e.currentTarget && onClose()}>
          <motion.div role="dialog" aria-modal data-testid={testid} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }}
            className={`w-full ${wide ? 'max-w-4xl' : 'max-w-lg'} rounded-2xl border border-line/10 bg-surface shadow-lift`}>
            <div className="flex items-center justify-between border-b border-line/10 px-6 py-4">
              <h2 className="text-2xl">{title}</h2>
              <button onClick={onClose} aria-label="Close" data-testid="modal-close-btn" className="grid h-9 w-9 place-items-center rounded-full hover:bg-soft"><X className="h-4 w-4" /></button>
            </div>
            <div className="p-6">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Confirm({ open, onClose, onConfirm, text, busy }: { open: boolean; onClose: () => void; onConfirm: () => void; text: string; busy?: boolean }) {
  return (
    <Modal open={open} onClose={onClose} title="Please confirm" testid="confirm-dialog">
      <p className="text-muted">{text}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button onClick={onClose} className="btn-outline py-2.5" data-testid="confirm-cancel-btn">Cancel</button>
        <button onClick={onConfirm} disabled={busy} className="btn bg-red-700 py-2.5 text-white hover:bg-red-800" data-testid="confirm-ok-btn">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Delete'}</button>
      </div>
    </Modal>
  );
}

export function F({ label, children, hint, className = '' }: { label: string; children: ReactNode; hint?: string; className?: string }) {
  return <label className={`block ${className}`}><span className="label">{label}</span>{children}{hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}</label>;
}

export function Toggle({ checked, onChange, label, testid, disabled }: { checked: boolean; onChange: (v: boolean) => void; label?: string; testid?: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled} data-testid={testid} onClick={() => onChange(!checked)} className="inline-flex items-center gap-3 text-sm disabled:opacity-50">
      <span className={`relative h-6 w-11 rounded-full transition-colors ${checked ? 'bg-emerald' : 'bg-line/20'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[left] ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </span>{label}
    </button>
  );
}

export function ImageField({ value, onChange, label = 'Image', testid = 'image-field' }: { value: string | null; onChange: (url: string) => void; label?: string; testid?: string }) {
  const { toast } = useSite();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const pick = async (f?: File) => {
    if (!f) return; setBusy(true);
    try { onChange(await uploadImage(f)); toast('Image uploaded'); } catch (e: any) { toast(e.message, 'err'); } finally { setBusy(false); if (ref.current) ref.current.value = ''; }
  };
  return (
    <div data-testid={testid}>
      <span className="label">{label}</span>
      <div className="flex gap-3">
        <div className="grid h-24 w-32 shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-line/20 bg-soft">
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <ImagePlus className="h-6 w-6 text-muted" />}
        </div>
        <div className="flex-1 space-y-2">
          <input className="input py-2 text-xs" placeholder="https://… or upload" value={value || ''} onChange={e => onChange(e.target.value)} data-testid={`${testid}-url`} />
          <div className="flex gap-2">
            <button type="button" onClick={() => ref.current?.click()} disabled={busy} className="btn-outline py-1.5 text-xs" data-testid={`${testid}-upload-btn`}>{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}Upload</button>
            {value && <button type="button" onClick={() => onChange('')} className="btn py-1.5 text-xs text-red-600 hover:bg-soft"><Trash2 className="h-3.5 w-3.5" />Remove</button>}
          </div>
          <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/x-icon" className="hidden" onChange={e => pick(e.target.files?.[0])} data-testid={`${testid}-file-input`} />
        </div>
      </div>
    </div>
  );
}

export const STATUS_LABEL: Record<string, string> = { new: 'New', pending: 'Pending', contacted: 'Contacted', quotation_sent: 'Quotation Sent', negotiation: 'Negotiation', completed: 'Completed', cancelled: 'Cancelled' };
const STATUS_CLS: Record<string, string> = {
  new: 'bg-accent/20 text-bronze', pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-300', contacted: 'bg-sky-500/15 text-sky-700 dark:text-sky-300', quotation_sent: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
  negotiation: 'bg-purple-500/15 text-purple-700 dark:text-purple-300', completed: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300', cancelled: 'bg-red-500/15 text-red-700 dark:text-red-300',
};
export function StatusBadge({ s }: { s: string }) {
  return <span data-testid="status-badge" className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold ${STATUS_CLS[s] || ''}`}>{STATUS_LABEL[s] || s}</span>;
}

export const Th = ({ children, className = '' }: { children?: ReactNode; className?: string }) => <th className={`px-4 py-3 text-start text-[11px] font-semibold uppercase tracking-wider text-muted ${className}`}>{children}</th>;
export const Td = ({ children, className = '' }: { children?: ReactNode; className?: string }) => <td className={`px-4 py-3 align-middle ${className}`}>{children}</td>;
export const fmtDate = (s?: string | null) => (s ? new Date(s.replace(' ', 'T')).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '—');
export const LANGS_ADMIN = ['en', 'es', 'fr', 'de', 'pt', 'it', 'nl', 'ar', 'zh', 'ru'];
