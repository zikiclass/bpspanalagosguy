'use client';
import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';
import { PageTitle, Td, Th, fmtDate } from '@/components/admin/kit';

export default function ActivityAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [q, setQ] = useState('');
  useEffect(() => { adminApi('/admin/activity').then(r => setItems(r.items)); }, []);
  const rows = items.filter(i => !q || `${i.admin_name} ${i.action} ${i.details}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageTitle title="Activity log" sub="Last 200 administrator actions." />
      <input className="input mb-4 max-w-sm" placeholder="Filter…" value={q} onChange={e => setQ(e.target.value)} data-testid="activity-filter-input" />
      <div className="card overflow-x-auto"><table className="w-full text-sm" data-testid="activity-table">
        <thead className="border-b border-line/10"><tr><Th>When</Th><Th>Administrator</Th><Th>Action</Th><Th>Details</Th><Th>IP</Th></tr></thead>
        <tbody>{rows.map(a => <tr key={a.id} className="border-b border-line/5"><Td className="whitespace-nowrap text-muted">{fmtDate(a.created_at)}</Td><Td className="font-semibold">{a.admin_name}</Td><Td>{a.action.replace(/_/g, ' ')}</Td><Td className="max-w-md truncate text-muted">{a.details}</Td><Td className="text-xs text-muted">{a.ip_address}</Td></tr>)}</tbody>
      </table></div>
    </>
  );
}
