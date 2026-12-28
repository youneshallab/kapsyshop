'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import {
  Banknote,
  ChevronDown,
  ChevronUp,
  Landmark,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import { cn, formatPrice } from '@/lib/utils';

export type OrderStatus = 'new' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface AdminOrderItem {
  id: string;
  product_id: number | null;
  product_name: string;
  product_image: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface AdminOrder {
  id: string;
  order_number: string;
  full_name: string;
  phone: string;
  city: string;
  address: string;
  comment: string;
  payment_method: 'cod' | 'bank_transfer';
  subtotal: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  internal_notes: string;
  created_at: string;
  order_items: AdminOrderItem[];
}

const STATUS_OPTIONS: { value: OrderStatus; label: string; badge: string }[] = [
  { value: 'new', label: 'Nouvelle', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
  { value: 'confirmed', label: 'Confirmée', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { value: 'shipped', label: 'Expédiée', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  { value: 'delivered', label: 'Livrée', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { value: 'cancelled', label: 'Annulée', badge: 'bg-red-50 text-red-700 border-red-200' },
];

function formatWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 10) {
    return `212${digits.slice(1)}`;
  }
  return digits;
}

export default function OrdersManager({
  initialOrders,
  initialQuery = '',
}: {
  initialOrders: AdminOrder[];
  initialQuery?: string;
}) {
  const [orders, setOrders] = useState<AdminOrder[]>(initialOrders);
  const [query, setQuery] = useState(initialQuery);
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'cod' | 'bank_transfer'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(initialOrders[0]?.id ?? null);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (paymentFilter !== 'all' && o.payment_method !== paymentFilter) return false;
      if (!q) return true;
      return (
        o.order_number.toLowerCase().includes(q) ||
        o.full_name.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q)
      );
    });
  }, [orders, query, statusFilter, paymentFilter]);

  const countsByStatus = useMemo(() => {
    const map: Record<string, number> = { all: orders.length };
    for (const st of STATUS_OPTIONS) {
      map[st.value] = orders.filter((o) => o.status === st.value).length;
    }
    return map;
  }, [orders]);

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setSavingId(orderId);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase
      .from('orders')
      .update({ status: nextStatus })
      .eq('id', orderId);

    if (!error) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      );
    }
    setSavingId(null);
  };

  const handleSaveNotes = async (orderId: string) => {
    const nextNotes = notesDraft[orderId] ?? '';
    setSavingId(orderId);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase
      .from('orders')
      .update({ internal_notes: nextNotes })
      .eq('id', orderId);

    if (!error) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, internal_notes: nextNotes } : o))
      );
    }
    setSavingId(null);
  };

  const handleDeleteOrder = async (order: AdminOrder) => {
    if (!window.confirm(`Supprimer définitivement la commande #${order.order_number} ?`)) {
      return;
    }
    setSavingId(order.id);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from('orders').delete().eq('id', order.id);
    if (!error) {
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
    }
    setSavingId(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-brand-900 sm:text-3xl">Commandes</h1>
        <p className="mt-1 text-sm text-slate-500">
          {filtered.length} commande{filtered.length > 1 ? 's' : ''} affichée
          {filtered.length > 1 ? 's' : ''}
        </p>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher (#KPS-1001, nom, téléphone, ville)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-brand-900 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value as 'all' | 'cod' | 'bank_transfer')}
            aria-label="Filtrer par mode de paiement"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-brand-900 focus:border-brand-900 focus:bg-white focus:outline-none"
          >
            <option value="all">Tous paiements</option>
            <option value="cod">Paiement à la livraison</option>
            <option value="bank_transfer">Virement bancaire</option>
          </select>
        </div>

        {/* Status Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={cn(
              'shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-all',
              statusFilter === 'all'
                ? 'bg-brand-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            )}
          >
            Toutes ({countsByStatus.all ?? 0})
          </button>
          {STATUS_OPTIONS.map((st) => (
            <button
              key={st.value}
              type="button"
              onClick={() => setStatusFilter(st.value)}
              className={cn(
                'shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-all',
                statusFilter === st.value
                  ? 'bg-brand-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              )}
            >
              {st.label} ({countsByStatus[st.value] ?? 0})
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <p className="text-base font-semibold text-slate-600">Aucune commande trouvée</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => {
            const isExpanded = expandedId === order.id;
            const statusMeta =
              STATUS_OPTIONS.find((s) => s.value === order.status) ?? STATUS_OPTIONS[0];
            const currentNotes = notesDraft[order.id] ?? order.internal_notes ?? '';
            const waPhone = formatWhatsAppPhone(order.phone);
            const waText = encodeURIComponent(
              `Bonjour ${order.full_name}, nous vous contactons de la part de Kapsy concernant votre commande #${order.order_number} (${formatPrice(order.total)}).`
            );

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                {/* Summary Row */}
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : order.id)}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left transition-colors hover:bg-slate-50/70"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-brand-900">
                        #{order.order_number}
                      </span>
                      <span
                        className={cn(
                          'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                          statusMeta.badge
                        )}
                      >
                        {statusMeta.label}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {order.payment_method === 'bank_transfer' ? (
                          <>
                            <Landmark className="h-3 w-3 text-brand-700" />
                            <span>Virement</span>
                          </>
                        ) : (
                          <>
                            <Banknote className="h-3 w-3 text-emerald-600" />
                            <span>Espèces</span>
                          </>
                        )}
                      </span>
                    </div>

                    <p className="mt-1 truncate text-sm font-bold text-slate-900">
                      {order.full_name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {order.city} · {order.phone} ·{' '}
                      {new Date(order.created_at).toLocaleDateString('fr-MA', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="text-right">
                      <p className="text-base font-bold text-brand-900">
                        {formatPrice(order.total)}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {order.order_items.reduce((s, it) => s + it.quantity, 0)} art.
                      </p>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-5 w-5 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-slate-400" />
                    )}
                  </div>
                </button>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50/60 p-4 sm:p-5">
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                      {/* Left: Customer & Actions */}
                      <div className="space-y-4 lg:col-span-6">
                        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Client & Livraison
                          </p>
                          <p className="mt-2 font-bold text-brand-900">{order.full_name}</p>
                          <p className="mt-1 flex items-start gap-2 text-slate-600">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                            <span>
                              <strong>{order.city}</strong> — {order.address}
                            </span>
                          </p>
                          {order.comment && (
                            <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-950">
                              <strong>Commentaire client :</strong> {order.comment}
                            </p>
                          )}

                          <div className="mt-3 flex flex-wrap gap-2">
                            <a
                              href={`tel:${order.phone}`}
                              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-brand-900 hover:bg-slate-100"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              <span>Appeler</span>
                            </a>
                            <a
                              href={`https://wa.me/${waPhone}?text=${waText}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              <span>WhatsApp client</span>
                            </a>
                          </div>
                        </div>

                        {/* Status + Internal Notes */}
                        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <label
                              htmlFor={`status-${order.id}`}
                              className="text-xs font-bold uppercase tracking-wider text-slate-500"
                            >
                              Statut
                            </label>
                            <div className="flex items-center gap-2">
                              {savingId === order.id && (
                                <Loader2 className="h-4 w-4 animate-spin text-brand-700" />
                              )}
                              <select
                                id={`status-${order.id}`}
                                value={order.status}
                                onChange={(e) =>
                                  handleStatusChange(order.id, e.target.value as OrderStatus)
                                }
                                className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-brand-900 focus:border-brand-900 focus:outline-none"
                              >
                                {STATUS_OPTIONS.map((st) => (
                                  <option key={st.value} value={st.value}>
                                    {st.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor={`notes-${order.id}`}
                              className="block text-xs font-bold uppercase tracking-wider text-slate-500"
                            >
                              Notes internes
                            </label>
                            <div className="mt-1.5 flex gap-2">
                              <input
                                id={`notes-${order.id}`}
                                type="text"
                                value={currentNotes}
                                onChange={(e) =>
                                  setNotesDraft((prev) => ({ ...prev, [order.id]: e.target.value }))
                                }
                                placeholder="Ex. Livreur appelé, virement reçu..."
                                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-brand-900 focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveNotes(order.id)}
                                disabled={savingId === order.id}
                                className="inline-flex items-center gap-1 rounded-xl bg-brand-900 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-800"
                              >
                                <Save className="h-3.5 w-3.5" />
                                <span>OK</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right: Ordered Items + Breakdown */}
                      <div className="space-y-3 lg:col-span-6">
                        <div className="rounded-xl border border-slate-200 bg-white p-4">
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Articles commandés
                          </p>
                          <ul className="mt-3 divide-y divide-slate-100">
                            {order.order_items.map((item) => (
                              <li key={item.id} className="flex items-center gap-3 py-2.5">
                                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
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
                                  <p className="truncate text-sm font-semibold text-brand-900">
                                    {item.product_name}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    {item.quantity} × {formatPrice(item.unit_price)}
                                  </p>
                                </div>
                                <p className="text-sm font-bold text-brand-900">
                                  {formatPrice(item.line_total)}
                                </p>
                              </li>
                            ))}
                          </ul>

                          <div className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-xs">
                            <div className="flex justify-between text-slate-500">
                              <span>Sous-total</span>
                              <span>{formatPrice(order.subtotal)}</span>
                            </div>
                            <div className="flex justify-between text-slate-500">
                              <span>Livraison</span>
                              <span>
                                {order.shipping === 0 ? 'Gratuite' : formatPrice(order.shipping)}
                              </span>
                            </div>
                            <div className="flex justify-between pt-1 text-sm font-bold text-brand-900">
                              <span>Total</span>
                              <span>{formatPrice(order.total)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleDeleteOrder(order)}
                            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Supprimer la commande</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
