import React, { useEffect, useState } from 'react';

/**
 * Click/tap-to-edit numeric readout paired bidirectionally with range sliders.
 * Permits intermediate typing without jumping and clamps cleanly within physiological bounds on blur.
 */
export function EditableSliderValue({
  value,
  onChange,
  min,
  max,
  unit,
  secondaryText,
  ariaLabel,
  integerOnly = false,
  widthClass = 'w-16',
}) {
  const [draft, setDraft] = useState(String(value ?? ''));

  useEffect(() => {
    setDraft(String(value ?? ''));
  }, [value]);

  const handleChange = (e) => {
    const raw = e.target.value;
    if (raw === '' || (integerOnly ? /^\d*$/.test(raw) : /^\d*\.?\d*$/.test(raw))) {
      setDraft(raw);
      const parsed = integerOnly ? parseInt(raw, 10) : parseFloat(raw);
      if (!Number.isNaN(parsed) && parsed >= min && parsed <= max) {
        onChange(parsed);
      }
    }
  };

  const handleBlur = () => {
    const parsed = integerOnly ? parseInt(draft, 10) : parseFloat(draft);
    if (Number.isNaN(parsed)) {
      setDraft(String(value));
      return;
    }
    const clamped = Math.min(max, Math.max(min, parsed));
    const formatted = integerOnly ? Math.round(clamped) : Math.round(clamped * 10) / 10;
    setDraft(String(formatted));
    onChange(formatted);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    }
  };

  return (
    <div className="flex items-baseline gap-1.5 tabular-nums">
      <input
        type="text"
        inputMode={integerOnly ? 'numeric' : 'decimal'}
        aria-label={ariaLabel}
        value={draft}
        onFocus={(e) => e.target.select()}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        title="Click or tap to enter value directly"
        className={`${widthClass} text-right font-mono text-base font-bold text-lime bg-dark-secondary border border-dark-border hover:border-lime/55 focus:border-lime focus:outline-none focus:ring-2 focus:ring-lime/20 rounded-lg px-2 py-0.5 transition-colors`}
      />
      {unit && <span className="text-dark-muted text-[11px]">{unit}</span>}
      {secondaryText && <span className="text-dark-muted text-[10px]">{secondaryText}</span>}
    </div>
  );
}
