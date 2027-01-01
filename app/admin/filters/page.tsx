import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getAuthenticatedAdmin } from '@/lib/supabase/server';
import FiltersManager, {
  type AdminCategory,
  type AdminFilterGroup,
} from '@/components/admin/FiltersManager';
import { FiltersSkeleton } from '@/components/admin/AdminSkeletons';

export const dynamic = 'force-dynamic';

async function FiltersData() {
  const auth = await getAuthenticatedAdmin();
  if (!auth) redirect('/admin/login');

  const [{ data: catsData }, { data: groupsData }] = await Promise.all([
    auth.supabase
      .from('categories')
      .select('id, slug, parent_id, name_fr, name_en, name_ar, sort_order, is_active')
      .order('sort_order', { ascending: true }),
    auth.supabase
      .from('filter_groups')
      .select(
        `
        id, slug, name_fr, name_en, name_ar, display_type, sort_order, is_active,
        filter_options ( id, group_id, slug, label_fr, label_en, label_ar, color_hex, sort_order )
      `
      )
      .order('sort_order', { ascending: true }),
  ]);

  const categories = (catsData ?? []) as AdminCategory[];
  const groups = ((groupsData ?? []) as unknown as AdminFilterGroup[]).map((g) => ({
    ...g,
    filter_options: [...(g.filter_options ?? [])].sort((a, b) => a.sort_order - b.sort_order),
  }));

  return <FiltersManager initialCategories={categories} initialGroups={groups} />;
}

export default function AdminFiltersPage() {
  return (
    <Suspense fallback={<FiltersSkeleton />}>
      <FiltersData />
    </Suspense>
  );
}
