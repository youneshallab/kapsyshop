import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getAuthenticatedAdmin } from '@/lib/supabase/server';
import OrdersManager, { type AdminOrder } from '@/components/admin/OrdersManager';
import { OrdersSkeleton } from '@/components/admin/AdminSkeletons';

export const dynamic = 'force-dynamic';

async function OrdersData({ initialQuery }: { initialQuery: string }) {
  const auth = await getAuthenticatedAdmin();
  if (!auth) redirect('/admin/login');

  const { data } = await auth.supabase
    .from('orders')
    .select(
      `
      id, order_number, tracking_code, full_name, phone, city, address, comment,
      payment_method, subtotal, shipping, total, status, carrier_name, tracking_url,
      internal_notes, created_at,
      order_items ( id, product_id, product_name, product_image, selected_color, unit_price, quantity, line_total )
    `
    )
    .order('created_at', { ascending: false });

  const orders = ((data ?? []) as unknown as AdminOrder[]).map((o) => ({
    ...o,
    tracking_code: o.tracking_code ?? '',
    carrier_name: o.carrier_name ?? '',
    tracking_url: o.tracking_url ?? '',
    subtotal: Number(o.subtotal),
    shipping: Number(o.shipping),
    total: Number(o.total),
    order_items: (o.order_items ?? []).map((it) => ({
      ...it,
      unit_price: Number(it.unit_price),
      line_total: Number(it.line_total),
    })),
  }));

  return <OrdersManager initialOrders={orders} initialQuery={initialQuery} />;
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  return (
    <Suspense fallback={<OrdersSkeleton />}>
      <OrdersData initialQuery={q ?? ''} />
    </Suspense>
  );
}
