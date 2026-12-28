import { redirect } from 'next/navigation';
import { getAuthenticatedAdmin } from '@/lib/supabase/server';
import OrdersManager, { type AdminOrder } from '@/components/admin/OrdersManager';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const auth = await getAuthenticatedAdmin();
  if (!auth) redirect('/admin/login');

  const { q } = await searchParams;

  const { data } = await auth.supabase
    .from('orders')
    .select(
      `
      id, order_number, full_name, phone, city, address, comment,
      payment_method, subtotal, shipping, total, status, internal_notes, created_at,
      order_items ( id, product_id, product_name, product_image, unit_price, quantity, line_total )
    `
    )
    .order('created_at', { ascending: false });

  const orders = ((data ?? []) as unknown as AdminOrder[]).map((o) => ({
    ...o,
    subtotal: Number(o.subtotal),
    shipping: Number(o.shipping),
    total: Number(o.total),
    order_items: (o.order_items ?? []).map((it) => ({
      ...it,
      unit_price: Number(it.unit_price),
      line_total: Number(it.line_total),
    })),
  }));

  return <OrdersManager initialOrders={orders} initialQuery={q ?? ''} />;
}
