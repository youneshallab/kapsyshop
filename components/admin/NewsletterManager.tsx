'use client';

import { useMemo, useState } from 'react';
import { Download, Mail, Search, Trash2 } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';

export interface SubscriberRow {
  id: string;
  email: string;
  created_at: string;
}

export default function NewsletterManager({
  initialSubscribers,
}: {
  initialSubscribers: SubscriberRow[];
}) {
  const [subscribers, setSubscribers] = useState<SubscriberRow[]>(initialSubscribers);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return subscribers;
    return subscribers.filter((s) => s.email.toLowerCase().includes(q));
  }, [subscribers, query]);

  const handleExportCsv = () => {
    const rows = [
      ['email', 'created_at'],
      ...filtered.map((s) => [s.email, s.created_at]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kapsy-newsletter-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (row: SubscriberRow) => {
    if (!window.confirm(`Supprimer ${row.email} de la newsletter ?`)) return;
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from('newsletter_subscribers').delete().eq('id', row.id);
    if (!error) {
      setSubscribers((prev) => prev.filter((s) => s.id !== row.id));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-brand-900 dark:text-white sm:text-3xl">
            Newsletter
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {subscribers.length} inscrit{subscribers.length > 1 ? 's' : ''} au total
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-900 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-800 disabled:opacity-50 dark:bg-brand-600 dark:hover:bg-brand-500"
        >
          <Download className="h-4 w-4" />
          <span>Exporter CSV</span>
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un e-mail..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-brand-900 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <Mail className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />
            <p className="mt-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
              Aucun inscrit trouvé
            </p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((sub) => (
              <li key={sub.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-brand-900 dark:text-white">
                    {sub.email}
                  </p>
                  <p className="text-xs text-slate-400">
                    Inscrit le{' '}
                    {new Date(sub.created_at).toLocaleDateString('fr-MA', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(sub)}
                  aria-label={`Supprimer ${sub.email}`}
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
