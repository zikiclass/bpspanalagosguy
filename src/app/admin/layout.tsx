'use client';
import { usePathname } from 'next/navigation';
import { AdminShell } from '@/components/admin/Shell';

const PUBLIC = ['/admin/login', '/admin/forgot-password', '/admin/reset-password'];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (PUBLIC.some(p => pathname.startsWith(p))) return <>{children}</>;
  return <AdminShell>{children}</AdminShell>;
}
