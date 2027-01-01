'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Check,
  Copy,
  ExternalLink,
  KeyRound,
  Link2,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Package,
  PackageSearch,
  Save,
  ShoppingBag,
  Truck,
  User,
} from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import { MOROCCAN_CITIES } from '@/lib/constants';
import type { CustomerOrder, CustomerProfile } from '@/types';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/config';
import { cn, formatPrice } from '@/lib/utils';
import OrderStatusStepper from './OrderStatusStepper';

interface AccountClientProps {
  locale: Locale;
  accountDict: Dictionary['account'];
  trackDict: Dictionary['track'];
  cartDict: Dictionary['cart'];
}

export default function AccountClient({
  locale,
  accountDict,
  trackDict,
  cartDict,
}: AccountClientProps) {
  const [initializing, setInitializing] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  // Auth form state
  const [authTab, setAuthTab] = useState<'signin' | 'register'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<'orders' | 'profile'>('orders');
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Claim guest order state
  const [claimCode, setClaimCode] = useState('');
  const [claimBusy, setClaimBusy] = useState(false);
  const [claimFeedback, setClaimFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // Profile state
  const [profile, setProfile] = useState<CustomerProfile>({
    full_name: '',
    phone: '',
    city: '',
    address: '',
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  const loadCustomerData = useCallback(async (uid: string) => {
    setOrdersLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const [ordersRes, profileRes] = await Promise.all([
        supabase
          .from('orders')
          .select(
            `
            id, order_number, tracking_code, full_name, phone, city, address, comment,
            payment_method, subtotal, shipping, total, status, carrier_name, tracking_url,
            created_at, shipped_at, delivered_at,
            order_items ( id, product_id, product_name, product_image, selected_color, unit_price, quantity, line_total )
          `
          )
          .eq('user_id', uid)
          .order('created_at', { ascending: false }),
        supabase
          .from('customer_profiles')
          .select('full_name, phone, city, address')
          .eq('user_id', uid)
          .maybeSingle(),
      ]);

      if (ordersRes.data) {
        setOrders(
          (ordersRes.data as unknown as CustomerOrder[]).map((o) => ({
            ...o,
            subtotal: Number(o.subtotal),
            shipping: Number(o.shipping),
            total: Number(o.total),
            order_items: (o.order_items ?? []).map((it) => ({
              ...it,
              unit_price: Number(it.unit_price),
              line_total: Number(it.line_total),
            })),
          }))
        );
      }

      if (profileRes.data) {
        setProfile({
          full_name: profileRes.data.full_name || '',
          phone: profileRes.data.phone || '',
          city: profileRes.data.city || '',
          address: profileRes.data.address || '',
        });
      }
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (data.user) {
          setUserId(data.user.id);
          setUserEmail(data.user.email ?? null);
          void loadCustomerData(data.user.id);
        }
      })
      .finally(() => setInitializing(false));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUserId(nextUser?.id ?? null);
      setUserEmail(nextUser?.email ?? null);
      if (nextUser) {
        void loadCustomerData(nextUser.id);
      } else {
        setOrders([]);
      }
    });

    return () => subscription.unsubscribe();
  }, [loadCustomerData]);

  const handleAuthSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);

    const cleanEmail = email.trim().toLowerCase();
    if (authTab === 'register' && password.length < 6) {
      setAuthError(accountDict.passwordTooShort);
      return;
    }

    setAuthBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();

      if (authTab === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/api/auth/callback?next=/${locale}/account`,
            data: { full_name: registerName.trim() },
          },
        });
        if (error) throw error;

        if (data.user && data.session) {
          if (registerName.trim()) {
            await supabase.from('customer_profiles').upsert({
              user_id: data.user.id,
              full_name: registerName.trim(),
            });
          }
          setUserId(data.user.id);
          setUserEmail(data.user.email ?? cleanEmail);
          await loadCustomerData(data.user.id);
        } else {
          setAuthInfo(accountDict.checkEmailNotice);
          setAuthTab('signin');
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) throw error;
        if (data.user) {
          setUserId(data.user.id);
          setUserEmail(data.user.email ?? cleanEmail);
          await loadCustomerData(data.user.id);
        }
      }
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Authentication error');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setUserId(null);
    setUserEmail(null);
    setOrders([]);
  };

  const handleClaimOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!claimCode.trim() || !userId) return;
    setClaimBusy(true);
    setClaimFeedback(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.rpc('claim_order_by_tracking_code', {
        p_code: claimCode.trim().toUpperCase(),
      });
      if (error) throw error;
      setClaimCode('');
      setClaimFeedback({ type: 'ok', text: accountDict.claimSuccess });
      await loadCustomerData(userId);
    } catch (err: unknown) {
      setClaimFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : trackDict.notFound,
      });
    } finally {
      setClaimBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!userId) return;
    setProfileSaving(true);
    setProfileSaved(false);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.from('customer_profiles').upsert({
        user_id: userId,
        full_name: profile.full_name.trim(),
        phone: profile.phone.trim(),
        city: profile.city.trim(),
        address: profile.address.trim(),
      });
      if (!error) {
        setProfileSaved(true);
        setTimeout(() => setProfileSaved(false), 3000);
      }
    } finally {
      setProfileSaving(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const formatDate = (iso: string) => {
    const intlLocale = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA';
    return new Date(iso).toLocaleDateString(intlLocale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (initializing) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="h-10 w-56 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="mt-6 space-y-4">
          <div className="h-40 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
          <div className="h-40 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
        </div>
      </div>
    );
  }

  // Unauthenticated view: Sign In / Register
  if (!userId) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 sm:px-6 sm:py-16">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-900 dark:bg-brand-950/60 dark:text-sky-300">
              <User className="h-6 w-6" />
            </span>
            <h1 className="mt-3 text-2xl font-bold text-brand-900 dark:text-white">
              {accountDict.title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              {accountDict.subtitle}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-bold dark:bg-slate-950">
            <button
              type="button"
              onClick={() => {
                setAuthTab('signin');
                setAuthError(null);
                setAuthInfo(null);
              }}
              className={cn(
                'rounded-lg py-2.5 transition-all',
                authTab === 'signin'
                  ? 'bg-white text-brand-900 shadow-sm dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
              )}
            >
              {accountDict.signInTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('register');
                setAuthError(null);
                setAuthInfo(null);
              }}
              className={cn(
                'rounded-lg py-2.5 transition-all',
                authTab === 'register'
                  ? 'bg-white text-brand-900 shadow-sm dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
              )}
            >
              {accountDict.registerTab}
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
            {authTab === 'register' && (
              <div>
                <label className="block text-sm font-semibold text-brand-900 dark:text-slate-200">
                  {accountDict.fullNameLabel}
                </label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                    placeholder={cartDict.fullNamePlaceholder}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pe-3.5 ps-10 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-brand-900 dark:text-slate-200">
                {accountDict.emailLabel}
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vous@exemple.com"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pe-3.5 ps-10 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-900 dark:text-slate-200">
                {accountDict.passwordLabel}
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={authTab === 'register' ? 6 : 1}
                  autoComplete={authTab === 'register' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pe-3.5 ps-10 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400"
                />
              </div>
            </div>

            {authError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
              >
                {authError}
              </div>
            )}

            {authInfo && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                {authInfo}
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-900 px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-800 disabled:opacity-60 dark:bg-brand-600 dark:hover:bg-brand-500 focus-ring"
            >
              {authBusy && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {authBusy
                  ? authTab === 'signin'
                    ? accountDict.signingIn
                    : accountDict.registering
                  : authTab === 'signin'
                    ? accountDict.signInButton
                    : accountDict.registerButton}
              </span>
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5 text-center dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {accountDict.trackWithoutAccount}
            </p>
            <Link
              href={`/${locale}/track`}
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-900 hover:text-sky-600 dark:text-sky-300"
            >
              <PackageSearch className="h-4 w-4" />
              <span>{accountDict.trackWithoutAccountCta}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Customer Dashboard
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-brand-900 dark:text-white sm:text-3xl">
            {accountDict.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{userEmail}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full bg-slate-100 p-1 text-xs font-bold dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-4 py-2 transition-all',
                activeTab === 'orders'
                  ? 'bg-brand-900 text-white shadow-sm dark:bg-brand-600'
                  : 'text-slate-600 hover:text-brand-900 dark:text-slate-400 dark:hover:text-white'
              )}
            >
              <Package className="h-3.5 w-3.5" />
              <span>
                {accountDict.ordersTab} ({orders.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-4 py-2 transition-all',
                activeTab === 'profile'
                  ? 'bg-brand-900 text-white shadow-sm dark:bg-brand-600'
                  : 'text-slate-600 hover:text-brand-900 dark:text-slate-400 dark:hover:text-white'
              )}
            >
              <User className="h-3.5 w-3.5" />
              <span>{accountDict.profileTab}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 dark:border-slate-800 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{accountDict.signOut}</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Orders History & Tracking */}
      {activeTab === 'orders' && (
        <div className="mt-6 space-y-6">
          {/* Link a past guest order by code */}
          <form
            onSubmit={handleClaimOrder}
            className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/70 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-brand-900 dark:text-sky-200 sm:shrink-0">
              <Link2 className="h-4 w-4" />
              <span>{accountDict.claimTitle}:</span>
            </div>
            <div className="flex flex-1 gap-2">
              <input
                type="text"
                dir="ltr"
                value={claimCode}
                onChange={(e) => setClaimCode(e.target.value.toUpperCase())}
                placeholder={accountDict.claimPlaceholder}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs font-bold uppercase text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <button
                type="submit"
                disabled={claimBusy || !claimCode.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-900 px-4 py-2 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-50 dark:bg-brand-600"
              >
                {claimBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{accountDict.claimButton}</span>
              </button>
            </div>
            {claimFeedback && (
              <p
                className={cn(
                  'text-xs font-semibold',
                  claimFeedback.type === 'ok'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-red-600 dark:text-red-400'
                )}
              >
                {claimFeedback.text}
              </p>
            )}
          </form>

          {ordersLoading ? (
            <div className="space-y-4">
              <div className="h-44 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
              <div className="h-44 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
              <ShoppingBag className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
              <h2 className="mt-4 text-xl font-bold text-brand-900 dark:text-white">
                {accountDict.noOrdersTitle}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
                {accountDict.noOrdersDesc}
              </p>
              <Link
                href={`/${locale}/products`}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-900 px-6 py-3 text-sm font-bold text-white hover:bg-brand-800 dark:bg-brand-600"
              >
                {accountDict.browseShop}
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => {
                const canClickCarrier =
                  (order.status === 'shipped' || order.status === 'delivered') &&
                  Boolean(order.tracking_url?.trim());

                return (
                  <article
                    key={order.id}
                    className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-base font-bold text-brand-900 dark:text-white">
                            #{order.order_number}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(order.tracking_code)}
                            className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-sky-300"
                          >
                            <span>{order.tracking_code}</span>
                            {copiedCode === order.tracking_code ? (
                              <Check className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </button>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {formatDate(order.created_at)}
                        </p>
                      </div>

                      <div className="text-end">
                        <p className="text-lg font-bold text-brand-900 dark:text-sky-300">
                          {formatPrice(order.total, locale)}
                        </p>
                        <p className="text-xs text-slate-400">
                          {order.payment_method === 'bank_transfer'
                            ? trackDict.bankTransfer
                            : trackDict.cod}
                        </p>
                      </div>
                    </div>

                    <OrderStatusStepper status={order.status} labels={trackDict.statuses} />

                    {canClickCarrier && (
                      <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/40 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-2.5 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                          <Truck className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span>
                            {order.carrier_name ? `${order.carrier_name} · ` : ''}
                            {trackDict.statuses[order.status]}
                          </span>
                        </div>
                        <a
                          href={order.tracking_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 sm:w-auto"
                        >
                          <span>{accountDict.carrierButton}</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    )}

                    {/* Delivery info (only visible to the authenticated owner) */}
                    <div className="flex items-start gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-700 dark:text-sky-400" />
                      <span>
                        <strong>{order.full_name}</strong> · {order.phone} · {order.city} —{' '}
                        {order.address}
                      </span>
                    </div>

                    {/* Items */}
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                      {order.order_items.map((item) => (
                        <li key={item.id} className="flex items-center gap-3 py-2.5">
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                            {item.product_image ? (
                              <Image
                                src={item.product_image}
                                alt={item.product_name}
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            ) : null}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-brand-900 dark:text-white">
                              {item.product_name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {item.quantity} × {formatPrice(item.unit_price, locale)}
                              {item.selected_color ? ` · ${item.selected_color}` : ''}
                            </p>
                          </div>
                          <p className="text-sm font-bold text-brand-900 dark:text-sky-300">
                            {formatPrice(item.line_total, locale)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Saved Delivery Profile */}
      {activeTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="mt-6 max-w-2xl space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7"
        >
          <div>
            <h2 className="text-xl font-bold text-brand-900 dark:text-white">
              {accountDict.profileTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {accountDict.profileSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-brand-900 dark:text-slate-200">
                {cartDict.fullName}
              </label>
              <input
                type="text"
                value={profile.full_name}
                onChange={(e) => setProfile((p) => ({ ...p, full_name: e.target.value }))}
                placeholder={cartDict.fullNamePlaceholder}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-brand-900 dark:text-slate-200">
                {cartDict.phone}
              </label>
              <input
                type="tel"
                dir="ltr"
                value={profile.phone}
                onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                placeholder={cartDict.phonePlaceholder}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-brand-900 dark:text-slate-200">
              {cartDict.city}
            </label>
            <select
              value={profile.city}
              onChange={(e) => setProfile((p) => ({ ...p, city: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="">{cartDict.cityPlaceholder}</option>
              {MOROCCAN_CITIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {locale === 'ar'
                    ? c.ar
                    : c.value === 'Other' && locale === 'en'
                      ? 'Other city'
                      : c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-brand-900 dark:text-slate-200">
              {cartDict.address}
            </label>
            <textarea
              rows={2}
              value={profile.address}
              onChange={(e) => setProfile((p) => ({ ...p, address: e.target.value }))}
              placeholder={cartDict.addressPlaceholder}
              className="mt-1.5 w-full resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={profileSaving}
              className="inline-flex items-center gap-2 rounded-full bg-brand-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-60 dark:bg-brand-600 dark:hover:bg-brand-500"
            >
              {profileSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{accountDict.saveProfile}</span>
            </button>
            {profileSaved && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <Check className="h-4 w-4" />
                <span>{accountDict.profileSaved}</span>
              </span>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
