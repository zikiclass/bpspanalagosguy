'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Eye, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { adminApi, formatPrice } from '@/lib/api';
import { Confirm, PageTitle, Td, Th, Toggle } from '@/components/admin/kit';
import { useSite } from '@/components/SiteProvider';

const AV = { in_stock: 'In stock', limited: 'Limited', on_request: 'On request', out_of_stock: 'Out of stock' } as Record<string, string>;

export default function ProductsAdmin() {
  const { toast } = useSite();
  const [items, setItems] = useState<any[] | null>(null);
  const [q, setQ] = useState('');
  const [del, setDel] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const load = () => adminApi(`/admin/products?q=${encodeURIComponent(q)}`).then(r => setItems(r.items));
  useEffect(() => { const h = setTimeout(load, 250); return () => clearTimeout(h); }, [q]); // eslint-disable-line
  const patch = async (id: number, body: any) => { try { await adminApi(`/admin/products/${id}`, { method: 'PATCH', json: body }); toast('Product updated'); load(); } catch (e: any) { toast(e.message, 'err'); } };
  const remove = async () => { setBusy(true); try { await adminApi(`/admin/products/${del.id}`, { method: 'DELETE' }); toast('Product deleted'); setDel(null); load(); } catch (e: any) { toast(e.message, 'err'); } finally { setBusy(false); } };
  return (
    <>
      <PageTitle title="Products" sub="Manage catalogue, prices, availability and SEO." actions={<Link href="/admin/products/new" className="btn-primary py-2.5" data-testid="add-product-btn"><Plus className="h-4 w-4" />Add product</Link>} />
      <div className="relative mb-4 max-w-sm"><Search className="absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input data-testid="admin-products-search" className="input ps-10" placeholder="Search products…" value={q} onChange={e => setQ(e.target.value)} /></div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[900px] text-sm" data-testid="admin-products-table">
          <thead className="border-b border-line/10"><tr><Th>Product</Th><Th>Category</Th><Th>Price</Th><Th>Availability</Th><Th>Featured</Th><Th>Published</Th><Th>Views</Th><Th /></tr></thead>
          <tbody>
            {items === null && <tr><Td className="text-muted">Loading…</Td></tr>}
            {items?.length === 0 && <tr><Td className="text-muted">No products found.</Td></tr>}
            {items?.map(p => (
              <tr key={p.id} className="border-b border-line/5 hover:bg-soft/40" data-testid={`admin-product-row-${p.slug}`}>
                <Td><div className="flex items-center gap-3"><img src={p.image} alt="" className="h-11 w-14 rounded-lg bg-soft object-cover" /><span className="font-semibold">{p.name}</span></div></Td>
                <Td className="text-muted">{p.category_name || '—'}</Td>
                <Td>{formatPrice(p.price === null ? null : Number(p.price), p.currency) || <span className="text-muted">On request</span>} <span className="text-xs text-muted">/ {p.unit}</span></Td>
                <Td><select className="input py-1.5 text-xs" value={p.availability} onChange={e => patch(p.id, { availability: e.target.value })} data-testid={`availability-select-${p.slug}`}>{Object.entries(AV).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Td>
                <Td><button onClick={() => patch(p.id, { featured: !Number(p.featured) })} data-testid={`featured-toggle-${p.slug}`} aria-label="Toggle featured"><Star className={`h-5 w-5 ${Number(p.featured) ? 'fill-accent text-accent' : 'text-muted'}`} /></button></Td>
                <Td><Toggle checked={!!Number(p.published)} onChange={v => patch(p.id, { published: v })} testid={`published-toggle-${p.slug}`} /></Td>
                <Td className="text-muted"><span className="flex items-center gap-1"><Eye className="h-3 w-3" />{p.views}</span></Td>
                <Td className="text-end"><div className="flex justify-end gap-1">
                  <Link href={`/admin/products/${p.id}`} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-soft" aria-label="Edit" data-testid={`edit-product-${p.slug}`}><Pencil className="h-4 w-4" /></Link>
                  <button onClick={() => setDel(p)} className="grid h-9 w-9 place-items-center rounded-lg text-red-600 hover:bg-soft" aria-label="Delete" data-testid={`delete-product-${p.slug}`}><Trash2 className="h-4 w-4" /></button>
                </div></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Confirm open={!!del} onClose={() => setDel(null)} onConfirm={remove} busy={busy} text={`Delete "${del?.name}"? This cannot be undone.`} />
    </>
  );
}
