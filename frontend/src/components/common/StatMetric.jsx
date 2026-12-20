import React from 'react';

const ACCENT_MAP = {
  lime: 'bg-lime-dim text-lime',
  orange: 'bg-accent-orangeDim text-accent-orange',
  purple: 'bg-accent-purpleDim text-accent-purple',
  cyan: 'bg-accent-cyanDim text-accent-cyan',
  blue: 'bg-accent-blueDim text-accent-blue',
  emerald: 'bg-accent-emeraldDim text-accent-emerald',
  red: 'bg-accent-redDim text-accent-red',
};

const DELTA_TONES = {
  positive: 'text-lime bg-lime-dim',
  warning: 'text-accent-orange bg-accent-orangeDim',
  negative: 'text-accent-red bg-accent-redDim',
  neutral: 'text-dark-muted bg-dark-tint',
};

/**
 * Concise KPI metric block with tabular numbers and restrained accent treatment.
 */
export function StatMetric({
  label,
  value,
  subtext,
  delta,
  deltaTone = 'neutral',
  icon: Icon,
  accentColor = 'lime',
  onClick,
  className = '',
}) {
  const iconTone = ACCENT_MAP[accentColor] || ACCENT_MAP.lime;
  const deltaClass = DELTA_TONES[deltaTone] || DELTA_TONES.neutral;
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`text-left w-full bg-dark-surface border border-dark-border rounded-2xl p-4 sm:p-5 flex items-start justify-between gap-4 transition-colors ${
        onClick ? 'hover:border-lime/40 hover:bg-dark-cardHover cursor-pointer' : ''
      } ${className}`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-dark-muted truncate">
            {label}
          </span>
          {delta && (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${deltaClass}`}>
              {delta}
            </span>
          )}
        </div>
        <div className="mt-2 font-display font-bold text-2xl sm:text-3xl text-dark-text leading-none tabular-nums">
          {value}
        </div>
        {subtext && (
          <p className="mt-2 text-xs text-dark-muted truncate">{subtext}</p>
        )}
      </div>

      {Icon && (
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconTone}`}>
          <Icon size={19} aria-hidden="true" />
        </div>
      )}
    </Wrapper>
  );
}

export default StatMetric;
