'use client';

import { useEffect } from 'react';
import { RefreshCw } from 'lucide-react';

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[app] Unhandled route error:', error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="text-3xl font-bold text-brand-900">
        Une erreur est survenue · Something went wrong · حدث خطأ غير متوقع
      </h1>
      <p className="mt-3 text-base text-slate-600">
        Impossible de charger cette page pour le moment. Veuillez réessayer.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-800 focus-ring"
      >
        <RefreshCw className="h-4 w-4" />
        <span>Réessayer / Try again / إعادة المحاولة</span>
      </button>
    </div>
  );
}
