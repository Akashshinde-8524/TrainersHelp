import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Interactive popover dropdown menu with outside-click and Escape handling.
 */
export function Dropdown({
  trigger,
  label,
  items = [],
  align = 'right',
  widthClass = 'w-56',
  className = '',
  children,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      {trigger ? (
        <div onClick={() => setOpen((prev) => !prev)}>{trigger}</div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="menu"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium bg-dark-surface border border-dark-border text-dark-text hover:bg-dark-cardHover transition-colors"
        >
          <span>{label}</span>
          <ChevronDown
            size={15}
            className={`text-dark-muted transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          />
        </button>
      )}

      {open && (
        <div
          role="menu"
          className={`absolute z-40 mt-2 ${widthClass} ${
            align === 'left' ? 'left-0' : 'right-0'
          } bg-dark-elevated border border-dark-border rounded-xl shadow-elevated py-1.5 animate-slide-down`}
        >
          {children
            ? typeof children === 'function'
              ? children({ close: () => setOpen(false) })
              : children
            : items.map((item, idx) => {
                if (item.divider) {
                  return <div key={`div-${idx}`} className="my-1 border-t border-dark-border" />;
                }
                const ItemIcon = item.icon;
                const dangerClass =
                  item.variant === 'danger'
                    ? 'text-accent-red hover:bg-accent-redDim'
                    : item.active
                    ? 'text-lime bg-lime-dim font-semibold'
                    : 'text-dark-text hover:bg-dark-tint';

                return (
                  <button
                    key={item.key || item.label || idx}
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onClick={() => {
                      item.onClick?.();
                      setOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-sm transition-colors disabled:opacity-40 ${dangerClass}`}
                  >
                    {ItemIcon && <ItemIcon size={15} className="shrink-0 opacity-85" />}
                    <span className="flex-1 truncate">{item.label}</span>
                  </button>
                );
              })}
        </div>
      )}
    </div>
  );
}

export default Dropdown;
