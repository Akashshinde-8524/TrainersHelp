import React, { useId } from 'react';

/**
 * Accessible form input supporting dark cockpit and light marketing surfaces.
 */
export function Input({
  label,
  error,
  hint,
  helperText,
  icon: Icon,
  rightElement,
  theme = 'dark',
  className = '',
  containerClassName = '',
  id,
  type = 'text',
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const isLight = theme === 'light';
  const note = helperText || hint;

  const labelClass = isLight
    ? 'text-xs font-semibold uppercase tracking-wider text-brand-muted'
    : 'text-xs font-semibold uppercase tracking-wider text-dark-muted';

  const inputBaseClass = isLight
    ? 'bg-white border-brand-border text-brand-ink placeholder:text-brand-muted/60 focus:border-brand-purple focus:ring-brand-purple/20'
    : 'bg-dark-input border-dark-border text-dark-text placeholder:text-dark-muted/60 focus:border-lime focus:ring-lime/25';

  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className={`block ${labelClass}`}>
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
        <input
          id={inputId}
          type={type}
          aria-invalid={Boolean(error) || undefined}
          className={`w-full border rounded-xl py-2.5 text-sm transition-colors duration-150 focus:outline-none focus:ring-2 ${
            Icon ? 'pl-10' : 'pl-3.5'
          } ${rightElement ? 'pr-11' : 'pr-3.5'} ${inputBaseClass} ${
            error ? '!border-accent-red focus:!ring-accent-red/25' : ''
          } ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            {rightElement}
          </div>
        )}
      </div>
      {error && <p className="text-xs text-accent-red font-medium">{error}</p>}
      {!error && note && (
        <p className={`text-xs ${isLight ? 'text-brand-muted' : 'text-dark-muted'}`}>{note}</p>
      )}
    </div>
  );
}

export default Input;
