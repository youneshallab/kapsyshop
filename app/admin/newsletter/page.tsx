import { redirect } from 'next/navigation';
import { getAuthenticatedAdmin } from '@/lib/supabase/server';
import NewsletterManager, { type SubscriberRow } from '@/components/admin/NewsletterManager';

export const dynamic = 'force-dynamic';

export default async function AdminNewsletterPage() {
  const auth = await getAuthenticatedAdmin();
  if (!auth) redirect('/admin/login');

  const { data } = await auth.supabase
    .from('newsletter_subscribers')
    .select('id, email, created_at')
    .order('created_at', { ascending: false });

  return <NewsletterManager initialSubscribers={(data ?? []) as SubscriberRow[]} />;
}
