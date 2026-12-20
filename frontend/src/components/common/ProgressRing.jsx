import React from 'react';
import { useTheme } from '../../context/ThemeContext';

/**
 * Circular SVG progress indicator reactive to active Light/Dark purple theme.
 */
export function ProgressRing({
  percentage = 0,
  label,
  subtext = '',
  size = 110,
  strokeWidth = 9,
  color,
  trackColor,
  className = '',
}) {
  const { palette } = useTheme();
  const activeColor = color || palette.accent;
  const activeTrack = trackColor || palette.track;

  const safePercentage = Math.max(0, Math.min(100, Number(percentage) || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (safePercentage / 100) * circumference;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={Math.round(safePercentage)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={activeTrack}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={activeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
        <span className="font-display font-bold text-dark-text leading-none tabular-nums text-xl">
          {label ?? `${Math.round(safePercentage)}%`}
        </span>
        {subtext && (
          <span className="text-[10px] font-semibold text-dark-muted uppercase tracking-wider mt-1">
            {subtext}
          </span>
        )}
      </div>
    </div>
  );
}

export default ProgressRing;
