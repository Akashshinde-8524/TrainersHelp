import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

/**
 * Standardized page header with optional back link, eyebrow label, badge, and action toolbar.
 */
export function PageHeader({
  eyebrow,
  title,
  subtitle,
  badge,
  actions,
  backTo,
  backLabel = 'Back',
  className = '',
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      {backTo && (
        <Link
          to={backTo}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-dark-muted hover:text-dark-text transition-colors"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && (
            <p className="text-[11px] font-semibold uppercase tracking-widest text-lime mb-1">
              {eyebrow}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-dark-text tracking-tight">
              {title}
            </h1>
            {badge}
          </div>
          {subtitle && (
            <p className="mt-1 text-sm text-dark-muted max-w-2xl leading-relaxed">{subtitle}</p>
          )}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
        )}
      </div>
    </div>
  );
}

export default PageHeader;
