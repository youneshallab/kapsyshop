import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getAuthenticatedAdmin } from '@/lib/supabase/server';
import NewsletterManager, { type SubscriberRow } from '@/components/admin/NewsletterManager';
import { NewsletterSkeleton } from '@/components/admin/AdminSkeletons';

export const dynamic = 'force-dynamic';

async function NewsletterData() {
  const auth = await getAuthenticatedAdmin();
  if (!auth) redirect('/admin/login');

  const { data } = await auth.supabase
    .from('newsletter_subscribers')
    .select('id, email, created_at')
    .order('created_at', { ascending: false });

  return <NewsletterManager initialSubscribers={(data ?? []) as SubscriberRow[]} />;
}

export default function AdminNewsletterPage() {
  return (
    <Suspense fallback={<NewsletterSkeleton />}>
      <NewsletterData />
    </Suspense>
  );
}
