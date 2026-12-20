import React from 'react';

export function MacroCard({
  label,
  consumed = 0,
  target = 100,
  unit = 'g',
  color = 'lime',
}) {
  const percentage = target > 0 ? Math.min(100, (consumed / target) * 100) : 0;

  const colorStyles = {
    lime: {
      bar: 'bg-lime',
      text: 'text-lime',
      dot: 'bg-lime',
    },
    orange: {
      bar: 'bg-accent-orange',
      text: 'text-accent-orange',
      dot: 'bg-accent-orange',
    },
    purple: {
      bar: 'bg-accent-purple',
      text: 'text-accent-purple',
      dot: 'bg-accent-purple',
    },
  };

  const style = colorStyles[color] || colorStyles.lime;

  return (
    <div className="p-4 rounded-xl bg-dark-secondary border border-dark-border space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-2 h-2 rounded-full shrink-0 ${style.dot}`} />
          <span className="text-xs font-semibold text-dark-text uppercase tracking-wider truncate">
            {label}
          </span>
        </div>
        <span className="text-xs font-mono font-semibold text-dark-muted tabular-nums shrink-0">
          <span className={`font-bold ${style.text}`}>{consumed}{unit}</span> / {target}{unit}
        </span>
      </div>

      <div
        className="w-full bg-dark-bg border border-dark-border/60 h-2 rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={Math.round(percentage)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-500 ease-out ${style.bar}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
