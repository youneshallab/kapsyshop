'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import type { CartItem } from '@/types';
import type { Locale } from '@/lib/i18n/config';
import { formatPrice } from '@/lib/utils';
import QuantityStepper from './QuantityStepper';

interface CartItemRowProps {
  item: CartItem;
  locale: Locale;
  removeLabel: string;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onRemove: (id: string) => void;
  onNavigate?: () => void;
}

export default function CartItemRow({
  item,
  locale,
  removeLabel,
  onIncrement,
  onDecrement,
  onRemove,
  onNavigate,
}: CartItemRowProps) {
  const productHref = `/${locale}/products/${item.productId ?? item.id.split('::')[0]}`;

  return (
    <div className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3 transition-shadow hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:gap-4">
      <Link
        href={productHref}
        onClick={onNavigate}
        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800 sm:h-24 sm:w-24"
      >
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes="96px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
            KAPSY
          </div>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              href={productHref}
              onClick={onNavigate}
              className="block truncate text-base font-semibold text-brand-900 hover:text-sky-600 dark:text-slate-100 dark:hover:text-sky-400"
            >
              {item.name}
            </Link>
            {item.selectedColor && (
              <span className="mt-0.5 inline-block rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-800 dark:bg-brand-950 dark:text-sky-300">
                {item.selectedColor}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            aria-label={`${removeLabel} ${item.name}`}
            className="shrink-0 rounded-md p-1 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400 focus-ring"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <QuantityStepper
            quantity={item.quantity}
            min={0}
            onIncrement={() => onIncrement(item.id)}
            onDecrement={() => onDecrement(item.id)}
            size="sm"
          />
          <p className="whitespace-nowrap text-sm font-bold text-brand-900 dark:text-sky-300 sm:text-base">
            {formatPrice(item.price * item.quantity, locale)}
          </p>
        </div>
      </div>
    </div>
  );
}
