'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Eye,
  EyeOff,
  Globe,
  Images,
  Link2,
  Loader2,
  Palette,
  Pencil,
  Plus,
  SlidersHorizontal,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import { cn, formatPrice } from '@/lib/utils';
import type { AdminCategory, AdminFilterGroup } from './FiltersManager';

export interface AdminColorVariant {
  id: string; // UUID or temporary client id ("tmp-...")
  name_fr: string;
  name_en: string;
  name_ar: string;
  hex: string;
  secondary_hex: string | null;
  sort_order: number;
}

export interface AdminProductImage {
  id?: string;
  url: string;
  alt: string;
  sort_order: number;
  color_variant_id?: string | null;
}

export interface AdminProduct {
  id: number;
  slug: string;
  name: string;
  name_en: string;
  name_ar: string;
  category: string;
  category_id: string | null;
  description: string;
  description_en: string;
  description_ar: string;
  materials: string | null;
  materials_en: string | null;
  materials_ar: string | null;
  size: string | null;
  size_en: string | null;
  size_ar: string | null;
  price: number;
  primary_color_name: string;
  primary_color_name_en: string;
  primary_color_name_ar: string;
  primary_color_hex: string;
  secondary_color_name: string;
  secondary_color_name_en: string;
  secondary_color_name_ar: string;
  secondary_color_hex: string;
  stock: number;
  is_active: boolean;
  product_images: AdminProductImage[];
  product_color_variants?: AdminColorVariant[];
  product_filter_options?: Array<{ option_id: string }>;
}

interface ProductFormState {
  id: number | null;
  slug: string;
  category: string;
  category_id: string;
  price: string;
  stock: string;
  // Multilingual fields
  name: string;
  name_en: string;
  name_ar: string;
  description: string;
  description_en: string;
  description_ar: string;
  materials: string;
  materials_en: string;
  materials_ar: string;
  size: string;
  size_en: string;
  size_ar: string;
  primary_color_name: string;
  primary_color_name_en: string;
  primary_color_name_ar: string;
  primary_color_hex: string;
  secondary_color_name: string;
  secondary_color_name_en: string;
  secondary_color_name_ar: string;
  secondary_color_hex: string;
  is_active: boolean;
  colorVariants: AdminColorVariant[];
  images: AdminProductImage[];
  filterOptionIds: string[];
}

const EMPTY_FORM: ProductFormState = {
  id: null,
  slug: '',
  category: 'Bracelets',
  category_id: '',
  price: '199',
  stock: '15',
  name: '',
  name_en: '',
  name_ar: '',
  description: '',
  description_en: '',
  description_ar: '',
  materials: 'Cuir véritable',
  materials_en: 'Genuine Leather',
  materials_ar: 'جلد طبيعي',
  size: 'M (19 cm)',
  size_en: 'M (19 cm)',
  size_ar: 'M (19 سم)',
  primary_color_name: 'Noir',
  primary_color_name_en: 'Black',
  primary_color_name_ar: 'أسود',
  primary_color_hex: '#111827',
  secondary_color_name: '',
  secondary_color_name_en: '',
  secondary_color_name_ar: '',
  secondary_color_hex: '#C0C0C0',
  is_active: true,
  colorVariants: [],
  images: [],
  filterOptionIds: [],
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function revalidateStorefront() {
  await fetch('/api/admin/revalidate', { method: 'POST' }).catch(() => {});
}

export default function ProductsManager({
  initialProducts,
  categories,
  filterGroups,
}: {
  initialProducts: AdminProduct[];
  categories: AdminCategory[];
  filterGroups: AdminFilterGroup[];
}) {
  const [products, setProducts] = useState<AdminProduct[]>(initialProducts);
  const [modalOpen, setModalOpen] = useState(false);
  const [langTab, setLangTab] = useState<'fr' | 'en' | 'ar'>('fr');
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [variantDraft, setVariantDraft] = useState({
    name_fr: '',
    name_en: '',
    name_ar: '',
    hex: '#111827',
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const groupedCategories = useMemo(() => {
    const parents = categories.filter((c) => !c.parent_id && c.is_active);
    return parents.map((p) => ({
      parent: p,
      children: categories.filter((c) => c.parent_id === p.id && c.is_active),
    }));
  }, [categories]);

  const openCreate = () => {
    const defaultCat = categories.find((c) => c.parent_id !== null && c.is_active);
    setForm({
      ...EMPTY_FORM,
      category_id: defaultCat?.id ?? '',
      category: defaultCat?.name_fr ?? 'Bracelets',
    });
    setLangTab('fr');
    setImageUrlInput('');
    setVariantDraft({ name_fr: '', name_en: '', name_ar: '', hex: '#111827' });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (product: AdminProduct) => {
    setForm({
      id: product.id,
      slug: product.slug,
      category: product.category,
      category_id: product.category_id ?? '',
      price: String(product.price),
      stock: String(product.stock),
      name: product.name,
      name_en: product.name_en ?? '',
      name_ar: product.name_ar ?? '',
      description: product.description ?? '',
      description_en: product.description_en ?? '',
      description_ar: product.description_ar ?? '',
      materials: product.materials ?? '',
      materials_en: product.materials_en ?? '',
      materials_ar: product.materials_ar ?? '',
      size: product.size ?? '',
      size_en: product.size_en ?? '',
      size_ar: product.size_ar ?? '',
      primary_color_name: product.primary_color_name ?? '',
      primary_color_name_en: product.primary_color_name_en ?? '',
      primary_color_name_ar: product.primary_color_name_ar ?? '',
      primary_color_hex: product.primary_color_hex || '#1E3A8A',
      secondary_color_name: product.secondary_color_name ?? '',
      secondary_color_name_en: product.secondary_color_name_en ?? '',
      secondary_color_name_ar: product.secondary_color_name_ar ?? '',
      secondary_color_hex: product.secondary_color_hex || '#000000',
      is_active: product.is_active,
      colorVariants: [...(product.product_color_variants ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order
      ),
      images: product.product_images.map((img, i) => ({ ...img, sort_order: i })),
      filterOptionIds: (product.product_filter_options ?? []).map((f) => f.option_id),
    });
    setLangTab('fr');
    setImageUrlInput('');
    setVariantDraft({ name_fr: '', name_en: '', name_ar: '', hex: '#111827' });
    setError(null);
    setModalOpen(true);
  };

  const handleAddColorVariant = () => {
    if (!variantDraft.name_fr.trim()) return;
    const newVar: AdminColorVariant = {
      id: `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name_fr: variantDraft.name_fr.trim(),
      name_en: variantDraft.name_en.trim() || variantDraft.name_fr.trim(),
      name_ar: variantDraft.name_ar.trim() || variantDraft.name_fr.trim(),
      hex: variantDraft.hex || '#111827',
      secondary_hex: null,
      sort_order: form.colorVariants.length,
    };
    setForm((prev) => ({
      ...prev,
      colorVariants: [...prev.colorVariants, newVar],
    }));
    setVariantDraft({ name_fr: '', name_en: '', name_ar: '', hex: '#78350F' });
  };

  const handleRemoveColorVariant = (variantId: string) => {
    setForm((prev) => ({
      ...prev,
      colorVariants: prev.colorVariants.filter((v) => v.id !== variantId),
      images: prev.images.map((img) =>
        img.color_variant_id === variantId ? { ...img, color_variant_id: null } : img
      ),
    }));
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const uploaded: AdminProductImage[] = [];

      for (const file of Array.from(files)) {
        const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
        const filePath = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

        const { error: uploadErr } = await supabase.storage
          .from('product-images')
          .upload(filePath, file, { cacheControl: '31536000', upsert: false });

        if (uploadErr) throw uploadErr;

        const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(filePath);
        uploaded.push({
          url: urlData.publicUrl,
          alt: form.name || file.name,
          sort_order: form.images.length + uploaded.length,
          color_variant_id: null,
        });
      }

      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...uploaded],
      }));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Échec de l'upload de la photo.");
    } finally {
      setUploading(false);
    }
  };

  const handleAddImageByUrl = () => {
    const clean = imageUrlInput.trim();
    if (!clean) return;
    if (!/^https?:\/\//i.test(clean) && !clean.startsWith('/')) {
      setError("L'URL de l'image doit commencer par https:// ou /");
      return;
    }
    setError(null);
    setForm((prev) => ({
      ...prev,
      images: [
        ...prev.images,
        {
          url: clean,
          alt: prev.name || 'Produit Kapsy',
          sort_order: prev.images.length,
          color_variant_id: null,
        },
      ],
    }));
    setImageUrlInput('');
  };

  const handleMoveImage = (index: number, delta: -1 | 1) => {
    setForm((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.images.length) return prev;
      const next = [...prev.images];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return {
        ...prev,
        images: next.map((img, i) => ({ ...img, sort_order: i })),
      };
    });
  };

  const handleSetCoverImage = (index: number) => {
    if (index === 0) return;
    setForm((prev) => {
      const next = [...prev.images];
      const [chosen] = next.splice(index, 1);
      next.unshift(chosen);
      return {
        ...prev,
        images: next.map((img, i) => ({ ...img, sort_order: i })),
      };
    });
  };

  const handleAssignImageColor = (index: number, variantId: string) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.map((img, idx) =>
        idx === index ? { ...img, color_variant_id: variantId || null } : img
      ),
    }));
  };

  const handleRemoveImage = (index: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images
        .filter((_, idx) => idx !== index)
        .map((img, idx) => ({ ...img, sort_order: idx })),
    }));
  };

  const toggleFilterOption = (optionId: string) => {
    setForm((prev) => {
      const exists = prev.filterOptionIds.includes(optionId);
      return {
        ...prev,
        filterOptionIds: exists
          ? prev.filterOptionIds.filter((id) => id !== optionId)
          : [...prev.filterOptionIds, optionId],
      };
    });
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const selectedCat = categories.find((c) => c.id === form.category_id);
      const finalCategoryName = selectedCat?.name_fr || form.category.trim() || 'Bracelets';

      const finalSlug =
        form.slug.trim() ||
        `${slugify(form.name)}-${slugify(form.primary_color_name || String(Date.now()).slice(-4))}`;

      const firstVariant = form.colorVariants[0];

      const productPayload = {
        name: form.name.trim(),
        name_en: form.name_en.trim(),
        name_ar: form.name_ar.trim(),
        slug: finalSlug,
        category: finalCategoryName,
        category_id: form.category_id || null,
        price: Number(form.price) || 0,
        stock: Math.max(0, Number(form.stock) || 0),
        materials: form.materials.trim() || null,
        materials_en: form.materials_en.trim() || null,
        materials_ar: form.materials_ar.trim() || null,
        size: form.size.trim() || null,
        size_en: form.size_en.trim() || null,
        size_ar: form.size_ar.trim() || null,
        description: form.description.trim(),
        description_en: form.description_en.trim(),
        description_ar: form.description_ar.trim(),
        primary_color_name: form.primary_color_name.trim() || firstVariant?.name_fr || '',
        primary_color_name_en: form.primary_color_name_en.trim() || firstVariant?.name_en || '',
        primary_color_name_ar: form.primary_color_name_ar.trim() || firstVariant?.name_ar || '',
        primary_color_hex: form.primary_color_hex || firstVariant?.hex || '#111827',
        secondary_color_name: form.secondary_color_name.trim(),
        secondary_color_name_en: form.secondary_color_name_en.trim(),
        secondary_color_name_ar: form.secondary_color_name_ar.trim(),
        secondary_color_hex: form.secondary_color_hex,
        is_active: form.is_active,
      };

      let savedId = form.id;

      if (savedId === null) {
        const { data, error: insertErr } = await supabase
          .from('products')
          .insert(productPayload)
          .select('id')
          .single();
        if (insertErr) throw insertErr;
        savedId = data.id;
      } else {
        const { error: updateErr } = await supabase
          .from('products')
          .update(productPayload)
          .eq('id', savedId);
        if (updateErr) throw updateErr;

        await Promise.all([
          supabase.from('product_images').delete().eq('product_id', savedId),
          supabase.from('product_color_variants').delete().eq('product_id', savedId),
          supabase.from('product_filter_options').delete().eq('product_id', savedId),
        ]);
      }

      if (savedId !== null) {
        // 1. Insert color variants and map old/tmp IDs -> new DB UUIDs
        const variantIdMap = new Map<string, string>();
        if (form.colorVariants.length > 0) {
          const { data: insertedVariants, error: varErr } = await supabase
            .from('product_color_variants')
            .insert(
              form.colorVariants.map((v, idx) => ({
                product_id: savedId,
                name_fr: v.name_fr,
                name_en: v.name_en,
                name_ar: v.name_ar,
                hex: v.hex,
                secondary_hex: v.secondary_hex,
                sort_order: idx,
              }))
            )
            .select('id, sort_order');

          if (varErr) throw varErr;
          if (insertedVariants) {
            for (const row of insertedVariants) {
              const orig = form.colorVariants[row.sort_order];
              if (orig) variantIdMap.set(orig.id, row.id);
            }
          }
        }

        // 2. Insert product images with mapped color_variant_id
        if (form.images.length > 0) {
          const { error: imgErr } = await supabase.from('product_images').insert(
            form.images.map((img, idx) => ({
              product_id: savedId,
              url: img.url,
              alt: img.alt || productPayload.name,
              sort_order: idx,
              color_variant_id: img.color_variant_id
                ? variantIdMap.get(img.color_variant_id) ?? null
                : null,
            }))
          );
          if (imgErr) throw imgErr;
        }

        // 3. Insert filter options
        if (form.filterOptionIds.length > 0) {
          const { error: filterErr } = await supabase.from('product_filter_options').insert(
            form.filterOptionIds.map((optionId) => ({
              product_id: savedId,
              option_id: optionId,
            }))
          );
          if (filterErr) throw filterErr;
        }
      }

      // Reload full product list
      const { data: refreshed } = await supabase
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
        .order('id', { ascending: false });

      if (refreshed) {
        setProducts(
          (refreshed as unknown as AdminProduct[]).map((p) => ({
            ...p,
            price: Number(p.price),
            product_images: [...(p.product_images ?? [])].sort(
              (a, b) => a.sort_order - b.sort_order
            ),
            product_color_variants: [...(p.product_color_variants ?? [])].sort(
              (a, b) => a.sort_order - b.sort_order
            ),
          }))
        );
      }

      await revalidateStorefront();
      setModalOpen(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (product: AdminProduct) => {
    const supabase = createSupabaseBrowserClient();
    const nextActive = !product.is_active;
    const { error: err } = await supabase
      .from('products')
      .update({ is_active: nextActive })
      .eq('id', product.id);
    if (!err) {
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, is_active: nextActive } : p))
      );
      await revalidateStorefront();
    }
  };

  const handleDelete = async (product: AdminProduct) => {
    if (!window.confirm(`Supprimer le produit "${product.name}" ?`)) return;
    const supabase = createSupabaseBrowserClient();
    const { error: err } = await supabase.from('products').delete().eq('id', product.id);
    if (!err) {
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      await revalidateStorefront();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-brand-900 dark:text-white sm:text-3xl">
            Produits
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {products.length} articles · Multilingue (FR / EN / AR) &amp; couleurs liées aux photos
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/filters"
            prefetch
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-brand-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Catégories &amp; Filtres</span>
          </Link>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-900 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-800 dark:bg-brand-600 dark:hover:bg-brand-500"
          >
            <Plus className="h-4 w-4" />
            <span>Nouveau produit</span>
          </button>
        </div>
      </div>

      {/* Product Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => {
          const cover = product.product_images[0];
          const photoCount = product.product_images.length;
          const variantCount = product.product_color_variants?.length ?? 0;
          const hasI18n = Boolean(product.name_en || product.name_ar);

          return (
            <article
              key={product.id}
              className={cn(
                'flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-opacity dark:bg-slate-900',
                product.is_active
                  ? 'border-slate-200 dark:border-slate-800'
                  : 'border-dashed border-slate-300 opacity-70 dark:border-slate-700'
              )}
            >
              <div className="flex gap-3.5 p-4">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                  {cover ? (
                    <Image
                      src={cover.url}
                      alt={product.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : null}
                  {photoCount > 1 && (
                    <span className="absolute bottom-1 right-1 inline-flex items-center gap-0.5 rounded-full bg-slate-950/75 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      <Images className="h-2.5 w-2.5" />
                      {photoCount}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="truncate text-base font-bold text-brand-900 dark:text-white">
                      {product.name}
                    </h2>
                    <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-900 dark:bg-brand-950 dark:text-sky-300">
                      {formatPrice(product.price)}
                    </span>
                  </div>

                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {product.category} · Stock :{' '}
                    <strong
                      className={
                        product.stock === 0
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-slate-700 dark:text-slate-200'
                      }
                    >
                      {product.stock}
                    </strong>
                    {hasI18n ? ' · FR/EN/AR' : ''}
                  </p>

                  <div className="mt-2 flex items-center gap-1.5">
                    {variantCount > 0 ? (
                      <>
                        {product.product_color_variants!.slice(0, 5).map((v) => (
                          <span
                            key={v.id}
                            title={v.name_fr}
                            className="h-4 w-4 rounded-full border border-slate-200 dark:border-slate-700"
                            style={{ backgroundColor: v.hex }}
                          />
                        ))}
                        <span className="text-[11px] text-slate-400">
                          {variantCount} couleur{variantCount > 1 ? 's' : ''}
                        </span>
                      </>
                    ) : (
                      <>
                        <span
                          className="h-4 w-4 rounded-full border border-slate-200 dark:border-slate-700"
                          style={{ backgroundColor: product.primary_color_hex }}
                        />
                        <span
                          className="-ml-2 h-4 w-4 rounded-full border border-slate-200 dark:border-slate-700"
                          style={{ backgroundColor: product.secondary_color_hex }}
                        />
                        <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {product.primary_color_name}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-auto flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
                <button
                  type="button"
                  onClick={() => handleToggleActive(product)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
                    product.is_active
                      ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-slate-200 text-slate-600 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-400'
                  )}
                >
                  {product.is_active ? (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>En ligne</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Masqué</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(product)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-900 hover:bg-brand-50 dark:text-sky-300 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Modifier</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(product)}
                    aria-label={`Supprimer ${product.name}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl dark:border dark:border-slate-800 dark:bg-slate-900 sm:rounded-3xl sm:p-7">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <h2 className="text-xl font-bold text-brand-900 dark:text-white">
                {form.id ? 'Modifier le produit' : 'Ajouter un produit'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-900 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-6">
              {/* 1. MULTILINGUAL CONTENT TABS (FR / EN / AR) */}
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-900 dark:text-white">
                    <Globe className="h-4 w-4 text-brand-700 dark:text-sky-400" />
                    <span>Contenu multilingue</span>
                  </span>

                  <div className="inline-flex rounded-xl bg-white p-1 text-xs font-bold shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
                    {(
                      [
                        { id: 'fr', label: '🇫🇷 Français' },
                        { id: 'en', label: '🇬🇧 English' },
                        { id: 'ar', label: '🇲🇦 العربية' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setLangTab(tab.id)}
                        className={cn(
                          'rounded-lg px-3 py-1.5 transition-all',
                          langTab === tab.id
                            ? 'bg-brand-900 text-white dark:bg-brand-600'
                            : 'text-slate-600 hover:text-brand-900 dark:text-slate-400 dark:hover:text-white'
                        )}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {langTab === 'fr' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-brand-900 dark:text-slate-200">
                        Nom du produit (Français) *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                        placeholder="Ex. Veste Biker en Cuir"
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-brand-900 dark:text-slate-200">
                          Matériaux (FR)
                        </label>
                        <input
                          type="text"
                          value={form.materials}
                          onChange={(e) => setForm((p) => ({ ...p, materials: e.target.value }))}
                          placeholder="Cuir d'agneau véritable"
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-brand-900 dark:text-slate-200">
                          Tailles / Dimensions (FR)
                        </label>
                        <input
                          type="text"
                          value={form.size}
                          onChange={(e) => setForm((p) => ({ ...p, size: e.target.value }))}
                          placeholder="S, M, L, XL ou 19 cm"
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-brand-900 dark:text-slate-200">
                        Description (FR)
                      </label>
                      <textarea
                        rows={3}
                        value={form.description}
                        onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                        placeholder="Décrivez le produit en français..."
                        className="mt-1 w-full resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                )}

                {langTab === 'en' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-brand-900 dark:text-slate-200">
                        Product Name (English)
                      </label>
                      <input
                        type="text"
                        value={form.name_en}
                        onChange={(e) => setForm((p) => ({ ...p, name_en: e.target.value }))}
                        placeholder="e.g. Leather Biker Jacket"
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-brand-900 dark:text-slate-200">
                          Materials (EN)
                        </label>
                        <input
                          type="text"
                          value={form.materials_en}
                          onChange={(e) => setForm((p) => ({ ...p, materials_en: e.target.value }))}
                          placeholder="Genuine Lambskin Leather"
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-brand-900 dark:text-slate-200">
                          Size / Dimensions (EN)
                        </label>
                        <input
                          type="text"
                          value={form.size_en}
                          onChange={(e) => setForm((p) => ({ ...p, size_en: e.target.value }))}
                          placeholder="S, M, L, XL or 19 cm"
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-brand-900 dark:text-slate-200">
                        Description (EN)
                      </label>
                      <textarea
                        rows={3}
                        value={form.description_en}
                        onChange={(e) => setForm((p) => ({ ...p, description_en: e.target.value }))}
                        placeholder="Describe the product in English..."
                        className="mt-1 w-full resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                )}

                {langTab === 'ar' && (
                  <div className="space-y-3" dir="rtl">
                    <div>
                      <label className="block text-xs font-semibold text-brand-900 dark:text-slate-200">
                        اسم المنتج (بالعربية)
                      </label>
                      <input
                        type="text"
                        value={form.name_ar}
                        onChange={(e) => setForm((p) => ({ ...p, name_ar: e.target.value }))}
                        placeholder="مثال: سترة جلدية فاخرة"
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-brand-900 dark:text-slate-200">
                          المواد (بالعربية)
                        </label>
                        <input
                          type="text"
                          value={form.materials_ar}
                          onChange={(e) => setForm((p) => ({ ...p, materials_ar: e.target.value }))}
                          placeholder="جلد طبيعي 100%"
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-brand-900 dark:text-slate-200">
                          المقاس (بالعربية)
                        </label>
                        <input
                          type="text"
                          value={form.size_ar}
                          onChange={(e) => setForm((p) => ({ ...p, size_ar: e.target.value }))}
                          placeholder="S, M, L, XL أو 19 سم"
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-brand-900 dark:text-slate-200">
                        الوصف (بالعربية)
                      </label>
                      <textarea
                        rows={3}
                        value={form.description_ar}
                        onChange={(e) => setForm((p) => ({ ...p, description_ar: e.target.value }))}
                        placeholder="أضف وصف المنتج باللغة العربية..."
                        className="mt-1 w-full resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 2. CATEGORY, PRICE & STOCK */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-semibold text-brand-900 dark:text-slate-200">
                    Catégorie
                  </label>
                  <select
                    value={form.category_id}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      const found = categories.find((c) => c.id === nextId);
                      setForm((p) => ({
                        ...p,
                        category_id: nextId,
                        category: found?.name_fr ?? p.category,
                      }));
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value="">-- Choisir une catégorie --</option>
                    {groupedCategories.map(({ parent, children }) => (
                      <optgroup key={parent.id} label={parent.name_fr}>
                        <option value={parent.id}>{parent.name_fr} (Général)</option>
                        {children.map((sub) => (
                          <option key={sub.id} value={sub.id}>
                            ↳ {sub.name_fr}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-brand-900 dark:text-slate-200">
                    Prix (dhs)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-brand-900 dark:text-slate-200">
                    Stock
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={form.stock}
                    onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>

              {/* 3. COLOR VARIANTS (Linked to Photos!) */}
              <div className="space-y-3 rounded-2xl border border-brand-200/80 bg-brand-50/40 p-4 dark:border-brand-900/60 dark:bg-brand-950/30">
                <div className="flex items-center gap-2 text-brand-900 dark:text-sky-200">
                  <Palette className="h-4 w-4" />
                  <p className="text-sm font-bold">
                    Variantes de couleurs (à lier aux photos ci-dessous)
                  </p>
                </div>

                {form.colorVariants.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {form.colorVariants.map((v) => (
                      <span
                        key={v.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-brand-900 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: v.hex }}
                        />
                        <span>{v.name_fr}</span>
                        {v.name_en && v.name_en !== v.name_fr && (
                          <span className="text-[10px] text-slate-400">/{v.name_en}</span>
                        )}
                        {v.name_ar && v.name_ar !== v.name_fr && (
                          <span className="text-[10px] text-slate-400">/{v.name_ar}</span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveColorVariant(v.id)}
                          aria-label={`Supprimer ${v.name_fr}`}
                          className="ml-0.5 text-slate-400 hover:text-red-600"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="color"
                    value={variantDraft.hex}
                    onChange={(e) => setVariantDraft((d) => ({ ...d, hex: e.target.value }))}
                    className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-slate-300 p-0.5 dark:border-slate-700"
                  />
                  <input
                    type="text"
                    value={variantDraft.name_fr}
                    onChange={(e) => setVariantDraft((d) => ({ ...d, name_fr: e.target.value }))}
                    placeholder="Couleur FR (ex. Noir, Camel...)"
                    className="min-w-[130px] flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={variantDraft.name_en}
                    onChange={(e) => setVariantDraft((d) => ({ ...d, name_en: e.target.value }))}
                    placeholder="EN (Black)"
                    className="w-24 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    dir="rtl"
                    value={variantDraft.name_ar}
                    onChange={(e) => setVariantDraft((d) => ({ ...d, name_ar: e.target.value }))}
                    placeholder="AR (أسود)"
                    className="w-24 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddColorVariant}
                    disabled={!variantDraft.name_fr.trim()}
                    className="inline-flex items-center gap-1 rounded-xl bg-brand-900 px-3 py-2 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-50 dark:bg-brand-600"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Ajouter</span>
                  </button>
                </div>
              </div>

              {/* 4. MULTI-PHOTO UPLOAD + PER-PHOTO COLOR LINKING */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-semibold text-brand-900 dark:text-white">
                    Photos du produit ({form.images.length})
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Associe chaque photo à une couleur pour changer l&apos;image au clic
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {form.images.map((img, idx) => {
                    const linkedVariant = form.colorVariants.find(
                      (v) => v.id === img.color_variant_id
                    );
                    return (
                      <div
                        key={`${img.url}-${idx}`}
                        className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-950"
                      >
                        <div className="relative aspect-square w-full bg-slate-100 dark:bg-slate-800">
                          <Image
                            src={img.url}
                            alt={img.alt}
                            fill
                            sizes="140px"
                            className="object-cover"
                          />

                          {idx === 0 && (
                            <span className="absolute left-1 top-1 rounded-md bg-brand-900/90 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                              Principale
                            </span>
                          )}

                          {linkedVariant && (
                            <span className="absolute left-1 bottom-7 inline-flex items-center gap-1 rounded-full bg-slate-950/80 px-1.5 py-0.5 text-[9px] font-bold text-white">
                              <span
                                className="h-2.5 w-2.5 rounded-full border border-white/50"
                                style={{ backgroundColor: linkedVariant.hex }}
                              />
                              <span className="max-w-[70px] truncate">{linkedVariant.name_fr}</span>
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            aria-label="Retirer la photo"
                            className="absolute right-1 top-1 rounded-full bg-slate-900/80 p-1 text-white hover:bg-red-600"
                          >
                            <X className="h-3 w-3" />
                          </button>

                          <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-slate-950/75 py-1">
                            {idx > 0 && (
                              <button
                                type="button"
                                onClick={() => handleMoveImage(idx, -1)}
                                title="Déplacer à gauche"
                                className="rounded p-0.5 text-white hover:bg-white/20"
                              >
                                <ArrowLeft className="h-3 w-3" />
                              </button>
                            )}
                            {idx > 0 && (
                              <button
                                type="button"
                                onClick={() => handleSetCoverImage(idx)}
                                title="Définir comme principale"
                                className="rounded p-0.5 text-amber-300 hover:bg-white/20"
                              >
                                <Star className="h-3 w-3" />
                              </button>
                            )}
                            {idx < form.images.length - 1 && (
                              <button
                                type="button"
                                onClick={() => handleMoveImage(idx, 1)}
                                title="Déplacer à droite"
                                className="rounded p-0.5 text-white hover:bg-white/20"
                              >
                                <ArrowRight className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>

                        {form.colorVariants.length > 0 && (
                          <select
                            value={img.color_variant_id ?? ''}
                            onChange={(e) => handleAssignImageColor(idx, e.target.value)}
                            aria-label="Couleur associée à cette photo"
                            className="w-full border-t border-slate-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-brand-900 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                          >
                            <option value="">Toutes couleurs</option>
                            {form.colorVariants.map((v) => (
                              <option key={v.id} value={v.id}>
                                ● {v.name_fr}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    );
                  })}

                  <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-brand-200 bg-brand-50/50 text-xs font-semibold text-brand-900 transition-colors hover:border-brand-900 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-950 dark:text-sky-300 dark:hover:border-sky-400">
                    {uploading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        <div className="flex items-center gap-1">
                          <Camera className="h-4 w-4" />
                          <Upload className="h-3.5 w-3.5" />
                        </div>
                        <span>Uploader</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={uploading}
                      onChange={(e) => handleImageUpload(e.target.files)}
                      className="sr-only"
                    />
                  </label>
                </div>

                {/* Add Photo via URL */}
                <div className="mt-2.5 flex gap-2">
                  <div className="relative flex-1">
                    <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="Ou coller une URL d'image (https://...)"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs text-slate-900 focus:border-brand-900 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddImageByUrl}
                    disabled={!imageUrlInput.trim()}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-brand-900 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-sky-300 dark:hover:bg-slate-800"
                  >
                    + URL
                  </button>
                </div>
              </div>

              {/* 5. CUSTOM FILTER TAGS (Gender, Sizes, Materials, Colors, Style...) */}
              {filterGroups.length > 0 && (
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-brand-900 dark:text-white">
                      Filtres de recherche (Homme / Femme, Tailles, Matières...)
                    </p>
                    <Link
                      href="/admin/filters"
                      className="text-xs font-semibold text-brand-700 hover:underline dark:text-sky-400"
                    >
                      + Gérer
                    </Link>
                  </div>

                  <div className="space-y-3">
                    {filterGroups.map((group) => (
                      <div key={group.id}>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {group.name_fr}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {group.filter_options.map((opt) => {
                            const selected = form.filterOptionIds.includes(opt.id);
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => toggleFilterOption(opt.id)}
                                className={cn(
                                  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-all',
                                  selected
                                    ? 'border-brand-900 bg-brand-900 text-white dark:border-sky-400 dark:bg-brand-600'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-brand-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                                )}
                              >
                                {group.display_type === 'color' && opt.color_hex && (
                                  <span
                                    className="h-3 w-3 rounded-full border border-black/15"
                                    style={{ backgroundColor: opt.color_hex }}
                                  />
                                )}
                                <span>{opt.label_fr}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Legacy/Default Swatch Colors (localized with active language tab) */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-brand-900 dark:text-slate-200">
                    Couleur principale ({langTab.toUpperCase()})
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="color"
                      value={form.primary_color_hex}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, primary_color_hex: e.target.value }))
                      }
                      className="h-9 w-11 cursor-pointer rounded-lg border border-slate-300 p-0.5 dark:border-slate-700"
                    />
                    <input
                      type="text"
                      dir={langTab === 'ar' ? 'rtl' : 'ltr'}
                      value={
                        langTab === 'en'
                          ? form.primary_color_name_en
                          : langTab === 'ar'
                            ? form.primary_color_name_ar
                            : form.primary_color_name
                      }
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((p) =>
                          langTab === 'en'
                            ? { ...p, primary_color_name_en: val }
                            : langTab === 'ar'
                              ? { ...p, primary_color_name_ar: val }
                              : { ...p, primary_color_name: val }
                        );
                      }}
                      placeholder={
                        langTab === 'ar' ? 'أسود' : langTab === 'en' ? 'Black' : 'Ex. Noir'
                      }
                      className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-900 dark:text-slate-200">
                    Couleur secondaire ({langTab.toUpperCase()}, opt.)
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="color"
                      value={form.secondary_color_hex}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, secondary_color_hex: e.target.value }))
                      }
                      className="h-9 w-11 cursor-pointer rounded-lg border border-slate-300 p-0.5 dark:border-slate-700"
                    />
                    <input
                      type="text"
                      dir={langTab === 'ar' ? 'rtl' : 'ltr'}
                      value={
                        langTab === 'en'
                          ? form.secondary_color_name_en
                          : langTab === 'ar'
                            ? form.secondary_color_name_ar
                            : form.secondary_color_name
                      }
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((p) =>
                          langTab === 'en'
                            ? { ...p, secondary_color_name_en: val }
                            : langTab === 'ar'
                              ? { ...p, secondary_color_name_ar: val }
                              : { ...p, secondary_color_name: val }
                        );
                      }}
                      placeholder={
                        langTab === 'ar' ? 'فضي' : langTab === 'en' ? 'Silver' : 'Ex. Silver'
                      }
                      className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm font-semibold text-brand-900 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
                  className="h-4 w-4 rounded border-slate-300 text-brand-900"
                />
                <span>Visible sur la boutique (en ligne)</span>
              </label>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-60 dark:bg-brand-600 dark:hover:bg-brand-500"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Enregistrer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
