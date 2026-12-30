import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function LocaleNotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="font-display text-7xl font-bold text-brand-200 dark:text-brand-800">404</p>
      <h1 className="mt-2 text-3xl font-bold text-brand-900 dark:text-white">
        Page introuvable · Not Found · الصفحة غير موجودة
      </h1>
      <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
        La page demandée n&apos;existe pas ou a été déplacée.
      </p>
      <Link
        href="/"
        className="mt-7 inline-flex items-center gap-2 rounded-full bg-brand-900 px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-800 dark:bg-brand-600 dark:hover:bg-brand-500 focus-ring"
      >
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
        <span>Accueil / Home / الرئيسية</span>
      </Link>
    </div>
  );
}
