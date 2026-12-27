import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { createClient, type ContentfulClientApi } from 'contentful';
import type { Product, ProductImage } from '@/types';
import { parseProductColor } from '@/lib/utils';

interface RawContentfulFile {
  url?: string;
  details?: {
    image?: {
      width?: number;
      height?: number;
    };
  };
}

interface RawContentfulAsset {
  fields?: {
    title?: string;
    file?: RawContentfulFile;
  };
}

interface RawProductFields {
  id?: string | number;
  productName?: string;
  category?: string;
  description?: string;
  materials?: string;
  size?: string;
  price?: number | string;
  primaryColor?: string;
  secondaryColor?: string;
  pictures?: RawContentfulAsset[];
}

function getClient(): ContentfulClientApi<undefined> | null {
  const space = process.env.CONTENTFUL_SPACE_ID;
  const accessToken = process.env.CONTENTFUL_ACCESS_TOKEN;
  const environment = process.env.CONTENTFUL_ENVIRONMENT || 'master';

  if (!space || !accessToken) {
    console.warn(
      '[contentful] Missing CONTENTFUL_SPACE_ID or CONTENTFUL_ACCESS_TOKEN environment variables.'
    );
    return null;
  }

  return createClient({
    space,
    environment,
    accessToken,
    timeout: 6000,
    retryOnError: false,
  });
}

function normalizeImageUrl(url?: string): string | null {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('//')) return `https:${url}`;
  return `https://${url}`;
}

function mapEntryToProduct(fields: RawProductFields, fallbackId: string): Product {
  const name = fields.productName?.trim() || 'Kapsy Accessory';
  const images: ProductImage[] = (fields.pictures ?? [])
    .map((pic): ProductImage | null => {
      const url = normalizeImageUrl(pic?.fields?.file?.url);
      if (!url) return null;
      return {
        url,
        alt: pic?.fields?.title || name,
        width: pic?.fields?.file?.details?.image?.width,
        height: pic?.fields?.file?.details?.image?.height,
      };
    })
    .filter((img): img is ProductImage => img !== null);

  return {
    id: fields.id !== undefined ? String(fields.id) : fallbackId,
    name,
    category: fields.category?.trim() || 'Bracelet',
    description: fields.description?.trim() || '',
    materials: fields.materials?.trim() || undefined,
    size: fields.size?.trim() || undefined,
    price: Number(fields.price) || 0,
    primaryColor: parseProductColor(fields.primaryColor),
    secondaryColor: parseProductColor(fields.secondaryColor),
    images,
  };
}

const fetchProductsCached = unstable_cache(
  async (): Promise<Product[]> => {
    const client = getClient();
    if (!client) return [];

    try {
      const response = await client.getEntries({
        content_type: 'product',
        order: ['fields.price'],
      });

      return response.items.map((item) =>
        mapEntryToProduct(item.fields as unknown as RawProductFields, item.sys.id)
      );
    } catch (error) {
      console.error('[contentful] Failed to fetch products:', error);
      return [];
    }
  },
  ['contentful-products'],
  { revalidate: 300 }
);

export const getProducts = cache(async (): Promise<Product[]> => {
  return fetchProductsCached();
});

export const getProductById = cache(async (id: string): Promise<Product | null> => {
  if (!id) return null;

  const products = await getProducts();
  const cachedMatch = products.find((p) => p.id === id);
  if (cachedMatch) return cachedMatch;

  const client = getClient();
  if (!client) return null;

  try {
    const numericId = Number(id);
    const queryValue = Number.isNaN(numericId) ? id : numericId;

    const response = await client.getEntries({
      content_type: 'product',
      'fields.id': queryValue,
      limit: 1,
    } as Parameters<typeof client.getEntries>[0]);

    const item = response.items[0];
    if (!item) return null;

    return mapEntryToProduct(item.fields as unknown as RawProductFields, item.sys.id);
  } catch (error) {
    console.error(`[contentful] Failed to fetch product "${id}":`, error);
    return null;
  }
});
