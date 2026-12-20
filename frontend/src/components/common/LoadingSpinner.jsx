import React from 'react';

const SIZES = {
  sm: 'w-4 h-4 border-2',
  md: 'w-8 h-8 border-2',
  lg: 'w-11 h-11 border-[3px]',
};

/**
 * Accessible loading indicator matching the primary neon lime cockpit accent.
 */
export function LoadingSpinner({ size = 'md', label = '', className = '' }) {
  const sizeClass = SIZES[size] || SIZES.md;

  return (
    <div
      className={`inline-flex flex-col items-center justify-center gap-2 ${className}`}
      role="status"
      aria-live="polite"
    >
      <div
        className={`rounded-full border-lime/20 border-t-lime animate-spin ${sizeClass}`}
        aria-hidden="true"
      />
      {label ? (
        <span className="text-xs font-medium text-dark-muted">{label}</span>
      ) : (
        <span className="sr-only">Loading</span>
      )}
    </div>
  );
}

export default LoadingSpinner;
