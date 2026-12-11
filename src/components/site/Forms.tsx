'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { useSite } from '@/components/SiteProvider';
import { api } from '@/lib/api';
import { Spinner } from '@/components/ui';
import type { Product } from '@/lib/types';

const UNITS = ['MT', 'Tonne', 'KG', 'Litre', 'Container (20ft)', 'Container (40ft)'];
const INCOTERMS = ['EXW', 'FCA', 'FOB', 'CFR', 'CIF', 'DAP', 'DDP', 'Other'];
interface Row { product_id: string; quantity: string; unit: string }

function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return <label className="block"><span className="label">{label}{required && <span className="text-bronze"> *</span>}</span>{children}</label>;
}

function Success({ reference }: { reference: string }) {
  const { t } = useSite();
  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} data-testid="form-success" className="card p-10 text-center">
      <CheckCircle2 className="mx-auto h-14 w-14 text-accent" />
      <h3 className="mt-6 text-3xl">{t('f.success_t')}</h3>
      <p className="mt-3 text-muted">{t('f.success_d')} <strong data-testid="inquiry-reference" className="text-ink">{reference}</strong>.</p>
      <p className="mx-auto mt-4 max-w-md text-sm text-muted">{t('sales.notice')}</p>
      <Link href="/products" className="btn-primary mt-8">{t('common.viewall')}</Link>
    </motion.div>
  );
}

export function QuoteForm({ presetSlug }: { presetSlug?: string }) {
  const { t, lang, inquiry, clearInquiry, toast } = useSite();
  const [products, setProducts] = useState<Product[]>([]);
  const [rows, setRows] = useState<Row[]>([{ product_id: '', quantity: '', unit: 'MT' }]);
  const [f, setF] = useState({ full_name: '', company: '', email: '', phone: '', country: '', destination: '', incoterms: '', message: '', website: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [ref, setRef] = useState('');

  useEffect(() => {
    api<{ items: Product[] }>(`/products?per_page=48&sort=name&lang=${lang}`).then(r => {
      setProducts(r.items);
      const preset = presetSlug ? r.items.find(p => p.slug === presetSlug) : null;
      const fromList = inquiry.map(i => ({ product_id: String(i.id), quantity: i.quantity || '', unit: i.unit || 'MT' }));
      if (preset && !fromList.find(x => x.product_id === String(preset.id))) fromList.unshift({ product_id: String(preset.id), quantity: '', unit: preset.unit || 'MT' });
      if (fromList.length) setRows(fromList);
    }).catch(() => {});
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const setRow = (i: number, k: keyof Row, v: string) => setRows(r => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr('');
    const items = rows.filter(r => r.product_id).map(r => ({ product_id: Number(r.product_id), quantity: r.quantity, unit: r.unit }));
    if (!items.length || !f.full_name || !f.company || !f.email || !f.country) { setErr(t('f.required')); return; }
    setBusy(true);
    try {
      const r = await api<{ reference: string }>('/inquiries', { method: 'POST', json: { ...f, items, language: lang } });
      setRef(r.reference); clearInquiry(); window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e: any) { setErr(e.message || t('f.error')); toast(e.message || t('f.error'), 'err'); } finally { setBusy(false); }
  };

  if (ref) return <Success reference={ref} />;
  return (
    <form onSubmit={submit} noValidate className="card space-y-8 p-6 md:p-10" data-testid="quote-form">
      <div className="space-y-4">
        <p className="font-serif text-2xl">{t('f.product')}</p>
        {rows.map((r, i) => (
          <div key={i} className="grid gap-3 rounded-xl bg-soft/60 p-4 md:grid-cols-[1fr_160px_170px_auto]" data-testid={`quote-item-row-${i}`}>
            <select data-testid={`quote-product-select-${i}`} className="input" value={r.product_id} onChange={e => setRow(i, 'product_id', e.target.value)} aria-label={t('f.product')}>
              <option value="">{t('f.select')}</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <input data-testid={`quote-quantity-input-${i}`} className="input" placeholder={t('f.quantity')} aria-label={t('f.quantity')} value={r.quantity} onChange={e => setRow(i, 'quantity', e.target.value)} />
            <select data-testid={`quote-unit-select-${i}`} className="input" value={r.unit} onChange={e => setRow(i, 'unit', e.target.value)} aria-label={t('f.unit')}>
              {UNITS.map(u => <option key={u}>{u}</option>)}
            </select>
            <button type="button" onClick={() => setRows(rs => (rs.length > 1 ? rs.filter((_, j) => j !== i) : rs))} aria-label={t('inq.remove')} className="grid h-11 w-11 place-items-center rounded-xl text-muted transition-colors hover:bg-surface hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        <button type="button" data-testid="quote-add-product-btn" onClick={() => setRows(r => [...r, { product_id: '', quantity: '', unit: 'MT' }])} className="btn-outline py-2 text-xs"><Plus className="h-4 w-4" />{t('f.addproduct')}</button>
      </div>
      <div className="divider" />
      <div className="grid gap-5 md:grid-cols-2">
        <Field label={t('f.name')} required><input data-testid="quote-name-input" className="input" value={f.full_name} onChange={set('full_name')} autoComplete="name" /></Field>
        <Field label={t('f.company')} required><input data-testid="quote-company-input" className="input" value={f.company} onChange={set('company')} autoComplete="organization" /></Field>
        <Field label={t('f.email')} required><input data-testid="quote-email-input" type="email" className="input" value={f.email} onChange={set('email')} autoComplete="email" /></Field>
        <Field label={t('f.phone')}><input data-testid="quote-phone-input" className="input" value={f.phone} onChange={set('phone')} autoComplete="tel" /></Field>
        <Field label={t('f.country')} required><input data-testid="quote-country-input" className="input" value={f.country} onChange={set('country')} autoComplete="country-name" /></Field>
        <Field label={t('f.incoterms')}>
          <select data-testid="quote-incoterms-select" className="input" value={f.incoterms} onChange={set('incoterms')}><option value="">{t('f.select')}</option>{INCOTERMS.map(x => <option key={x}>{x}</option>)}</select>
        </Field>
        <div className="md:col-span-2"><Field label={t('f.destination')}><input data-testid="quote-destination-input" className="input" value={f.destination} onChange={set('destination')} /></Field></div>
        <div className="md:col-span-2"><Field label={t('f.message')}><textarea data-testid="quote-message-input" rows={5} className="input" value={f.message} onChange={set('message')} /></Field></div>
        <input type="text" name="website" value={f.website} onChange={set('website')} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      </div>
      {err && <p data-testid="form-error" role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{err}</p>}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p className="text-xs text-muted">{t('f.consent')}</p>
        <button data-testid="quote-submit-btn" disabled={busy} className="btn-primary px-10">{busy ? <><Spinner />{t('f.sending')}</> : t('f.submit')}</button>
      </div>
    </form>
  );
}

export function ContactForm() {
  const { t, lang, toast } = useSite();
  const [f, setF] = useState({ full_name: '', company: '', email: '', phone: '', subject: '', message: '', website: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [ref, setRef] = useState('');
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr('');
    if (!f.full_name || !f.email || !f.message) { setErr(t('f.required')); return; }
    setBusy(true);
    try { const r = await api<{ reference: string }>('/contact', { method: 'POST', json: { ...f, language: lang } }); setRef(r.reference); }
    catch (e: any) { setErr(e.message || t('f.error')); toast(e.message || t('f.error'), 'err'); } finally { setBusy(false); }
  };
  if (ref) return <Success reference={ref} />;
  return (
    <form onSubmit={submit} noValidate className="card space-y-5 p-6 md:p-10" data-testid="contact-form">
      <p className="font-serif text-2xl">{t('contact.form')}</p>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label={t('f.name')} required><input data-testid="contact-name-input" className="input" value={f.full_name} onChange={set('full_name')} /></Field>
        <Field label={t('f.company')}><input data-testid="contact-company-input" className="input" value={f.company} onChange={set('company')} /></Field>
        <Field label={t('f.email')} required><input data-testid="contact-email-input" type="email" className="input" value={f.email} onChange={set('email')} /></Field>
        <Field label={t('f.phone')}><input data-testid="contact-phone-input" className="input" value={f.phone} onChange={set('phone')} /></Field>
        <div className="md:col-span-2"><Field label={t('f.subject')}><input data-testid="contact-subject-input" className="input" value={f.subject} onChange={set('subject')} /></Field></div>
        <div className="md:col-span-2"><Field label={t('f.message')} required><textarea data-testid="contact-message-input" rows={5} className="input" value={f.message} onChange={set('message')} /></Field></div>
        <input type="text" value={f.website} onChange={set('website')} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      </div>
      {err && <p data-testid="form-error" role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{err}</p>}
      <button data-testid="contact-submit-btn" disabled={busy} className="btn-primary">{busy ? <><Spinner />{t('f.sending')}</> : t('f.send')}</button>
    </form>
  );
}
