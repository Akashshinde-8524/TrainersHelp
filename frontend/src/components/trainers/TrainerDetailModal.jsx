import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Tabs } from '../common/Tabs';
import { formatCurrencyINR, resolveAssetUrl } from '../../utils/formatters';
import {
  Star,
  Award,
  GraduationCap,
  Briefcase,
  Users,
  CheckCircle2,
  ShieldCheck,
  Layers,
  Trophy,
  Sparkles,
  Mail,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';

export function TrainerDetailModal({ isOpen, onClose, trainer }) {
  const [activeTab, setActiveTab] = useState('plans');
  const [showContactBox, setShowContactBox] = useState(false);
  const [inquiryNote, setInquiryNote] = useState('');
  const [selectedPlanName, setSelectedPlanName] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  if (!trainer) return null;

  let sessionPlans = [];
  if (trainer.sessionPlansJson) {
    try {
      const parsed = JSON.parse(trainer.sessionPlansJson);
      if (Array.isArray(parsed)) sessionPlans = parsed;
    } catch {
      console.warn('Failed to parse session plans JSON');
    }
  }

  if (sessionPlans.length === 0) {
    if (trainer.sessionFeeSingle) {
      sessionPlans.push({
        id: 'plan-single',
        name: 'Single 1-on-1 Workout Session',
        price: trainer.sessionFeeSingle,
        billingPeriod: 'Per Session',
        features: ['60-minute personal coaching', 'Form correction & movement analysis'],
      });
    }
    if (trainer.sessionFeeMonthly) {
      sessionPlans.push({
        id: 'plan-monthly',
        name: 'Monthly Coaching & Habits Package',
        price: trainer.sessionFeeMonthly,
        billingPeriod: 'Per Month',
        features: ['12 coaching sessions', 'Daily habit tracking', 'Nutritional guidance'],
      });
    }
  }

  let transformations = [];
  if (trainer.transformationsJson) {
    try {
      const parsed = JSON.parse(trainer.transformationsJson);
      if (Array.isArray(parsed)) transformations = parsed;
    } catch {
      console.warn('Failed to parse transformations JSON');
    }
  }

  const specList = trainer.specializations
    ? trainer.specializations.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  const handleOpenContact = (planName = '') => {
    setSelectedPlanName(planName);
    setShowContactBox(true);
  };

  const handleCopyEmail = () => {
    if (!trainer.email) return;
    navigator.clipboard.writeText(trainer.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const mailtoSubject = encodeURIComponent(
    selectedPlanName
      ? `TrainersHelp Coaching Inquiry: ${selectedPlanName}`
      : 'TrainersHelp Coaching Inquiry'
  );
  const mailtoBody = encodeURIComponent(
    inquiryNote.trim() ||
      `Hello Coach ${trainer.fullName?.split(' ')[0] || ''},\n\nI would like to inquire about your coaching${
        selectedPlanName ? ` (${selectedPlanName})` : ''
      } on TrainersHelp.`
  );

  const tabItems = [
    { id: 'plans', label: 'Coaching Plans', icon: Layers, count: sessionPlans.length },
    { id: 'transformations', label: 'Transformations', icon: Trophy, count: transformations.length },
    { id: 'overview', label: 'Credentials', icon: Award },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={trainer.fullName}
      subtitle="Certified Personal Trainer & Habit Specialist"
      maxWidth="max-w-3xl"
      footer={
        <div className="w-full flex items-center justify-between gap-3">
          <div className="hidden sm:block text-left">
            <span className="text-[10px] text-dark-muted uppercase font-semibold block">
              Direct Email
            </span>
            <span className="text-xs text-dark-text font-mono">{trainer.email}</span>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
            {!showContactBox && (
              <Button variant="primary" size="sm" icon={Mail} onClick={() => handleOpenContact()}>
                Contact Coach
              </Button>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Coach Header Summary */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 p-4 rounded-xl bg-dark-secondary border border-dark-border text-center sm:text-left">
          <div className="relative shrink-0">
            <img
              src={
                resolveAssetUrl(trainer.avatarUrl) ||
                'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=300'
              }
              alt={trainer.fullName}
              className="w-24 h-24 rounded-2xl object-cover border border-lime/50"
            />
            {trainer.rating != null && (
              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-dark-bg border border-lime/35 text-[10px] font-bold text-lime flex items-center gap-1 whitespace-nowrap">
                <Star className="w-3 h-3 fill-lime text-lime" />
                {trainer.rating}
              </span>
            )}
          </div>

          <div className="flex-1 space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              {trainer.isConnected && (
                <Badge variant="lime" size="sm">
                  <ShieldCheck className="w-3 h-3" /> Your Assigned Coach
                </Badge>
              )}
              <div className="px-2.5 py-1 rounded-lg bg-dark-surface border border-dark-border text-[11px] text-dark-text flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-lime" />
                <span>{trainer.experienceYears || 5}+ Years Exp.</span>
              </div>
              {trainer.activeClientsCount != null && (
                <div className="px-2.5 py-1 rounded-lg bg-dark-surface border border-dark-border text-[11px] text-dark-text flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-lime" />
                  <span>{trainer.activeClientsCount} Athletes</span>
                </div>
              )}
              {trainer.sessionFeeSingle && (
                <div className="px-2.5 py-1 rounded-lg bg-lime-dim border border-lime/25 text-[11px] text-lime font-semibold tabular-nums">
                  From {formatCurrencyINR(trainer.sessionFeeSingle)} / session
                </div>
              )}
            </div>

            {specList.length > 0 && (
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                {specList.map((spec, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-0.5 rounded-lg bg-dark-surface border border-dark-border text-dark-muted text-[10px] font-medium"
                  >
                    {spec}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <Tabs items={tabItems} activeTab={activeTab} onChange={setActiveTab} />

        {/* Tab 1: Coaching Plans */}
        {activeTab === 'plans' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sessionPlans.map((plan) => (
              <div
                key={plan.id}
                className="p-4 rounded-xl bg-dark-secondary border border-dark-border flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h5 className="text-sm font-bold text-dark-text leading-snug">{plan.name}</h5>
                    <Badge variant="lime" size="sm" className="shrink-0">
                      {plan.billingPeriod}
                    </Badge>
                  </div>
                  <div className="mt-2 text-2xl font-display font-bold text-lime tabular-nums">
                    {formatCurrencyINR(plan.price)}
                    <span className="text-xs text-dark-muted font-normal ml-1">
                      / {plan.billingPeriod}
                    </span>
                  </div>
                  {Array.isArray(plan.features) && plan.features.length > 0 && (
                    <ul className="mt-3 space-y-1.5 border-t border-dark-border pt-3">
                      {plan.features.map((feat, i) => (
                        <li key={i} className="text-xs text-dark-text/90 flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-lime shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  className="w-full"
                  onClick={() => handleOpenContact(plan.name)}
                >
                  Inquire About Plan
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Transformations */}
        {activeTab === 'transformations' &&
          (transformations.length === 0 ? (
            <div className="text-center py-10 bg-dark-secondary rounded-xl border border-dark-border">
              <p className="text-xs text-dark-muted">No transformation records showcased yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {transformations.map((t) => (
                <div
                  key={t.id}
                  className="p-4 rounded-xl bg-dark-secondary border border-dark-border space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h5 className="text-sm font-bold text-dark-text">{t.clientName}</h5>
                      <span className="text-xs font-semibold text-lime block">{t.achievement}</span>
                    </div>
                    <Badge variant="lime" size="sm">{t.duration}</Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="relative overflow-hidden rounded-xl border border-dark-border">
                      <img src={resolveAssetUrl(t.beforeImageUrl)} alt="Before" className="w-full h-40 object-cover" />
                      <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/80 text-[10px] font-bold text-dark-text">
                        Before
                      </span>
                    </div>
                    <div className="relative overflow-hidden rounded-xl border border-lime/45">
                      <img src={resolveAssetUrl(t.afterImageUrl)} alt="After" className="w-full h-40 object-cover" />
                      <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-lime text-[10px] font-bold text-lime-fg">
                        After
                      </span>
                    </div>
                  </div>

                  {t.story && (
                    <p className="text-xs text-dark-muted italic leading-relaxed border-t border-dark-border pt-2.5">
                      &ldquo;{t.story}&rdquo;
                    </p>
                  )}
                </div>
              ))}
            </div>
          ))}

        {/* Tab 3: Credentials */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-dark-secondary border border-dark-border space-y-2">
              <h4 className="text-xs font-bold text-dark-text uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-lime" /> About Coach &amp; Methodology
              </h4>
              <p className="text-xs text-dark-muted leading-relaxed">
                {trainer.bio ||
                  'Dedicated to helping clients achieve sustainable physical progress through consistent habits and nutrition.'}
              </p>
            </div>

            {trainer.education && (
              <div className="p-4 rounded-xl bg-dark-secondary border border-dark-border space-y-1.5">
                <h4 className="text-xs font-bold text-dark-text uppercase tracking-wider flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-lime" /> Education &amp; Certifications
                </h4>
                <p className="text-xs text-dark-text font-medium">{trainer.education}</p>
              </div>
            )}

            <div className="p-4 rounded-xl bg-dark-secondary border border-dark-border space-y-2.5">
              <h4 className="text-xs font-bold text-dark-text uppercase tracking-wider flex items-center gap-2">
                <Award className="w-4 h-4 text-lime" /> Specializations
              </h4>
              <div className="flex flex-wrap gap-2">
                {specList.map((spec, i) => (
                  <Badge key={i} variant="lime" size="md">{spec}</Badge>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Transparent Direct Email Contact Box */}
        {showContactBox && (
          <div className="p-4 rounded-xl bg-dark-secondary border border-lime/40 space-y-3 animate-fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-lime" />
                <h4 className="text-sm font-bold text-dark-text">
                  Reach Out to {trainer.fullName}
                  {selectedPlanName ? ` · ${selectedPlanName}` : ''}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowContactBox(false)}
                className="text-xs text-dark-muted hover:text-dark-text"
              >
                Close
              </button>
            </div>

            {trainer.email ? (
              <>
                <textarea
                  rows={3}
                  value={inquiryNote}
                  onChange={(e) => setInquiryNote(e.target.value)}
                  placeholder={`Write a note to Coach ${trainer.fullName?.split(' ')[0]} about your goals, or open your email client directly...`}
                  className="w-full bg-dark-input text-dark-text text-xs rounded-xl border border-dark-border p-3 outline-none focus:border-lime resize-none"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-dark-muted hover:text-lime transition-colors"
                  >
                    {copiedEmail ? <Check className="w-3.5 h-3.5 text-lime" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedEmail ? 'Email copied!' : `Copy ${trainer.email}`}</span>
                  </button>

                  <a
                    href={`mailto:${trainer.email}?subject=${mailtoSubject}&body=${mailtoBody}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-lime hover:bg-lime-hover text-lime-fg text-xs font-bold transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open Email Draft
                  </a>
                </div>
              </>
            ) : (
              <p className="text-xs text-dark-muted leading-relaxed">
                Direct coach email is kept private until connected. Ask Coach {trainer.fullName} for a personal TrainersHelp invitation link to join their coaching roster.
              </p>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
