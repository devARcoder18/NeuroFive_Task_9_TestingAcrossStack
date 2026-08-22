function Shimmer({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-border-soft ${className}`} />;
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-card">
      <div className="flex items-start justify-between">
        <Shimmer className="h-10 w-10 rounded-xl" />
        <Shimmer className="h-9 w-20" />
      </div>
      <Shimmer className="mt-4 h-3 w-24" />
      <Shimmer className="mt-2 h-7 w-28" />
      <Shimmer className="mt-3 h-4 w-32" />
    </div>
  );
}

export function ChartSkeleton({ height = "h-72" }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-card">
      <Shimmer className="h-4 w-40" />
      <Shimmer className="mt-2 h-3 w-56" />
      <Shimmer className={`mt-5 w-full ${height}`} />
    </div>
  );
}
