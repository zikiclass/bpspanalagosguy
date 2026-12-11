'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { F, ImageField, LANGS_ADMIN, PageTitle, Toggle } from '@/components/admin/kit';
import { Markdown } from '@/components/ui';
import { useSite } from '@/components/SiteProvider';

const EMPTY = { title: '', slug: '', content: '', hero_image: '', seo_title: '', seo_description: '', published: true, system_page: 0, translations: {} as Record<string, Record<string, string>> };

export default function PageEditor({ params }: { params: { id: string } }) {
  const isNew = params.id === 'new';
  const router = useRouter();
  const { toast, reloadSite } = useSite();
  const [p, setP] = useState<typeof EMPTY | null>(isNew ? EMPTY : null);
  const [lang, setLang] = useState('en');
  const [preview, setPreview] = useState(false);
  useEffect(() => {
    if (!isNew) adminApi(`/admin/pages/${params.id}`).then(r => { const x = r.page; setP({ ...EMPTY, ...Object.fromEntries(Object.entries(x).map(([k, v]) => [k, v ?? ''])), published: !!Number(x.published), translations: Array.isArray(x.translations) ? {} : x.translations } as any); });
  }, [params.id, isNew]);
  if (!p) return <p className="text-muted">Loading…</p>;
  const val = (f: 'title' | 'content') => (lang === 'en' ? p[f] : p.translations[lang]?.[f] || '');
  const setVal = (f: 'title' | 'content', v: string) => (lang === 'en' ? setP({ ...p, [f]: v }) : setP({ ...p, translations: { ...p.translations, [lang]: { ...(p.translations[lang] || {}), [f]: v } } }));
  const save = async () => {
    try {
      if (isNew) { const r = await adminApi('/admin/pages', { method: 'POST', json: p }); toast('Page created'); router.replace(`/admin/pages/${r.id}`); }
      else { await adminApi(`/admin/pages/${params.id}`, { method: 'PUT', json: p }); toast('Page saved'); }
      reloadSite();
    } catch (e: any) { toast(e.message, 'err'); }
  };
  return (
    <>
      <Link href="/admin/pages" className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-accent"><ArrowLeft className="h-4 w-4" />All pages</Link>
      <PageTitle title={isNew ? 'New page' : p.title} actions={<button onClick={save} className="btn-primary py-2.5" data-testid="page-save-btn"><Save className="h-4 w-4" />Save page</button>} />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="card space-y-4 p-6 xl:col-span-2">
          <div className="flex flex-wrap gap-1">{LANGS_ADMIN.map(l => <button key={l} onClick={() => setLang(l)} data-testid={`page-lang-${l}`} className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase ${lang === l ? 'bg-accent text-charcoal' : 'bg-soft'}`}>{l}</button>)}</div>
          {lang !== 'en' && <p className="text-xs text-muted">Translation for {lang.toUpperCase()} — empty fields show the English version.</p>}
          <F label="Title"><input className="input" dir={lang === 'ar' ? 'rtl' : 'ltr'} value={val('title')} onChange={e => setVal('title', e.target.value)} data-testid="page-title-input" /></F>
          <div className="flex items-center justify-between"><span className="label">Content</span><button onClick={() => setPreview(!preview)} className="text-xs font-semibold text-bronze dark:text-accent">{preview ? 'Edit' : 'Preview'}</button></div>
          {preview ? <div className="min-h-[300px] rounded-xl border border-line/10 p-6"><Markdown text={val('content')} /></div> :
            <textarea rows={18} className="input font-mono text-xs leading-relaxed" dir={lang === 'ar' ? 'rtl' : 'ltr'} value={val('content')} onChange={e => setVal('content', e.target.value)} data-testid="page-content-input" />}
          <p className="text-xs text-muted">Formatting: <code>## Heading</code>, <code>### Sub-heading</code> (FAQ questions), <code>- list item</code>, <code>1. numbered</code>, <code>**bold**</code>, <code>[link](https://…)</code>. HTML and scripts are not allowed.</p>
        </div>
        <div className="card space-y-4 p-6">
          <Toggle checked={p.published} onChange={v => setP({ ...p, published: v })} label="Published" testid="page-published-toggle" />
          <F label="URL slug" hint={p.system_page ? 'System page URLs cannot change' : 'Leave empty to generate from title'}><input className="input" disabled={!!Number(p.system_page)} value={p.slug} onChange={e => setP({ ...p, slug: e.target.value })} data-testid="page-slug-input" /></F>
          <ImageField label="Header image" value={p.hero_image} onChange={v => setP({ ...p, hero_image: v })} testid="page-hero-image" />
          <F label="SEO title"><input className="input" value={p.seo_title} onChange={e => setP({ ...p, seo_title: e.target.value })} /></F>
          <F label="SEO description"><textarea rows={3} className="input" value={p.seo_description} onChange={e => setP({ ...p, seo_description: e.target.value })} /></F>
        </div>
      </div>
    </>
  );
}
