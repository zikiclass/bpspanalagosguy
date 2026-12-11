'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { Confirm, PageTitle, Td, Th, Toggle, fmtDate } from '@/components/admin/kit';
import { useSite } from '@/components/SiteProvider';

export default function PagesAdmin() {
  const { toast, reloadSite } = useSite();
  const [items, setItems] = useState<any[]>([]);
  const [del, setDel] = useState<any>(null);
  const load = () => adminApi('/admin/pages').then(r => setItems(r.items));
  useEffect(() => { load(); }, []);
  const toggle = async (p: any, v: boolean) => {
    const full = (await adminApi(`/admin/pages/${p.id}`)).page;
    await adminApi(`/admin/pages/${p.id}`, { method: 'PUT', json: { ...full, published: v, translations: undefined } });
    toast(v ? 'Page published' : 'Page unpublished'); load(); reloadSite();
  };
  const remove = async () => { try { await adminApi(`/admin/pages/${del.id}`, { method: 'DELETE' }); toast('Page deleted'); load(); } catch (e: any) { toast(e.message, 'err'); } setDel(null); };
  return (
    <>
      <PageTitle title="Pages" sub="About, FAQ, legal pages and your own custom pages." actions={<Link href="/admin/pages/new" className="btn-primary py-2.5" data-testid="add-page-btn"><Plus className="h-4 w-4" />New page</Link>} />
      <div className="card overflow-x-auto"><table className="w-full text-sm" data-testid="pages-table">
        <thead className="border-b border-line/10"><tr><Th>Title</Th><Th>URL</Th><Th>Published</Th><Th>Updated</Th><Th /></tr></thead>
        <tbody>{items.map(p => (
          <tr key={p.id} className="border-b border-line/5 hover:bg-soft/40" data-testid={`page-row-${p.slug}`}>
            <Td className="font-semibold">{p.title}{Number(p.system_page) ? <span className="ms-2 rounded-full bg-soft px-2 py-0.5 text-[10px] text-muted">system</span> : null}</Td>
            <Td><Link href={`/${p.slug}`} target="_blank" className="inline-flex items-center gap-1 text-muted hover:text-accent">/{p.slug}<ExternalLink className="h-3 w-3" /></Link></Td>
            <Td><Toggle checked={!!Number(p.published)} onChange={v => toggle(p, v)} testid={`page-published-${p.slug}`} /></Td>
            <Td className="text-muted">{fmtDate(p.updated_at)}</Td>
            <Td><div className="flex justify-end gap-1">
              <Link href={`/admin/pages/${p.id}`} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-soft" aria-label="Edit" data-testid={`edit-page-${p.slug}`}><Pencil className="h-4 w-4" /></Link>
              {!Number(p.system_page) && <button onClick={() => setDel(p)} className="grid h-9 w-9 place-items-center rounded-lg text-red-600 hover:bg-soft" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>}
            </div></Td>
          </tr>
        ))}</tbody>
      </table></div>
      <Confirm open={!!del} onClose={() => setDel(null)} onConfirm={remove} text={`Delete page "${del?.title}"?`} />
    </>
  );
}
