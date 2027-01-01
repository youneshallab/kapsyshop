'use client';

import { useMemo, useState } from 'react';
import {
  Eye,
  EyeOff,
  FolderTree,
  Loader2,
  Palette,
  Plus,
  SlidersHorizontal,
  Tag,
  Trash2,
} from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import { cn } from '@/lib/utils';

export interface AdminCategory {
  id: string;
  slug: string;
  parent_id: string | null;
  name_fr: string;
  name_en: string;
  name_ar: string;
  sort_order: number;
  is_active: boolean;
}

export interface AdminFilterOption {
  id: string;
  group_id: string;
  slug: string;
  label_fr: string;
  label_en: string;
  label_ar: string;
  color_hex: string | null;
  sort_order: number;
}

export interface AdminFilterGroup {
  id: string;
  slug: string;
  name_fr: string;
  name_en: string;
  name_ar: string;
  display_type: 'pills' | 'color';
  sort_order: number;
  is_active: boolean;
  filter_options: AdminFilterOption[];
}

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

export default function FiltersManager({
  initialCategories,
  initialGroups,
}: {
  initialCategories: AdminCategory[];
  initialGroups: AdminFilterGroup[];
}) {
  // Categories state
  const [categories, setCategories] = useState<AdminCategory[]>(initialCategories);
  const [catNameFr, setCatNameFr] = useState('');
  const [catNameEn, setCatNameEn] = useState('');
  const [catNameAr, setCatNameAr] = useState('');
  const [catParentId, setCatParentId] = useState<string>('');
  const [creatingCat, setCreatingCat] = useState(false);

  // Filter groups state
  const [groups, setGroups] = useState<AdminFilterGroup[]>(initialGroups);
  const [creatingGroup, setCreatingGroup] = useState(false);
  const [newNameFr, setNewNameFr] = useState('');
  const [newNameEn, setNewNameEn] = useState('');
  const [newNameAr, setNewNameAr] = useState('');
  const [newDisplayType, setNewDisplayType] = useState<'pills' | 'color'>('pills');
  const [error, setError] = useState<string | null>(null);

  const [optionDrafts, setOptionDrafts] = useState<
    Record<string, { fr: string; en: string; ar: string; hex: string }>
  >({});
  const [busyGroupId, setBusyGroupId] = useState<string | null>(null);

  const parentCategories = useMemo(
    () => categories.filter((c) => !c.parent_id),
    [categories]
  );

  const handleCreateCategory = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!catNameFr.trim()) return;
    setCreatingCat(true);
    setError(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const slug = slugify(catNameFr) || `cat-${Date.now().toString(36)}`;
      const { data, error: err } = await supabase
        .from('categories')
        .insert({
          slug,
          parent_id: catParentId || null,
          name_fr: catNameFr.trim(),
          name_en: catNameEn.trim() || catNameFr.trim(),
          name_ar: catNameAr.trim() || catNameFr.trim(),
          sort_order: categories.length + 1,
          is_active: true,
        })
        .select('*')
        .single();

      if (err) throw err;
      setCategories((prev) => [...prev, data as AdminCategory]);
      setCatNameFr('');
      setCatNameEn('');
      setCatNameAr('');
      await revalidateStorefront();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la création de la catégorie.');
    } finally {
      setCreatingCat(false);
    }
  };

  const handleToggleCategory = async (cat: AdminCategory) => {
    const supabase = createSupabaseBrowserClient();
    const next = !cat.is_active;
    const { error: err } = await supabase
      .from('categories')
      .update({ is_active: next })
      .eq('id', cat.id);
    if (!err) {
      setCategories((prev) => prev.map((c) => (c.id === cat.id ? { ...c, is_active: next } : c)));
      await revalidateStorefront();
    }
  };

  const handleDeleteCategory = async (cat: AdminCategory) => {
    if (!window.confirm(`Supprimer la catégorie "${cat.name_fr}" ?`)) return;
    const supabase = createSupabaseBrowserClient();
    const { error: err } = await supabase.from('categories').delete().eq('id', cat.id);
    if (!err) {
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      await revalidateStorefront();
    }
  };

  const handleCreateGroup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newNameFr.trim()) return;
    setCreatingGroup(true);
    setError(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const slug = slugify(newNameFr) || `filter-${Date.now().toString(36)}`;
      const { data, error: err } = await supabase
        .from('filter_groups')
        .insert({
          slug,
          name_fr: newNameFr.trim(),
          name_en: newNameEn.trim() || newNameFr.trim(),
          name_ar: newNameAr.trim() || newNameFr.trim(),
          display_type: newDisplayType,
          sort_order: groups.length + 1,
          is_active: true,
        })
        .select('*')
        .single();

      if (err) throw err;
      setGroups((prev) => [...prev, { ...(data as AdminFilterGroup), filter_options: [] }]);
      setNewNameFr('');
      setNewNameEn('');
      setNewNameAr('');
      setNewDisplayType('pills');
      await revalidateStorefront();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la création du filtre.');
    } finally {
      setCreatingGroup(false);
    }
  };

  const handleToggleGroup = async (group: AdminFilterGroup) => {
    const supabase = createSupabaseBrowserClient();
    const next = !group.is_active;
    const { error: err } = await supabase
      .from('filter_groups')
      .update({ is_active: next })
      .eq('id', group.id);
    if (!err) {
      setGroups((prev) =>
        prev.map((g) => (g.id === group.id ? { ...g, is_active: next } : g))
      );
      await revalidateStorefront();
    }
  };

  const handleDeleteGroup = async (group: AdminFilterGroup) => {
    if (!window.confirm(`Supprimer le groupe de filtres "${group.name_fr}" et ses valeurs ?`)) {
      return;
    }
    const supabase = createSupabaseBrowserClient();
    const { error: err } = await supabase.from('filter_groups').delete().eq('id', group.id);
    if (!err) {
      setGroups((prev) => prev.filter((g) => g.id !== group.id));
      await revalidateStorefront();
    }
  };

  const handleAddOption = async (group: AdminFilterGroup) => {
    const draft = optionDrafts[group.id] ?? { fr: '', en: '', ar: '', hex: '#1E3A8A' };
    if (!draft.fr.trim()) return;

    setBusyGroupId(group.id);
    setError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const slug = slugify(draft.fr) || `opt-${Date.now().toString(36)}`;
      const { data, error: err } = await supabase
        .from('filter_options')
        .insert({
          group_id: group.id,
          slug,
          label_fr: draft.fr.trim(),
          label_en: draft.en.trim() || draft.fr.trim(),
          label_ar: draft.ar.trim() || draft.fr.trim(),
          color_hex: group.display_type === 'color' ? draft.hex || '#1E3A8A' : null,
          sort_order: group.filter_options.length + 1,
        })
        .select('*')
        .single();

      if (err) throw err;
      setGroups((prev) =>
        prev.map((g) =>
          g.id === group.id
            ? { ...g, filter_options: [...g.filter_options, data as AdminFilterOption] }
            : g
        )
      );
      setOptionDrafts((prev) => ({
        ...prev,
        [group.id]: { fr: '', en: '', ar: '', hex: '#1E3A8A' },
      }));
      await revalidateStorefront();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Impossible d'ajouter cette option.");
    } finally {
      setBusyGroupId(null);
    }
  };

  const handleDeleteOption = async (groupId: string, optionId: string) => {
    const supabase = createSupabaseBrowserClient();
    const { error: err } = await supabase.from('filter_options').delete().eq('id', optionId);
    if (!err) {
      setGroups((prev) =>
        prev.map((g) =>
          g.id === groupId
            ? { ...g, filter_options: g.filter_options.filter((o) => o.id !== optionId) }
            : g
        )
      );
      await revalidateStorefront();
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-brand-900 dark:text-white sm:text-3xl">
          Catégories &amp; Filtres
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Organise ta boutique en Univers &amp; Sous-catégories (Accessoires en cuir, Vêtements en
          cuir...) et personnalise tous tes filtres (Genre, Couleurs, Tailles, Matières...).
        </p>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </p>
      )}

      {/* SECTION 1: HIERARCHICAL CATEGORIES (Universes & Sub-categories) */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-brand-900 dark:text-white">
          <FolderTree className="h-5 w-5 text-brand-700 dark:text-sky-400" />
          <h2 className="text-xl font-bold">Univers &amp; Catégories produits</h2>
        </div>

        {/* Add Category Form */}
        <form
          onSubmit={handleCreateCategory}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Nouvel univers ou sous-catégorie (FR / EN / AR)
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <select
              value={catParentId}
              onChange={(e) => setCatParentId(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-brand-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="">Univers principal (racine)</option>
              {parentCategories.map((p) => (
                <option key={p.id} value={p.id}>
                  Sous : {p.name_fr}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={catNameFr}
              onChange={(e) => setCatNameFr(e.target.value)}
              placeholder="Nom FR (ex. Vestes, Sacs...)"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <input
              type="text"
              value={catNameEn}
              onChange={(e) => setCatNameEn(e.target.value)}
              placeholder="Name EN (ex. Jackets)"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <input
              type="text"
              dir="rtl"
              value={catNameAr}
              onChange={(e) => setCatNameAr(e.target.value)}
              placeholder="الاسم بالعربية"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <button
              type="submit"
              disabled={creatingCat}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-60 dark:bg-brand-600 dark:hover:bg-brand-500"
            >
              {creatingCat ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              <span>Ajouter</span>
            </button>
          </div>
        </form>

        {/* Universes & their children */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {parentCategories.map((parent) => {
            const children = categories.filter((c) => c.parent_id === parent.id);
            return (
              <div
                key={parent.id}
                className={cn(
                  'rounded-2xl border bg-white p-5 shadow-sm dark:bg-slate-900',
                  parent.is_active
                    ? 'border-slate-200 dark:border-slate-800'
                    : 'border-dashed border-slate-300 opacity-70 dark:border-slate-700'
                )}
              >
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                  <div>
                    <h3 className="text-lg font-bold text-brand-900 dark:text-white">
                      {parent.name_fr}
                    </h3>
                    <p className="text-xs text-slate-400">
                      EN: {parent.name_en} · AR: {parent.name_ar}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleCategory(parent)}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold',
                        parent.is_active
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      )}
                    >
                      {parent.is_active ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      <span>{parent.is_active ? 'Actif' : 'Masqué'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(parent)}
                      aria-label={`Supprimer ${parent.name_fr}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {children.length === 0 ? (
                    <p className="text-xs text-slate-400">Aucune sous-catégorie.</p>
                  ) : (
                    children.map((sub) => (
                      <span
                        key={sub.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50/70 px-3 py-1 text-xs font-semibold text-brand-900 dark:border-brand-800 dark:bg-brand-950/60 dark:text-sky-200"
                      >
                        <span>{sub.name_fr}</span>
                        <span className="text-[10px] text-slate-400">({sub.name_en})</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(sub)}
                          aria-label={`Supprimer ${sub.name_fr}`}
                          className="ml-0.5 text-slate-400 hover:text-red-600"
                        >
                          ×
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: CUSTOM FILTER GROUPS (Gender, Colors, Sizes, Materials, Style...) */}
      <section className="space-y-4 border-t border-slate-200 pt-8 dark:border-slate-800">
        <div className="flex items-center gap-2 text-brand-900 dark:text-white">
          <SlidersHorizontal className="h-5 w-5 text-brand-700 dark:text-sky-400" />
          <h2 className="text-xl font-bold">Filtres personnalisables</h2>
        </div>

        <form
          onSubmit={handleCreateGroup}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Ajouter un groupe de filtres (FR / EN / AR)
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              required
              value={newNameFr}
              onChange={(e) => setNewNameFr(e.target.value)}
              placeholder="Nom FR (ex. Saison, Coupe...)"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <input
              type="text"
              value={newNameEn}
              onChange={(e) => setNewNameEn(e.target.value)}
              placeholder="Name EN (opt.)"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <input
              type="text"
              dir="rtl"
              value={newNameAr}
              onChange={(e) => setNewNameAr(e.target.value)}
              placeholder="الاسم بالعربية (اختياري)"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <div className="flex gap-2">
              <select
                value={newDisplayType}
                onChange={(e) => setNewDisplayType(e.target.value as 'pills' | 'color')}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-brand-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="pills">Badges (texte)</option>
                <option value="color">Pastilles couleur</option>
              </select>
              <button
                type="submit"
                disabled={creatingGroup}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-60 dark:bg-brand-600 dark:hover:bg-brand-500"
              >
                {creatingGroup ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                <span>Créer</span>
              </button>
            </div>
          </div>
        </form>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {groups.map((group) => {
            const draft = optionDrafts[group.id] ?? { fr: '', en: '', ar: '', hex: '#1E3A8A' };
            return (
              <section
                key={group.id}
                className={cn(
                  'flex flex-col rounded-2xl border bg-white p-5 shadow-sm dark:bg-slate-900',
                  group.is_active
                    ? 'border-slate-200 dark:border-slate-800'
                    : 'border-dashed border-slate-300 opacity-70 dark:border-slate-700'
                )}
              >
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                  <div>
                    <div className="flex items-center gap-2">
                      {group.display_type === 'color' ? (
                        <Palette className="h-4 w-4 text-brand-700 dark:text-sky-400" />
                      ) : (
                        <Tag className="h-4 w-4 text-brand-700 dark:text-sky-400" />
                      )}
                      <h3 className="text-lg font-bold text-brand-900 dark:text-white">
                        {group.name_fr}
                      </h3>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">
                      EN: {group.name_en || group.name_fr} · AR: {group.name_ar || group.name_fr}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleGroup(group)}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold',
                        group.is_active
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      )}
                    >
                      {group.is_active ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      <span>{group.is_active ? 'Actif' : 'Masqué'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteGroup(group)}
                      aria-label={`Supprimer ${group.name_fr}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {group.filter_options.length === 0 ? (
                    <p className="text-xs text-slate-400">Aucune valeur pour le moment.</p>
                  ) : (
                    group.filter_options.map((opt) => (
                      <span
                        key={opt.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-brand-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                      >
                        {group.display_type === 'color' && opt.color_hex && (
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-black/15"
                            style={{ backgroundColor: opt.color_hex }}
                          />
                        )}
                        <span>{opt.label_fr}</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteOption(group.id, opt.id)}
                          aria-label={`Supprimer ${opt.label_fr}`}
                          className="ml-0.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                        >
                          ×
                        </button>
                      </span>
                    ))
                  )}
                </div>

                <div className="mt-auto pt-4">
                  <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    {group.display_type === 'color' && (
                      <input
                        type="color"
                        value={draft.hex}
                        onChange={(e) =>
                          setOptionDrafts((prev) => ({
                            ...prev,
                            [group.id]: { ...draft, hex: e.target.value },
                          }))
                        }
                        className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-slate-300 p-0.5 dark:border-slate-700"
                      />
                    )}
                    <input
                      type="text"
                      value={draft.fr}
                      onChange={(e) =>
                        setOptionDrafts((prev) => ({
                          ...prev,
                          [group.id]: { ...draft, fr: e.target.value },
                        }))
                      }
                      placeholder="Valeur FR (ex. Homme, XL, Bleu...)"
                      className="min-w-[140px] flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                    <input
                      type="text"
                      value={draft.en}
                      onChange={(e) =>
                        setOptionDrafts((prev) => ({
                          ...prev,
                          [group.id]: { ...draft, en: e.target.value },
                        }))
                      }
                      placeholder="EN (opt.)"
                      className="w-24 rounded-xl border border-slate-200 px-2.5 py-2 text-xs text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      value={draft.ar}
                      onChange={(e) =>
                        setOptionDrafts((prev) => ({
                          ...prev,
                          [group.id]: { ...draft, ar: e.target.value },
                        }))
                      }
                      placeholder="AR (اختياري)"
                      className="w-24 rounded-xl border border-slate-200 px-2.5 py-2 text-xs text-slate-900 focus:border-brand-900 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                    <button
                      type="button"
                      disabled={busyGroupId === group.id || !draft.fr.trim()}
                      onClick={() => handleAddOption(group)}
                      className="inline-flex items-center gap-1 rounded-xl bg-brand-900 px-3 py-2 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-50 dark:bg-brand-600"
                    >
                      {busyGroupId === group.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" />
                      )}
                      <span>Ajouter</span>
                    </button>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </section>
    </div>
  );
}
