import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import type {
  Category,
  FilterGroup,
  FilterOption,
  OrderPayload,
  Product,
  ProductColorVariant,
  ProductImage,
} from '@/types';

interface ProductImageRow {
  url: string;
  alt: string;
  width: number | null;
  height: number | null;
  sort_order: number;
  color_variant_id: string | null;
}

interface ProductColorVariantRow {
  id: string;
  name_fr: string;
  name_en: string;
  name_ar: string;
  hex: string;
  secondary_hex: string | null;
  sort_order: number;
}

interface ProductFilterRow {
  option_id: string;
}

interface ProductRow {
  id: number;
  slug: string;
  name: string;
  name_en: string | null;
  name_ar: string | null;
  category: string;
  category_id: string | null;
  description: string;
  description_en: string | null;
  description_ar: string | null;
  materials: string | null;
  materials_en: string | null;
  materials_ar: string | null;
  size: string | null;
  size_en: string | null;
  size_ar: string | null;
  price: number | string;
  primary_color_name: string;
  primary_color_name_en: string | null;
  primary_color_name_ar: string | null;
  primary_color_hex: string;
  secondary_color_name: string;
  secondary_color_name_en: string | null;
  secondary_color_name_ar: string | null;
  secondary_color_hex: string;
  stock: number;
  is_active: boolean;
  product_images: ProductImageRow[] | null;
  product_color_variants?: ProductColorVariantRow[] | null;
  product_filter_options?: ProductFilterRow[] | null;
}

interface CategoryRow {
  id: string;
  slug: string;
  parent_id: string | null;
  name_fr: string;
  name_en: string;
  name_ar: string;
  sort_order: number;
  is_active: boolean;
}

interface FilterOptionRow {
  id: string;
  group_id: string;
  slug: string;
  label_fr: string;
  label_en: string;
  label_ar: string;
  color_hex: string | null;
  sort_order: number;
}

interface FilterGroupRow {
  id: string;
  slug: string;
  name_fr: string;
  name_en: string;
  name_ar: string;
  display_type: 'pills' | 'color';
  sort_order: number;
  is_active: boolean;
  filter_options: FilterOptionRow[] | null;
}

export interface PlacedOrderResult {
  orderId: string;
  orderNumber: string;
  trackingCode: string;
  subtotal: number;
  shipping: number;
  total: number;
}

const PRODUCT_SELECT = `
  id, slug, name, name_en, name_ar, category, category_id,
  description, description_en, description_ar,
  materials, materials_en, materials_ar,
  size, size_en, size_ar, price,
  primary_color_name, primary_color_name_en, primary_color_name_ar, primary_color_hex,
  secondary_color_name, secondary_color_name_en, secondary_color_name_ar, secondary_color_hex,
  stock, is_active,
  product_images ( url, alt, width, height, sort_order, color_variant_id ),
  product_color_variants ( id, name_fr, name_en, name_ar, hex, secondary_hex, sort_order ),
  product_filter_options ( option_id )
`;

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (cachedClient) return cachedClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    console.warn(
      '[supabase] Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.'
    );
    return null;
  }

  cachedClient = createClient(url, key, {
    auth: {
      persistSession: false,
    },
  });
  return cachedClient;
}

function mapRowToProduct(row: ProductRow): Product {
  const sortedImages: ProductImage[] = [...(row.product_images ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => ({
      url: img.url,
      alt: img.alt || row.name,
      width: img.width ?? undefined,
      height: img.height ?? undefined,
      colorVariantId: img.color_variant_id ?? null,
    }));

  const sortedVariants: ProductColorVariant[] = [...(row.product_color_variants ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((v) => ({
      id: v.id,
      nameFr: v.name_fr,
      nameEn: v.name_en || v.name_fr,
      nameAr: v.name_ar || v.name_fr,
      hex: v.hex || '#111827',
      secondaryHex: v.secondary_hex,
      sortOrder: v.sort_order,
    }));

  const filterOptionIds = (row.product_filter_options ?? []).map((f) => f.option_id);

  return {
    id: String(row.id),
    name: row.name,
    nameEn: row.name_en || undefined,
    nameAr: row.name_ar || undefined,
    category: row.category,
    categoryId: row.category_id ?? null,
    description: row.description,
    descriptionEn: row.description_en || undefined,
    descriptionAr: row.description_ar || undefined,
    materials: row.materials ?? undefined,
    materialsEn: row.materials_en ?? undefined,
    materialsAr: row.materials_ar ?? undefined,
    size: row.size ?? undefined,
    sizeEn: row.size_en ?? undefined,
    sizeAr: row.size_ar ?? undefined,
    price: Number(row.price) || 0,
    stock: Number(row.stock ?? 0),
    primaryColor: {
      name: row.primary_color_name || '',
      nameEn: row.primary_color_name_en || undefined,
      nameAr: row.primary_color_name_ar || undefined,
      hex: row.primary_color_hex || '#1E3A8A',
    },
    secondaryColor: {
      name: row.secondary_color_name || '',
      nameEn: row.secondary_color_name_en || undefined,
      nameAr: row.secondary_color_name_ar || undefined,
      hex: row.secondary_color_hex || '#000000',
    },
    colorVariants: sortedVariants,
    images: sortedImages,
    filterOptionIds,
  };
}

const fetchProductsCached = unstable_cache(
  async (): Promise<Product[]> => {
    const client = getSupabaseClient();
    if (!client) return [];

    const { data, error } = await client
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('is_active', true)
      .order('price', { ascending: true })
      .order('id', { ascending: true });

    if (error) {
      console.error('[supabase] Failed to fetch products:', error.message);
      return [];
    }

    return ((data ?? []) as unknown as ProductRow[]).map(mapRowToProduct);
  },
  ['supabase-products-v2'],
  { revalidate: 120, tags: ['supabase-products'] }
);

const fetchCategoriesCached = unstable_cache(
  async (): Promise<Category[]> => {
    const client = getSupabaseClient();
    if (!client) return [];

    const { data, error } = await client
      .from('categories')
      .select('id, slug, parent_id, name_fr, name_en, name_ar, sort_order, is_active')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error) {
      console.error('[supabase] Failed to fetch categories:', error.message);
      return [];
    }

    return ((data ?? []) as unknown as CategoryRow[]).map((c) => ({
      id: c.id,
      slug: c.slug,
      parentId: c.parent_id,
      nameFr: c.name_fr,
      nameEn: c.name_en || c.name_fr,
      nameAr: c.name_ar || c.name_fr,
      sortOrder: c.sort_order,
      isActive: c.is_active,
    }));
  },
  ['supabase-categories'],
  { revalidate: 120, tags: ['supabase-products'] }
);

const fetchFilterGroupsCached = unstable_cache(
  async (): Promise<FilterGroup[]> => {
    const client = getSupabaseClient();
    if (!client) return [];

    const { data, error } = await client
      .from('filter_groups')
      .select(
        `
        id, slug, name_fr, name_en, name_ar, display_type, sort_order, is_active,
        filter_options ( id, group_id, slug, label_fr, label_en, label_ar, color_hex, sort_order )
      `
      )
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error) {
      console.error('[supabase] Failed to fetch filter groups:', error.message);
      return [];
    }

    return ((data ?? []) as unknown as FilterGroupRow[]).map((g) => {
      const options: FilterOption[] = [...(g.filter_options ?? [])]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((o) => ({
          id: o.id,
          groupId: o.group_id,
          slug: o.slug,
          labelFr: o.label_fr,
          labelEn: o.label_en || o.label_fr,
          labelAr: o.label_ar || o.label_fr,
          colorHex: o.color_hex,
          sortOrder: o.sort_order,
        }));

      return {
        id: g.id,
        slug: g.slug,
        nameFr: g.name_fr,
        nameEn: g.name_en || g.name_fr,
        nameAr: g.name_ar || g.name_fr,
        displayType: g.display_type,
        sortOrder: g.sort_order,
        isActive: g.is_active,
        options,
      };
    });
  },
  ['supabase-filter-groups'],
  { revalidate: 120, tags: ['supabase-products'] }
);

export const getProducts = cache(async (): Promise<Product[]> => {
  return fetchProductsCached();
});

export const getCategories = cache(async (): Promise<Category[]> => {
  return fetchCategoriesCached();
});

export const getFilterGroups = cache(async (): Promise<FilterGroup[]> => {
  return fetchFilterGroupsCached();
});

export const getProductById = cache(async (id: string): Promise<Product | null> => {
  if (!id) return null;

  const products = await getProducts();
  const cachedMatch = products.find((p) => p.id === id);
  if (cachedMatch) return cachedMatch;

  const client = getSupabaseClient();
  if (!client) return null;

  const numericId = Number(id);
  const query = client.from('products').select(PRODUCT_SELECT).eq('is_active', true);

  const { data, error } = Number.isNaN(numericId)
    ? await query.eq('slug', id).maybeSingle()
    : await query.eq('id', numericId).maybeSingle();

  if (error || !data) {
    if (error) console.error(`[supabase] Failed to fetch product "${id}":`, error.message);
    return null;
  }

  return mapRowToProduct(data as unknown as ProductRow);
});

export async function submitOrder(payload: OrderPayload): Promise<PlacedOrderResult> {
  const client =
    typeof window !== 'undefined' ? createSupabaseBrowserClient() : getSupabaseClient();
  if (!client) {
    throw new Error('Supabase configuration is missing.');
  }

  const rpcItems = payload.items.map((item) => {
    const rawProductId = item.productId ?? item.id.split('::')[0];
    return {
      product_id: Number(rawProductId),
      quantity: item.quantity,
      selected_color: item.selectedColor ?? '',
      image: item.image ?? '',
    };
  });

  const { data, error } = await client.rpc('place_order', {
    p_full_name: payload.fullName.trim(),
    p_phone: payload.phone.trim(),
    p_city: payload.city.trim(),
    p_address: payload.address.trim(),
    p_comment: payload.comment?.trim() || '',
    p_payment_method: payload.paymentMethod,
    p_items: rpcItems,
  });

  if (error || !data) {
    throw new Error(error?.message || 'Failed to place order');
  }

  const result = data as {
    order_id: string;
    order_number: string;
    tracking_code: string;
    subtotal: number;
    shipping: number;
    total: number;
  };

  if (typeof window !== 'undefined') {
    fetch('/api/orders/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderNumber: result.order_number,
        fullName: payload.fullName.trim(),
        city: payload.city.trim(),
        total: Number(result.total),
        paymentMethod: payload.paymentMethod,
      }),
    }).catch(() => {});
  }

  return {
    orderId: result.order_id,
    orderNumber: result.order_number,
    trackingCode: result.tracking_code,
    subtotal: Number(result.subtotal),
    shipping: Number(result.shipping),
    total: Number(result.total),
  };
}

export async function subscribeToNewsletter(email: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase configuration is missing.');
  }

  const { error } = await client.rpc('subscribe_newsletter', {
    p_email: email.trim().toLowerCase(),
  });

  if (error) {
    throw new Error(error.message);
  }
}
