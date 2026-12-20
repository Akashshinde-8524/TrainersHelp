import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calculator,
  CalendarCheck2,
  ChevronDown,
  ChevronsRight,
  Dumbbell,
  FileSpreadsheet,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Utensils,
  X,
} from 'lucide-react';

const FEATURE_GROUPS = [
  {
    heading: 'For Personal Trainers',
    items: [
      {
        title: 'Trainer Command Center',
        description: 'Live roster KPIs, <60% attention flags, and 7-day sparklines.',
        href: '#showcase-trainer',
        icon: LayoutDashboard,
      },
      {
        title: 'Client Invitations & Directory',
        description: 'Invite athletes via unique tokens and search client status fast.',
        href: '#showcase-trainer',
        icon: UserPlus,
      },
      {
        title: 'Task & Habit Scheduler',
        description: 'Assign Daily or Specific-Day workouts & daily habits.',
        href: '#showcase-checklist',
        icon: CalendarCheck2,
      },
      {
        title: 'Universal Diet & Macro Manager',
        description: 'Build calorie targets, timed meals, and export PDF charts.',
        href: '#showcase-nutrition',
        icon: FileSpreadsheet,
      },
    ],
  },
  {
    heading: 'For Clients & Athletes',
    items: [
      {
        title: 'Daily Action Checklist',
        description: 'Check off assigned workouts and habits with exact timestamps.',
        href: '#showcase-checklist',
        icon: ShieldCheck,
      },
      {
        title: 'Consistency Analytics',
        description: '7-day & 30-day adherence trends excluding rest days.',
        href: '#showcase-analytics',
        icon: TrendingUp,
      },
      {
        title: 'Nutrition Hub & Recipes',
        description: 'Track coach-assigned meals, macro bars, and prep steps.',
        href: '#showcase-nutrition',
        icon: Utensils,
      },
      {
        title: 'BMI, BMR & TDEE Calculators',
        description: 'Profile-prepopulated calculators with historical comparison.',
        href: '#showcase-calculators',
        icon: Calculator,
      },
    ],
  },
];

/**
 * Sticky top navigation bar with full-width Features mega-dropdown inspired by the reference video.
 */
export function MarketingNavbar({ onOpenContact }) {
  const [scrolled, setScrolled] = useState(false);
  const [featuresOpen, setFeaturesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileFeaturesOpen, setMobileFeaturesOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!featuresOpen) return undefined;
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setFeaturesOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setFeaturesOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [featuresOpen]);

  const scrollToSection = (href) => {
    setFeaturesOpen(false);
    setMobileOpen(false);
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-brand-border shadow-sm'
          : 'bg-brand-purpleDark border-b border-white/10'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="h-16 sm:h-[72px] flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                scrolled ? 'bg-brand-purple text-white' : 'bg-brand-orange text-white'
              }`}
            >
              <Dumbbell size={19} strokeWidth={2.5} aria-hidden="true" />
            </div>
            <span
              className={`font-display font-extrabold text-lg tracking-tight ${
                scrolled ? 'text-brand-ink' : 'text-white'
              }`}
            >
              TRAINERS
              <span className={scrolled ? 'text-brand-purple' : 'text-brand-orange'}>HELP</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            <div ref={dropdownRef}>
              <button
                type="button"
                aria-expanded={featuresOpen}
                onClick={() => setFeaturesOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-2.5 xl:px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  scrolled
                    ? 'text-brand-ink hover:bg-brand-surface hover:text-brand-purple'
                    : 'text-white/90 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>Features</span>
                <ChevronDown
                  size={15}
                  className={`transition-transform duration-200 ${featuresOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {/* Mega-Menu Dropdown Drawer matching Video Pattern */}
              {featuresOpen && (
                <div className="absolute left-4 right-4 top-full mt-2 bg-white border border-brand-border rounded-2xl shadow-2xl overflow-hidden z-50 animate-slide-down text-left">
                  <div className="p-6 grid grid-cols-12 gap-6">
                    {FEATURE_GROUPS.map((group) => (
                      <div key={group.heading} className="col-span-4 space-y-2.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-brand-purple px-2">
                          {group.heading}
                        </p>
                        <div className="space-y-1">
                          {group.items.map((item) => {
                            const Icon = item.icon;
                            return (
                              <button
                                key={item.title}
                                type="button"
                                onClick={() => scrollToSection(item.href)}
                                className="w-full flex items-start gap-3 p-2.5 rounded-xl hover:bg-brand-surface transition-colors text-left group"
                              >
                                <div className="w-8 h-8 rounded-lg bg-brand-purpleTint text-brand-purple flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-brand-purple group-hover:text-white transition-colors">
                                  <Icon size={16} aria-hidden="true" />
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-brand-ink leading-tight group-hover:text-brand-purple transition-colors">
                                    {item.title}
                                  </p>
                                  <p className="text-xs text-brand-muted mt-0.5 leading-snug">
                                    {item.description}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}

                    {/* Right Spotlight Card matching video's Featured Resource column */}
                    <div className="col-span-4 bg-brand-surface border border-brand-border rounded-xl p-4 flex flex-col justify-between">
                      <div>
                        <span className="inline-block px-2 py-0.5 rounded bg-brand-purpleTint text-brand-purple text-[10px] font-bold uppercase tracking-wider mb-2.5">
                          Built-In Suite
                        </span>
                        <div className="h-28 rounded-lg overflow-hidden mb-3 bg-brand-purpleDark">
                          <img
                            src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=500&auto=format&fit=crop&q=80"
                            alt="Strength and conditioning preview"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <h4 className="font-display font-bold text-sm text-brand-ink">
                          Unified Coaching &amp; Consistency Formula
                        </h4>
                        <p className="text-xs text-brand-muted mt-1 leading-relaxed">
                          Track real completed ÷ due task ratios without penalizing rest days, and export custom PDF meal charts anytime.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => scrollToSection('#how-it-works')}
                        className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-orange hover:text-brand-orangeHover group"
                      >
                        <span>See 6-step workflow</span>
                        <ChevronsRight
                          size={14}
                          className="group-hover:translate-x-1 transition-transform"
                        />
                      </button>
                    </div>
                  </div>

                  {/* Soft Mint/Teal Bottom Bar inspired by Reference Video */}
                  <div className="px-6 py-3 bg-brand-tealDim border-t border-brand-teal/15 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-4 text-brand-ink font-medium">
                      <button
                        type="button"
                        onClick={() => scrollToSection('#showcase-trainer')}
                        className="hover:text-brand-teal transition-colors"
                      >
                        Trainer Cockpit
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollToSection('#showcase-analytics')}
                        className="hover:text-brand-teal transition-colors"
                      >
                        Consistency Analytics
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollToSection('#showcase-calculators')}
                        className="hover:text-brand-teal transition-colors"
                      >
                        BMI · BMR · TDEE Suite
                      </button>
                    </div>
                    <span className="text-[11px] font-semibold text-brand-teal">
                      Coach &amp; Client Account Portals Separated
                    </span>
                  </div>
                </div>
              )}
            </div>

            {[
              { label: 'How It Works', href: '#how-it-works' },
              { label: 'For Trainers', href: '#for-trainers' },
              { label: 'For Clients', href: '#for-clients' },
              { label: 'FAQ', href: '#faq' },
            ].map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => scrollToSection(item.href)}
                className={`px-2.5 xl:px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  scrolled
                    ? 'text-brand-muted hover:text-brand-purple hover:bg-brand-surface'
                    : 'text-white/85 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setFeaturesOpen(false);
                onOpenContact?.();
              }}
              className={`px-2.5 xl:px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                scrolled
                  ? 'text-brand-muted hover:text-brand-purple hover:bg-brand-surface'
                  : 'text-white/85 hover:text-white hover:bg-white/10'
              }`}
            >
              Contact
            </button>
          </nav>

          {/* Desktop Separated Portal Logins (Plain Nav Links) */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <Link
              to="/trainer/login"
              className={`px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
                scrolled
                  ? 'text-brand-ink hover:text-brand-purple hover:bg-brand-surface'
                  : 'text-white/95 hover:text-white hover:bg-white/10'
              }`}
            >
              Trainer Login
            </Link>
            <span
              className={`h-4 w-px ${scrolled ? 'bg-brand-border' : 'bg-white/25'}`}
              aria-hidden="true"
            />
            <Link
              to="/client/login"
              className={`px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
                scrolled
                  ? 'text-brand-ink hover:text-brand-purple hover:bg-brand-surface'
                  : 'text-white/95 hover:text-white hover:bg-white/10'
              }`}
            >
              Client Login
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className={`lg:hidden p-2 rounded-lg transition-colors ${
              scrolled ? 'text-brand-ink hover:bg-brand-surface' : 'text-white hover:bg-white/10'
            }`}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden py-4 border-t border-brand-border bg-white text-brand-ink rounded-b-2xl px-2 mb-3 shadow-lg animate-slide-down max-h-[calc(100vh-5.5rem)] overflow-y-auto overscroll-contain">
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setMobileFeaturesOpen((prev) => !prev)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-brand-ink hover:bg-brand-surface"
              >
                <span>Features</span>
                <ChevronDown
                  size={16}
                  className={`transition-transform ${mobileFeaturesOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {mobileFeaturesOpen && (
                <div className="pl-3 space-y-2 py-2">
                  {FEATURE_GROUPS.map((group) => (
                    <div key={group.heading} className="space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-brand-purple px-3">
                        {group.heading}
                      </p>
                      {group.items.map((item) => (
                        <button
                          key={item.title}
                          type="button"
                          onClick={() => scrollToSection(item.href)}
                          className="w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium text-brand-muted hover:text-brand-purple hover:bg-brand-surface"
                        >
                          {item.title}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              )}

              {[
                { label: 'How It Works', href: '#how-it-works' },
                { label: 'For Trainers', href: '#for-trainers' },
                { label: 'For Clients', href: '#for-clients' },
                { label: 'FAQ', href: '#faq' },
              ].map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => scrollToSection(item.href)}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold text-brand-ink hover:bg-brand-surface"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenContact?.();
                }}
                className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold text-brand-ink hover:bg-brand-surface"
              >
                Contact
              </button>
            </div>

            <div className="mt-4 pt-3 border-t border-brand-border space-y-1 px-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-brand-muted px-2 pb-1">
                Account Login
              </p>
              <Link
                to="/trainer/login"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-brand-ink hover:text-brand-purple hover:bg-brand-surface transition-colors"
              >
                Trainer Login
              </Link>
              <Link
                to="/client/login"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-brand-ink hover:text-brand-purple hover:bg-brand-surface transition-colors"
              >
                Client Login
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

export default MarketingNavbar;
