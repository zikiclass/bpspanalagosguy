'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Boxes, CheckCircle2, Clock, Eye, Inbox, Mail, PackageCheck, TrendingUp } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { PageTitle, StatusBadge, fmtDate, STATUS_LABEL } from '@/components/admin/kit';
import { useAdmin } from '@/components/admin/Shell';
import { Skeleton } from '@/components/ui';

export default function Dashboard() {
  const { me, can } = useAdmin();
  const [d, setD] = useState<any>(null);
  useEffect(() => { adminApi('/admin/dashboard').then(setD); }, []);
  if (!d) return <div className="grid gap-4 md:grid-cols-4">{[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-28" />)}</div>;
  const s = d.stats;
  const cards = [
    ['Total products', s.total_products, Boxes, 'stat-total-products'], ['Active products', s.active_products, PackageCheck, 'stat-active-products'],
    ['Total inquiries', s.total_inquiries, Inbox, 'stat-total-inquiries'], ['Pending inquiries', s.pending_inquiries, Clock, 'stat-pending-inquiries'],
    ['Processed inquiries', s.processed_inquiries, CheckCircle2, 'stat-processed-inquiries'], ['New (unread)', s.new_inquiries, TrendingUp, 'stat-new-inquiries'],
    ['Product views', s.total_views, Eye, 'stat-total-views'], ['Subscribers', s.subscribers, Mail, 'stat-subscribers'],
  ] as const;
  const max = Math.max(1, ...d.chart.map((c: any) => c.count));
  return (
    <>
      <PageTitle title={`Welcome, ${me.name.split(' ')[0]}`} sub="Overview of products, inquiries and recent activity." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, val, I, id], i) => (
          <motion.div key={id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="card p-5" data-testid={id}>
            <div className="flex items-center justify-between"><p className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</p><I className="h-4 w-4 text-accent" /></div>
            <p className="mt-3 font-serif text-4xl">{val}</p>
          </motion.div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="card p-6 xl:col-span-2" data-testid="inquiries-chart">
          <p className="font-serif text-2xl">Inquiries — last 14 days</p>
          <div className="mt-6 flex h-48 items-end gap-2">
            {d.chart.map((c: any) => (
              <div key={c.date} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-[10px] text-muted opacity-0 group-hover:opacity-100">{c.count}</span>
                <div className="flex w-full flex-1 items-end"><motion.div initial={{ height: 0 }} animate={{ height: `${(c.count / max) * 100}%` }} transition={{ duration: 0.6 }} className="w-full min-h-[3px] rounded-t-md bg-gradient-to-t from-emerald to-accent" /></div>
                <span className="text-[9px] text-muted">{c.date.slice(8)}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-2">{Object.entries(d.by_status).map(([k, v]) => <span key={k} className="flex items-center gap-1.5 text-xs"><StatusBadge s={k} />{v as number}</span>)}</div>
        </div>
        <div className="card p-6" data-testid="top-products">
          <p className="font-serif text-2xl">Most viewed products</p>
          <ul className="mt-4 space-y-3">
            {d.top_products.map((p: any) => (
              <li key={p.id} className="flex items-center gap-3">
                <img src={p.image} alt="" className="h-10 w-10 rounded-lg object-cover" /><span className="flex-1 text-sm font-semibold">{p.name}</span><span className="flex items-center gap-1 text-xs text-muted"><Eye className="h-3 w-3" />{p.views}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        {can('inquiries') && (
          <div className="card overflow-hidden xl:col-span-2" data-testid="recent-inquiries">
            <div className="flex items-center justify-between p-6 pb-3"><p className="font-serif text-2xl">Recent inquiries</p><Link href="/admin/inquiries" className="text-sm text-bronze hover:underline dark:text-accent">View all</Link></div>
            <table className="w-full text-sm"><tbody>
              {d.recent_inquiries.length === 0 && <tr><td className="px-6 py-6 text-muted">No inquiries yet.</td></tr>}
              {d.recent_inquiries.map((i: any) => (
                <tr key={i.id} className="border-t border-line/10 hover:bg-soft/50">
                  <td className="px-6 py-3"><Link href={`/admin/inquiries?id=${i.id}`} className="font-semibold">{i.full_name}</Link><p className="text-xs text-muted">{i.company || '—'} · {i.country || '—'}</p></td>
                  <td className="px-3 py-3 text-xs text-muted">{i.reference}</td><td className="px-3 py-3"><StatusBadge s={i.status} /></td><td className="px-6 py-3 text-end text-xs text-muted">{fmtDate(i.created_at)}</td>
                </tr>
              ))}
            </tbody></table>
          </div>
        )}
        {can('activity') && <div className="card p-6" data-testid="recent-activity">
          <p className="font-serif text-2xl">Recent activity</p>
          <ul className="mt-4 space-y-3">{d.activity.map((a: any, i: number) => <li key={i} className="border-s-2 border-accent/50 ps-3 text-sm"><p><strong>{a.admin_name}</strong> · {a.action.replace(/_/g, ' ')}</p><p className="truncate text-xs text-muted">{a.details}</p><p className="text-[10px] text-muted">{fmtDate(a.created_at)}</p></li>)}</ul>
        </div>}
      </div>
      <p className="sr-only">{Object.keys(STATUS_LABEL).length}</p>
    </>
  );
}
