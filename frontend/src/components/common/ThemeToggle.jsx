import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

/**
 * Compact dark/light theme toggle aligned with the TrainersHelp purple & coral palette.
 */
export function ThemeToggle({ compact = false, className = '' }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-dark-surface border border-dark-border text-dark-muted hover:text-dark-text hover:border-lime/45 transition-colors text-xs font-semibold shrink-0 ${className}`}
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4 text-accent-orange" aria-hidden="true" />
          {!compact && <span className="hidden sm:inline">Light</span>}
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-lime" aria-hidden="true" />
          {!compact && <span className="hidden sm:inline">Dark</span>}
        </>
      )}
    </button>
  );
}

export default ThemeToggle;
