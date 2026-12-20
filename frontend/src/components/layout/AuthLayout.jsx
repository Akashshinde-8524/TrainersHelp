import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Dumbbell } from 'lucide-react';
import { ThemeToggle } from '../common/ThemeToggle';

export function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen bg-dark-bg flex flex-col justify-center p-4 md:p-8">
      <div className="w-full max-w-md mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-dark-muted hover:text-dark-text transition-colors"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to homepage</span>
          </Link>
          <ThemeToggle compact />
        </div>

        {/* Brand Header */}
        <Link to="/" className="flex flex-col items-center mb-7 text-center group">
          <div className="w-12 h-12 rounded-xl bg-lime flex items-center justify-center text-lime-fg font-extrabold shadow-sm group-hover:shadow-lime-glow transition-shadow mb-3">
            <Dumbbell className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-display font-extrabold tracking-tight text-dark-text">
            TRAINERS<span className="text-lime">HELP</span>
          </h1>
          <p className="text-[11px] text-dark-muted uppercase font-semibold tracking-widest mt-1">
            Personal Trainer &amp; Client Progress Platform
          </p>
        </Link>

        {/* Auth Card Surface */}
        <div className="bg-dark-surface border border-dark-border rounded-2xl p-6 md:p-8 shadow-card">
          <div className="mb-6">
            <h2 className="text-xl font-display font-bold text-dark-text tracking-tight">{title}</h2>
            {subtitle && <p className="text-xs text-dark-muted mt-1">{subtitle}</p>}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
