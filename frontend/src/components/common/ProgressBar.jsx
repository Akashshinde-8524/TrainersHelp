import React from 'react';

const FILL_CLASSES = {
  lime: 'bg-lime',
  orange: 'bg-accent-orange',
  purple: 'bg-accent-purple',
  cyan: 'bg-accent-cyan',
  blue: 'bg-accent-blue',
  emerald: 'bg-accent-emerald',
  red: 'bg-accent-red',
};

const HEIGHT_CLASSES = {
  xs: 'h-1.5',
  sm: 'h-2',
  md: 'h-2.5',
};

/**
 * Linear horizontal progress indicator with optional label and tabular numeric readout.
 */
export function ProgressBar({
  value = 0,
  max = 100,
  label,
  valueLabel,
  color = 'lime',
  size = 'sm',
  showPercent = false,
  className = '',
}) {
  const safeMax = max > 0 ? max : 100;
  const pct = Math.max(0, Math.min(100, (Number(value) / safeMax) * 100));
  const fillClass = FILL_CLASSES[color] || FILL_CLASSES.lime;
  const heightClass = HEIGHT_CLASSES[size] || HEIGHT_CLASSES.sm;

  return (
    <div className={`space-y-1.5 ${className}`}>
      {(label || valueLabel || showPercent) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label && <span className="font-medium text-dark-text truncate">{label}</span>}
          <span className="text-dark-muted font-semibold tabular-nums shrink-0">
            {valueLabel ?? (showPercent ? `${Math.round(pct)}%` : `${value} / ${max}`)}
          </span>
        </div>
      )}
      <div
        className={`w-full bg-dark-secondary border border-dark-border/60 rounded-full overflow-hidden ${heightClass}`}
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-500 ease-out ${fillClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default ProgressBar;
