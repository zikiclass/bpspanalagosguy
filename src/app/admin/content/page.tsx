'use client';
import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Save, Search } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { DICTS, EDITABLE_KEYS, EN, type Lang } from '@/lib/i18n';
import { LANGS_ADMIN, PageTitle } from '@/components/admin/kit';
import { useSite } from '@/components/SiteProvider';

const GROUPS: Record<string, string> = { announce: 'Announcement bar', hero: 'Homepage hero', intro: 'Company introduction', featured: 'Featured products', cats: 'Categories', why: 'Why choose us', b2b: 'Wholesale / B2B', loc: 'Locations', quote: 'Quotation', news: 'Newsletter', footer: 'Footer', nav: 'Navigation', legal: 'Legal links', contact: 'Contact page', p: 'Product catalogue', avail: 'Availability', sales: 'Sales notice', f: 'Forms', inq: 'Inquiry list', wish: 'Saved', compare: 'Compare', recent: 'Recently viewed', cookie: 'Cookie banner', nf: '404 page', maint: 'Maintenance', common: 'Common' };

export default function ContentAdmin() {
  const { toast, reloadSite } = useSite();
  const [lang, setLang] = useState<Lang>('en');
  const [saved, setSaved] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [q, setQ] = useState('');
  const [group, setGroup] = useState('hero');
  useEffect(() => { adminApi(`/admin/translations?lang=${lang}`).then(r => { const items = Array.isArray(r.items) ? {} : r.items; setSaved(items); setDraft(items); }); }, [lang]);
  const keys = useMemo(() => EDITABLE_KEYS.filter(k => (q ? (k + ' ' + EN[k]).toLowerCase().includes(q.toLowerCase()) : k.split('.')[0] === group)), [q, group]);
  const dirty = Object.keys({ ...saved, ...draft }).filter(k => (saved[k] || '') !== (draft[k] || ''));
  const save = async () => {
    try { await adminApi('/admin/translations', { method: 'PUT', json: { lang, items: Object.fromEntries(dirty.map(k => [k, draft[k] || ''])) } }); setSaved(draft); toast(`Saved ${dirty.length} text(s)`); reloadSite(); }
    catch (e: any) { toast(e.message, 'err'); }
  };
  return (
    <>
      <PageTitle title="Homepage & website text" sub="Edit headings, descriptions, buttons and footer text in every language. Empty fields use the built-in translation."
        actions={<button onClick={save} disabled={!dirty.length} className="btn-primary py-2.5" data-testid="content-save-btn"><Save className="h-4 w-4" />Save {dirty.length ? `(${dirty.length})` : ''}</button>} />
      <div className="mb-4 flex flex-wrap gap-1">{LANGS_ADMIN.map(l => <button key={l} onClick={() => setLang(l as Lang)} data-testid={`content-lang-${l}`} className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase ${lang === l ? 'bg-accent text-charcoal' : 'bg-soft'}`}>{l}</button>)}</div>
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <aside className="card h-fit p-2">
          <div className="relative mb-2"><Search className="absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" /><input className="input py-2 ps-8 text-xs" placeholder="Search text…" value={q} onChange={e => setQ(e.target.value)} data-testid="content-search-input" /></div>
          {Object.entries(GROUPS).map(([k, l]) => <button key={k} onClick={() => { setGroup(k); setQ(''); }} data-testid={`content-group-${k}`} className={`block w-full rounded-lg px-3 py-2 text-start text-sm ${group === k && !q ? 'bg-soft font-semibold text-bronze dark:text-accent' : 'hover:bg-soft/60'}`}>{l}</button>)}
        </aside>
        <div className="card divide-y divide-line/10">
          {keys.map(k => {
            const def = (DICTS[lang] as Record<string, string>)[k] || EN[k];
            const long = def.length > 70;
            return (
              <div key={k} className="grid gap-2 p-5 md:grid-cols-[200px_1fr]">
                <div><p className="font-mono text-[11px] text-muted">{k}</p>{draft[k] && <button onClick={() => setDraft({ ...draft, [k]: '' })} className="mt-1 inline-flex items-center gap-1 text-[11px] text-bronze"><RotateCcw className="h-3 w-3" />Reset to default</button>}</div>
                {long ? <textarea rows={3} dir={lang === 'ar' ? 'rtl' : 'ltr'} className="input" placeholder={def} value={draft[k] || ''} onChange={e => setDraft({ ...draft, [k]: e.target.value })} data-testid={`content-input-${k}`} />
                  : <input dir={lang === 'ar' ? 'rtl' : 'ltr'} className="input" placeholder={def} value={draft[k] || ''} onChange={e => setDraft({ ...draft, [k]: e.target.value })} data-testid={`content-input-${k}`} />}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
