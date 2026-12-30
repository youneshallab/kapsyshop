import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import type {
  FilterGroup,
  FilterOption,
  OrderPayload,
  Product,
  ProductImage,
} from '@/types';

interface ProductImageRow {
  url: string;
  alt: string;
  width: number | null;
  height: number | null;
  sort_order: number;
}

interface ProductFilterRow {
  option_id: string;
}

interface ProductRow {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  materials: string | null;
  size: string | null;
  price: number | string;
  primary_color_name: string;
  primary_color_hex: string;
  secondary_color_name: string;
  secondary_color_hex: string;
  stock: number;
  is_active: boolean;
  product_images: ProductImageRow[] | null;
  product_filter_options?: ProductFilterRow[] | null;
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
    }));

  const filterOptionIds = (row.product_filter_options ?? []).map((f) => f.option_id);

  return {
    id: String(row.id),
    name: row.name,
    category: row.category,
    description: row.description,
    materials: row.materials ?? undefined,
    size: row.size ?? undefined,
    price: Number(row.price) || 0,
    stock: Number(row.stock ?? 0),
    primaryColor: {
      name: row.primary_color_name || '',
      hex: row.primary_color_hex || '#1E3A8A',
    },
    secondaryColor: {
      name: row.secondary_color_name || '',
      hex: row.secondary_color_hex || '#000000',
    },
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
      .select(
        `
        id, slug, name, category, description, materials, size, price,
        primary_color_name, primary_color_hex, secondary_color_name, secondary_color_hex,
        stock, is_active,
        product_images ( url, alt, width, height, sort_order ),
        product_filter_options ( option_id )
      `
      )
      .eq('is_active', true)
      .order('price', { ascending: true })
      .order('id', { ascending: true });

    if (error) {
      console.error('[supabase] Failed to fetch products:', error.message);
      return [];
    }

    return ((data ?? []) as unknown as ProductRow[]).map(mapRowToProduct);
  },
  ['supabase-products'],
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
  const query = client
    .from('products')
    .select(
      `
      id, slug, name, category, description, materials, size, price,
      primary_color_name, primary_color_hex, secondary_color_name, secondary_color_hex,
      stock, is_active,
      product_images ( url, alt, width, height, sort_order ),
      product_filter_options ( option_id )
    `
    )
    .eq('is_active', true);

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
  // Use the browser SSR client in client context so a logged-in customer's auth.uid()
  // is automatically sent to place_order() and links the order to their account.
  const client =
    typeof window !== 'undefined' ? createSupabaseBrowserClient() : getSupabaseClient();
  if (!client) {
    throw new Error('Supabase configuration is missing.');
  }

  const rpcItems = payload.items.map((item) => ({
    product_id: Number(item.id),
    quantity: item.quantity,
  }));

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

  // Non-blocking push notification trigger for admin phones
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
