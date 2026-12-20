import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  ChevronsRight,
  Dumbbell,
  ExternalLink,
  Globe,
  Linkedin,
  Mail,
  MessageCircle,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { RevealOnScroll } from './RevealOnScroll';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Trainer Creates Account',
    description:
      'Set up your coaching profile with credentials, specializations, and session plans.',
  },
  {
    step: '02',
    title: 'Trainer Invites Clients',
    description:
      'Generate verified invitation links for your roster right from the client directory.',
  },
  {
    step: '03',
    title: 'Clients Join via Link',
    description:
      'Athletes register through your invitation token so the trainer-client relationship connects securely.',
  },
  {
    step: '04',
    title: 'Assign Activities & Diets',
    description:
      'Allocate daily/weekly workouts, habits, macro goals, and timed meal schedules.',
  },
  {
    step: '05',
    title: 'Clients Log Completions',
    description:
      'Athletes check off workouts, habits, and meals with exact completion timestamps.',
  },
  {
    step: '06',
    title: 'Monitor Progress Trends',
    description:
      'Review 7-day and 30-day consistency charts, spot drop-offs early, and refine plans.',
  },
];

const FAQS = [
  {
    question: 'How do trainers and clients connect on TrainersHelp?',
    answer:
      'Personal trainers invite athletes from their Client Directory using email invitations paired with secure verification tokens. When a client signs up via that link, the trainer is validated and attached to their portal immediately.',
  },
  {
    question: 'How is the consistency percentage calculated?',
    answer:
      'Consistency equals (Completed assigned tasks due in the selected period ÷ Total tasks due in that period) × 100. Unassigned rest days and future tasks never penalize clients, and completions are tracked uniquely per task and calendar date.',
  },
  {
    question: 'Who sets nutritional targets and meal charts?',
    answer:
      'Trainers manage macro goals, calorie budgets, and timed daily diet charts inside the Universal Diet & Macro Manager. Clients view their assigned plan, track completed meals with timestamps, browse recipes, and export the diet chart as a PDF.',
  },
  {
    question: 'Do the BMI, BMR, and TDEE calculators modify a client’s profile?',
    answer:
      'No. The calculators prepopulate height, weight, age, and gender from the client profile for convenience, while letting clients test temporary numbers safely and compare saved calculation history over time.',
  },
  {
    question: 'How is client data protected across accounts?',
    answer:
      'Every protected API route enforces stateless JWT authentication, BCrypt password hashing, role-based access control, and trainer-client relationship ownership checks so coaches only access clients in their own roster.',
  },
];

/**
 * Connected workflow timeline, role benefits split, smooth FAQ accordion, slanted CTA card, and footer.
 */
export function WorkflowAndFaq({ onOpenContact }) {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <>
      {/* How It Works */}
      <section id="how-it-works" className="bg-white py-16 sm:py-24 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-orange">
              How TrainersHelp Works
            </p>
            <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-4xl text-brand-ink tracking-tight">
              From onboarding to measurable consistency in six steps.
            </h2>
          </RevealOnScroll>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WORKFLOW_STEPS.map((item, idx) => (
              <RevealOnScroll key={item.step} delayMs={(idx % 3) * 80}>
                <div className="h-full bg-brand-surface border border-brand-border hover:border-brand-purple/40 active:border-brand-purple/50 active:scale-[0.99] transition-all rounded-2xl p-6 flex flex-col justify-between">
                  <div>
                    <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-brand-purple text-white font-display font-bold text-xs tracking-wider">
                      STEP {item.step}
                    </span>
                    <h3 className="mt-4 font-display font-bold text-lg text-brand-ink">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-brand-muted leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Split */}
      <section className="bg-brand-surface py-16 sm:py-24 border-y border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <RevealOnScroll>
            <div
              id="for-trainers"
              className="h-full bg-brand-purpleDark text-white rounded-2xl p-7 sm:p-9 flex flex-col justify-between scroll-mt-24"
            >
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-bold uppercase tracking-wider text-brand-orange">
                  <Users size={13} aria-hidden="true" />
                  For Personal Trainers
                </div>
                <h3 className="mt-4 font-display font-extrabold text-2xl sm:text-3xl">
                  Scale personal coaching without losing individual oversight.
                </h3>
                <p className="mt-3 text-sm sm:text-base text-purple-100/85 leading-relaxed">
                  Replace scattered spreadsheets and chat threads with a unified coaching cockpit.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-purple-50">
                  {[
                    'At-a-glance attention alerts when any client drops below 60% consistency',
                    'Granular recurring rules (Daily or Specific Weekdays tasks)',
                    'Universal Diet & Macro Manager with structured meal times & PDF exports',
                    'Detailed task completion logs showing exact client check-off timestamps',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 size={17} className="text-brand-orange shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delayMs={100}>
            <div
              id="for-clients"
              className="h-full bg-white border border-brand-border text-brand-ink rounded-2xl p-7 sm:p-9 shadow-brand-card flex flex-col justify-between scroll-mt-24"
            >
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-purpleTint text-xs font-bold uppercase tracking-wider text-brand-purple">
                  <UserCheck size={13} aria-hidden="true" />
                  For Clients &amp; Athletes
                </div>
                <h3 className="mt-4 font-display font-extrabold text-2xl sm:text-3xl">
                  Know what to do every day—and watch your consistency climb.
                </h3>
                <p className="mt-3 text-sm sm:text-base text-brand-muted leading-relaxed">
                  One focused daily hub connecting your coach&apos;s workouts, diet chart, and progress metrics.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-brand-ink">
                  {[
                    'Today’s Action Checklist with full expandable exercise & habit notes',
                    'Live 7-day & 30-day consistency charts powered by actual completion data',
                    'Nutrition Hub with coach-assigned macros, meal logging, recipes & PDF download',
                    'Dedicated BMI, Mifflin-St Jeor BMR & TDEE Calculators with history tracking',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 size={17} className="text-brand-purple shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Smooth Animated FAQ Accordion */}
      <section id="faq" className="bg-white py-16 sm:py-24 scroll-mt-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="text-center mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-orange">
              Frequently Asked Questions
            </p>
            <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-4xl text-brand-ink tracking-tight">
              Clear answers about how the platform works.
            </h2>
          </RevealOnScroll>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.question}
                  className={`border rounded-2xl transition-colors ${
                    isOpen
                      ? 'bg-brand-purpleTint/35 border-brand-purple/30'
                      : 'bg-brand-surface border-brand-border hover:border-brand-purple/25'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left font-display font-bold text-sm sm:text-base text-brand-ink active:bg-brand-purpleTint/20 rounded-2xl transition-colors"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      size={18}
                      className={`text-brand-purple shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div className={`accordion-body ${isOpen ? 'accordion-open' : ''}`}>
                    <div className="accordion-inner">
                      <p className="px-6 pb-5 text-sm text-brand-muted leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Creator Portfolio & Contact Card Trigger (Reference-Inspired Editorial Card) */}
      <section id="contact" className="bg-brand-surface py-14 sm:py-20 border-t border-brand-border scroll-mt-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll>
            <div className="relative bg-[#15121D] border border-brand-purple/25 rounded-2xl p-6 sm:p-10 text-white shadow-xl overflow-hidden">
              <div
                className="pointer-events-none absolute -right-10 -top-10 w-64 h-64 rounded-full bg-brand-purple/20 blur-3xl"
                aria-hidden="true"
              />

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-orange">
                    <span className="w-2 h-2 rounded-full bg-brand-orange" aria-hidden="true" />
                    <span>Developer &amp; Portfolio</span>
                  </div>

                  <div>
                    <h2 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight text-white">
                      Contact me
                    </h2>
                    <div className="mt-1 sm:pl-10 flex items-center gap-3">
                      <span className="hidden sm:block h-px w-16 bg-white/25 shrink-0" aria-hidden="true" />
                      <p className="font-display font-bold text-xl sm:text-3xl text-white/45 tracking-tight">
                        Have a project?
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-purple-100/80 leading-relaxed max-w-xl">
                    Built by{' '}
                    <a
                      href="https://ssora.cloud/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-white hover:text-brand-orange underline underline-offset-4 transition-colors"
                    >
                      Akash Shinde — Software Developer
                    </a>
                    . Explore more work on my portfolio or open the quick contact card to reach out directly.
                  </p>

                  <div className="pt-1 flex flex-wrap items-center gap-3 text-xs">
                    <a
                      href="https://ssora.cloud/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/15 hover:border-brand-teal hover:text-brand-teal transition-colors"
                    >
                      <Globe size={13} aria-hidden="true" />
                      <span>Portfolio (ssora.cloud)</span>
                      <ExternalLink size={11} aria-hidden="true" />
                    </a>
                    <a
                      href="https://wa.me/918767703203"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/15 hover:border-brand-teal hover:text-brand-teal transition-colors"
                    >
                      <MessageCircle size={13} aria-hidden="true" />
                      <span>8767703203</span>
                    </a>
                    <a
                      href="https://www.linkedin.com/in/akash-r-shinde"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/15 hover:border-brand-purpleLight hover:text-purple-200 transition-colors"
                    >
                      <Linkedin size={13} aria-hidden="true" />
                      <span>LinkedIn</span>
                    </a>
                    <a
                      href="mailto:akashshinde0854@gmail.com"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/15 hover:border-brand-orange hover:text-brand-orange transition-colors"
                    >
                      <Mail size={13} aria-hidden="true" />
                      <span>akashshinde0854@gmail.com</span>
                    </a>
                  </div>
                </div>

                {/* Clickable Popup Trigger Card with Landing Feature Card Hover & Touch Animations */}
                <div className="lg:col-span-5">
                  <button
                    type="button"
                    onClick={() => onOpenContact?.()}
                    className="feature-card-tc w-full text-left bg-white/[0.04] border-2 border-white/15 rounded-2xl p-5 sm:p-6 group cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-brand-teal">
                        Quick Contact Popup
                      </span>
                      <Mail
                        size={17}
                        className="text-white/60 group-hover:text-brand-teal transition-colors"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-2 font-display font-bold text-lg text-white">
                      Send a direct project request
                    </h3>
                    <p className="mt-1.5 text-xs text-white/65 leading-relaxed">
                      Pick a topic, share project details, or connect via Email &amp; WhatsApp without leaving this page.
                    </p>
                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-1.5 text-xs font-bold text-brand-orange">
                      <span>Open Contact Card</span>
                      <ChevronsRight
                        size={15}
                        className="touch-nudge-arrow transition-transform duration-200 group-hover:translate-x-1 group-active:translate-x-1"
                      />
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Structured Footer */}
      <footer className="bg-brand-purpleDeep text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
            <div className="md:col-span-5 space-y-3">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-brand-orange text-white flex items-center justify-center">
                  <Dumbbell size={18} strokeWidth={2.5} aria-hidden="true" />
                </div>
                <span className="font-display font-extrabold text-lg tracking-tight">
                  TRAINERS<span className="text-brand-orange">HELP</span>
                </span>
              </Link>
              <p className="text-sm text-purple-200/80 max-w-sm leading-relaxed">
                Personal trainer &amp; client accountability software for task allocation,
                macro nutrition charts, consistency analytics, and fitness calculators.
              </p>
              <div className="inline-flex items-center gap-2 text-xs text-purple-200/80 pt-1">
                <ShieldCheck size={15} className="text-brand-orange" aria-hidden="true" />
                <span>JWT-secured · Role-isolated coaching workspaces</span>
              </div>
            </div>

            <div className="md:col-span-2 space-y-2.5 text-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-purple-200">Platform</p>
              <ul className="space-y-2 text-purple-100/80">
                <li><a href="#showcase-trainer" className="hover:text-white transition-colors">Trainer Cockpit</a></li>
                <li><a href="#showcase-analytics" className="hover:text-white transition-colors">Consistency Charts</a></li>
                <li><a href="#showcase-nutrition" className="hover:text-white transition-colors">Diet &amp; Macro Hub</a></li>
                <li><a href="#showcase-calculators" className="hover:text-white transition-colors">Calculators</a></li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-2.5 text-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-purple-200">Workflow</p>
              <ul className="space-y-2 text-purple-100/80">
                <li><a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
                <li><a href="#for-trainers" className="hover:text-white transition-colors">For Trainers</a></li>
                <li><a href="#for-clients" className="hover:text-white transition-colors">For Clients</a></li>
                <li><a href="#faq" className="hover:text-white transition-colors">FAQ</a></li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-purple-200">Portals &amp; Developer</p>
              <ul className="space-y-2 text-purple-100/80">
                <li><Link to="/trainer/login" className="hover:text-white transition-colors">Trainer Login</Link></li>
                <li><Link to="/client/login" className="hover:text-white transition-colors">Client Login</Link></li>
                <li><Link to="/trainer/register" className="hover:text-white transition-colors">Trainer Sign Up</Link></li>
                <li><Link to="/client/register" className="hover:text-white transition-colors">Client Sign Up (Invite Only)</Link></li>
                <li>
                  <a
                    href="https://ssora.cloud/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-brand-orange hover:text-white transition-colors font-semibold"
                  >
                    <span>Akash Shinde — Portfolio</span>
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenContact?.()}
                    className="hover:text-white transition-colors text-left"
                  >
                    Open Contact Form
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-purple-200/70">
            <p>© {new Date().getFullYear()} TrainersHelp. Personal Training &amp; Client Progress Platform.</p>
            <p>
              Built by{' '}
              <a
                href="https://ssora.cloud/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:text-brand-orange underline underline-offset-2 transition-colors font-medium"
              >
                Akash Shinde — Software Developer
              </a>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}

export default WorkflowAndFaq;
