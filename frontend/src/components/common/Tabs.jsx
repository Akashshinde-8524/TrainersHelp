import React from 'react';

/**
 * Segmented pill or underline tab navigation bar with optional item counts and icons.
 */
export function Tabs({
  items = [],
  activeTab,
  onChange,
  variant = 'pill',
  theme = 'dark',
  size = 'md',
  className = '',
}) {
  const isLight = theme === 'light';
  const isUnderline = variant === 'underline';

  const containerClass = isUnderline
    ? `flex items-center gap-1 border-b ${
        isLight ? 'border-brand-border' : 'border-dark-border'
      } overflow-x-auto`
    : `inline-flex items-center gap-1 p-1 rounded-xl border ${
        isLight
          ? 'bg-brand-surface border-brand-border'
          : 'bg-dark-secondary border-dark-border'
      } overflow-x-auto max-w-full`;

  return (
    <div role="tablist" className={`${containerClass} ${className}`}>
      {items.map((item) => {
        const isActive = item.id === activeTab;
        const Icon = item.icon;
        const padClass = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-xs sm:text-sm';

        let tabStyle = '';
        if (isUnderline) {
          tabStyle = isActive
            ? isLight
              ? 'text-brand-purple border-b-2 border-brand-purple font-semibold'
              : 'text-lime border-b-2 border-lime font-semibold'
            : isLight
            ? 'text-brand-muted hover:text-brand-ink border-b-2 border-transparent font-medium'
            : 'text-dark-muted hover:text-dark-text border-b-2 border-transparent font-medium';
        } else {
          tabStyle = isActive
            ? isLight
              ? 'bg-white text-brand-ink shadow-sm font-semibold rounded-lg'
              : 'bg-dark-elevated text-dark-text shadow-sm font-semibold rounded-lg border border-dark-border'
            : isLight
            ? 'text-brand-muted hover:text-brand-ink font-medium rounded-lg border border-transparent'
            : 'text-dark-muted hover:text-dark-text font-medium rounded-lg border border-transparent';
        }

        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange?.(item.id)}
            className={`inline-flex items-center gap-2 whitespace-nowrap transition-all duration-150 shrink-0 ${padClass} ${tabStyle}`}
          >
            {Icon && (
              <Icon
                size={size === 'sm' ? 14 : 15}
                className={isActive && !isLight ? 'text-lime' : ''}
                aria-hidden="true"
              />
            )}
            <span>{item.label}</span>
            {item.count !== undefined && item.count !== null && (
              <span
                className={`px-1.5 py-0.5 text-[10px] rounded-full font-bold tabular-nums ${
                  isActive
                    ? isLight
                      ? 'bg-brand-purpleTint text-brand-purple'
                      : 'bg-lime-dim text-lime'
                    : isLight
                    ? 'bg-black/[0.06] text-brand-muted'
                    : 'bg-dark-tint text-dark-muted'
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
