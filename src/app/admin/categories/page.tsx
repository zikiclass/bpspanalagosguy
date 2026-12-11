'use client';
import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { Confirm, F, ImageField, LANGS_ADMIN, Modal, PageTitle } from '@/components/admin/kit';
import { useSite } from '@/components/SiteProvider';

const EMPTY = { id: 0, name: '', slug: '', description: '', image: '', sort_order: 0, translations: {} as Record<string, Record<string, string>> };

export default function CategoriesAdmin() {
  const { toast, reloadSite } = useSite();
  const [items, setItems] = useState<any[]>([]);
  const [edit, setEdit] = useState<typeof EMPTY | null>(null);
  const [del, setDel] = useState<any>(null);
  const load = () => adminApi('/admin/categories').then(r => setItems(r.items));
  useEffect(() => { load(); }, []);
  const save = async () => {
    if (!edit) return;
    try {
      await adminApi(edit.id ? `/admin/categories/${edit.id}` : '/admin/categories', { method: edit.id ? 'PUT' : 'POST', json: edit });
      toast('Category saved'); setEdit(null); load(); reloadSite();
    } catch (e: any) { toast(e.message, 'err'); }
  };
  const remove = async () => { await adminApi(`/admin/categories/${del.id}`, { method: 'DELETE' }); toast('Category deleted'); setDel(null); load(); reloadSite(); };
  const setTr = (l: string, v: string) => edit && setEdit({ ...edit, translations: { ...edit.translations, [l]: { ...(edit.translations[l] || {}), name: v } } });
  return (
    <>
      <PageTitle title="Categories" sub="Product groups, images and display order." actions={<button onClick={() => setEdit(EMPTY)} className="btn-primary py-2.5" data-testid="add-category-btn"><Plus className="h-4 w-4" />Add category</button>} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map(c => (
          <div key={c.id} className="card overflow-hidden" data-testid={`admin-category-${c.slug}`}>
            <div className="aspect-[16/9] bg-soft">{c.image && <img src={c.image} alt="" className="h-full w-full object-cover" />}</div>
            <div className="flex items-start justify-between gap-3 p-5">
              <div><p className="text-xs text-muted">#{c.sort_order} · {c.product_count} products</p><p className="font-serif text-xl">{c.name}</p><p className="mt-1 line-clamp-2 text-xs text-muted">{c.description}</p></div>
              <div className="flex gap-1">
                <button onClick={() => setEdit({ ...EMPTY, ...c, description: c.description || '', image: c.image || '', translations: Array.isArray(c.translations) ? {} : c.translations })} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-soft" aria-label="Edit" data-testid={`edit-category-${c.slug}`}><Pencil className="h-4 w-4" /></button>
                <button onClick={() => setDel(c)} className="grid h-9 w-9 place-items-center rounded-lg text-red-600 hover:bg-soft" aria-label="Delete" data-testid={`delete-category-${c.slug}`}><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'Edit category' : 'New category'} wide testid="category-modal">
        {edit && <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <F label="Name *"><input className="input" value={edit.name} onChange={e => setEdit({ ...edit, name: e.target.value })} data-testid="category-name-input" /></F>
            <F label="URL slug"><input className="input" value={edit.slug} onChange={e => setEdit({ ...edit, slug: e.target.value })} /></F>
            <F label="Display order"><input type="number" className="input" value={edit.sort_order} onChange={e => setEdit({ ...edit, sort_order: Number(e.target.value) })} data-testid="category-order-input" /></F>
          </div>
          <F label="Description"><textarea rows={3} className="input" value={edit.description} onChange={e => setEdit({ ...edit, description: e.target.value })} /></F>
          <ImageField value={edit.image} onChange={v => setEdit({ ...edit, image: v })} testid="category-image" />
          <div><span className="label">Translated names</span><div className="grid gap-2 md:grid-cols-3">{LANGS_ADMIN.filter(l => l !== 'en').map(l => <input key={l} className="input py-2 text-xs" placeholder={l.toUpperCase()} dir={l === 'ar' ? 'rtl' : 'ltr'} value={edit.translations[l]?.name || ''} onChange={e => setTr(l, e.target.value)} />)}</div></div>
          <div className="flex justify-end"><button onClick={save} className="btn-primary" data-testid="category-save-btn">Save category</button></div>
        </div>}
      </Modal>
      <Confirm open={!!del} onClose={() => setDel(null)} onConfirm={remove} text={`Delete category "${del?.name}"? Its products will become uncategorised.`} />
    </>
  );
}
