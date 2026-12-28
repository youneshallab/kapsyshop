'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Camera,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import { cn, formatPrice } from '@/lib/utils';

export interface AdminProductImage {
  id?: string;
  url: string;
  alt: string;
  sort_order: number;
}

export interface AdminProduct {
  id: number;
  slug: string;
  name: string;
  category: 'Bracelet' | 'Wallet';
  description: string;
  materials: string | null;
  size: string | null;
  price: number;
  primary_color_name: string;
  primary_color_hex: string;
  secondary_color_name: string;
  secondary_color_hex: string;
  stock: number;
  is_active: boolean;
  product_images: AdminProductImage[];
}

interface ProductFormState {
  id: number | null;
  name: string;
  slug: string;
  category: 'Bracelet' | 'Wallet';
  price: string;
  stock: string;
  materials: string;
  size: string;
  description: string;
  primary_color_name: string;
  primary_color_hex: string;
  secondary_color_name: string;
  secondary_color_hex: string;
  is_active: boolean;
  images: AdminProductImage[];
}

const EMPTY_FORM: ProductFormState = {
  id: null,
  name: '',
  slug: '',
  category: 'Bracelet',
  price: '199',
  stock: '15',
  materials: 'Cuir, Acier Inoxydable',
  size: 'Longueur : 19 cm',
  description: '',
  primary_color_name: 'Noir',
  primary_color_hex: '#000000',
  secondary_color_name: 'Silver',
  secondary_color_hex: '#C0C0C0',
  is_active: true,
  images: [],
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
}: {
  initialProducts: AdminProduct[];
}) {
  const [products, setProducts] = useState<AdminProduct[]>(initialProducts);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (product: AdminProduct) => {
    setForm({
      id: product.id,
      name: product.name,
      slug: product.slug,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      materials: product.materials ?? '',
      size: product.size ?? '',
      description: product.description,
      primary_color_name: product.primary_color_name,
      primary_color_hex: product.primary_color_hex || '#1E3A8A',
      secondary_color_name: product.secondary_color_name,
      secondary_color_hex: product.secondary_color_hex || '#000000',
      is_active: product.is_active,
      images: product.product_images.map((img, i) => ({ ...img, sort_order: i })),
    });
    setError(null);
    setModalOpen(true);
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

  const handleRemoveImage = (index: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images
        .filter((_, idx) => idx !== index)
        .map((img, idx) => ({ ...img, sort_order: idx })),
    }));
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const finalSlug =
        form.slug.trim() ||
        `${slugify(form.name)}-${slugify(form.primary_color_name || String(Date.now()).slice(-4))}`;

      const productPayload = {
        name: form.name.trim(),
        slug: finalSlug,
        category: form.category,
        price: Number(form.price) || 0,
        stock: Math.max(0, Number(form.stock) || 0),
        materials: form.materials.trim() || null,
        size: form.size.trim() || null,
        description: form.description.trim(),
        primary_color_name: form.primary_color_name.trim(),
        primary_color_hex: form.primary_color_hex,
        secondary_color_name: form.secondary_color_name.trim(),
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

        await supabase.from('product_images').delete().eq('product_id', savedId);
      }

      if (savedId !== null && form.images.length > 0) {
        const { error: imgErr } = await supabase.from('product_images').insert(
          form.images.map((img, idx) => ({
            product_id: savedId,
            url: img.url,
            alt: img.alt || productPayload.name,
            sort_order: idx,
          }))
        );
        if (imgErr) throw imgErr;
      }

      // Reload updated product list
      const { data: refreshed } = await supabase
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

      if (refreshed) {
        setProducts(
          (refreshed as unknown as AdminProduct[]).map((p) => ({
            ...p,
            price: Number(p.price),
            product_images: [...(p.product_images ?? [])].sort(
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
          <h1 className="text-2xl font-bold text-brand-900 sm:text-3xl">Produits</h1>
          <p className="mt-1 text-sm text-slate-500">
            {products.length} articles dans votre catalogue Supabase
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-900 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-800"
        >
          <Plus className="h-4 w-4" />
          <span>Nouveau produit</span>
        </button>
      </div>

      {/* Product Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => {
          const cover = product.product_images[0];
          return (
            <article
              key={product.id}
              className={cn(
                'flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-opacity',
                product.is_active ? 'border-slate-200' : 'border-dashed border-slate-300 opacity-70'
              )}
            >
              <div className="flex gap-3.5 p-4">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  {cover ? (
                    <Image
                      src={cover.url}
                      alt={product.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : null}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="truncate text-base font-bold text-brand-900">{product.name}</h2>
                    <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-900">
                      {formatPrice(product.price)}
                    </span>
                  </div>

                  <p className="mt-0.5 text-xs text-slate-500">
                    {product.category} · Stock :{' '}
                    <strong className={product.stock === 0 ? 'text-red-600' : 'text-slate-700'}>
                      {product.stock}
                    </strong>
                  </p>

                  <div className="mt-2 flex items-center gap-2">
                    <span
                      className="h-4 w-4 rounded-full border border-slate-200"
                      style={{ backgroundColor: product.primary_color_hex }}
                    />
                    <span
                      className="-ml-2.5 h-4 w-4 rounded-full border border-slate-200"
                      style={{ backgroundColor: product.secondary_color_hex }}
                    />
                    <span className="truncate text-xs text-slate-500">
                      {product.primary_color_name}
                      {product.secondary_color_name ? ` / ${product.secondary_color_name}` : ''}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-auto flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => handleToggleActive(product)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
                    product.is_active
                      ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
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
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-900 hover:bg-brand-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Modifier</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(product)}
                    aria-label={`Supprimer ${product.name}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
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
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-7">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-brand-900">
                {form.id ? 'Modifier le produit' : 'Ajouter un produit'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              {/* Photos Upload (Camera + Gallery on Mobile!) */}
              <div>
                <label className="block text-sm font-semibold text-brand-900">
                  Photos du produit
                </label>

                <div className="mt-2 flex flex-wrap gap-3">
                  {form.images.map((img, idx) => (
                    <div
                      key={`${img.url}-${idx}`}
                      className="relative h-20 w-20 overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                    >
                      <Image src={img.url} alt={img.alt} fill sizes="80px" className="object-cover" />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        aria-label="Retirer la photo"
                        className="absolute right-1 top-1 rounded-full bg-slate-900/75 p-1 text-white hover:bg-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}

                  <label className="flex h-20 w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-brand-200 bg-brand-50/50 text-xs font-semibold text-brand-900 transition-colors hover:border-brand-900 hover:bg-brand-50">
                    {uploading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        <div className="flex items-center gap-1">
                          <Camera className="h-4 w-4" />
                          <Upload className="h-3.5 w-3.5" />
                        </div>
                        <span>Ajouter</span>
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
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-brand-900">Nom du produit</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Ex. Billionaire Double"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-brand-900">Catégorie</label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, category: e.target.value as 'Bracelet' | 'Wallet' }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-brand-900 focus:outline-none"
                  >
                    <option value="Bracelet">Bracelet</option>
                    <option value="Wallet">Portefeuille (Wallet)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-brand-900">Prix (dhs)</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-brand-900">Stock</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={form.stock}
                    onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-900 focus:outline-none"
                  />
                </div>
              </div>

              {/* Colors */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-brand-900">
                    Couleur principale
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="color"
                      value={form.primary_color_hex}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, primary_color_hex: e.target.value }))
                      }
                      className="h-10 w-12 cursor-pointer rounded-lg border border-slate-300 p-1"
                    />
                    <input
                      type="text"
                      value={form.primary_color_name}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, primary_color_name: e.target.value }))
                      }
                      placeholder="Ex. Grenat"
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-brand-900">
                    Couleur secondaire
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="color"
                      value={form.secondary_color_hex}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, secondary_color_hex: e.target.value }))
                      }
                      className="h-10 w-12 cursor-pointer rounded-lg border border-slate-300 p-1"
                    />
                    <input
                      type="text"
                      value={form.secondary_color_name}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, secondary_color_name: e.target.value }))
                      }
                      placeholder="Ex. Noir"
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-900 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-brand-900">Matériaux</label>
                  <input
                    type="text"
                    value={form.materials}
                    onChange={(e) => setForm((p) => ({ ...p, materials: e.target.value }))}
                    placeholder="Cuir, Acier Inoxydable"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-brand-900">Taille</label>
                  <input
                    type="text"
                    value={form.size}
                    onChange={(e) => setForm((p) => ({ ...p, size: e.target.value }))}
                    placeholder="Longueur : 19 cm"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-brand-900">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Décrivez le produit..."
                  className="mt-1 w-full resize-none rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-900 focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm font-semibold text-brand-900">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
                  className="h-4 w-4 rounded border-slate-300 text-brand-900"
                />
                <span>Visible sur la boutique (en ligne)</span>
              </label>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-60"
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
