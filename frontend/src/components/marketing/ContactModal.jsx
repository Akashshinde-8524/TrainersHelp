import React, { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  ChevronsRight,
  Copy,
  ExternalLink,
  Globe,
  Linkedin,
  Mail,
  MessageCircle,
  X,
} from 'lucide-react';

const PROJECT_TOPICS = ['UI / UX & SaaS', 'Full-Stack Dev', 'Backend APIs', 'Other'];

const CREATOR_PORTFOLIO = {
  label: 'Akash Shinde — Software Developer',
  url: 'https://ssora.cloud/',
  email: 'akashshinde0854@gmail.com',
  whatsappDisplay: '8767703203',
  whatsappHref: 'https://wa.me/918767703203',
  linkedinUrl: 'https://www.linkedin.com/in/akash-r-shinde',
};

/**
 * Editorial dark translucent contact popup inspired by the reference card,
 * using mailto prefill (Option C) and matching landing-page hover/touch micro-animations.
 */
export function ContactModal({ isOpen, onClose }) {
  const titleId = useId();
  const [selectedTopics, setSelectedTopics] = useState(['Full-Stack Dev']);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleTopic = (topic) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((item) => item !== topic) : [...prev, topic]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSubmittedNotice(false);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedDetails = details.trim();

    if (!trimmedName) {
      setError('Please enter your name before sending.');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address so Akash can reply.');
      return;
    }
    if (!trimmedDetails) {
      setError('Please share brief project details or your message.');
      return;
    }

    const topicText =
      selectedTopics.length > 0 ? selectedTopics.join(', ') : 'General Inquiry';
    const subject = `[Portfolio / TrainersHelp Contact] ${topicText} — ${trimmedName}`;
    const bodyLines = [
      `Name: ${trimmedName}`,
      `Email: ${trimmedEmail}`,
      `Topic(s): ${topicText}`,
      '',
      'Project / Message Details:',
      trimmedDetails,
    ];

    const mailtoHref = `mailto:${CREATOR_PORTFOLIO.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(bodyLines.join('\n'))}`;

    window.location.href = mailtoHref;
    setSubmittedNotice(true);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CREATOR_PORTFOLIO.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      setCopiedEmail(false);
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      {/* Subtle Transparent Frosted Backdrop */}
      <div
        className="fixed inset-0 bg-[#120D22]/45 backdrop-blur-md transition-opacity animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Viewport Centering Frame */}
      <div className="relative min-h-full flex items-center justify-center p-4 sm:p-6">
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-4xl bg-[#15121D]/92 backdrop-blur-xl border border-white/15 rounded-2xl shadow-2xl overflow-hidden text-white z-10 animate-scale-in"
        >
          {/* Subtle Corner Wireframe Grid Pattern matching Reference Card */}
          <svg
            viewBox="0 0 420 260"
            className="pointer-events-none absolute -bottom-10 -left-10 w-80 h-56 opacity-[0.07]"
            aria-hidden="true"
          >
            {[20, 45, 70, 95, 120, 145, 170, 195].map((y) => (
              <path
                key={y}
                d={`M 0 ${y} Q 180 ${y - 28} 410 ${y + 22}`}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1"
              />
            ))}
            {[30, 70, 110, 150, 190, 230, 270, 310].map((x) => (
              <path
                key={x}
                d={`M ${x} 0 Q ${x + 24} 130 ${x - 16} 260`}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1"
              />
            ))}
          </svg>

          {/* Reference-Inspired Top Header Bar */}
          <div className="relative z-10 flex items-center justify-between gap-4 px-6 sm:px-10 pt-6 pb-4 border-b border-white/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-2 h-2 rounded-full bg-brand-orange shrink-0" aria-hidden="true" />
              <span className="font-display font-bold text-sm tracking-tight text-white truncate">
                Akash Shinde
              </span>
              <span className="hidden sm:inline text-xs text-white/45">
                · Software Developer
              </span>
            </div>

            <div className="flex items-center gap-5 shrink-0">
              <div className="flex flex-col items-center">
                <span className="text-xs font-semibold tracking-wide text-white">
                  Contact
                </span>
                {/* Signature Coral Wavy Underline from Reference Card */}
                <svg width="46" height="6" viewBox="0 0 46 6" fill="none" className="mt-0.5" aria-hidden="true">
                  <path
                    d="M1 3.5C5 1 9 6 13 3.5C17 1 21 6 25 3.5C29 1 33 6 37 3.5C40 1.5 43 4.5 45 3.5"
                    stroke="#F15B3A"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close contact card"
                className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 active:scale-95 transition-all"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Card Content */}
          <div className="relative z-10 px-6 sm:px-10 py-7 sm:py-9 space-y-7">
            {/* Offset Editorial Title */}
            <div>
              <h2
                id={titleId}
                className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-white leading-none"
              >
                Contact me
              </h2>
              <div className="mt-2 sm:pl-16 flex items-center gap-4">
                <span className="hidden sm:block h-px w-24 bg-white/25 shrink-0" aria-hidden="true" />
                <p className="font-display font-bold text-2xl sm:text-4xl tracking-tight text-white/40 leading-tight">
                  Have a project?
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-10 items-start">
              {/* Left Column: Topic Selector + Underline Form */}
              <form onSubmit={handleSubmit} className="md:col-span-7 space-y-6">
                <div>
                  <p className="text-xs font-medium text-white/65 mb-2.5">
                    What can I do for you?
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {PROJECT_TOPICS.map((topic) => {
                      const active = selectedTopics.includes(topic);
                      return (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => toggleTopic(topic)}
                          aria-pressed={active}
                          className={`px-2.5 py-2 rounded-sm border text-[11px] font-medium transition-all duration-200 active:scale-[0.97] ${
                            active
                              ? 'border-brand-teal bg-brand-teal/15 text-white shadow-[0_0_0_1px_rgba(13,148,136,0.35)]'
                              : 'border-white/20 text-white/65 hover:border-brand-teal/70 hover:text-white'
                          }`}
                        >
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {error && (
                  <div className="px-3.5 py-2.5 rounded-lg bg-brand-orange/15 border border-brand-orange/40 text-xs text-red-200">
                    {error}
                  </div>
                )}

                {submittedNotice && (
                  <div className="px-3.5 py-3 rounded-lg bg-brand-teal/15 border border-brand-teal/40 text-xs text-teal-100 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      Email composer opened for <strong>{CREATOR_PORTFOLIO.email}</strong>.
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white transition-colors"
                    >
                      {copiedEmail ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copiedEmail ? 'Copied!' : 'Copy email'}</span>
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="contact-name" className="block text-[11px] text-white/55 mb-1">
                      Your name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Morgan"
                      required
                      className="w-full bg-transparent border-b border-white/25 focus:border-brand-orange focus:outline-none py-2 text-sm text-white placeholder:text-white/25 transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-[11px] text-white/55 mb-1">
                      Your email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="w-full bg-transparent border-b border-white/25 focus:border-brand-orange focus:outline-none py-2 text-sm text-white placeholder:text-white/25 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-details" className="block text-[11px] text-white/55 mb-1">
                    Project details
                  </label>
                  <textarea
                    id="contact-details"
                    rows={2}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Share a quick summary, timeline, or question..."
                    required
                    className="w-full bg-transparent border-b border-white/25 focus:border-brand-orange focus:outline-none py-2 text-sm text-white placeholder:text-white/25 resize-none transition-colors"
                  />
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="submit"
                    className="group inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-brand-orange active:scale-[0.98] transition-all py-1.5 border-b border-white/30 hover:border-brand-orange"
                  >
                    <span>Send request</span>
                    <ChevronsRight
                      size={16}
                      className="touch-nudge-arrow transition-transform duration-200 group-hover:translate-x-1 group-active:translate-x-1"
                    />
                  </button>

                  <a
                    href={CREATOR_PORTFOLIO.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-white/70 hover:text-brand-teal transition-colors"
                  >
                    <MessageCircle size={14} aria-hidden="true" />
                    <span>Or message on WhatsApp</span>
                  </a>
                </div>
              </form>

              {/* Right Column: Narrative Prompt + Portfolio & Social Handles */}
              <div className="md:col-span-5 flex flex-col justify-between space-y-6 md:pl-2">
                <p className="text-xs sm:text-[13px] text-white/55 leading-relaxed">
                  Tell me about your vision: which challenges are you facing, what are your goals
                  and expectations, and how we can bring your project to life?
                </p>

                {/* Highlighted Portfolio Card using Landing Page Hover/Touch Accent */}
                <a
                  href={CREATOR_PORTFOLIO.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="feature-card-tc block rounded-xl bg-white/[0.04] border border-white/15 p-3.5 group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-brand-orange">
                      <Globe size={12} aria-hidden="true" />
                      Portfolio Website
                    </span>
                    <ExternalLink
                      size={13}
                      className="text-white/55 group-hover:text-brand-teal transition-colors"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1.5 text-sm font-display font-bold text-white group-hover:text-brand-teal transition-colors">
                    {CREATOR_PORTFOLIO.label}
                  </p>
                  <p className="text-[11px] text-white/55 truncate mt-0.5">
                    {CREATOR_PORTFOLIO.url}
                  </p>
                </a>

                {/* Direct Contact Icon Row matching Reference Bottom-Right Icons */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center gap-3">
                    <a
                      href={CREATOR_PORTFOLIO.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`WhatsApp: ${CREATOR_PORTFOLIO.whatsappDisplay}`}
                      aria-label={`Contact via WhatsApp ${CREATOR_PORTFOLIO.whatsappDisplay}`}
                      className="w-8 h-8 rounded-lg bg-white/5 border border-white/15 hover:border-brand-teal hover:text-brand-teal flex items-center justify-center text-white/80 transition-colors"
                    >
                      <MessageCircle size={15} />
                    </a>
                    <a
                      href={`mailto:${CREATOR_PORTFOLIO.email}`}
                      title={CREATOR_PORTFOLIO.email}
                      aria-label={`Email ${CREATOR_PORTFOLIO.email}`}
                      className="w-8 h-8 rounded-lg bg-white/5 border border-white/15 hover:border-brand-orange hover:text-brand-orange flex items-center justify-center text-white/80 transition-colors"
                    >
                      <Mail size={15} />
                    </a>
                    <a
                      href={CREATOR_PORTFOLIO.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="LinkedIn Profile"
                      aria-label="Open Akash Shinde LinkedIn Profile"
                      className="w-8 h-8 rounded-lg bg-white/5 border border-white/15 hover:border-brand-purpleLight hover:text-purple-300 flex items-center justify-center text-white/80 transition-colors"
                    >
                      <Linkedin size={15} />
                    </a>
                    <a
                      href={CREATOR_PORTFOLIO.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={CREATOR_PORTFOLIO.label}
                      aria-label="Open Akash Shinde Portfolio"
                      className="w-8 h-8 rounded-lg bg-white/5 border border-white/15 hover:border-brand-teal hover:text-brand-teal flex items-center justify-center text-white/80 transition-colors"
                    >
                      <Globe size={15} />
                    </a>
                  </div>

                  <div className="space-y-1 text-[11px] text-white/60">
                    <p>
                      WhatsApp:{' '}
                      <a
                        href={CREATOR_PORTFOLIO.whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white/85 hover:text-white transition-colors font-medium"
                      >
                        {CREATOR_PORTFOLIO.whatsappDisplay}
                      </a>
                    </p>
                    <p className="truncate">
                      Email:{' '}
                      <a
                        href={`mailto:${CREATOR_PORTFOLIO.email}`}
                        className="text-white/85 hover:text-white transition-colors font-medium"
                      >
                        {CREATOR_PORTFOLIO.email}
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

export default ContactModal;
