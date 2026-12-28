import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { getAuthenticatedAdmin } from '@/lib/supabase/server';

export async function POST() {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  revalidateTag('supabase-products');
  revalidatePath('/fr');
  revalidatePath('/en');
  revalidatePath('/ar');
  revalidatePath('/fr/products');
  revalidatePath('/en/products');
  revalidatePath('/ar/products');

  return NextResponse.json({ revalidated: true });
}
