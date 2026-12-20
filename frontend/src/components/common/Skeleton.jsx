import React from 'react';

/**
 * Base animated skeleton block calibrated for dark cockpit surfaces.
 */
export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-dark-elevated ${className}`} aria-hidden="true" />;
}

export function SkeletonCard({ lines = 3, className = '' }) {
  return (
    <div
      className={`bg-dark-surface border border-dark-border rounded-2xl p-5 space-y-3 ${className}`}
      aria-hidden="true"
    >
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-8 w-8 rounded-xl" />
      </div>
      <Skeleton className="h-7 w-24" />
      {lines > 2 && <Skeleton className="h-3 w-40" />}
    </div>
  );
}

export function SkeletonTableRow({ columns = 5 }) {
  return (
    <tr className="animate-pulse" aria-hidden="true">
      {Array.from({ length: columns }).map((_, idx) => (
        <td key={idx} className="py-3.5 px-4">
          <div className="h-4 bg-dark-elevated rounded w-3/4" />
        </td>
      ))}
    </tr>
  );
}

export function SkeletonChart({ heightClass = 'h-72' }) {
  return (
    <div
      className={`w-full ${heightClass} rounded-xl bg-dark-secondary border border-dark-border/60 p-4 flex items-end gap-3 animate-pulse`}
      aria-hidden="true"
    >
      {[42, 68, 54, 82, 60, 90, 74].map((pct, idx) => (
        <div
          key={idx}
          className="flex-1 bg-dark-elevated rounded-t-md"
          style={{ height: `${pct}%` }}
        />
      ))}
    </div>
  );
}

export default Skeleton;
