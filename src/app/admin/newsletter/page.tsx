'use client';
import { useEffect, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { PageTitle, Td, Th, fmtDate } from '@/components/admin/kit';
import { useSite } from '@/components/SiteProvider';

export default function NewsletterAdmin() {
  const { toast } = useSite();
  const [items, setItems] = useState<any[]>([]);
  const load = () => adminApi('/admin/newsletter').then(r => setItems(r.items));
  useEffect(() => { load(); }, []);
  const csv = () => {
    const rows = [['Email', 'Language', 'Subscribed'], ...items.map(i => [i.email, i.language, i.created_at])];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' })); a.download = 'subscribers.csv'; a.click();
  };
  return (
    <>
      <PageTitle title="Newsletter" sub={`${items.length} subscribers`} actions={<button onClick={csv} className="btn-outline py-2.5" data-testid="export-subscribers-btn"><Download className="h-4 w-4" />Export CSV</button>} />
      <div className="card overflow-x-auto"><table className="w-full text-sm" data-testid="subscribers-table">
        <thead className="border-b border-line/10"><tr><Th>Email</Th><Th>Language</Th><Th>Subscribed</Th><Th /></tr></thead>
        <tbody>{items.map(i => <tr key={i.id} className="border-b border-line/5"><Td className="font-semibold">{i.email}</Td><Td>{i.language?.toUpperCase()}</Td><Td className="text-muted">{fmtDate(i.created_at)}</Td>
          <Td><button onClick={async () => { await adminApi(`/admin/newsletter/${i.id}`, { method: 'DELETE' }); toast('Removed'); load(); }} className="text-red-600" aria-label="Remove"><Trash2 className="h-4 w-4" /></button></Td></tr>)}
          {items.length === 0 && <tr><Td className="text-muted">No subscribers yet.</Td></tr>}</tbody>
      </table></div>
    </>
  );
}
