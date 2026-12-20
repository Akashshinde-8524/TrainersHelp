import React, { useState, useEffect } from 'react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Tabs } from '../../components/common/Tabs';
import { PageHeader } from '../../components/common/PageHeader';
import { AlertBanner } from '../../components/common/AlertBanner';
import { ImageUploader } from '../../components/common/ImageUploader';
import { PlanModal } from '../../components/profile/PlanModal';
import { TransformationModal } from '../../components/profile/TransformationModal';
import { trainerApi } from '../../api/trainerApi';
import { authApi } from '../../api/authApi';
import { useAuth } from '../../context/AuthContext';
import { formatCurrencyINR, resolveAssetUrl } from '../../utils/formatters';
import {
  User,
  Award,
  Briefcase,
  GraduationCap,
  Save,
  Plus,
  Pencil,
  Trash2,
  Trophy,
  Layers,
  ArrowRight,
  Eye,
  CheckCircle2,
} from 'lucide-react';

const DEFAULT_PLANS = [
  {
    id: 'plan-1',
    name: 'Single 1-on-1 Session',
    price: 750,
    billingPeriod: 'Per Session',
    features: [
      '60-minute intensive workout',
      'Form correction & technique guidance',
      'Custom workout log',
    ],
  },
  {
    id: 'plan-2',
    name: 'Monthly Coaching & Habit Package',
    price: 5000,
    billingPeriod: 'Per Month',
    features: [
      '12 coaching sessions',
      'Daily habit & task tracking',
      'Personalized macro & calorie targets',
      'Weekly progress review',
    ],
  },
  {
    id: 'plan-3',
    name: '12-Week Transformation Accelerator',
    price: 12000,
    billingPeriod: '3 Months',
    features: [
      '36 comprehensive sessions',
      'Complete body recomposition plan',
      'Custom recipe recommendations',
      'Priority coaching support',
    ],
  },
];

const DEFAULT_TRANSFORMATIONS = [
  {
    id: 'trans-1',
    clientName: 'Rohan Sharma',
    duration: '4 Months',
    achievement: 'Lost 14 kg & reduced body fat from 28% to 15%',
    story:
      'I used to struggle with consistency and energy crashes. Coach James built a sustainable habit system that fit my schedule. I lost 14 kg and gained lifelong healthy habits!',
    beforeImageUrl:
      'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400&auto=format&fit=crop&q=80',
    afterImageUrl:
      'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=400&auto=format&fit=crop&q=80',
  },
  {
    id: 'trans-2',
    clientName: 'Priya Mehta',
    duration: '12 Weeks',
    achievement: 'Gained 5 kg lean muscle & reversed chronic back pain',
    story:
      'With targeted core work and progressive strength training, my posture completely corrected and I feel stronger and more energetic than ever.',
    beforeImageUrl:
      'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&auto=format&fit=crop&q=80',
    afterImageUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
  },
];

export function TrainerProfilePage() {
  const { updateUser } = useAuth();

  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [bio, setBio] = useState('');
  const [education, setEducation] = useState('');
  const [experienceYears, setExperienceYears] = useState(5);
  const [specializations, setSpecializations] = useState('');
  const [sessionFeeSingle, setSessionFeeSingle] = useState(750);
  const [sessionFeeMonthly, setSessionFeeMonthly] = useState(5000);

  const [sessionPlans, setSessionPlans] = useState([]);
  const [transformations, setTransformations] = useState([]);

  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [planToEdit, setPlanToEdit] = useState(null);
  const [isTransModalOpen, setIsTransModalOpen] = useState(false);
  const [transToEdit, setTransToEdit] = useState(null);

  const [previewTab, setPreviewTab] = useState('plans');
  const [isLoading, setIsLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const profileRes = await authApi.getMe();
      if (profileRes.success && profileRes.data) {
        const p = profileRes.data;
        setFullName(p.fullName || '');
        setAvatarUrl(p.resolveAssetUrl(avatarUrl) || '');
        setBio(p.bio || '');
        setEducation(p.education || '');
        setExperienceYears(p.experienceYears != null ? p.experienceYears : 5);
        setSpecializations(p.specializations || 'Weight Loss, Muscle Gain, HIIT, Strength');
        setSessionFeeSingle(p.sessionFeeSingle != null ? p.sessionFeeSingle : 750);
        setSessionFeeMonthly(p.sessionFeeMonthly != null ? p.sessionFeeMonthly : 5000);

        if (p.sessionPlansJson) {
          try {
            const parsed = JSON.parse(p.sessionPlansJson);
            setSessionPlans(Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PLANS);
          } catch {
            setSessionPlans(DEFAULT_PLANS);
          }
        } else {
          setSessionPlans(DEFAULT_PLANS);
        }

        if (p.transformationsJson) {
          try {
            const parsed = JSON.parse(p.transformationsJson);
            setTransformations(
              Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_TRANSFORMATIONS
            );
          } catch {
            setTransformations(DEFAULT_TRANSFORMATIONS);
          }
        } else {
          setTransformations(DEFAULT_TRANSFORMATIONS);
        }
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
      setSessionPlans(DEFAULT_PLANS);
      setTransformations(DEFAULT_TRANSFORMATIONS);
    }
  };

  const handleAvatarChange = (newUrl) => {
    setAvatarUrl(newUrl);
    updateUser({ avatarUrl: newUrl });
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setError('');
    setSaveSuccess(false);

    const singlePlan = sessionPlans.find((p) =>
      p.billingPeriod?.toLowerCase().includes('session')
    );
    const monthlyPlan = sessionPlans.find((p) =>
      p.billingPeriod?.toLowerCase().includes('month')
    );

    const effectiveSingleFee = singlePlan ? singlePlan.price : sessionFeeSingle;
    const effectiveMonthlyFee = monthlyPlan ? monthlyPlan.price : sessionFeeMonthly;

    const payload = {
      fullName: fullName.trim(),
      avatarUrl,
      bio,
      education,
      experienceYears: Number(experienceYears),
      specializations,
      sessionFeeSingle: effectiveSingleFee,
      sessionFeeMonthly: effectiveMonthlyFee,
      sessionPlansJson: JSON.stringify(sessionPlans),
      transformationsJson: JSON.stringify(transformations),
    };

    try {
      const res = await trainerApi.updateProfile(payload);
      if (res.success) {
        setSaveSuccess(true);
        updateUser({ fullName: fullName.trim(), avatarUrl });
        setTimeout(() => setSaveSuccess(false), 3500);
      }
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSavePlan = (planData) => {
    if (planToEdit) {
      setSessionPlans((prev) => prev.map((p) => (p.id === planData.id ? planData : p)));
    } else {
      setSessionPlans((prev) => [...prev, planData]);
    }
  };

  const handleDeletePlan = (planId) => {
    if (window.confirm('Are you sure you want to delete this session plan?')) {
      setSessionPlans((prev) => prev.filter((p) => p.id !== planId));
    }
  };

  const handleSaveTransformation = (data) => {
    if (transToEdit) {
      setTransformations((prev) => prev.map((t) => (t.id === data.id ? data : t)));
    } else {
      setTransformations((prev) => [...prev, data]);
    }
  };

  const handleDeleteTransformation = (transId) => {
    if (window.confirm('Are you sure you want to delete this transformation?')) {
      setTransformations((prev) => prev.filter((t) => t.id !== transId));
    }
  };

  const specList = specializations.split(',').map((s) => s.trim()).filter(Boolean);

  const previewTabs = [
    { id: 'about', label: 'About' },
    { id: 'plans', label: 'Plans', count: sessionPlans.length },
    { id: 'transformations', label: 'Results', count: transformations.length },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        eyebrow="Coaching Profile"
        title="Trainer Profile & Offerings"
        subtitle="Manage your bio, credentials, session fees/packages, and client transformation showcase."
        actions={
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleSave}
            isLoading={isLoading}
            icon={Save}
          >
            Save All Changes
          </Button>
        }
      />

      {error && <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />}
      {saveSuccess && (
        <AlertBanner variant="success" message="Trainer profile saved successfully." />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
        {/* Left 2 Cols: Editor */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSave} className="space-y-6">
            <Card className="space-y-5">
              <h3 className="text-sm font-display font-bold text-dark-text uppercase tracking-wider flex items-center gap-2">
                <User className="w-4 h-4 text-lime" /> Personal Information &amp; Photo
              </h3>

              <div className="p-4 rounded-xl bg-dark-secondary border border-dark-border">
                <ImageUploader
                  value={avatarUrl}
                  onChange={handleAvatarChange}
                  label="Coach Profile Photo"
                  shape="rounded"
                  size="md"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <Input
                  label="Experience (Years)"
                  type="number"
                  min="0"
                  max="50"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  icon={Briefcase}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-dark-muted tracking-wider uppercase">
                  About Me / Coaching Philosophy
                </label>
                <textarea
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-dark-input text-dark-text text-sm rounded-xl border border-dark-border p-3 placeholder:text-dark-muted/60 focus:outline-none focus:border-lime focus:ring-2 focus:ring-lime/25 resize-none leading-relaxed"
                  placeholder="Tell clients about your background, training methodology, and specialties..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Education & Certifications"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  placeholder="e.g. B.S. Exercise Physiology, CSCS"
                  icon={GraduationCap}
                />
                <Input
                  label="Specializations (Comma Separated)"
                  value={specializations}
                  onChange={(e) => setSpecializations(e.target.value)}
                  placeholder="Weight Loss, Muscle Gain, Strength, HIIT"
                  icon={Award}
                />
              </div>
            </Card>

            {/* Session Plans */}
            <Card className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-display font-bold text-dark-text uppercase tracking-wider flex items-center gap-2">
                    <Layers className="w-4 h-4 text-lime" /> Session Plans &amp; Fees ({sessionPlans.length})
                  </h3>
                  <p className="text-xs text-dark-muted mt-0.5">
                    Create coaching packages and session rates shown in your directory card.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  icon={Plus}
                  onClick={() => {
                    setPlanToEdit(null);
                    setIsPlanModalOpen(true);
                  }}
                >
                  Add Session Plan
                </Button>
              </div>

              {sessionPlans.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-dark-border rounded-xl">
                  <p className="text-xs text-dark-muted">No session plans added yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {sessionPlans.map((plan) => (
                    <div
                      key={plan.id}
                      className="p-4 rounded-xl bg-dark-secondary border border-dark-border flex flex-col justify-between space-y-3"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-bold text-dark-text leading-snug">{plan.name}</h4>
                          <Badge variant="lime" size="sm" className="shrink-0">
                            {plan.billingPeriod}
                          </Badge>
                        </div>
                        <div className="mt-2 text-xl font-display font-bold text-lime tabular-nums">
                          {formatCurrencyINR(plan.price)}
                          <span className="text-[11px] text-dark-muted font-normal ml-1">
                            / {plan.billingPeriod}
                          </span>
                        </div>
                        {Array.isArray(plan.features) && plan.features.length > 0 && (
                          <ul className="mt-3 space-y-1.5 border-t border-dark-border pt-2.5">
                            {plan.features.slice(0, 3).map((feat, i) => (
                              <li key={i} className="text-[11px] text-dark-muted flex items-start gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-lime shrink-0 mt-0.5" />
                                <span className="line-clamp-1">{feat}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="flex items-center justify-end gap-1 pt-2 border-t border-dark-border">
                        <button
                          type="button"
                          onClick={() => {
                            setPlanToEdit(plan);
                            setIsPlanModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg text-dark-muted hover:text-dark-text hover:bg-dark-tint"
                          title="Edit Plan"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePlan(plan.id)}
                          className="p-1.5 rounded-lg text-dark-muted hover:text-accent-red hover:bg-accent-redDim"
                          title="Delete Plan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Transformations Showcase */}
            <Card className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-display font-bold text-dark-text uppercase tracking-wider flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-lime" /> Client Transformations ({transformations.length})
                  </h3>
                  <p className="text-xs text-dark-muted mt-0.5">
                    Showcase before/after progress photos and achievements.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  icon={Plus}
                  onClick={() => {
                    setTransToEdit(null);
                    setIsTransModalOpen(true);
                  }}
                >
                  Add Transformation
                </Button>
              </div>

              {transformations.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-dark-border rounded-xl">
                  <p className="text-xs text-dark-muted">No client transformations added yet.</p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {transformations.map((t) => (
                    <div
                      key={t.id}
                      className="p-4 rounded-xl bg-dark-secondary border border-dark-border flex flex-col md:flex-row gap-4 items-start md:items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5 shrink-0">
                        <div className="relative">
                          <img
                            src={resolveAssetUrl(t.beforeImageUrl)}
                            alt="Before"
                            className="w-16 h-20 rounded-xl object-cover border border-dark-border"
                          />
                          <span className="absolute bottom-1 left-1 px-1 rounded bg-black/75 text-[9px] font-bold text-dark-text">
                            Before
                          </span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-lime shrink-0" />
                        <div className="relative">
                          <img
                            src={resolveAssetUrl(t.afterImageUrl)}
                            alt="After"
                            className="w-16 h-20 rounded-xl object-cover border border-lime/45"
                          />
                          <span className="absolute bottom-1 left-1 px-1 rounded bg-lime text-[9px] font-bold text-lime-fg">
                            After
                          </span>
                        </div>
                      </div>

                      <div className="flex-1 overflow-hidden">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-dark-text">{t.clientName}</h4>
                          <Badge variant="lime" size="sm">{t.duration}</Badge>
                        </div>
                        <p className="text-xs font-semibold text-lime mt-1">{t.achievement}</p>
                        {t.story && (
                          <p className="text-[11px] text-dark-muted italic line-clamp-2 mt-1">
                            &ldquo;{t.story}&rdquo;
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0 self-end md:self-center">
                        <button
                          type="button"
                          onClick={() => {
                            setTransToEdit(t);
                            setIsTransModalOpen(true);
                          }}
                          className="p-2 rounded-lg text-dark-muted hover:text-dark-text hover:bg-dark-tint"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTransformation(t.id)}
                          className="p-2 rounded-lg text-dark-muted hover:text-accent-red hover:bg-accent-redDim"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={isLoading}
              icon={Save}
            >
              Save Profile Changes
            </Button>
          </form>
        </div>

        {/* Right Col: Athlete-Facing Live Preview */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-dark-muted uppercase tracking-wider flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-lime" /> Public Profile Preview
            </h3>
            <Badge variant="cyan" size="sm">Athlete View</Badge>
          </div>

          <Card className="space-y-5">
            <div className="flex flex-col items-center text-center">
              <img
                src={
                  resolveAssetUrl(avatarUrl) ||
                  'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=300'
                }
                alt={fullName}
                className="w-24 h-24 rounded-2xl object-cover border border-lime/45 mb-3"
              />
              <h2 className="text-lg font-display font-bold text-dark-text">
                {fullName || 'Trainer Name'}
              </h2>
              <p className="text-xs text-lime font-semibold mt-0.5">Certified Personal Trainer</p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
              <div className="p-2.5 rounded-xl bg-dark-secondary border border-dark-border">
                <span className="text-sm font-bold text-dark-text block">{experienceYears}+</span>
                <span className="text-[10px] text-dark-muted uppercase">Years Exp.</span>
              </div>
              <div className="p-2.5 rounded-xl bg-dark-secondary border border-dark-border">
                <span className="text-sm font-bold text-dark-text block">{sessionPlans.length}</span>
                <span className="text-[10px] text-dark-muted uppercase">Plans</span>
              </div>
              <div className="p-2.5 rounded-xl bg-dark-secondary border border-dark-border">
                <span className="text-sm font-bold text-dark-text block">{transformations.length}</span>
                <span className="text-[10px] text-dark-muted uppercase">Results</span>
              </div>
            </div>

            <Tabs
              items={previewTabs}
              activeTab={previewTab}
              onChange={setPreviewTab}
              size="sm"
            />

            {previewTab === 'about' && (
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-dark-text mb-1 uppercase tracking-wider">About Me</h4>
                  <p className="text-xs text-dark-muted leading-relaxed">
                    {bio || 'Add your coaching philosophy above to share it with prospective athletes.'}
                  </p>
                </div>
                {education && (
                  <div>
                    <h4 className="text-xs font-bold text-dark-text mb-1 uppercase tracking-wider">Credentials</h4>
                    <p className="text-xs text-dark-text/90">{education}</p>
                  </div>
                )}
                <div>
                  <h4 className="text-xs font-bold text-dark-text mb-2 uppercase tracking-wider">Specialties</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {specList.map((spec, i) => (
                      <Badge key={i} variant="lime" size="sm">{spec}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {previewTab === 'plans' && (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {sessionPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="p-3.5 rounded-xl bg-dark-secondary border border-dark-border space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-dark-text truncate">{plan.name}</span>
                      <Badge variant="lime" size="sm">{plan.billingPeriod}</Badge>
                    </div>
                    <div className="text-lg font-display font-bold text-dark-text tabular-nums">
                      {formatCurrencyINR(plan.price)}
                    </div>
                    {Array.isArray(plan.features) && (
                      <ul className="space-y-1">
                        {plan.features.slice(0, 2).map((feat, i) => (
                          <li key={i} className="text-[10px] text-dark-muted flex items-center gap-1.5">
                            <CheckCircle2 className="w-3 h-3 text-lime shrink-0" />
                            <span className="truncate">{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}

            {previewTab === 'transformations' && (
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {transformations.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-xl bg-dark-secondary border border-dark-border space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-dark-text">{t.clientName}</span>
                      <Badge variant="lime" size="sm">{t.duration}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <img src={resolveAssetUrl(t.beforeImageUrl)} alt="Before" className="w-full h-24 rounded-lg object-cover" />
                      <img
                        src={resolveAssetUrl(t.afterImageUrl)}
                        alt="After"
                        className="w-full h-24 rounded-lg object-cover border border-lime/40"
                      />
                    </div>
                    <p className="text-[11px] font-bold text-lime leading-snug">{t.achievement}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <PlanModal
        isOpen={isPlanModalOpen}
        onClose={() => setIsPlanModalOpen(false)}
        onSave={handleSavePlan}
        planToEdit={planToEdit}
      />

      <TransformationModal
        isOpen={isTransModalOpen}
        onClose={() => setIsTransModalOpen(false)}
        onSave={handleSaveTransformation}
        itemToEdit={transToEdit}
      />
    </div>
  );
}
