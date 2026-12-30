export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="h-8 w-52 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="mt-2 h-4 w-72 rounded-lg bg-slate-200/80 dark:bg-slate-800/80" />
        </div>
        <div className="flex gap-2">
          <div className="h-10 w-36 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="h-10 w-36 rounded-full bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5"
          >
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-24 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-8 w-8 rounded-xl bg-slate-200 dark:bg-slate-800" />
            </div>
            <div className="mt-4 h-7 w-28 rounded-lg bg-slate-200 dark:bg-slate-800" />
            <div className="mt-2 h-3 w-36 rounded bg-slate-100 dark:bg-slate-800/70" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
          <div className="h-6 w-44 rounded-lg bg-slate-200 dark:bg-slate-800" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between py-3">
              <div className="space-y-2">
                <div className="h-4 w-36 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-48 rounded bg-slate-100 dark:bg-slate-800/70" />
              </div>
              <div className="h-5 w-20 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>
        <div className="space-y-4 lg:col-span-4">
          <div className="h-48 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900" />
          <div className="h-36 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900" />
        </div>
      </div>
    </div>
  );
}

export function OrdersSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div>
        <div className="h-8 w-40 rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="mt-2 h-4 w-36 rounded-lg bg-slate-200/80 dark:bg-slate-800/80" />
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="h-10 flex-1 rounded-xl bg-slate-100 dark:bg-slate-800" />
          <div className="h-10 w-44 rounded-xl bg-slate-100 dark:bg-slate-800" />
        </div>
        <div className="flex gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-7 w-24 rounded-full bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="space-y-2">
              <div className="h-4 w-48 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-32 rounded bg-slate-200/80 dark:bg-slate-800/80" />
              <div className="h-3 w-56 rounded bg-slate-100 dark:bg-slate-800/60" />
            </div>
            <div className="h-6 w-20 rounded-lg bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProductsSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="h-8 w-36 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="mt-2 h-4 w-52 rounded-lg bg-slate-200/80 dark:bg-slate-800/80" />
        </div>
        <div className="flex gap-2">
          <div className="h-10 w-36 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="h-10 w-40 rounded-full bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex gap-3.5 p-4">
              <div className="h-20 w-20 shrink-0 rounded-xl bg-slate-200 dark:bg-slate-800" />
              <div className="flex-1 space-y-2">
                <div className="h-5 w-32 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3.5 w-24 rounded bg-slate-100 dark:bg-slate-800/70" />
                <div className="h-4 w-28 rounded bg-slate-100 dark:bg-slate-800/70" />
              </div>
            </div>
            <div className="h-11 border-t border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/50" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function FiltersSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div>
        <div className="h-8 w-64 rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="mt-2 h-4 w-80 rounded-lg bg-slate-200/80 dark:bg-slate-800/80" />
      </div>
      <div className="h-28 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-44 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          />
        ))}
      </div>
    </div>
  );
}

export function NewsletterSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="flex items-center justify-between">
        <div>
          <div className="h-8 w-44 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="mt-2 h-4 w-36 rounded-lg bg-slate-200/80 dark:bg-slate-800/80" />
        </div>
        <div className="h-10 w-36 rounded-full bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-12 rounded-xl bg-slate-100 dark:bg-slate-800/70" />
        ))}
      </div>
    </div>
  );
}

export function SettingsSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div>
        <div className="h-8 w-64 rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="mt-2 h-4 w-72 rounded-lg bg-slate-200/80 dark:bg-slate-800/80" />
      </div>
      <div className="h-44 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
      <div className="h-44 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="h-40 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
        <div className="h-40 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
      </div>
    </div>
  );
}
