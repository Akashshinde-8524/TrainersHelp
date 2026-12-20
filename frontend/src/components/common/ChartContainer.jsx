import React from 'react';
import { SkeletonChart } from './Skeleton';

/**
 * Consistent framing shell for Recharts visualizations with header controls, legend, loading, and empty states.
 */
export function ChartContainer({
  title,
  subtitle,
  actions,
  legend,
  loading = false,
  isEmpty = false,
  emptyState,
  heightClass = 'h-72',
  children,
  className = '',
}) {
  return (
    <div className={`bg-dark-surface border border-dark-border rounded-2xl p-5 ${className}`}>
      {(title || subtitle || actions) && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div className="min-w-0">
            {title && (
              <h3 className="text-base font-display font-bold text-dark-text truncate">{title}</h3>
            )}
            {subtitle && (
              <p className="text-xs text-dark-muted mt-0.5">{subtitle}</p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </div>
      )}

      {loading ? (
        <SkeletonChart heightClass={heightClass} />
      ) : isEmpty ? (
        <div className={`${heightClass} flex items-center justify-center`}>
          {emptyState || (
            <p className="text-sm text-dark-muted">No chart data available for this period.</p>
          )}
        </div>
      ) : (
        <div className={`w-full ${heightClass}`}>{children}</div>
      )}

      {legend && !loading && !isEmpty && (
        <div className="mt-4 pt-3 border-t border-dark-border flex flex-wrap items-center gap-4 text-xs text-dark-muted">
          {legend}
        </div>
      )}
    </div>
  );
}

export default ChartContainer;
