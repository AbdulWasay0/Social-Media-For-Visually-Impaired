function SkeletonBlock({ className = "" }) {
  return <div className={`skeleton rounded-md bg-zinc-200 dark:bg-zinc-800 ${className}`} aria-hidden="true" />;
}

export function FeedSkeleton() {
  return (
    <section className="w-full" aria-label="Loading feed">
      {[1, 2].map((item) => (
        <article key={item} className="border-b border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-black">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-10 w-10 rounded-full" />
            <SkeletonBlock className="h-4 w-32" />
          </div>
          <SkeletonBlock className="mt-4 aspect-square w-full" />
          <div className="mt-4 flex gap-3">
            <SkeletonBlock className="h-6 w-6 rounded-full" />
            <SkeletonBlock className="h-6 w-6 rounded-full" />
            <SkeletonBlock className="h-6 w-6 rounded-full" />
          </div>
          <SkeletonBlock className="mt-4 h-4 w-40" />
          <SkeletonBlock className="mt-2 h-4 w-11/12" />
        </article>
      ))}
    </section>
  );
}

export function StoriesSkeleton() {
  return (
    <div className="flex gap-4 overflow-hidden px-4 py-3" aria-label="Loading stories">
      {[1, 2, 3, 4, 5].map((item) => (
        <div key={item} className="flex flex-shrink-0 flex-col items-center gap-2">
          <SkeletonBlock className="h-[4.25rem] w-[4.25rem] rounded-full" />
          <SkeletonBlock className="h-3 w-14" />
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="p-4" aria-label="Loading page">
      <SkeletonBlock className="h-11 w-full rounded-xl" />
      <div className="mt-4 grid grid-cols-3 gap-1">
        {Array.from({ length: 9 }).map((_, index) => (
          <SkeletonBlock key={index} className="aspect-square w-full rounded-none" />
        ))}
      </div>
    </div>
  );
}
