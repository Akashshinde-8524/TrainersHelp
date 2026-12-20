import React from 'react';

const VARIANTS = {
  lime: 'bg-lime-dim text-lime border-lime/25',
  orange: 'bg-accent-orangeDim text-accent-orange border-accent-orange/25',
  purple: 'bg-accent-purpleDim text-accent-purple border-accent-purple/25',
  cyan: 'bg-accent-cyanDim text-accent-cyan border-accent-cyan/25',
  blue: 'bg-accent-blueDim text-accent-blue border-accent-blue/25',
  emerald: 'bg-accent-emeraldDim text-accent-emerald border-accent-emerald/25',
  muted: 'bg-dark-tint text-dark-muted border-dark-border',
  danger: 'bg-accent-redDim text-accent-red border-accent-red/25',
  'brand-purple': 'bg-brand-purpleTint text-brand-purple border-brand-purple/20',
  'brand-orange': 'bg-brand-orange/10 text-brand-orange border-brand-orange/20',
};

const DOT_COLORS = {
  lime: 'bg-lime',
  orange: 'bg-accent-orange',
  purple: 'bg-accent-purple',
  cyan: 'bg-accent-cyan',
  blue: 'bg-accent-blue',
  emerald: 'bg-accent-emerald',
  muted: 'bg-dark-muted',
  danger: 'bg-accent-red',
  'brand-purple': 'bg-brand-purple',
  'brand-orange': 'bg-brand-orange',
};

const SIZES = {
  sm: 'px-2 py-0.5 text-[10px]',
  md: 'px-2.5 py-0.5 text-xs',
  lg: 'px-3 py-1 text-xs',
};

/**
 * Semantic status pill badge with optional status indicator dot.
 */
export function Badge({
  children,
  variant = 'lime',
  size = 'md',
  dot = false,
  className = '',
}) {
  const variantClass = VARIANTS[variant] || VARIANTS.lime;
  const sizeClass = SIZES[size] || SIZES.md;
  const dotClass = DOT_COLORS[variant] || DOT_COLORS.lime;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold tracking-wide rounded-full border leading-tight ${variantClass} ${sizeClass} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}`} aria-hidden="true" />}
      {children}
    </span>
  );
}

export default Badge;
