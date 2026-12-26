export function PostCardSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white border border-slate-200 rounded-2xl overflow-hidden animate-pulse"
        >
          <div className="aspect-video bg-slate-200" />
          <div className="p-5 space-y-3">
            <div className="h-4 w-24 bg-slate-200 rounded-full" />
            <div className="h-5 w-4/5 bg-slate-200 rounded" />
            <div className="h-4 w-full bg-slate-100 rounded" />
            <div className="h-4 w-2/3 bg-slate-100 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white border border-slate-200 rounded-2xl p-5 animate-pulse space-y-3"
        >
          <div className="h-4 w-32 bg-slate-200 rounded-full" />
          <div className="h-5 w-3/4 bg-slate-200 rounded" />
          <div className="h-4 w-full bg-slate-100 rounded" />
        </div>
      ))}
    </div>
  );
}
