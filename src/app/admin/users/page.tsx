'use client';
import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { Confirm, F, Modal, PageTitle, Td, Th, Toggle, fmtDate } from '@/components/admin/kit';
import { ROLE_LABEL, useAdmin } from '@/components/admin/Shell';
import { useSite } from '@/components/SiteProvider';

const EMPTY = { id: 0, name: '', email: '', role: 'admin', active: true, password: '' };

export default function UsersAdmin() {
  const { me } = useAdmin();
  const { toast } = useSite();
  const [items, setItems] = useState<any[]>([]);
  const [edit, setEdit] = useState<typeof EMPTY | null>(null);
  const [del, setDel] = useState<any>(null);
  const load = () => adminApi('/admin/users').then(r => setItems(r.items)).catch(e => toast(e.message, 'err'));
  useEffect(() => { load(); }, []); // eslint-disable-line
  if (me.role !== 'super_admin') return <p className="text-muted">Only a Super Administrator can manage administrators.</p>;
  const save = async () => {
    if (!edit) return;
    try { await adminApi(edit.id ? `/admin/users/${edit.id}` : '/admin/users', { method: edit.id ? 'PUT' : 'POST', json: edit }); toast('Administrator saved'); setEdit(null); load(); }
    catch (e: any) { toast(e.message, 'err'); }
  };
  const remove = async () => { try { await adminApi(`/admin/users/${del.id}`, { method: 'DELETE' }); toast('Administrator deleted'); load(); } catch (e: any) { toast(e.message, 'err'); } setDel(null); };
  return (
    <>
      <PageTitle title="Administrators" sub="Role-based access: Super Administrator, Administrator, Product Manager, Inquiry Manager." actions={<button onClick={() => setEdit(EMPTY)} className="btn-primary py-2.5" data-testid="add-admin-btn"><Plus className="h-4 w-4" />Add administrator</button>} />
      <div className="card overflow-x-auto"><table className="w-full text-sm" data-testid="admins-table">
        <thead className="border-b border-line/10"><tr><Th>Name</Th><Th>Email</Th><Th>Role</Th><Th>Status</Th><Th>Last login</Th><Th /></tr></thead>
        <tbody>{items.map(u => (
          <tr key={u.id} className="border-b border-line/5" data-testid={`admin-row-${u.email}`}>
            <Td className="font-semibold">{u.name}</Td><Td>{u.email}</Td><Td>{ROLE_LABEL[u.role]}</Td><Td>{Number(u.active) ? 'Active' : 'Disabled'}</Td><Td className="text-muted">{fmtDate(u.last_login_at)}</Td>
            <Td><div className="flex justify-end gap-1">
              <button onClick={() => setEdit({ ...EMPTY, ...u, active: !!Number(u.active), password: '' })} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-soft" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
              {u.id !== me.id && <button onClick={() => setDel(u)} className="grid h-9 w-9 place-items-center rounded-lg text-red-600 hover:bg-soft" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>}
            </div></Td>
          </tr>
        ))}</tbody>
      </table></div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'Edit administrator' : 'New administrator'} testid="admin-user-modal">
        {edit && <div className="space-y-4">
          <F label="Name"><input className="input" value={edit.name} onChange={e => setEdit({ ...edit, name: e.target.value })} data-testid="admin-user-name-input" /></F>
          <F label="Email"><input type="email" className="input" value={edit.email} onChange={e => setEdit({ ...edit, email: e.target.value })} data-testid="admin-user-email-input" /></F>
          <F label="Role"><select className="input" value={edit.role} onChange={e => setEdit({ ...edit, role: e.target.value })} data-testid="admin-user-role-select">{Object.entries(ROLE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></F>
          <F label={edit.id ? 'New password (optional)' : 'Password'} hint="At least 10 characters with letters and numbers"><input type="password" className="input" value={edit.password} onChange={e => setEdit({ ...edit, password: e.target.value })} data-testid="admin-user-password-input" /></F>
          {!!edit.id && <Toggle checked={edit.active} onChange={v => setEdit({ ...edit, active: v })} label="Active" />}
          <div className="flex justify-end"><button onClick={save} className="btn-primary" data-testid="admin-user-save-btn">Save</button></div>
        </div>}
      </Modal>
      <Confirm open={!!del} onClose={() => setDel(null)} onConfirm={remove} text={`Delete administrator ${del?.email}?`} />
    </>
  );
}
