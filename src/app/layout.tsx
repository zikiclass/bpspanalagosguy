import type { Metadata, Viewport } from 'next';
import { DM_Serif_Display, Manrope } from 'next/font/google';
import { SiteProvider } from '@/components/SiteProvider';
import { SITE_URL, serverFetch } from '@/lib/api';
import './globals.css';

const serif = DM_Serif_Display({ subsets: ['latin'], weight: '400', variable: '--font-serif', display: 'swap' });
const sans = Manrope({ subsets: ['latin', 'cyrillic'], variable: '--font-sans', display: 'swap' });

export async function generateMetadata(): Promise<Metadata> {
  const data = await serverFetch<{ settings: Record<string, string> }>('/site');
  const s = data?.settings || {};
  const title = s.seo_title || 'BP Energía España S.A.U.';
  const description = s.seo_description || 'International commodities and refined products trading.';
  return {
    metadataBase: SITE_URL ? new URL(SITE_URL) : undefined,
    title: { default: title, template: `%s | ${s.company_name || 'BP Energía España'}` },
    description,
    icons: s.favicon_url ? [{ url: s.favicon_url }] : undefined,
    openGraph: { type: 'website', title, description, siteName: s.company_name, images: s.hero_image ? [s.hero_image] : [] },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export const viewport: Viewport = { themeColor: [{ media: '(prefers-color-scheme: light)', color: '#F7F6F0' }, { media: '(prefers-color-scheme: dark)', color: '#111A17' }] };

const themeInit = `(function(){try{var t=localStorage.getItem('bp_theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark');var l=localStorage.getItem('bp_lang');if(l){document.documentElement.lang=l;if(l==='ar'&&location.pathname.indexOf('/admin')!==0)document.documentElement.dir='rtl';}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${serif.variable} ${sans.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: themeInit }} /></head>
      <body><SiteProvider>{children}</SiteProvider></body>
    </html>
  );
}
