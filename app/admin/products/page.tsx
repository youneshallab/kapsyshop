import { redirect } from 'next/navigation';
import { getAuthenticatedAdmin } from '@/lib/supabase/server';
import ProductsManager, { type AdminProduct } from '@/components/admin/ProductsManager';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  const auth = await getAuthenticatedAdmin();
  if (!auth) redirect('/admin/login');

  const { data } = await auth.supabase
    .from('products')
    .select(
      `
      id, slug, name, category, description, materials, size, price,
      primary_color_name, primary_color_hex, secondary_color_name, secondary_color_hex,
      stock, is_active,
      product_images ( id, url, alt, sort_order )
    `
    )
    .order('id', { ascending: false });

  const products = ((data ?? []) as unknown as AdminProduct[]).map((p) => ({
    ...p,
    price: Number(p.price),
    product_images: [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
  }));

  return <ProductsManager initialProducts={products} />;
}
