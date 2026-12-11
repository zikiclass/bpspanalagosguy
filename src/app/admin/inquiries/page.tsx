'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Download, Mail, MessageSquare, Search, Send, StickyNote, Trash2 } from 'lucide-react';
import { adminApi, downloadCsv } from '@/lib/api';
import { Confirm, F, Modal, PageTitle, STATUS_LABEL, StatusBadge, Td, Th, fmtDate } from '@/components/admin/kit';
import { useSite } from '@/components/SiteProvider';

function Detail({ id, onClose, onChanged }: { id: number; onClose: () => void; onChanged: () => void }) {
  const { toast } = useSite();
  const [i, setI] = useState<any>(null);
  const [note, setNote] = useState('');
  const [reply, setReply] = useState<{ subject: string; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const load = () => adminApi(`/admin/inquiries/${id}`).then(r => setI(r.inquiry)).catch(e => toast(e.message, 'err'));
  useEffect(() => { load(); }, [id]); // eslint-disable-line
  const status = async (s: string) => { try { await adminApi(`/admin/inquiries/${id}`, { method: 'PATCH', json: { status: s } }); toast('Status updated'); load(); onChanged(); } catch (e: any) { toast(e.message, 'err'); } };
  const addNote = async () => { if (!note.trim()) return; try { await adminApi(`/admin/inquiries/${id}/notes`, { method: 'POST', json: { body: note } }); setNote(''); toast('Note added'); load(); } catch (e: any) { toast(e.message, 'err'); } };
  const send = async () => {
    if (!reply) return; setBusy(true);
    try { await adminApi(`/admin/inquiries/${id}/reply`, { method: 'POST', json: reply }); toast('Email sent'); setReply(null); load(); onChanged(); }
    catch (e: any) { toast(e.message, 'err'); } finally { setBusy(false); }
  };
  if (!i) return <p className="text-muted">Loading…</p>;
  const info = [['Reference', i.reference], ['Type', i.type === 'quote' ? 'Quotation request' : 'Contact message'], ['Company', i.company], ['Email', i.email], ['Phone', i.phone], ['Country', i.country], ['Destination', i.destination], ['Shipping terms', i.incoterms], ['Language', i.language?.toUpperCase()], ['Received', fmtDate(i.created_at)]];
  return (
    <div className="space-y-6" data-testid="inquiry-detail">
      <div className="flex flex-wrap items-center gap-3">
        <select value={i.status} onChange={e => status(e.target.value)} className="input w-auto py-2" data-testid="inquiry-status-select">{Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <a href={`mailto:${i.email}?subject=${encodeURIComponent(`Re: ${i.reference}`)}`} className="btn-outline py-2 text-xs"><Mail className="h-4 w-4" />Open in mail app</a>
        <button onClick={() => setReply({ subject: `Re: your inquiry ${i.reference}`, message: `Dear ${i.full_name},\n\nThank you for your inquiry.\n\n` })} className="btn-primary py-2 text-xs" data-testid="inquiry-reply-btn"><Send className="h-4 w-4" />Reply by email</button>
      </div>
      <dl className="grid gap-x-6 gap-y-3 rounded-xl bg-soft/60 p-5 text-sm md:grid-cols-2">{info.map(([k, v]) => <div key={k}><dt className="text-[10px] uppercase tracking-wider text-muted">{k}</dt><dd className="font-semibold">{v || '—'}</dd></div>)}</dl>
      {i.items.length > 0 && <table className="w-full text-sm" data-testid="inquiry-items-table"><thead><tr className="border-b border-line/10"><Th>Product</Th><Th>Quantity</Th><Th>Unit</Th></tr></thead><tbody>{i.items.map((x: any) => <tr key={x.id} className="border-b border-line/5"><Td className="font-semibold">{x.product_name}</Td><Td>{x.quantity || '—'}</Td><Td>{x.unit || '—'}</Td></tr>)}</tbody></table>}
      {(i.subject || i.message) && <div><p className="label">Message</p>{i.subject && <p className="font-semibold">{i.subject}</p>}<p className="whitespace-pre-wrap text-sm text-muted">{i.message}</p></div>}
      {reply && <div className="space-y-3 rounded-xl border border-accent/40 p-4" data-testid="inquiry-reply-form">
        <F label="Subject"><input className="input" value={reply.subject} onChange={e => setReply({ ...reply, subject: e.target.value })} data-testid="reply-subject-input" /></F>
        <F label="Message"><textarea rows={6} className="input" value={reply.message} onChange={e => setReply({ ...reply, message: e.target.value })} data-testid="reply-message-input" /></F>
        <div className="flex justify-end gap-2"><button onClick={() => setReply(null)} className="btn-outline py-2 text-xs">Cancel</button><button onClick={send} disabled={busy} className="btn-primary py-2 text-xs" data-testid="reply-send-btn">Send email</button></div>
      </div>}
      <div>
        <p className="label">Internal notes & history</p>
        <div className="flex gap-2"><input className="input" placeholder="Add an internal note…" value={note} onChange={e => setNote(e.target.value)} data-testid="inquiry-note-input" /><button onClick={addNote} className="btn-primary py-2" data-testid="inquiry-note-add-btn"><StickyNote className="h-4 w-4" /></button></div>
        <ul className="mt-3 space-y-2">{i.notes.map((n: any) => <li key={n.id} className="rounded-xl bg-soft/50 p-3 text-sm" data-testid="inquiry-note-item"><p className="text-[10px] uppercase tracking-wider text-muted">{n.kind} · {n.admin_name || 'system'} · {fmtDate(n.created_at)}</p><p className="whitespace-pre-wrap">{n.body}</p></li>)}</ul>
      </div>
      <div className="flex justify-end"><button onClick={onClose} className="btn-outline py-2">Close</button></div>
    </div>
  );
}

function Inquiries() {
  const sp = useSearchParams();
  const router = useRouter();
  const { toast } = useSite();
  const [data, setData] = useState<any>(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [del, setDel] = useState<any>(null);
  const openId = sp.get('id') ? Number(sp.get('id')) : null;
  const qs = `q=${encodeURIComponent(q)}&status=${status}&type=${type}`;
  const load = () => adminApi(`/admin/inquiries?${qs}&page=${page}`).then(setData).catch(e => toast(e.message, 'err'));
  useEffect(() => { const h = setTimeout(load, 250); return () => clearTimeout(h); }, [q, status, type, page]); // eslint-disable-line
  const remove = async () => { await adminApi(`/admin/inquiries/${del.id}`, { method: 'DELETE' }); toast('Inquiry deleted'); setDel(null); load(); };
  return (
    <>
      <PageTitle title="Inquiries" sub="Quotation requests and contact messages." actions={<button onClick={() => downloadCsv(`/admin/inquiries/export?${qs}`, 'inquiries.csv').catch(e => toast(e.message, 'err'))} className="btn-outline py-2.5" data-testid="export-inquiries-csv-btn"><Download className="h-4 w-4" />Export CSV</button>} />
      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative w-full max-w-sm"><Search className="absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input className="input ps-10" placeholder="Search name, company, email, reference…" value={q} onChange={e => { setQ(e.target.value); setPage(1); }} data-testid="inquiries-search-input" /></div>
        <select className="input w-auto" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }} data-testid="inquiries-status-filter"><option value="">All statuses</option>{Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select className="input w-auto" value={type} onChange={e => { setType(e.target.value); setPage(1); }} data-testid="inquiries-type-filter"><option value="">All types</option><option value="quote">Quotation requests</option><option value="contact">Contact messages</option></select>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[900px] text-sm" data-testid="inquiries-table">
          <thead className="border-b border-line/10"><tr><Th>Customer</Th><Th>Products</Th><Th>Country</Th><Th>Status</Th><Th>Received</Th><Th /></tr></thead>
          <tbody>
            {data?.items.length === 0 && <tr><Td className="text-muted">No inquiries match.</Td></tr>}
            {data?.items.map((i: any) => (
              <tr key={i.id} className="cursor-pointer border-b border-line/5 hover:bg-soft/40" onClick={() => router.replace(`/admin/inquiries?id=${i.id}`)} data-testid={`inquiry-row-${i.reference}`}>
                <Td><p className="font-semibold">{i.full_name}</p><p className="text-xs text-muted">{i.company || '—'} · {i.email}</p></Td>
                <Td className="max-w-xs truncate text-muted">{i.type === 'contact' ? <span className="inline-flex items-center gap-1"><MessageSquare className="h-3 w-3" />{i.subject || 'Contact message'}</span> : i.products}</Td>
                <Td>{i.country || '—'}</Td><Td><StatusBadge s={i.status} /></Td><Td className="text-xs text-muted">{fmtDate(i.created_at)}<br />{i.reference}</Td>
                <Td><button onClick={e => { e.stopPropagation(); setDel(i); }} className="grid h-9 w-9 place-items-center rounded-lg text-red-600 hover:bg-soft" aria-label="Delete"><Trash2 className="h-4 w-4" /></button></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data && data.pages > 1 && <div className="mt-4 flex items-center justify-end gap-2 text-sm"><button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-outline py-2">Previous</button><span>Page {page} / {data.pages}</span><button disabled={page >= data.pages} onClick={() => setPage(page + 1)} className="btn-outline py-2">Next</button></div>}
      <Modal open={!!openId} onClose={() => router.replace('/admin/inquiries')} title="Inquiry details" wide testid="inquiry-modal">{openId && <Detail id={openId} onClose={() => router.replace('/admin/inquiries')} onChanged={load} />}</Modal>
      <Confirm open={!!del} onClose={() => setDel(null)} onConfirm={remove} text={`Delete inquiry ${del?.reference}?`} />
    </>
  );
}
export default function Page() { return <Suspense><Inquiries /></Suspense>; }
