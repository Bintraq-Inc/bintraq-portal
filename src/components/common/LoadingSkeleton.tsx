import type { ReactElement } from 'react';

function Bar({ className = '' }: { className?: string }): ReactElement {
  return <div className={`animate-pulse rounded bg-line-200 ${className}`} />;
}

/** Skeleton shaped like the final table rows. */
export function TableSkeleton({ rows = 6, columns = 5 }: { rows?: number; columns?: number }): ReactElement {
  return (
    <div role="status" aria-label="Loading records" className="divide-y divide-line-200">
      <span className="sr-only">Loading records…</span>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="flex items-center gap-6 px-4 py-4">
          {Array.from({ length: columns }, (_, c) => (
            <Bar key={c} className={`h-4 ${c === 0 ? 'w-32' : 'flex-1'}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function MetricSkeleton(): ReactElement {
  return (
    <div role="status" aria-label="Loading metric" className="space-y-3">
      <Bar className="h-3 w-24" />
      <Bar className="h-8 w-16" />
    </div>
  );
}
