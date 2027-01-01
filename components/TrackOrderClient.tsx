'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Banknote,
  ExternalLink,
  Landmark,
  Loader2,
  PackageSearch,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import type { TrackedOrder } from '@/types';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/config';
import { formatPrice } from '@/lib/utils';
import OrderStatusStepper from './OrderStatusStepper';

interface TrackOrderClientProps {
  locale: Locale;
  dict: Dictionary['track'];
  initialCode?: string;
}

export default function TrackOrderClient({
  locale,
  dict,
  initialCode = '',
}: TrackOrderClientProps) {
  const [code, setCode] = useState(initialCode.toUpperCase());
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [notFound, setNotFound] = useState(false);

  const performLookup = useCallback(async (rawCode: string) => {
    const clean = rawCode.trim().toUpperCase();
    if (!clean) return;

    setLoading(true);
    setNotFound(false);
    setOrder(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.rpc('track_order_by_code', {
        p_code: clean,
      });

      if (error || !data) {
        setNotFound(true);
      } else {
        setOrder(data as TrackedOrder);
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode.trim()) {
      void performLookup(initialCode);
    }
  }, [initialCode, performLookup]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void performLookup(code);
  };

  const formatDate = (iso: string | null) => {
    if (!iso) return null;
    const intlLocale = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA';
    return new Date(iso).toLocaleDateString(intlLocale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const canClickCarrierLink =
    Boolean(order) &&
    (order?.status === 'shipped' || order?.status === 'delivered') &&
    Boolean(order?.tracking_url?.trim());

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-900 dark:bg-brand-950/60 dark:text-sky-300">
          <PackageSearch className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-brand-900 dark:text-white sm:text-4xl">
          {dict.title}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-400 sm:text-base">
          {dict.subtitle}
        </p>
      </header>

      {/* Search Form */}
      <form
        onSubmit={handleSubmit}
        className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5"
      >
        <label htmlFor="tracking-code-input" className="sr-only">
          {dict.inputLabel}
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="tracking-code-input"
              type="text"
              dir="ltr"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder={dict.inputPlaceholder}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pe-4 ps-10 font-mono text-sm font-bold tracking-wider text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-brand-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-900/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400 dark:focus:bg-slate-950"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !code.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-900 px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-800 disabled:opacity-60 dark:bg-brand-600 dark:hover:bg-brand-500 focus-ring"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{dict.searching}</span>
              </>
            ) : (
              <span>{dict.submit}</span>
            )}
          </button>
        </div>

        <p className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{dict.privacyNotice}</span>
        </p>
      </form>

      {/* Not Found State */}
      {notFound && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-center text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {dict.notFound}
        </div>
      )}

      {/* Tracked Order Result (strictly privacy-safe: NO personal info) */}
      {order && (
        <div className="mt-8 space-y-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm animate-fade-in dark:border-slate-800 dark:bg-slate-900 sm:p-7">
          {/* Top Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5 dark:border-slate-800">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {dict.orderNumber}
              </p>
              <h2 className="mt-0.5 font-mono text-xl font-bold text-brand-900 dark:text-white">
                #{order.order_number}
              </h2>
            </div>

            <div className="text-end">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {dict.trackingCode}
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-brand-700 dark:text-sky-300">
                {order.tracking_code}
              </p>
            </div>
          </div>

          {/* Visual 4-Step Progress Tracker */}
          <OrderStatusStepper status={order.status} labels={dict.statuses} />

          {/* Delivery Company Tracking Link — ONLY clickable once in 'shipped' (expédiée) or 'delivered' phase */}
          {canClickCarrierLink ? (
            <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/40 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <Truck className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
                    {order.carrier_name ? `${order.carrier_name} — ` : ''}
                    {dict.statuses[order.status]}
                  </p>
                  {order.shipped_at && (
                    <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
                      {dict.shippedOn}: {formatDate(order.shipped_at)}
                    </p>
                  )}
                </div>
              </div>

              <a
                href={order.tracking_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 sm:w-auto focus-ring"
              >
                <span>{dict.carrierButton}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ) : order.status !== 'cancelled' && order.status !== 'delivered' ? (
            <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              {dict.carrierPending}
            </p>
          ) : null}

          {/* Timestamps & Payment Metadata */}
          <dl className="grid grid-cols-1 gap-3 rounded-2xl bg-slate-50 p-4 text-xs dark:bg-slate-950 sm:grid-cols-3">
            <div>
              <dt className="font-semibold text-slate-400">{dict.placedOn}</dt>
              <dd className="mt-1 font-semibold text-slate-800 dark:text-slate-200">
                {formatDate(order.created_at)}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-400">{dict.paymentMethod}</dt>
              <dd className="mt-1 inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                {order.payment_method === 'bank_transfer' ? (
                  <>
                    <Landmark className="h-3.5 w-3.5 text-brand-700 dark:text-sky-400" />
                    <span>{dict.bankTransfer}</span>
                  </>
                ) : (
                  <>
                    <Banknote className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{dict.cod}</span>
                  </>
                )}
              </dd>
            </div>
            {order.delivered_at && (
              <div>
                <dt className="font-semibold text-slate-400">{dict.deliveredOn}</dt>
                <dd className="mt-1 font-semibold text-emerald-700 dark:text-emerald-400">
                  {formatDate(order.delivered_at)}
                </dd>
              </div>
            )}
          </dl>

          {/* Items */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {dict.itemsTitle}
            </h3>
            <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                    {item.product_image ? (
                      <Image
                        src={item.product_image}
                        alt={item.product_name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-brand-900 dark:text-white">
                      {item.product_name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.quantity} × {formatPrice(Number(item.unit_price), locale)}
                      {item.selected_color ? ` · ${item.selected_color}` : ''}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-brand-900 dark:text-sky-300">
                    {formatPrice(Number(item.line_total), locale)}
                  </p>
                </li>
              ))}
            </ul>

            {/* Totals */}
            <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>{dict.subtotal}</span>
                <span>{formatPrice(Number(order.subtotal), locale)}</span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>{dict.shipping}</span>
                <span>
                  {Number(order.shipping) === 0
                    ? dict.shippingFree
                    : formatPrice(Number(order.shipping), locale)}
                </span>
              </div>
              <div className="flex justify-between pt-1.5 text-base font-bold text-brand-900 dark:text-white">
                <span>{dict.total}</span>
                <span>{formatPrice(Number(order.total), locale)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Account Link CTA */}
      <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
        {dict.signInPrompt}{' '}
        <Link
          href={`/${locale}/account`}
          className="font-semibold text-brand-900 underline underline-offset-4 hover:text-sky-600 dark:text-sky-300"
        >
          {dict.signInLink}
        </Link>
      </p>
    </div>
  );
}
