'use client';
import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Loader2, Lock } from 'lucide-react';
import { api, setToken } from '@/lib/api';

export function AuthCard({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  useEffect(() => { document.documentElement.dir = 'ltr'; }, []);
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="grain relative hidden overflow-hidden bg-forest lg:block">
        <img src="https://static.prod-images.emergentagent.com/jobs/2471be12-91a3-4f68-939a-6112dbf6f445/images/5b3291f3ab14d79e58716d87e1fcaceeb32264482bb721c8cb689e35d4c2f626.jpeg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="relative z-10 flex h-full flex-col justify-end p-16 text-ivory"><p className="font-serif text-5xl leading-tight">BP Energía España<br />Administration</p><p className="mt-4 text-ivory/60">Products, inquiries and website content.</p></div>
      </div>
      <div className="grid place-items-center p-6">
        <div className="w-full max-w-sm">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-primary text-bg"><Lock className="h-5 w-5" /></span>
          <h1 className="mt-6 text-4xl">{title}</h1>{sub && <p className="mt-2 text-sm text-muted">{sub}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}

function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { const r = await api('/auth/login', { method: 'POST', json: { email, password } }); setToken(r.token); router.replace('/admin'); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  return (
    <AuthCard title="Sign in" sub="Authorised administrators only.">
      <form onSubmit={submit} className="space-y-4" data-testid="admin-login-form">
        <label className="block"><span className="label">Email</span><input data-testid="admin-login-email-input" type="email" required className="input" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" /></label>
        <label className="block"><span className="label">Password</span><input data-testid="admin-login-password-input" type="password" required className="input" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" /></label>
        {err && <p data-testid="admin-login-error" role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{err}</p>}
        <button data-testid="admin-login-submit-btn" disabled={busy} className="btn-primary w-full py-3.5">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign in'}</button>
        <Link href="/admin/forgot-password" className="block text-center text-sm text-muted hover:text-accent" data-testid="admin-forgot-link">Forgot your password?</Link>
      </form>
    </AuthCard>
  );
}

function ForgotForm() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try { const r = await api('/auth/forgot', { method: 'POST', json: { email } }); setMsg(r.message); } catch (e: any) { setMsg(e.message); } finally { setBusy(false); }
  };
  return (
    <AuthCard title="Reset password" sub="We will email a reset link to the administrator address.">
      <form onSubmit={submit} className="space-y-4">
        <input data-testid="forgot-email-input" type="email" required className="input" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        {msg && <p data-testid="forgot-message" className="rounded-xl bg-soft px-4 py-3 text-sm">{msg}</p>}
        <button data-testid="forgot-submit-btn" disabled={busy} className="btn-primary w-full">Send reset link</button>
        <Link href="/admin/login" className="block text-center text-sm text-muted hover:text-accent">Back to sign in</Link>
      </form>
    </AuthCard>
  );
}

function ResetForm() {
  const sp = useSearchParams();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr('');
    try { await api('/auth/reset', { method: 'POST', json: { token: sp.get('token'), password } }); router.replace('/admin/login'); } catch (e: any) { setErr(e.message); }
  };
  return (
    <AuthCard title="Choose a new password" sub="At least 10 characters with letters and numbers.">
      <form onSubmit={submit} className="space-y-4">
        <input data-testid="reset-password-input" type="password" required className="input" placeholder="New password" value={password} onChange={e => setPassword(e.target.value)} />
        {err && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{err}</p>}
        <button data-testid="reset-submit-btn" className="btn-primary w-full">Save password</button>
      </form>
    </AuthCard>
  );
}

export default function AuthPage() {
  const p = usePathname();
  return <Suspense>{p.startsWith('/admin/forgot') ? <ForgotForm /> : p.startsWith('/admin/reset') ? <ResetForm /> : <LoginForm />}</Suspense>;
}
