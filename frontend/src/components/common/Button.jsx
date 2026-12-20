import React from 'react';
import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  // Portal Dark & Light Theme-Reactive variants
  primary:
    'bg-lime text-lime-fg hover:bg-lime-hover font-semibold shadow-sm hover:shadow-lime-glow border border-transparent',
  secondary:
    'bg-dark-elevated text-dark-text hover:bg-dark-cardHover border border-dark-border font-medium',
  outline:
    'bg-transparent border border-dark-border text-dark-text hover:border-lime/60 hover:text-lime hover:bg-lime-dim font-medium',
  danger:
    'bg-accent-redDim text-accent-red hover:bg-accent-red hover:text-white border border-accent-red/25 font-medium',
  ghost:
    'bg-transparent text-dark-muted hover:text-dark-text hover:bg-dark-tint border border-transparent font-medium',

  // Public Marketing Website variants
  'brand-primary':
    'bg-brand-orange text-white hover:bg-brand-orangeHover font-semibold shadow-brand-cta border border-transparent',
  'brand-purple':
    'bg-brand-purple text-white hover:bg-brand-purpleDark font-semibold shadow-sm border border-transparent',
  'brand-outline':
    'bg-white text-brand-purpleDark hover:bg-brand-surface border border-brand-border font-semibold',
  'brand-ghost':
    'bg-transparent text-brand-ink hover:text-brand-purple hover:bg-brand-purpleTint/60 border border-transparent font-medium',
};

const SIZE_CLASSES = {
  xs: 'px-2.5 py-1.5 text-xs rounded-lg gap-1.5',
  sm: 'px-3.5 py-2 text-xs rounded-xl gap-1.5',
  md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-6 py-3 text-sm rounded-xl gap-2',
};

/**
 * Primary action button supporting both the dark authenticated cockpit and light marketing site.
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  loading = false,
  icon: Icon,
  iconPosition = 'left',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const isBusy = Boolean(isLoading || loading);
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const iconSize = size === 'xs' ? 14 : size === 'sm' ? 15 : 17;

  return (
    <button
      type={type}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      className={`inline-flex items-center justify-center transition-all duration-150 cursor-pointer select-none active:scale-[0.985] disabled:opacity-50 disabled:pointer-events-none ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {isBusy ? (
        <Loader2 className="animate-spin shrink-0" size={iconSize} aria-hidden="true" />
      ) : (
        Icon && iconPosition === 'left' && <Icon size={iconSize} className="shrink-0" aria-hidden="true" />
      )}
      {children}
      {!isBusy && Icon && iconPosition === 'right' && (
        <Icon size={iconSize} className="shrink-0" aria-hidden="true" />
      )}
    </button>
  );
}

export default Button;
