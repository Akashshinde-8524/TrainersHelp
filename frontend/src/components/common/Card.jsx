import React from 'react';

const VARIANT_CLASSES = {
  default: 'bg-dark-surface border border-dark-border rounded-2xl',
  secondary: 'bg-dark-secondary border border-dark-border rounded-2xl',
  elevated: 'bg-dark-elevated border border-dark-border rounded-2xl shadow-card',
  flush: 'bg-dark-surface border border-dark-border rounded-2xl overflow-hidden',
  light: 'bg-white border border-brand-border text-brand-ink rounded-2xl shadow-brand-card',
};

/**
 * Container card with restrained surface elevation and crisp 1px borders.
 * Respects explicit caller padding classes while providing a clean p-5 default.
 */
export function Card({
  children,
  variant = 'default',
  className = '',
  hoverEffect = false,
  onClick,
  ...props
}) {
  const hasExplicitPadding = /\bp[xytrbl]?-\[?\d/.test(className);
  const defaultPadding = variant === 'flush' || hasExplicitPadding ? '' : 'p-5';
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.default;

  const interactiveClass =
    hoverEffect || onClick
      ? variant === 'light'
        ? 'transition-all duration-200 hover:border-brand-purple/30 hover:shadow-md'
        : 'transition-all duration-200 hover:border-lime/40 hover:bg-dark-cardHover'
      : '';

  const clickableClass = onClick ? 'cursor-pointer' : '';

  return (
    <div
      onClick={onClick}
      className={`${variantClass} ${defaultPadding} ${interactiveClass} ${clickableClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
