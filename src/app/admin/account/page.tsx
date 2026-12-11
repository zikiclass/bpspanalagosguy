'use client';
import { useState } from 'react';
import { adminApi } from '@/lib/api';
import { F, PageTitle } from '@/components/admin/kit';
import { ROLE_LABEL, useAdmin } from '@/components/admin/Shell';
import { useSite } from '@/components/SiteProvider';

export default function AccountPage() {
  const { me } = useAdmin();
  const { toast } = useSite();
  const [f, setF] = useState({ current_password: '', new_password: '' });
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await adminApi('/auth/change-password', { method: 'POST', json: f }); toast('Password changed'); setF({ current_password: '', new_password: '' }); } catch (e: any) { toast(e.message, 'err'); }
  };
  return (
    <>
      <PageTitle title="My account" sub={`${me.name} · ${me.email} · ${ROLE_LABEL[me.role]}`} />
      <form onSubmit={save} className="card max-w-md space-y-4 p-6" data-testid="change-password-form">
        <F label="Current password"><input type="password" required className="input" value={f.current_password} onChange={e => setF({ ...f, current_password: e.target.value })} data-testid="current-password-input" /></F>
        <F label="New password" hint="At least 10 characters with letters and numbers"><input type="password" required className="input" value={f.new_password} onChange={e => setF({ ...f, new_password: e.target.value })} data-testid="new-password-input" /></F>
        <button className="btn-primary" data-testid="change-password-btn">Change password</button>
      </form>
    </>
  );
}
