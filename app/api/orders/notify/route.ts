import { NextResponse } from 'next/server';
import { notifyAdminsOfOrder } from '@/lib/push';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      orderNumber?: string;
      fullName?: string;
      city?: string;
      total?: number;
      paymentMethod?: string;
    };

    if (!body.orderNumber || !body.fullName) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const paymentLabel =
      body.paymentMethod === 'bank_transfer' ? 'Virement bancaire' : 'Paiement à la livraison';

    const result = await notifyAdminsOfOrder({
      title: `Nouvelle commande #${body.orderNumber} — ${body.total ?? 0} dhs`,
      body: `${body.fullName}${body.city ? ` · ${body.city}` : ''} · ${paymentLabel}`,
      url: '/admin/orders',
      tag: `order-${body.orderNumber}`,
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error('[orders/notify]', err);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
