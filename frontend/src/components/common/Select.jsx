import React, { useId } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Accessible form select dropdown matching Input styling across dark and light surfaces.
 */
export function Select({
  label,
  error,
  hint,
  helperText,
  icon: Icon,
  options = [],
  placeholder,
  theme = 'dark',
  className = '',
  containerClassName = '',
  id,
  children,
  ...props
}) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const isLight = theme === 'light';
  const note = helperText || hint;

  const labelClass = isLight
    ? 'text-xs font-semibold uppercase tracking-wider text-brand-muted'
    : 'text-xs font-semibold uppercase tracking-wider text-dark-muted';

  const selectBaseClass = isLight
    ? 'bg-white border-brand-border text-brand-ink focus:border-brand-purple focus:ring-brand-purple/20'
    : 'bg-dark-input border-dark-border text-dark-text focus:border-lime focus:ring-lime/25';

  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label htmlFor={selectId} className={`block ${labelClass}`}>
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div
            className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none ${
              isLight ? 'text-brand-muted' : 'text-dark-muted'
            }`}
          >
            <Icon size={17} aria-hidden="true" />
          </div>
        )}
        <select
          id={selectId}
          aria-invalid={Boolean(error) || undefined}
          className={`w-full appearance-none border rounded-xl py-2.5 text-sm transition-colors duration-150 focus:outline-none focus:ring-2 cursor-pointer ${
            Icon ? 'pl-10' : 'pl-3.5'
          } pr-9 ${selectBaseClass} ${
            error ? '!border-accent-red focus:!ring-accent-red/25' : ''
          } ${className}`}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {children ||
            options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
        </select>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none ${
            isLight ? 'text-brand-muted' : 'text-dark-muted'
          }`}
        />
      </div>
      {error && <p className="text-xs text-accent-red font-medium">{error}</p>}
      {!error && note && (
        <p className={`text-xs ${isLight ? 'text-brand-muted' : 'text-dark-muted'}`}>{note}</p>
      )}
    </div>
  );
}

export default Select;
