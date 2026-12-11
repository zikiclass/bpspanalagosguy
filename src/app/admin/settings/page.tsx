'use client';
import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Lock, Save, ShieldCheck } from 'lucide-react';
import { adminApi, waLink } from '@/lib/api';
import { F, ImageField, PageTitle, Toggle } from '@/components/admin/kit';
import { useAdmin } from '@/components/admin/Shell';
import { useSite } from '@/components/SiteProvider';
import { LANGUAGES } from '@/lib/i18n';

const SECTION_LABEL: Record<string, string> = { intro: 'Company introduction', featured: 'Featured products', categories: 'Product categories', why: 'Why choose us', b2b: 'Wholesale / B2B', locations: 'Business locations', quote: 'Contact & quotation', newsletter: 'Newsletter' };
const TABS = [['business', 'Business & contact'], ['chat', 'Live chat & buttons'], ['appearance', 'Theme & appearance'], ['website', 'Website & SEO']];

function SmartsuppCard({ s, reload }: { s: Record<string, string>; reload: () => void }) {
  const { me } = useAdmin();
  const { toast } = useSite();
  const [code, setCode] = useState('');
  const isSuper = me.role === 'super_admin';
  const call = async (json: any, msg: string) => { try { await adminApi('/admin/integrations/smartsupp', { method: 'PUT', json }); toast(msg); setCode(''); reload(); } catch (e: any) { toast(e.message, 'err'); } };
  return (
    <div className="rounded-2xl border border-line/10 p-6" data-testid="smartsupp-card">
      <div className="flex items-center justify-between"><p className="font-serif text-2xl">Live Chat Integration (Smartsupp)</p>{!isSuper && <span className="flex items-center gap-1 text-xs text-muted"><Lock className="h-3.5 w-3.5" />Super Administrator only</span>}</div>
      <p className="mt-2 text-sm text-muted">Paste the installation code from Smartsupp → Settings → Chat box → Installation. Only the validated chat key is stored; raw scripts are never saved or rendered. The chat loads on public pages after visitors accept cookies.</p>
      <p className="mt-3 flex items-center gap-2 text-sm"><ShieldCheck className="h-4 w-4 text-emerald" />Current key: <code data-testid="smartsupp-current-key">{s.smartsupp_key ? `${s.smartsupp_key.slice(0, 6)}…${s.smartsupp_key.slice(-4)}` : 'not configured'}</code></p>
      <textarea rows={6} disabled={!isSuper} className="input mt-4 font-mono text-xs" placeholder={"<!-- Smartsupp Live Chat script -->\n<script type=\"text/javascript\">\nvar _smartsupp = _smartsupp || {};\n_smartsupp.key = '…';\n…"} value={code} onChange={e => setCode(e.target.value)} data-testid="smartsupp-code-input" />
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button disabled={!isSuper || !code.trim()} onClick={() => call({ code }, 'Smartsupp code validated and saved')} className="btn-primary py-2.5" data-testid="smartsupp-save-btn">Validate & save code</button>
        <Toggle disabled={!isSuper} checked={s.smartsupp_enabled === '1'} onChange={v => call({ enabled: v }, v ? 'Live chat enabled' : 'Live chat disabled')} label="Enable live chat" testid="smartsupp-enabled-toggle" />
        {s.smartsupp_key && isSuper && <button onClick={() => call({ remove: true }, 'Smartsupp removed')} className="text-sm text-red-600">Remove integration</button>}
      </div>
    </div>
  );
}

export default function SettingsAdmin() {
  const { me } = useAdmin();
  const { toast, reloadSite } = useSite();
  const [s, setS] = useState<Record<string, string> | null>(null);
  const [orig, setOrig] = useState<Record<string, string>>({});
  const [tab, setTab] = useState('business');
  const isSuper = me.role === 'super_admin';
  const load = () => adminApi('/admin/settings').then(r => { setS(r.items); setOrig(r.items); });
  useEffect(() => { load(); }, []);
  if (!s) return <p className="text-muted">Loading…</p>;
  const set = (k: string, v: string) => setS({ ...s, [k]: v });
  const inp = (k: string, extra: any = {}) => ({ className: 'input', value: s[k] ?? '', onChange: (e: any) => set(k, e.target.value), 'data-testid': `setting-${k}`, ...extra });
  const bool = (k: string, label: string, superOnly = false) => <Toggle checked={s[k] === '1'} onChange={v => set(k, v ? '1' : '0')} label={label} testid={`setting-${k}`} disabled={superOnly && !isSuper} />;
  const social = JSON.parse(s.social_links || '{}');
  const sections: string[] = JSON.parse(s.home_sections || '[]');
  const allSections = Object.keys(SECTION_LABEL);
  const move = (i: number, d: number) => { const n = [...sections]; [n[i], n[i + d]] = [n[i + d], n[i]]; set('home_sections', JSON.stringify(n)); };
  const save = async () => {
    const items = Object.fromEntries(Object.entries(s).filter(([k, v]) => orig[k] !== v && k !== 'smartsupp_key'));
    if (!Object.keys(items).length) { toast('No changes to save'); return; }
    try { await adminApi('/admin/settings', { method: 'PUT', json: { items } }); toast('Settings saved'); load(); reloadSite(); } catch (e: any) { toast(e.message, 'err'); }
  };
  return (
    <>
      <PageTitle title="Settings" sub="Business details, contact channels, appearance and website options." actions={<button onClick={save} className="btn-primary py-2.5" data-testid="settings-save-btn"><Save className="h-4 w-4" />Save settings</button>} />
      <div className="mb-6 flex flex-wrap gap-1 rounded-full border border-line/10 bg-surface p-1">{TABS.map(([k, l]) => <button key={k} onClick={() => setTab(k)} data-testid={`settings-tab-${k}`} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === k ? 'bg-primary text-bg' : 'hover:bg-soft'}`}>{l}</button>)}</div>
      <div className="card space-y-6 p-6 md:p-8">
        {tab === 'business' && <>
          <div className="grid gap-5 md:grid-cols-2">
            <F label="Company name"><input {...inp('company_name')} /></F>
            <F label="Telephone"><input {...inp('phone')} /></F>
            <F label="Public email address" hint="Shown on the website"><input type="email" {...inp('email')} /></F>
            <F label="Inquiry notification email" hint={isSuper ? 'Receives new inquiry alerts (defaults to public email)' : 'Super Administrator only'}><input type="email" {...inp('notification_email', { disabled: !isSuper })} /></F>
            <F label="Business hours"><input {...inp('business_hours')} placeholder="Mon–Fri 09:00–18:00 CET" /></F>
            <F label="Default currency"><select {...inp('default_currency')}>{['EUR', 'USD', 'GBP', 'AED', 'CNY'].map(c => <option key={c}>{c}</option>)}</select></F>
            <F label="Default language"><select {...inp('default_language')}>{LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}</select></F>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {[['head_office', 'Head office'], ['branch_office', 'Branch office']].map(([k, l]) => (
              <div key={k} className="space-y-3 rounded-2xl border border-line/10 p-5"><p className="font-serif text-xl">{l}</p>
                <F label="Name"><input {...inp(`${k}_name`)} /></F><F label="Address"><textarea rows={2} {...inp(`${k}_address`)} /></F>
                <F label="Google Maps embed URL" hint="Google Maps → Share → Embed a map → copy the src URL"><input {...inp(`${k}_map`)} /></F></div>
            ))}
          </div>
          <div><span className="label">Social media links</span><div className="grid gap-3 md:grid-cols-4">{['linkedin', 'facebook', 'instagram', 'x'].map(k => <input key={k} className="input" placeholder={`${k} URL`} value={social[k] || ''} onChange={e => set('social_links', JSON.stringify({ ...social, [k]: e.target.value }))} data-testid={`setting-social-${k}`} />)}</div></div>
        </>}
        {tab === 'chat' && <>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-line/10 p-5"><p className="font-serif text-xl">WhatsApp</p>{bool('whatsapp_enabled', 'Show WhatsApp button')}
              <F label="WhatsApp number" hint={`Link: ${waLink(s.whatsapp_number) || '—'}`}><input {...inp('whatsapp_number')} placeholder="+34612226976" /></F></div>
            <div className="space-y-3 rounded-2xl border border-line/10 p-5"><p className="font-serif text-xl">Telegram</p>{bool('telegram_enabled', 'Show Telegram button')}
              <F label="Telegram link" hint="Format: https://t.me/yourusername"><input {...inp('telegram_link')} placeholder="https://t.me/username" /></F></div>
          </div>
          <p className="text-xs text-muted">Save settings to apply WhatsApp and Telegram changes.</p>
          <SmartsuppCard s={s} reload={() => { load(); reloadSite(); }} />
        </>}
        {tab === 'appearance' && <>
          <div className="grid gap-6 md:grid-cols-2">
            <ImageField label="Company logo" value={s.logo_url} onChange={v => set('logo_url', v)} testid="setting-logo" />
            <ImageField label="Favicon" value={s.favicon_url} onChange={v => set('favicon_url', v)} testid="setting-favicon" />
            <ImageField label="Homepage hero image" value={s.hero_image} onChange={v => set('hero_image', v)} testid="setting-hero-image" />
            <ImageField label="Company introduction image" value={s.intro_image} onChange={v => set('intro_image', v)} testid="setting-intro-image" />
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            <F label="Primary colour (light theme)"><div className="flex gap-2"><input type="color" className="h-11 w-14 rounded-lg" value={s.color_primary} onChange={e => set('color_primary', e.target.value.toUpperCase())} /><input {...inp('color_primary')} /></div></F>
            <F label="Accent colour (light theme)"><div className="flex gap-2"><input type="color" className="h-11 w-14 rounded-lg" value={s.color_accent} onChange={e => set('color_accent', e.target.value.toUpperCase())} /><input {...inp('color_accent')} /></div></F>
            <F label="Default theme"><select {...inp('default_theme')}><option value="system">Follow device preference</option><option value="light">Light</option><option value="dark">Dark</option></select></F>
          </div>
          <div><span className="label">Homepage sections (order & visibility)</span>
            <ul className="space-y-2" data-testid="home-sections-list">
              {sections.map((k, i) => <li key={k} className="flex items-center gap-3 rounded-xl bg-soft/60 px-4 py-2.5 text-sm"><span className="w-6 font-serif text-accent">{i + 1}</span><span className="flex-1 font-semibold">{SECTION_LABEL[k]}</span>
                <button disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up" className="disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                <button disabled={i === sections.length - 1} onClick={() => move(i, 1)} aria-label="Move down" className="disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                <Toggle checked onChange={() => set('home_sections', JSON.stringify(sections.filter(x => x !== k)))} testid={`section-toggle-${k}`} /></li>)}
              {allSections.filter(k => !sections.includes(k)).map(k => <li key={k} className="flex items-center gap-3 rounded-xl border border-dashed border-line/15 px-4 py-2.5 text-sm text-muted"><span className="w-6" /><span className="flex-1">{SECTION_LABEL[k]} (hidden)</span><Toggle checked={false} onChange={() => set('home_sections', JSON.stringify([...sections, k]))} testid={`section-toggle-${k}`} /></li>)}
            </ul>
          </div>
        </>}
        {tab === 'website' && <>
          <div className="flex flex-wrap gap-8">{bool('announcement_enabled', 'Show announcement bar')}{bool('maintenance_mode', 'Maintenance mode', true)}{bool('online_payment_enabled', 'Online payment (future)', true)}</div>
          <p className="text-xs text-muted">The announcement text is edited in “Homepage & Text” → Announcement bar (per language). Maintenance mode hides the public site from visitors who are not signed in as administrators. Online payment is not connected to a provider yet; while off, the site shows the sales-team notice.</p>
          <F label="Default SEO title"><input {...inp('seo_title')} /></F>
          <F label="Default SEO description"><textarea rows={3} {...inp('seo_description')} /></F>
          <F label="Google Analytics measurement ID" hint={isSuper ? 'Format G-XXXXXXX. Loaded only after cookie consent.' : 'Super Administrator only'}><input {...inp('ga_measurement_id', { disabled: !isSuper })} placeholder="G-XXXXXXXXXX" /></F>
        </>}
      </div>
    </>
  );
}
