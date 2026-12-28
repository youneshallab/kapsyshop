import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/supabase/server';
import { sendPushToSubscriptions } from '@/lib/push';

export async function POST() {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: subs, error } = await auth.supabase
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!subs || subs.length === 0) {
    return NextResponse.json(
      { error: 'Aucun appareil abonné aux notifications pour le moment.' },
      { status: 400 }
    );
  }

  const result = await sendPushToSubscriptions(
    subs,
    {
      title: 'Kapsy Admin — Test réussi',
      body: 'Les notifications de nouvelles commandes fonctionnent sur cet appareil !',
      url: '/admin/orders',
      tag: 'kapsy-test',
    },
    async (expiredIds) => {
      await auth.supabase.from('push_subscriptions').delete().in('id', expiredIds);
    }
  );

  return NextResponse.json(result);
}
