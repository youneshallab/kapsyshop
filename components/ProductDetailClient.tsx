'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Banknote,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  RotateCcw,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import type { Category, FilterGroup, Product } from '@/types';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/config';
import {
  cn,
  formatPrice,
  getProductColorLabel,
  getProductDescription,
  getProductMaterials,
  getProductName,
  getProductSize,
  getVariantName,
  translateCategory,
} from '@/lib/utils';
import QuantityStepper from './QuantityStepper';
import ProductCard from './ProductCard';

interface ProductDetailClientProps {
  product: Product;
  categories: Category[];
  filterGroups: FilterGroup[];
  relatedProducts: Product[];
  locale: Locale;
  dict: Dictionary['productDetail'];
  productsDict: Dictionary['products'];
}

export default function ProductDetailClient({
  product,
  categories,
  filterGroups,
  relatedProducts,
  locale,
  dict,
  productsDict,
}: ProductDetailClientProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    product.colorVariants[0]?.id ?? null
  );
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  const displayName = getProductName(product, locale);
  const displayDesc = getProductDescription(product, locale);
  const displayMaterials = getProductMaterials(product, locale);
  const displaySize = getProductSize(product, locale);
  const categoryLabel = translateCategory(
    product.category,
    locale,
    categories,
    product.categoryId
  );

  const activeVariant =
    product.colorVariants.find((v) => v.id === selectedVariantId) ?? null;

  // Color-linked gallery: when a color variant is selected and has linked photos, show those photos
  // (plus unlinked general photos); if none are linked to that color yet, show all product photos.
  const displayedImages = useMemo(() => {
    if (!activeVariant) return product.images;
    const linked = product.images.filter((img) => img.colorVariantId === activeVariant.id);
    if (linked.length === 0) return product.images;
    const general = product.images.filter((img) => !img.colorVariantId);
    return [...linked, ...general];
  }, [product.images, activeVariant]);

  const totalImages = displayedImages.length;
  const safeImageIdx = totalImages > 0 ? Math.min(selectedImageIdx, totalImages - 1) : 0;
  const activeImage = displayedImages[safeImageIdx] ?? displayedImages[0];

  const isOutOfStock = product.stock <= 0;
  const activeColorLabel = activeVariant
    ? getVariantName(activeVariant, locale)
    : getProductColorLabel(product, locale);

  const handleSelectColorVariant = (variantId: string) => {
    setSelectedVariantId(variantId);
    setSelectedImageIdx(0); // Immediately show the first photo linked to the chosen color!
  };

  const goPrev = () => {
    if (totalImages <= 1) return;
    setSelectedImageIdx((idx) => (idx - 1 + totalImages) % totalImages);
  };

  const goNext = () => {
    if (totalImages <= 1) return;
    setSelectedImageIdx((idx) => (idx + 1) % totalImages);
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') setSelectedImageIdx((i) => (i - 1 + totalImages) % totalImages);
      if (e.key === 'ArrowRight') setSelectedImageIdx((i) => (i + 1) % totalImages);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen, totalImages]);

  const assignedTags = filterGroups
    .map((group) => {
      const matched = group.options.filter((opt) => product.filterOptionIds.includes(opt.id));
      if (matched.length === 0) return null;
      const groupName =
        locale === 'en'
          ? group.nameEn || group.nameFr
          : locale === 'ar'
            ? group.nameAr || group.nameFr
            : group.nameFr;
      const values = matched.map((opt) =>
        locale === 'en'
          ? opt.labelEn || opt.labelFr
          : locale === 'ar'
            ? opt.labelAr || opt.labelFr
            : opt.labelFr
      );
      return { id: group.id, name: groupName, values };
    })
    .filter((x): x is { id: string; name: string; values: string[] } => Boolean(x));

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    const lineId = activeVariant ? `${product.id}::${activeVariant.id}` : product.id;
    addItem(
      {
        id: lineId,
        productId: product.id,
        name: displayName,
        price: product.price,
        image: displayedImages[0]?.url ?? product.images[0]?.url ?? '',
        selectedColor: activeVariant ? getVariantName(activeVariant, locale) : undefined,
      },
      quantity
    );
    openCart();
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-14">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex min-w-0 flex-wrap items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400"
      >
        <Link href={`/${locale}`} className="shrink-0 hover:text-brand-900 dark:hover:text-white">
          {dict.breadcrumbHome}
        </Link>
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 rtl:rotate-180" />
        <Link
          href={`/${locale}/products`}
          className="shrink-0 hover:text-brand-900 dark:hover:text-white"
        >
          {dict.breadcrumbShop}
        </Link>
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 rtl:rotate-180" />
        <span className="min-w-0 truncate font-medium text-brand-900 dark:text-sky-300">
          {displayName}
        </span>
      </nav>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Multi-Photo Color-Linked Gallery */}
        <div className="lg:col-span-6">
          <div className="lg:sticky lg:top-28">
            <div className="group relative aspect-square max-h-[68vh] w-full overflow-hidden rounded-2xl bg-slate-100 shadow-sm ring-1 ring-slate-200/70 dark:bg-slate-900 dark:ring-slate-800 sm:max-h-none sm:rounded-3xl">
              {activeImage ? (
                <Image
                  key={activeImage.url}
                  src={activeImage.url}
                  alt={activeImage.alt || displayName}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  onClick={() => setLightboxOpen(true)}
                  className="cursor-zoom-in object-cover transition-opacity duration-300"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-5xl text-slate-300 dark:text-slate-700">
                  KAPSY
                </div>
              )}

              {activeImage && (
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label={dict.zoomPhoto}
                  className="absolute end-3 top-3 rounded-full bg-white/90 p-2 text-brand-900 shadow-sm backdrop-blur-sm transition-transform hover:scale-105 dark:bg-slate-900/90 dark:text-white focus-ring"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              )}

              {totalImages > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous photo"
                    className="absolute start-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-brand-900 shadow-md backdrop-blur-sm transition-all hover:bg-white dark:bg-slate-900/90 dark:text-white focus-ring"
                  >
                    <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next photo"
                    className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-brand-900 shadow-md backdrop-blur-sm transition-all hover:bg-white dark:bg-slate-900/90 dark:text-white focus-ring"
                  >
                    <ChevronRight className="h-5 w-5 rtl:rotate-180" />
                  </button>
                  <span className="absolute bottom-3 end-3 rounded-full bg-slate-950/70 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
                    {safeImageIdx + 1} / {totalImages}
                  </span>
                </>
              )}
            </div>

            {totalImages > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                {displayedImages.map((img, idx) => (
                  <button
                    key={`${img.url}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={cn(
                      'relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all focus-ring',
                      idx === safeImageIdx
                        ? 'border-brand-900 ring-2 ring-brand-900/20 dark:border-sky-400 dark:ring-sky-400/25'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    )}
                  >
                    <Image
                      src={img.url}
                      alt={`${displayName} view ${idx + 1}`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Product Info */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-brand-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-brand-900 dark:bg-brand-950 dark:text-sky-300">
              {categoryLabel}
            </span>
            <span className="rounded-full bg-brand-900 px-4 py-1 text-base font-bold text-white dark:bg-brand-600">
              {formatPrice(product.price, locale)}
            </span>
            <span
              className={cn(
                'rounded-full px-3 py-1 text-xs font-bold',
                isOutOfStock
                  ? 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                  : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              )}
            >
              {isOutOfStock ? dict.outOfStock : dict.inStock}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-brand-900 dark:text-white sm:text-4xl">
            {displayName}
          </h1>

          {/* Interactive Color Variant Selector (linked to product photos!) */}
          {product.colorVariants.length > 0 ? (
            <div className="mt-6">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-semibold text-slate-500 dark:text-slate-400">
                  {dict.selectColor}:
                </span>
                <span className="font-bold text-brand-900 dark:text-white">{activeColorLabel}</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2.5">
                {product.colorVariants.map((variant) => {
                  const isSelected = variant.id === activeVariant?.id;
                  const vName = getVariantName(variant, locale);
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => handleSelectColorVariant(variant.id)}
                      aria-pressed={isSelected}
                      className={cn(
                        'inline-flex items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition-all focus-ring',
                        isSelected
                          ? 'border-brand-900 bg-brand-50 text-brand-900 shadow-sm dark:border-sky-400 dark:bg-brand-950 dark:text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-brand-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-sky-400'
                      )}
                    >
                      <span
                        className="h-4 w-4 shrink-0 rounded-full border border-black/15"
                        style={{ backgroundColor: variant.hex }}
                      />
                      <span>{vName}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mt-6 flex items-center gap-3">
              <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                {dict.colors}:
              </span>
              <div className="flex items-center">
                <span
                  className="z-10 h-7 w-7 rounded-full border-2 border-white shadow-sm dark:border-slate-900"
                  style={{ backgroundColor: product.primaryColor.hex }}
                  title={product.primaryColor.name}
                />
                {product.secondaryColor.name && (
                  <span
                    className="-ms-2 h-7 w-7 rounded-full border-2 border-white shadow-sm dark:border-slate-900"
                    style={{ backgroundColor: product.secondaryColor.hex }}
                    title={product.secondaryColor.name}
                  />
                )}
              </div>
              {activeColorLabel && (
                <span className="text-sm font-semibold text-brand-900 dark:text-slate-200">
                  {activeColorLabel}
                </span>
              )}
            </div>
          )}

          {/* Specs & Custom Filter Attributes */}
          {(displayMaterials || displaySize || assignedTags.length > 0) && (
            <dl className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2">
              {displayMaterials && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {dict.materials}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-brand-900 dark:text-white">
                    {displayMaterials}
                  </dd>
                </div>
              )}
              {displaySize && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {dict.size}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-brand-900 dark:text-white">
                    {displaySize}
                  </dd>
                </div>
              )}
              {assignedTags.map((tag) => (
                <div key={tag.id}>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {tag.name}
                  </dt>
                  <dd className="mt-1 flex flex-wrap gap-1.5">
                    {tag.values.map((v) => (
                      <span
                        key={v}
                        className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-brand-900 ring-1 ring-slate-200 dark:bg-slate-950 dark:text-sky-200 dark:ring-slate-700"
                      >
                        {v}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {/* Localized Description */}
          {displayDesc && (
            <div className="mt-6 whitespace-pre-line text-base leading-relaxed text-slate-700 dark:text-slate-300">
              {displayDesc}
            </div>
          )}

          {/* Quantity + Add to Cart */}
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center justify-between gap-3 sm:justify-start">
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                {dict.quantity}
              </span>
              <QuantityStepper
                quantity={quantity}
                min={1}
                max={Math.max(1, Math.min(10, product.stock || 10))}
                onIncrement={() => setQuantity((q) => Math.min(10, q + 1))}
                onDecrement={() => setQuantity((q) => Math.max(1, q - 1))}
                size="md"
              />
            </div>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAddToCart}
              className="flex flex-1 items-center justify-center gap-2.5 rounded-full bg-brand-900 px-8 py-3.5 text-base font-bold text-white shadow-md transition-all hover:bg-brand-800 hover:shadow-lg active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 dark:bg-brand-600 dark:hover:bg-brand-500 dark:disabled:bg-slate-800 focus-ring"
            >
              <ShoppingBag className="h-5 w-5" />
              <span>{isOutOfStock ? dict.outOfStock : dict.addToCart}</span>
            </button>
          </div>

          {/* Trust Guarantees */}
          <ul className="mt-8 space-y-3 border-t border-slate-200 pt-6 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
            <li className="flex items-center gap-3">
              <Truck className="h-5 w-5 shrink-0 text-brand-700 dark:text-sky-400" />
              <span>{dict.trustDelivery}</span>
            </li>
            <li className="flex items-center gap-3">
              <Banknote className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>{dict.trustCod}</span>
            </li>
            <li className="flex items-center gap-3">
              <RotateCcw className="h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400" />
              <span>{dict.trustReturns}</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-slate-200 pt-12 dark:border-slate-800">
          <h2 className="text-2xl font-bold text-brand-900 dark:text-white sm:text-3xl">
            {dict.relatedTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {dict.relatedSubtitle}
          </p>
          <div className="mt-6 grid grid-cols-1 gap-5 min-[420px]:grid-cols-2 lg:grid-cols-4 lg:gap-7">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                categories={categories}
                locale={locale}
                dict={productsDict}
              />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxOpen && activeImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label={dict.closeLightbox}
            className="absolute end-4 top-4 z-10 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
          >
            <X className="h-6 w-6" />
          </button>

          {totalImages > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous photo"
                className="absolute start-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
              >
                <ChevronLeft className="h-6 w-6 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next photo"
                className="absolute end-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
              >
                <ChevronRight className="h-6 w-6 rtl:rotate-180" />
              </button>
            </>
          )}

          <div
            className="relative h-[82vh] w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={activeImage.url}
              alt={activeImage.alt || displayName}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
