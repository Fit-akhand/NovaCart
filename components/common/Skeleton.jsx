// Placeholder block while data loads. Size it with className.
const Skeleton = ({ className = 'h-4 w-full' }) => (
  <span
    aria-hidden="true"
    className={`block animate-pulse rounded-lg bg-[var(--nova-surface-soft)] ${className}`}
  />
)

export const SkeletonCard = () => (
  <div className="space-y-3 rounded-2xl border border-[var(--nova-border)] bg-[var(--nova-surface)] p-4">
    <Skeleton className="aspect-square w-full rounded-xl" />
    <Skeleton className="h-4 w-3/4" />
    <Skeleton className="h-4 w-1/3" />
  </div>
)

export default Skeleton
