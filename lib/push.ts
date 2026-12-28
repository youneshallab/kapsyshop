import webpush from 'web-push';
import { createSupabaseServiceClient } from '@/lib/supabase/server';

export interface PushNotificationPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}

function configureVapid(): boolean {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || 'mailto:kapsyshop@gmail.com';

  if (!publicKey || !privateKey) {
    return false;
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);
  return true;
}

export async function sendPushToSubscriptions(
  subscriptions: Array<{ id: string; endpoint: string; p256dh: string; auth: string }>,
  payload: PushNotificationPayload,
  onExpired?: (ids: string[]) => Promise<void>
): Promise<{ sent: number; failed: number }> {
  if (!configureVapid() || subscriptions.length === 0) {
    return { sent: 0, failed: 0 };
  }

  const body = JSON.stringify(payload);
  const expiredIds: string[] = [];
  let sent = 0;
  let failed = 0;

  await Promise.all(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          body
        );
        sent += 1;
      } catch (err: unknown) {
        failed += 1;
        const statusCode =
          typeof err === 'object' && err !== null && 'statusCode' in err
            ? Number((err as { statusCode?: number }).statusCode)
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          expiredIds.push(sub.id);
        }
      }
    })
  );

  if (expiredIds.length > 0 && onExpired) {
    await onExpired(expiredIds);
  }

  return { sent, failed };
}

export async function notifyAdminsOfOrder(payload: PushNotificationPayload) {
  const serviceClient = createSupabaseServiceClient();
  if (!serviceClient) {
    return { sent: 0, failed: 0, skipped: 'missing_service_role_key' as const };
  }

  const { data: subs, error } = await serviceClient
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth');

  if (error || !subs || subs.length === 0) {
    return { sent: 0, failed: 0 };
  }

  return sendPushToSubscriptions(subs, payload, async (expiredIds) => {
    await serviceClient.from('push_subscriptions').delete().in('id', expiredIds);
  });
}
