import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronsRight,
  ClipboardCheck,
  TrendingUp,
  Users,
  Utensils,
} from 'lucide-react';
import { Button } from '../common/Button';

/**
 * Purple split hero featuring polygonal depth layers, staggered text entrance,
 * coral CTA hover motion, and an overlapping dark cockpit UI preview card.
 */
export function MarketingHero() {
  return (
    <section className="relative bg-gradient-to-br from-brand-purpleDeep via-brand-purpleDark to-brand-purple text-white overflow-hidden">
      {/* Stacked Slanted Polygonal Backdrop Layers (Inspired by Reference Video) */}
      <div
        className="pointer-events-none absolute right-0 top-0 bottom-0 w-full lg:w-[52%] bg-brand-purpleLight/15"
        style={{ clipPath: 'polygon(18% 0, 100% 0, 100% 100%, 4% 100%)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-white"
        style={{ clipPath: 'polygon(0 100%, 100% 30%, 100% 100%)' }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 sm:pt-16 sm:pb-28 lg:pt-20 lg:pb-32 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy Column with Staggered Entrance */}
          <div className="lg:col-span-6 space-y-6 animate-fade-up-hero">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold tracking-wide text-purple-100">
              <span className="w-2 h-2 rounded-full bg-brand-orange" aria-hidden="true" />
              <span>Coaching Command Center &amp; Client Accountability</span>
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-[52px] leading-[1.1] tracking-tight text-white">
              One Workspace to Coach Clients, Habits &amp; Nutrition.
            </h1>

            <p className="text-base sm:text-lg text-purple-100/90 leading-relaxed max-w-xl">
              TrainersHelp gives personal trainers a unified platform to invite
              clients, schedule recurring workouts and daily habits, assign macro &amp;
              meal plans, and track verified adherence—without spreadsheets or guesswork.
            </p>

            {/* Primary CTAs (Only 2 CTAs on Landing Page) */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/trainer/register" className="group">
                <Button variant="brand-primary" size="lg">
                  <span>Register as Trainer</span>
                  <ChevronsRight
                    size={18}
                    className="touch-nudge-arrow transition-transform duration-200 group-hover:translate-x-1 group-active:translate-x-1"
                  />
                </Button>
              </Link>
              <Link to="/client/register">
                <Button
                  variant="outline"
                  size="lg"
                  className="!border-white/30 !text-white hover:!bg-white/10 hover:!border-white/50 hover:!text-white"
                >
                  Client Sign Up (With Invite)
                </Button>
              </Link>
            </div>

            <div className="pt-4 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-purple-100">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-brand-orange shrink-0" aria-hidden="true" />
                <span>Rest-day fair consistency formula</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-brand-orange shrink-0" aria-hidden="true" />
                <span>PDF diet plan export built-in</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-brand-orange shrink-0" aria-hidden="true" />
                <span>BMI, BMR &amp; TDEE calculators</span>
              </div>
            </div>
          </div>

          {/* Right Product Preview + Floating Callout Pill */}
          <div
            className="lg:col-span-6 relative animate-fade-up-hero"
            style={{ animationDelay: '140ms' }}
          >
            {/* Dark Showcase Container stays dark-themed even when portal Light Mode is active */}
            <div className="dark-showcase-scope relative rounded-2xl bg-dark-bg border border-white/15 shadow-2xl overflow-hidden group">
              <div className="px-4 py-3 bg-dark-secondary border-b border-dark-border flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                </div>
                <span className="text-[11px] font-medium text-dark-muted">
                  TrainersHelp Cockpit · Live Preview
                </span>
                <span className="px-2 py-0.5 rounded-full bg-lime-dim text-lime text-[10px] font-bold">
                  TRAINER VIEW
                </span>
              </div>

              <div className="p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="bg-dark-surface border border-dark-border rounded-xl p-3">
                    <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-dark-muted">
                      <span>Roster</span>
                      <Users size={13} className="text-lime" />
                    </div>
                    <p className="mt-1.5 text-lg sm:text-xl font-display font-bold text-dark-text">
                      Active
                    </p>
                    <p className="text-[10px] text-dark-muted">Verified links</p>
                  </div>

                  <div className="bg-dark-surface border border-dark-border rounded-xl p-3">
                    <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-dark-muted">
                      <span>Consistency</span>
                      <TrendingUp size={13} className="text-accent-cyan" />
                    </div>
                    <p className="mt-1.5 text-lg sm:text-xl font-display font-bold text-lime">
                      7-Day Trend
                    </p>
                    <p className="text-[10px] text-dark-muted">Due vs done</p>
                  </div>

                  <div className="bg-dark-surface border border-dark-border rounded-xl p-3">
                    <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-dark-muted">
                      <span>Attention</span>
                      <ClipboardCheck size={13} className="text-accent-orange" />
                    </div>
                    <p className="mt-1.5 text-lg sm:text-xl font-display font-bold text-accent-orange">
                      &lt; 60% Flag
                    </p>
                    <p className="text-[10px] text-dark-muted">Auto surfaced</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-7 bg-dark-surface border border-dark-border rounded-xl p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-dark-text">
                        Assigned Schedule &amp; Timestamps
                      </span>
                      <span className="text-[10px] font-semibold text-lime bg-lime-dim px-2 py-0.5 rounded-full">
                        LIVE SYNC
                      </span>
                    </div>

                    {[
                      {
                        title: 'Upper Body Push Session',
                        meta: 'WORKOUT · Completed at 07:45 AM',
                        done: true,
                      },
                      {
                        title: '3 Liters Daily Hydration',
                        meta: 'WATER · Completed at 01:15 PM',
                        done: true,
                      },
                      {
                        title: '10,000 Steps Target',
                        meta: 'STEPS · Scheduled Daily',
                        done: false,
                      },
                    ].map((task) => (
                      <div
                        key={task.title}
                        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border ${
                          task.done
                            ? 'bg-lime-dim border-lime/30'
                            : 'bg-dark-secondary border-dark-border'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-dark-text truncate">
                            {task.title}
                          </p>
                          <p className="text-[10px] text-dark-muted truncate">{task.meta}</p>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                            task.done
                              ? 'bg-lime text-lime-fg'
                              : 'bg-dark-elevated text-dark-muted'
                          }`}
                        >
                          {task.done ? 'DONE' : 'DUE'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="sm:col-span-5 flex flex-col gap-3">
                    <div className="relative h-28 rounded-xl overflow-hidden border border-dark-border">
                      <img
                        src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=700&auto=format&fit=crop&q=80"
                        alt="Personal trainer guiding strength training session"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 group-active:scale-105 touch-card-thumb"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-purpleDeep/90 via-transparent to-transparent" />
                      <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-semibold text-white">
                        <span>Coach-Client Sync</span>
                        <span className="text-brand-orange">Active</span>
                      </div>
                    </div>

                    <div className="bg-dark-surface border border-dark-border rounded-xl p-3 space-y-2 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-dark-text flex items-center gap-1.5">
                          <Utensils size={12} className="text-accent-orange" />
                          Macro Plan
                        </span>
                        <span className="text-[10px] text-dark-muted">Trainer-managed</span>
                      </div>
                      <div className="space-y-1.5 text-[10px]">
                        <div>
                          <div className="flex justify-between text-dark-muted mb-0.5">
                            <span>Protein</span>
                            <span className="text-dark-text font-semibold">Target Set</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-dark-secondary overflow-hidden">
                            <div className="h-full w-4/5 bg-lime rounded-full" />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-dark-muted mb-0.5">
                            <span>Carbs &amp; Fats</span>
                            <span className="text-dark-text font-semibold">Meal Chart</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-dark-secondary overflow-hidden">
                            <div className="h-full w-2/3 bg-accent-orange rounded-full" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating White Callout Overlay Pill (Inspired by Reference Hero UI Callouts) */}
            <div className="flex items-center gap-3 bg-white text-brand-ink border border-brand-border rounded-xl px-3.5 sm:px-4 py-2 sm:py-2.5 shadow-xl mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:-left-4 w-fit max-w-full animate-float-slow">
              <div className="w-8 h-8 rounded-lg bg-brand-tealDim text-brand-teal flex items-center justify-center shrink-0">
                <CheckCircle2 size={17} />
              </div>
              <div>
                <p className="text-[11px] font-bold text-brand-ink leading-tight">
                  Light &amp; Dark Cockpit Modes
                </p>
                <p className="text-[10px] text-brand-muted">
                  Synced to your coaching portal
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default MarketingHero;
