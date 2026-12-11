export const API_URL = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  status: number; field?: string;
  constructor(msg: string, status: number, field?: string) { super(msg); this.status = status; this.field = field; }
}

const TOKEN_KEY = 'bp_admin_token';
export const getToken = () => (typeof window === 'undefined' ? null : localStorage.getItem(TOKEN_KEY));
export const setToken = (t: string | null) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

export async function api<T = any>(path: string, opts: RequestInit & { json?: unknown; auth?: boolean } = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json', ...(opts.headers as Record<string, string>) };
  if (opts.json !== undefined) headers['Content-Type'] = 'application/json';
  if (opts.auth) { const t = getToken(); if (t) headers.Authorization = `Bearer ${t}`; }
  const res = await fetch(`${API_URL}${path}`, { ...opts, headers, body: opts.json !== undefined ? JSON.stringify(opts.json) : opts.body, cache: 'no-store' });
  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('application/json') ? await res.json() : await res.text();
  if (!res.ok) {
    if (res.status === 401 && opts.auth && typeof window !== 'undefined' && !path.startsWith('/auth/login')) {
      setToken(null);
      if (!location.pathname.startsWith('/admin/login')) location.href = '/admin/login';
    }
    throw new ApiError((data && data.error) || 'Request failed', res.status, data?.field);
  }
  return data as T;
}

export const adminApi = <T = any>(path: string, opts: RequestInit & { json?: unknown } = {}) => api<T>(path, { ...opts, auth: true });

export async function uploadImage(file: File): Promise<string> {
  const fd = new FormData();
  fd.append('file', file);
  const r = await api<{ url: string }>('/admin/upload', { method: 'POST', body: fd, auth: true });
  return r.url;
}

export async function downloadCsv(path: string, filename: string) {
  const res = await fetch(`${API_URL}${path}`, { headers: { Authorization: `Bearer ${getToken()}` } });
  if (!res.ok) throw new Error('Export failed');
  const blob = await res.blob();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  URL.revokeObjectURL(a.href);
}

export const waLink = (num?: string, text?: string) => {
  const digits = (num || '').replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}` : '';
};

export function formatPrice(price: number | null, currency: string, lang = 'en') {
  if (price === null || price === undefined) return null;
  try { return new Intl.NumberFormat(lang, { style: 'currency', currency, maximumFractionDigits: 2 }).format(price); }
  catch { return `${price} ${currency}`; }
}

export async function serverFetch<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate: 60 } });
    return res.ok ? ((await res.json()) as T) : null;
  } catch { return null; }
}
