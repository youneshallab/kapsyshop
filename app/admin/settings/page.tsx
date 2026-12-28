import { redirect } from 'next/navigation';
import { ADMIN_EMAILS, getAuthenticatedAdmin } from '@/lib/supabase/server';
import PushSettingsClient, { type PushDeviceRow } from '@/components/admin/PushSettingsClient';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const auth = await getAuthenticatedAdmin();
  if (!auth) redirect('/admin/login');

  const { data } = await auth.supabase
    .from('push_subscriptions')
    .select('id, endpoint, device_label, created_at')
    .order('created_at', { ascending: false });

  const hasServiceRoleKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? '';

  return (
    <PushSettingsClient
      initialDevices={(data ?? []) as PushDeviceRow[]}
      adminEmails={[...ADMIN_EMAILS]}
      vapidPublicKey={vapidPublicKey}
      hasServiceRoleKey={hasServiceRoleKey}
    />
  );
}
