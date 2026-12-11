'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { F, ImageField, LANGS_ADMIN, PageTitle, Toggle } from '@/components/admin/kit';
import { useSite } from '@/components/SiteProvider';

const EMPTY = { name: '', slug: '', category_id: '', short_description: '', description: '', image: '', gallery: [] as string[], price: '', currency: 'EUR', unit: 'MT', min_order: '', stock_quantity: '', availability: 'on_request', specifications: [] as { label: string; value: string }[], packaging: '', shipping_info: '', featured: false, published: true, seo_title: '', seo_description: '', sort_order: 0, translations: {} as Record<string, Record<string, string>> };
const TR_FIELDS = [['name', 'Name'], ['short_description', 'Short description'], ['description', 'Full description'], ['packaging', 'Packaging'], ['shipping_info', 'Shipping information']];

export default function ProductEditor({ params }: { params: { id: string } }) {
  const isNew = params.id === 'new';
  const router = useRouter();
  const { toast } = useSite();
  const [p, setP] = useState<typeof EMPTY | null>(isNew ? EMPTY : null);
  const [cats, setCats] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [trLang, setTrLang] = useState('es');
  const [tab, setTab] = useState('general');

  useEffect(() => {
    adminApi('/admin/categories').then(r => setCats(r.items));
    if (!isNew) adminApi(`/admin/products/${params.id}`).then(r => {
      const x = r.product;
      setP({ ...EMPTY, ...Object.fromEntries(Object.entries(x).map(([k, v]) => [k, v === null ? '' : v])), featured: !!Number(x.featured), published: !!Number(x.published), translations: Array.isArray(x.translations) ? {} : x.translations } as any);
    }).catch(e => toast(e.message, 'err'));
  }, [params.id]); // eslint-disable-line

  if (!p) return <p className="text-muted">Loading…</p>;
  const set = (k: string, v: any) => setP({ ...p, [k]: v });
  const inp = (k: keyof typeof EMPTY, extra: any = {}) => ({ value: (p as any)[k] ?? '', onChange: (e: any) => set(k, e.target.value), className: 'input', 'data-testid': `product-${k}-input`, ...extra });
  const setTr = (f: string, v: string) => setP({ ...p, translations: { ...p.translations, [trLang]: { ...(p.translations[trLang] || {}), [f]: v } } });

  const save = async () => {
    if (!p.name.trim()) { toast('Product name is required', 'err'); return; }
    setBusy(true);
    try {
      const body = { ...p, price: p.price === '' ? null : p.price };
      if (isNew) { const r = await adminApi('/admin/products', { method: 'POST', json: body }); toast('Product created'); router.replace(`/admin/products/${r.id}`); }
      else { await adminApi(`/admin/products/${params.id}`, { method: 'PUT', json: body }); toast('Product saved'); }
    } catch (e: any) { toast(e.message, 'err'); } finally { setBusy(false); }
  };

  const tabs = [['general', 'General'], ['commercial', 'Price & stock'], ['media', 'Images'], ['details', 'Specifications'], ['seo', 'SEO'], ['translations', 'Translations']];
  return (
    <>
      <Link href="/admin/products" className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-accent"><ArrowLeft className="h-4 w-4" />All products</Link>
      <PageTitle title={isNew ? 'New product' : p.name} actions={<button onClick={save} disabled={busy} className="btn-primary py-2.5" data-testid="product-save-btn">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save product</button>} />
      <div className="mb-6 flex flex-wrap gap-1 rounded-full border border-line/10 bg-surface p-1">
        {tabs.map(([k, l]) => <button key={k} onClick={() => setTab(k)} data-testid={`product-tab-${k}`} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${tab === k ? 'bg-primary text-bg' : 'hover:bg-soft'}`}>{l}</button>)}
      </div>
      <div className="card space-y-5 p-6 md:p-8">
        {tab === 'general' && <>
          <div className="grid gap-5 md:grid-cols-2">
            <F label="Product name *"><input {...inp('name')} /></F>
            <F label="URL slug" hint="Leave empty to generate from the name"><input {...inp('slug')} /></F>
            <F label="Category"><select {...inp('category_id')}><option value="">— None —</option>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></F>
            <F label="Display order"><input type="number" {...inp('sort_order')} /></F>
          </div>
          <F label="Short description"><textarea rows={2} {...inp('short_description')} /></F>
          <F label="Full description" hint="Supports ## headings, - lists and **bold**"><textarea rows={8} {...inp('description')} /></F>
          <div className="flex flex-wrap gap-8"><Toggle checked={p.published} onChange={v => set('published', v)} label="Published" testid="product-published-toggle" /><Toggle checked={p.featured} onChange={v => set('featured', v)} label="Featured" testid="product-featured-toggle" /></div>
        </>}
        {tab === 'commercial' && <div className="grid gap-5 md:grid-cols-3">
          <F label="Price" hint="Leave empty to show “Price on request”"><input type="number" min="0" step="0.01" {...inp('price')} /></F>
          <F label="Currency"><select {...inp('currency')}>{['EUR', 'USD', 'GBP', 'AED', 'CNY'].map(c => <option key={c}>{c}</option>)}</select></F>
          <F label="Unit of measurement"><select {...inp('unit')}>{['MT', 'Tonne', 'KG', 'Litre', 'Container', 'Bag', 'Unit'].map(c => <option key={c}>{c}</option>)}</select></F>
          <F label="Minimum order quantity"><input {...inp('min_order')} placeholder="e.g. 1 x 20ft container" /></F>
          <F label="Available quantity / stock"><input {...inp('stock_quantity')} /></F>
          <F label="Availability"><select {...inp('availability')}><option value="in_stock">In stock</option><option value="limited">Limited availability</option><option value="on_request">Available on request</option><option value="out_of_stock">Out of stock</option></select></F>
        </div>}
        {tab === 'media' && <>
          <ImageField label="Main image" value={p.image} onChange={v => set('image', v)} testid="product-main-image" />
          <div><span className="label">Gallery images</span>
            <div className="grid gap-4 md:grid-cols-2">
              {p.gallery.map((g, i) => <div key={i} className="flex gap-2"><div className="flex-1"><ImageField label={`Gallery ${i + 1}`} value={g} onChange={v => set('gallery', p.gallery.map((x, j) => (j === i ? v : x)))} testid={`product-gallery-${i}`} /></div><button onClick={() => set('gallery', p.gallery.filter((_, j) => j !== i))} className="self-start text-red-600" aria-label="Remove"><Trash2 className="h-4 w-4" /></button></div>)}
            </div>
            <button onClick={() => set('gallery', [...p.gallery, ''])} className="btn-outline mt-4 py-2 text-xs" data-testid="product-add-gallery-btn"><Plus className="h-4 w-4" />Add gallery image</button>
          </div>
        </>}
        {tab === 'details' && <>
          <div><span className="label">Technical specifications</span>
            <div className="space-y-2">{p.specifications.map((s, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                <input className="input" placeholder="Label (e.g. Moisture)" value={s.label} onChange={e => set('specifications', p.specifications.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} data-testid={`spec-label-${i}`} />
                <input className="input" placeholder="Value" value={s.value} onChange={e => set('specifications', p.specifications.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} data-testid={`spec-value-${i}`} />
                <button onClick={() => set('specifications', p.specifications.filter((_, j) => j !== i))} className="px-2 text-red-600" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}</div>
            <button onClick={() => set('specifications', [...p.specifications, { label: '', value: '' }])} className="btn-outline mt-3 py-2 text-xs" data-testid="product-add-spec-btn"><Plus className="h-4 w-4" />Add specification</button>
          </div>
          <F label="Packaging information"><textarea rows={4} {...inp('packaging')} /></F>
          <F label="Shipping information"><textarea rows={4} {...inp('shipping_info')} /></F>
        </>}
        {tab === 'seo' && <>
          <F label="SEO title"><input {...inp('seo_title')} maxLength={190} /></F>
          <F label="SEO description"><textarea rows={3} {...inp('seo_description')} maxLength={300} /></F>
        </>}
        {tab === 'translations' && <>
          <div className="flex flex-wrap gap-1">{LANGS_ADMIN.filter(l => l !== 'en').map(l => <button key={l} onClick={() => setTrLang(l)} data-testid={`tr-lang-${l}`} className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase ${trLang === l ? 'bg-accent text-charcoal' : 'bg-soft'}`}>{l}</button>)}</div>
          <p className="text-xs text-muted">Empty fields fall back to the English text.</p>
          {TR_FIELDS.map(([f, l]) => <F key={f} label={`${l} (${trLang.toUpperCase()})`}>{f === 'name' ? <input className="input" dir={trLang === 'ar' ? 'rtl' : 'ltr'} value={p.translations[trLang]?.[f] || ''} onChange={e => setTr(f, e.target.value)} data-testid={`tr-${f}-input`} /> : <textarea rows={f === 'description' ? 6 : 3} dir={trLang === 'ar' ? 'rtl' : 'ltr'} className="input" value={p.translations[trLang]?.[f] || ''} onChange={e => setTr(f, e.target.value)} data-testid={`tr-${f}-input`} />}</F>)}
        </>}
      </div>
    </>
  );
}
