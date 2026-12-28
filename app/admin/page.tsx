import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ArrowRight,
  Clock,
  DollarSign,
  MapPin,
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import { getAuthenticatedAdmin } from '@/lib/supabase/server';
import { formatPrice } from '@/lib/utils';

export const dynamic = 'force-dynamic';

interface OrderSummaryRow {
  id: string;
  order_number: string;
  full_name: string;
  city: string;
  total: number | string;
  status: string;
  payment_method: string;
  created_at: string;
}

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  new: { label: 'Nouvelle', className: 'bg-blue-50 text-blue-700 border-blue-200' },
  confirmed: { label: 'Confirmée', className: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  shipped: { label: 'Expédiée', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  delivered: { label: 'Livrée', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  cancelled: { label: 'Annulée', className: 'bg-red-50 text-red-700 border-red-200' },
};

export default async function AdminDashboardPage() {
  const auth = await getAuthenticatedAdmin();
  if (!auth) redirect('/admin/login');

  const [{ data: ordersData }, { count: productCount }, { count: subscriberCount }] =
    await Promise.all([
      auth.supabase
        .from('orders')
        .select('id, order_number, full_name, city, total, status, payment_method, created_at')
        .order('created_at', { ascending: false }),
      auth.supabase.from('products').select('id', { count: 'exact', head: true }),
      auth.supabase.from('newsletter_subscribers').select('id', { count: 'exact', head: true }),
    ]);

  const orders = (ordersData ?? []) as OrderSummaryRow[];
  const nonCancelled = orders.filter((o) => o.status !== 'cancelled');
  const totalRevenue = nonCancelled.reduce((sum, o) => sum + Number(o.total), 0);
  const deliveredRevenue = orders
    .filter((o) => o.status === 'delivered')
    .reduce((sum, o) => sum + Number(o.total), 0);
  const newOrdersCount = orders.filter((o) => o.status === 'new').length;
  const avgOrder = nonCancelled.length > 0 ? Math.round(totalRevenue / nonCancelled.length) : 0;

  // This month's revenue
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const monthRevenue = nonCancelled
    .filter((o) => new Date(o.created_at).getTime() >= monthStart)
    .reduce((sum, o) => sum + Number(o.total), 0);

  // Top cities
  const cityMap = new Map<string, { count: number; revenue: number }>();
  for (const o of nonCancelled) {
    const prev = cityMap.get(o.city) ?? { count: 0, revenue: 0 };
    cityMap.set(o.city, { count: prev.count + 1, revenue: prev.revenue + Number(o.total) });
  }
  const topCities = [...cityMap.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 5);

  const recentOrders = orders.slice(0, 6);

  const kpis = [
    {
      label: 'Chiffre d’affaires',
      value: formatPrice(totalRevenue),
      sub: `Ce mois : ${formatPrice(monthRevenue)}`,
      icon: DollarSign,
      accent: 'bg-brand-900 text-white',
    },
    {
      label: 'Nouvelles commandes',
      value: String(newOrdersCount),
      sub: `${orders.length} au total`,
      icon: Clock,
      accent: 'bg-amber-500 text-white',
    },
    {
      label: 'Panier moyen',
      value: formatPrice(avgOrder),
      sub: `Encaissé (livré) : ${formatPrice(deliveredRevenue)}`,
      icon: TrendingUp,
      accent: 'bg-emerald-600 text-white',
    },
    {
      label: 'Catalogue & Abonnés',
      value: `${productCount ?? 0} prod.`,
      sub: `${subscriberCount ?? 0} inscrits newsletter`,
      icon: Package,
      accent: 'bg-sky-600 text-white',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-brand-900 sm:text-3xl">Tableau de bord</h1>
          <p className="mt-1 text-sm text-slate-500">
            Vue d&apos;ensemble de votre boutique Kapsy en temps réel.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-2 rounded-full bg-brand-900 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-800 sm:text-sm"
          >
            <Package className="h-4 w-4" />
            <span>Gérer les produits</span>
          </Link>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-brand-900 hover:bg-slate-50 sm:text-sm"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Voir les commandes</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">{kpi.label}</span>
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${kpi.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-xl font-bold text-brand-900 sm:text-2xl">{kpi.value}</p>
              <p className="mt-1 truncate text-xs text-slate-500">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Orders + Top Cities */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Orders */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-900">Dernières commandes</h2>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-900"
            >
              <span>Tout voir</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-12 text-center">
              <ShoppingBag className="h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm font-semibold text-slate-600">
                Aucune commande pour le moment
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Les nouvelles commandes apparaîtront ici en temps réel.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {recentOrders.map((order) => {
                const badge = STATUS_BADGE[order.status] ?? STATUS_BADGE.new;
                return (
                  <Link
                    key={order.id}
                    href={`/admin/orders?q=${encodeURIComponent(order.order_number)}`}
                    className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-slate-50/70"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-brand-900">
                          #{order.order_number}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-sm font-semibold text-slate-800">
                        {order.full_name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.city} ·{' '}
                        {new Date(order.created_at).toLocaleDateString('fr-MA', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-brand-900">
                      {formatPrice(Number(order.total))}
                    </p>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Top Cities & Quick Links */}
        <section className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-brand-700" />
              <h2 className="text-lg font-bold text-brand-900">Top villes</h2>
            </div>

            {topCities.length === 0 ? (
              <p className="mt-4 text-xs text-slate-400">
                Les statistiques par ville s&apos;afficheront dès vos premières commandes.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {topCities.map(([cityName, stats]) => (
                  <li key={cityName} className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">{cityName}</span>
                    <span className="text-xs font-semibold text-brand-900">
                      {stats.count} cmd · {formatPrice(stats.revenue)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-brand-100 bg-brand-50/70 p-5">
            <div className="flex items-center gap-2 text-brand-900">
              <Users className="h-4 w-4" />
              <h2 className="text-sm font-bold">Notifications mobiles</h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Installe Kapsy Admin sur ton iPhone et ton Samsung puis active les alertes push pour
              recevoir chaque nouvelle commande sur l&apos;écran verrouillé.
            </p>
            <Link
              href="/admin/settings"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-brand-900 hover:underline"
            >
              <span>Configurer les notifications</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
