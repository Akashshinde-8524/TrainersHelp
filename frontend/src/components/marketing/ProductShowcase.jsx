import React from 'react';
import {
  Activity,
  AlertTriangle,
  Calculator,
  CalendarDays,
  Check,
  ChevronsRight,
  Clock,
  Download,
  Dumbbell,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  UserPlus,
  Users,
  Utensils,
} from 'lucide-react';
import { RevealOnScroll } from './RevealOnScroll';

const FEATURE_CAPABILITIES = [
  {
    icon: Users,
    href: '#showcase-trainer',
    title: 'Client Roster & Invitations',
    description:
      'Maintain a searchable directory, surface clients under 60% consistency automatically, and onboard via unique invitation links.',
  },
  {
    icon: CalendarDays,
    href: '#showcase-checklist',
    title: 'Flexible Task & Habit Scheduling',
    description:
      'Schedule Workouts, Hydration, Sleep, Steps, and custom habits as Daily or Specific-Day assignments.',
  },
  {
    icon: TrendingUp,
    href: '#showcase-analytics',
    title: '7-Day & 30-Day Adherence Trends',
    description:
      'Track due versus completed ratios over time without penalizing rest days or future scheduled activities.',
  },
  {
    icon: Utensils,
    href: '#showcase-nutrition',
    title: 'Universal Diet & Macro Control',
    description:
      'Trainers configure calorie budgets, protein/carb/fat grams, timed meals, and exportable PDF diet charts for each client.',
  },
  {
    icon: Clock,
    href: '#showcase-checklist',
    title: 'Exact Completion Timestamps',
    description:
      'Every marked habit, workout, or meal records the completion date and time immediately for both athlete and coach visibility.',
  },
  {
    icon: Calculator,
    href: '#showcase-calculators',
    title: 'BMI, BMR & TDEE Calculators',
    description:
      'Built-in health calculators prepopulate from client profile measurements, support safe temporary edits, and keep comparison history.',
  },
];

/**
 * Reference-inspired 3x2 border-highlight feature cards and alternating scroll-revealed showcase bands.
 */
export function ProductShowcase() {
  const jumpTo = (href) => {
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* 3x2 Feature Cards Grid with Border Highlight + Arrow Nudge Hover */}
      <section className="bg-white py-16 sm:py-20 border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll>
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-brand-orange">
                Built For Coaching Precision
              </p>
              <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-4xl text-brand-ink tracking-tight">
                Spend more time coaching clients, less time chasing spreadsheets.
              </h2>
              <p className="mt-3 text-base text-brand-muted leading-relaxed">
                Every capability below maps directly to active modules in your TrainersHelp
                trainer and client portals.
              </p>
            </div>
          </RevealOnScroll>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURE_CAPABILITIES.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <RevealOnScroll key={feature.title} delayMs={(idx % 3) * 80}>
                  <div
                    onClick={() => jumpTo(feature.href)}
                    className="feature-card-tc h-full cursor-pointer bg-white border-2 border-brand-border rounded-2xl p-6 flex flex-col justify-between group"
                  >
                    <div>
                      <div className="w-11 h-11 rounded-xl bg-brand-purpleTint text-brand-purple group-hover:bg-brand-tealDim group-hover:text-brand-teal group-active:bg-brand-tealDim group-active:text-brand-teal flex items-center justify-center mb-4 transition-colors">
                        <Icon size={21} aria-hidden="true" />
                      </div>
                      <h3 className="font-display font-bold text-lg text-brand-ink">
                        {feature.title}
                      </h3>
                      <p className="mt-2 text-sm text-brand-muted leading-relaxed">
                        {feature.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 flex items-center gap-1 text-xs font-bold text-brand-orange">
                      <span>Explore feature</span>
                      <ChevronsRight
                        size={14}
                        className="touch-nudge-arrow transition-transform duration-200 group-hover:translate-x-1 group-active:translate-x-1"
                      />
                    </div>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 1: Trainer Dashboard & Client Management (White) */}
      <section id="showcase-trainer" className="bg-white py-16 sm:py-24 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <RevealOnScroll className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-purpleTint text-brand-purple text-xs font-bold uppercase tracking-wider">
              <Users size={13} aria-hidden="true" />
              Trainer Command Center
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-brand-ink tracking-tight">
              See your entire roster and spot drop-offs before habits slip.
            </h2>
            <p className="text-base text-brand-muted leading-relaxed">
              The trainer workspace aggregates active clients, highlights athletes
              falling below 60% weekly consistency, renders 7-day individual sparklines,
              and generates verified invitation tokens directly from your directory.
            </p>
            <ul className="space-y-2.5 text-sm text-brand-ink">
              {[
                'Search & filter clients by overall adherence threshold',
                'Send structured invite links with instant coach validation on signup',
                'Manage your coaching credentials, specialties, and session plans',
              ].map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-brand-purple/10 text-brand-purple flex items-center justify-center shrink-0 mt-0.5">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </RevealOnScroll>

          <RevealOnScroll delayMs={100} className="lg:col-span-7">
            <div className="dark-showcase-scope relative bg-dark-bg border border-dark-border rounded-2xl p-5 shadow-brand-card space-y-4 group">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-dark-border">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-lime">
                    Client Directory
                  </p>
                  <h3 className="text-sm font-display font-bold text-dark-text">
                    Roster Consistency Overview
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-dark-input border border-dark-border text-[11px] text-dark-muted">
                    <Search size={12} /> Search athletes...
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-lime text-lime-fg text-[11px] font-bold">
                    <UserPlus size={12} /> Invite Client
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    name: 'Client Roster Member',
                    goal: 'Lean Strength & Habit Consistency',
                    rate: '86%',
                    tone: 'text-lime bg-lime-dim border-lime/25',
                    bars: [70, 85, 80, 100, 75, 90, 100],
                    status: 'ON TRACK',
                  },
                  {
                    name: 'Hypertrophy Check-In',
                    goal: '4-Day Split · Macro Compliance',
                    rate: '52%',
                    tone: 'text-accent-orange bg-accent-orangeDim border-accent-orange/25',
                    bars: [80, 60, 40, 50, 45, 50, 40],
                    status: 'NEEDS ATTENTION',
                  },
                ].map((row) => (
                  <div
                    key={row.name}
                    className="bg-dark-surface border border-dark-border rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-dark-text">{row.name}</span>
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${row.tone}`}>
                          {row.status}
                        </span>
                      </div>
                      <p className="text-xs text-dark-muted mt-0.5">{row.goal}</p>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="flex items-end gap-1 h-7" aria-hidden="true">
                        {row.bars.map((val, idx) => (
                          <span
                            key={idx}
                            className={`w-1.5 rounded-t-sm transition-all duration-300 group-hover:opacity-100 ${
                              row.status === 'ON TRACK' ? 'bg-lime' : 'bg-accent-orange'
                            }`}
                            style={{ height: `${Math.max(20, val)}%` }}
                          />
                        ))}
                      </div>
                      <div className="text-right">
                        <span className="text-base font-display font-bold text-dark-text tabular-nums">
                          {row.rate}
                        </span>
                        <span className="block text-[10px] text-dark-muted">7-day</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Band 2: Progress Analytics & Consistency Formula (Soft Lavender Surface) */}
      <section
        id="showcase-analytics"
        className="bg-brand-surface py-16 sm:py-24 border-y border-brand-border scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <RevealOnScroll delayMs={100} className="lg:col-span-7 order-2 lg:order-1">
            <div className="dark-showcase-scope relative bg-dark-bg border border-dark-border rounded-2xl p-5 shadow-brand-card space-y-4 group">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-accent-cyan">
                    Adherence Analytics
                  </p>
                  <h3 className="text-sm font-display font-bold text-dark-text">
                    Activity Consistency Trend (7-Day / 30-Day)
                  </h3>
                </div>
                <div className="inline-flex bg-dark-secondary border border-dark-border rounded-lg p-0.5 text-[11px] font-semibold">
                  <span className="px-2.5 py-1 rounded-md bg-lime text-lime-fg">7 Days</span>
                  <span className="px-2.5 py-1 text-dark-muted">30 Days</span>
                </div>
              </div>

              <div className="bg-dark-surface border border-dark-border rounded-xl p-4">
                <svg viewBox="0 0 420 140" className="w-full h-36" role="img" aria-label="Sample 7-day consistency trend chart">
                  <defs>
                    <linearGradient id="marketingAreaPurple" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#9D6BFF" stopOpacity="0.38" />
                      <stop offset="95%" stopColor="#9D6BFF" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {[25, 60, 95].map((y) => (
                    <line
                      key={y}
                      x1="0"
                      y1={y}
                      x2="420"
                      y2={y}
                      stroke="#362963"
                      strokeDasharray="4 4"
                    />
                  ))}
                  <path
                    d="M 10 85 L 75 72 L 140 50 L 205 64 L 270 35 L 335 40 L 405 25 L 405 125 L 10 125 Z"
                    fill="url(#marketingAreaPurple)"
                  />
                  <path
                    d="M 10 85 L 75 72 L 140 50 L 205 64 L 270 35 L 335 40 L 405 25"
                    fill="none"
                    stroke="#9D6BFF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  {[
                    [10, 85],
                    [75, 72],
                    [140, 50],
                    [205, 64],
                    [270, 35],
                    [335, 40],
                    [405, 25],
                  ].map(([cx, cy], idx) => (
                    <circle key={idx} cx={cx} cy={cy} r="4" fill="#0F0A1E" stroke="#F15B3A" strokeWidth="2" />
                  ))}
                </svg>
                <div className="flex justify-between text-[10px] text-dark-muted pt-1 px-1">
                  <span>Mon</span>
                  <span>Tue</span>
                  <span>Wed</span>
                  <span>Thu</span>
                  <span>Fri</span>
                  <span>Sat</span>
                  <span>Sun</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-dark-surface border border-dark-border rounded-xl p-2.5">
                  <p className="text-[10px] text-dark-muted uppercase font-semibold">Formula</p>
                  <p className="text-xs font-bold text-lime mt-0.5">Done ÷ Due × 100</p>
                </div>
                <div className="bg-dark-surface border border-dark-border rounded-xl p-2.5">
                  <p className="text-[10px] text-dark-muted uppercase font-semibold">Rest Days</p>
                  <p className="text-xs font-bold text-dark-text mt-0.5">Never Penalized</p>
                </div>
                <div className="bg-dark-surface border border-dark-border rounded-xl p-2.5">
                  <p className="text-[10px] text-dark-muted uppercase font-semibold">Future Tasks</p>
                  <p className="text-xs font-bold text-dark-text mt-0.5">Excluded</p>
                </div>
              </div>
            </div>
          </RevealOnScroll>

          <RevealOnScroll className="lg:col-span-5 order-1 lg:order-2 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-orange/10 text-brand-orange text-xs font-bold uppercase tracking-wider">
              <Activity size={13} aria-hidden="true" />
              Fair Progress Analytics
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-brand-ink tracking-tight">
              Consistency metrics built for sustainable coaching.
            </h2>
            <p className="text-base text-brand-muted leading-relaxed">
              Both trainer detail views and client progress dashboards compute adherence
              using exact completed-over-due ratios across 7-day and 30-day windows.
            </p>
            <ul className="space-y-2.5 text-sm text-brand-ink">
              {[
                'Unassigned recovery and rest days never drag percentages down',
                'Upcoming tasks stay excluded until their due date arrives',
                'Unique per-task per-day completion logs prevent double counting',
              ].map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-brand-purple/10 text-brand-purple flex items-center justify-center shrink-0 mt-0.5">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </RevealOnScroll>
        </div>
      </section>

      {/* Band 3: Client Daily Activities & Nutrition Hub (White) */}
      <section id="showcase-checklist" className="bg-white py-16 sm:py-24 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <RevealOnScroll className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-purpleTint text-brand-purple text-xs font-bold uppercase tracking-wider">
              <Dumbbell size={13} aria-hidden="true" />
              Client Athlete Experience
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-brand-ink tracking-tight">
              Clear daily execution—with timestamps synced back to the coach.
            </h2>
            <p className="text-base text-brand-muted leading-relaxed">
              Clients see a distraction-free checklist for today&apos;s scheduled tasks
              and habits, inspect full exercise breakdowns in a scrollable detail view,
              and log exact completion timestamps in one tap.
            </p>
            <div className="flex items-center gap-4 p-4 rounded-xl bg-brand-surface border border-brand-border group">
              <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                <img
                  src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=320&auto=format&fit=crop&q=80"
                  alt="Client training with weights"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 group-active:scale-105 touch-card-thumb"
                />
              </div>
              <div>
                <p className="text-sm font-bold text-brand-ink">Full Task Descriptions</p>
                <p className="text-xs text-brand-muted mt-0.5 leading-snug">
                  Tap any scheduled workout or habit to view full coaching notes, set/rep
                  targets, and timestamps cleanly without text overflow.
                </p>
              </div>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delayMs={100} id="showcase-nutrition" className="lg:col-span-7 scroll-mt-24">
            <div className="dark-showcase-scope relative bg-dark-bg border border-dark-border rounded-2xl p-5 shadow-brand-card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-dark-border">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-accent-orange">
                    Universal Diet &amp; Macro Chart
                  </p>
                  <h3 className="text-sm font-display font-bold text-dark-text">
                    Coach-Assigned Meal Schedule &amp; PDF Export
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-dark-elevated border border-dark-border text-xs font-semibold text-lime">
                  <Download size={13} /> Export PDF Chart
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-dark-surface border border-dark-border rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-dark-text flex items-center gap-1.5">
                      <Target size={14} className="text-lime" /> Trainer Macro Targets
                    </span>
                    <span className="text-[10px] text-dark-muted">Coach Managed</span>
                  </div>
                  {[
                    { name: 'Protein', pct: '82%', color: 'bg-lime' },
                    { name: 'Carbohydrates', pct: '68%', color: 'bg-accent-orange' },
                    { name: 'Healthy Fats', pct: '74%', color: 'bg-accent-purple' },
                  ].map((m) => (
                    <div key={m.name} className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-dark-muted">{m.name}</span>
                        <span className="text-dark-text font-semibold tabular-nums">{m.pct} logged</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-dark-secondary overflow-hidden">
                        <div className={`h-full rounded-full ${m.color}`} style={{ width: m.pct }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-dark-surface border border-dark-border rounded-xl p-4 space-y-2.5">
                  <span className="text-xs font-bold text-dark-text block">Timed Meal Schedule</span>
                  {[
                    { slot: '08:00 AM · Breakfast', detail: 'Completed at 08:12 AM', done: true },
                    { slot: '01:30 PM · Lunch', detail: 'Completed at 01:40 PM', done: true },
                    { slot: '08:00 PM · Dinner', detail: 'Trainer chart assigned', done: false },
                  ].map((meal) => (
                    <div
                      key={meal.slot}
                      className="flex items-center justify-between gap-2 text-xs px-2.5 py-2 rounded-lg bg-dark-secondary border border-dark-border"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-dark-text truncate">{meal.slot}</p>
                        <p className="text-[10px] text-dark-muted truncate">{meal.detail}</p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                          meal.done ? 'bg-lime-dim text-lime' : 'bg-dark-elevated text-dark-muted'
                        }`}
                      >
                        {meal.done ? 'LOGGED' : 'PLANNED'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Band 4: Built-in Fitness Calculators (Soft Lavender Surface) */}
      <section id="showcase-calculators" className="bg-brand-surface py-16 sm:py-24 border-t border-brand-border scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <RevealOnScroll delayMs={100} className="lg:col-span-7 order-2 lg:order-1">
            <div className="dark-showcase-scope bg-dark-bg border border-dark-border rounded-2xl p-5 shadow-brand-card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-dark-border">
                <div className="flex items-center gap-2">
                  <Calculator size={16} className="text-lime" />
                  <span className="text-sm font-display font-bold text-dark-text">
                    BMI · Mifflin-St Jeor BMR · TDEE Suite
                  </span>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-lime-dim text-lime">
                  Persistent History
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    tag: 'BMI',
                    title: 'Healthy Range',
                    desc: 'Visual scale & healthy weight band with muscle/fat context.',
                    accent: 'text-accent-cyan',
                  },
                  {
                    tag: 'BMR',
                    title: 'Mifflin-St Jeor',
                    desc: 'Resting daily energy estimate prepopulated from profile.',
                    accent: 'text-lime',
                  },
                  {
                    tag: 'TDEE',
                    title: '5 Activity Levels',
                    desc: '1.2× to 1.9× multipliers plus optional gain/loss targets.',
                    accent: 'text-accent-orange',
                  },
                ].map((calc) => (
                  <div
                    key={calc.tag}
                    className="bg-dark-surface border border-dark-border rounded-xl p-3.5 space-y-1.5"
                  >
                    <span className={`text-[11px] font-extrabold uppercase tracking-wider ${calc.accent}`}>
                      {calc.tag} Calculator
                    </span>
                    <p className="text-xs font-bold text-dark-text">{calc.title}</p>
                    <p className="text-[11px] text-dark-muted leading-snug">{calc.desc}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-dark-secondary border border-dark-border text-xs text-dark-muted">
                <span className="flex items-center gap-2">
                  <AlertTriangle size={14} className="text-accent-orange shrink-0" />
                  Temporary calculator adjustments never overwrite saved profile height or weight.
                </span>
                <Sparkles size={14} className="text-lime shrink-0" />
              </div>
            </div>
          </RevealOnScroll>

          <RevealOnScroll className="lg:col-span-5 order-1 lg:order-2 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-purpleTint text-brand-purple text-xs font-bold uppercase tracking-wider">
              <Calculator size={13} aria-hidden="true" />
              Client Calculator Tools
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-brand-ink tracking-tight">
              Science-backed BMI, BMR, and TDEE tracking over time.
            </h2>
            <p className="text-base text-brand-muted leading-relaxed">
              Clients can explore calorie maintenance baselines right inside their portal,
              test what-if weight or activity adjustments without altering profile data,
              and compare every saved calculation chronologically.
            </p>
          </RevealOnScroll>
        </div>
      </section>
    </>
  );
}

export default ProductShowcase;
