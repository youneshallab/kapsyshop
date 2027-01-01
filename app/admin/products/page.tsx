import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getAuthenticatedAdmin } from '@/lib/supabase/server';
import ProductsManager, { type AdminProduct } from '@/components/admin/ProductsManager';
import type { AdminCategory, AdminFilterGroup } from '@/components/admin/FiltersManager';
import { ProductsSkeleton } from '@/components/admin/AdminSkeletons';

export const dynamic = 'force-dynamic';

async function ProductsData() {
  const auth = await getAuthenticatedAdmin();
  if (!auth) redirect('/admin/login');

  const [{ data: productsData }, { data: catsData }, { data: filtersData }] = await Promise.all([
    auth.supabase
      .from('products')
      .select(
        `
        id, slug, name, name_en, name_ar, category, category_id,
        description, description_en, description_ar,
        materials, materials_en, materials_ar,
        size, size_en, size_ar, price,
        primary_color_name, primary_color_name_en, primary_color_name_ar, primary_color_hex,
        secondary_color_name, secondary_color_name_en, secondary_color_name_ar, secondary_color_hex,
        stock, is_active,
        product_images ( id, url, alt, sort_order, color_variant_id ),
        product_color_variants ( id, name_fr, name_en, name_ar, hex, secondary_hex, sort_order ),
        product_filter_options ( option_id )
      `
      )
      .order('id', { ascending: false }),
    auth.supabase
      .from('categories')
      .select('id, slug, parent_id, name_fr, name_en, name_ar, sort_order, is_active')
      .order('sort_order', { ascending: true }),
    auth.supabase
      .from('filter_groups')
      .select(
        `
        id, slug, name_fr, name_en, name_ar, display_type, sort_order, is_active,
        filter_options ( id, group_id, slug, label_fr, label_en, label_ar, color_hex, sort_order )
      `
      )
      .order('sort_order', { ascending: true }),
  ]);

  const products = ((productsData ?? []) as unknown as AdminProduct[]).map((p) => ({
    ...p,
    price: Number(p.price),
    product_images: [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    product_color_variants: [...(p.product_color_variants ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    ),
  }));

  const categories = (catsData ?? []) as AdminCategory[];

  const filterGroups = ((filtersData ?? []) as unknown as AdminFilterGroup[]).map((g) => ({
    ...g,
    filter_options: [...(g.filter_options ?? [])].sort((a, b) => a.sort_order - b.sort_order),
  }));

  return (
    <ProductsManager
      initialProducts={products}
      categories={categories}
      filterGroups={filterGroups}
    />
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<ProductsSkeleton />}>
      <ProductsData />
    </Suspense>
  );
}
