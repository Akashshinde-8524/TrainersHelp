import React from 'react';

/**
 * Clean empty-state panel with restrained icon container, clear guidance, and optional action.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  compact = false,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center bg-dark-surface border border-dark-border rounded-2xl ${
        compact ? 'px-5 py-8' : 'px-6 py-12'
      } ${className}`}
    >
      {Icon && (
        <div className="w-11 h-11 rounded-xl bg-dark-elevated border border-dark-border flex items-center justify-center text-dark-muted mb-3">
          <Icon size={20} aria-hidden="true" />
        </div>
      )}
      {title && (
        <h3 className="text-sm sm:text-base font-display font-bold text-dark-text">{title}</h3>
      )}
      {description && (
        <p className="mt-1 text-xs sm:text-sm text-dark-muted max-w-md leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export default EmptyState;
