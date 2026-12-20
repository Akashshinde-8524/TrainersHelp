import React from 'react';
import { SkeletonTableRow } from './Skeleton';

/**
 * Responsive SaaS data table with structured header, loading rows, and optional mobile card fallback.
 */
export function DataTable({
  columns = [],
  data = [],
  keyField = 'id',
  onRowClick,
  loading = false,
  skeletonRows = 5,
  emptyState = null,
  mobileRenderer,
  className = '',
}) {
  if (!loading && data.length === 0) {
    return emptyState || null;
  }

  return (
    <div className={`bg-dark-surface border border-dark-border rounded-2xl overflow-hidden ${className}`}>
      {/* Desktop & Tablet Table */}
      <div className={mobileRenderer ? 'hidden md:block overflow-x-auto' : 'overflow-x-auto'}>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-dark-secondary border-b border-dark-border">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-dark-muted whitespace-nowrap ${
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                      ? 'text-center'
                      : 'text-left'
                  } ${col.headerClassName || ''}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-border">
            {loading
              ? Array.from({ length: skeletonRows }).map((_, idx) => (
                  <SkeletonTableRow key={`sk-${idx}`} columns={columns.length} />
                ))
              : data.map((row, rowIndex) => {
                  const rowKey = row[keyField] ?? rowIndex;
                  return (
                    <tr
                      key={rowKey}
                      onClick={onRowClick ? () => onRowClick(row) : undefined}
                      className={`transition-colors ${
                        onRowClick
                          ? 'hover:bg-dark-cardHover cursor-pointer'
                          : 'hover:bg-dark-tint'
                      }`}
                    >
                      {columns.map((col) => (
                        <td
                          key={col.key}
                          className={`py-3.5 px-4 text-sm text-dark-text ${
                            col.align === 'right'
                              ? 'text-right'
                              : col.align === 'center'
                              ? 'text-center'
                              : 'text-left'
                          } ${col.cellClassName || ''}`}
                        >
                          {col.render ? col.render(row) : row[col.key]}
                        </td>
                      ))}
                    </tr>
                  );
                })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List (when mobileRenderer is supplied) */}
      {mobileRenderer && (
        <div className="md:hidden divide-y divide-dark-border">
          {loading
            ? Array.from({ length: 3 }).map((_, idx) => (
                <div key={`m-sk-${idx}`} className="p-4 space-y-2 animate-pulse">
                  <div className="h-4 w-40 bg-dark-elevated rounded" />
                  <div className="h-3 w-28 bg-dark-elevated rounded" />
                </div>
              ))
            : data.map((row, rowIndex) => (
                <div
                  key={row[keyField] ?? rowIndex}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={onRowClick ? 'cursor-pointer active:bg-dark-cardHover' : ''}
                >
                  {mobileRenderer(row)}
                </div>
              ))}
        </div>
      )}
    </div>
  );
}

export default DataTable;
