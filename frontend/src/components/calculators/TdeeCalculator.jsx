import React, { useState, useEffect } from 'react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Select } from '../common/Select';
import { AlertBanner } from '../common/AlertBanner';
import { calculatorApi } from '../../api/calculatorApi';
import { formatDate, formatTime } from '../../utils/formatters';
import {
  Zap,
  Scale,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

const ACTIVITY_LEVELS = [
  {
    id: 'SEDENTARY',
    multiplier: 1.2,
    name: 'Sedentary',
    tag: '1.200x',
    description: 'Little or no exercise, desk job, predominantly sitting.',
  },
  {
    id: 'LIGHT',
    multiplier: 1.375,
    name: 'Lightly Active',
    tag: '1.375x',
    description: 'Light exercise or sports 1–3 days per week.',
  },
  {
    id: 'MODERATE',
    multiplier: 1.55,
    name: 'Moderately Active',
    tag: '1.550x',
    description: 'Moderate exercise or sports 3–5 days per week.',
  },
  {
    id: 'VERY_ACTIVE',
    multiplier: 1.725,
    name: 'Very Active',
    tag: '1.725x',
    description: 'Hard exercise, heavy lifting, or sports 6–7 days per week.',
  },
  {
    id: 'EXTRA_ACTIVE',
    multiplier: 1.9,
    name: 'Extra Active',
    tag: '1.900x',
    description: 'Very intense training twice daily or physically demanding manual work.',
  },
];

export function TdeeCalculator({ profile, initialBmr, onCalculationComplete }) {
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(74);
  const [age, setAge] = useState(28);
  const [gender, setGender] = useState('MALE');
  const [selectedActivity, setSelectedActivity] = useState('MODERATE');
  const [selectedGoal, setSelectedGoal] = useState('MAINTAIN');
  const [result, setResult] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [lastCalculatedAt, setLastCalculatedAt] = useState(null);

  useEffect(() => {
    if (profile) {
      if (profile.heightCm) setHeightCm(Number(profile.heightCm));
      if (profile.weightKg) setWeightKg(Number(profile.weightKg));
      if (profile.age) setAge(Number(profile.age));
      if (profile.gender) setGender(profile.gender.toUpperCase());
    }
  }, [profile]);

  // Apply BMR payload when forwarded from BmrCalculator
  useEffect(() => {
    if (initialBmr && typeof initialBmr === 'object') {
      if (initialBmr.heightCm) setHeightCm(Number(initialBmr.heightCm));
      if (initialBmr.weightKg) setWeightKg(Number(initialBmr.weightKg));
      if (initialBmr.age) setAge(Number(initialBmr.age));
      if (initialBmr.gender) setGender(initialBmr.gender.toUpperCase());
    }
  }, [initialBmr]);

  useEffect(() => {
    handleCalculate(false);
  }, [profile, initialBmr, selectedActivity, heightCm, weightKg, age, gender]);

  const calculateLocal = (h, w, a, g, actId) => {
    const isMale = g !== 'FEMALE';
    let bmrVal = 10.0 * w + 6.25 * h - 5.0 * a + (isMale ? 5.0 : -161.0);
    if (typeof initialBmr === 'number' && initialBmr > 0) {
      bmrVal = initialBmr;
    }
    const bmr = Math.round(bmrVal * 10) / 10;

    const actObj = ACTIVITY_LEVELS.find((al) => al.id === actId) || ACTIVITY_LEVELS[2];
    const mult = actObj.multiplier;
    const tdeeVal = Math.round(bmr * mult * 10) / 10;
    const maintenance = Math.round(tdeeVal);

    return {
      bmrValue: bmr,
      activityLevel: actObj.name,
      activityMultiplier: mult,
      tdeeValue: tdeeVal,
      maintenanceCalories: maintenance,
      mildLossCalories: Math.max(1200, maintenance - 250),
      moderateLossCalories: Math.max(1200, maintenance - 500),
      mildGainCalories: maintenance + 250,
      moderateGainCalories: maintenance + 500,
      calculatedAt: new Date().toISOString(),
      safetyNotice:
        'Targets are kept within moderate daily calorie deltas and do not automatically prescribe aggressive deficits.',
    };
  };

  const handleCalculate = async (saveToHistory = true) => {
    setError('');
    setSavedNotice('');

    const h = Number(heightCm);
    const w = Number(weightKg);
    const a = Number(age);

    if (saveToHistory) {
      if (!Number.isFinite(h) || h < 50 || h > 270) {
        setError('Height must be between 50 cm and 270 cm.');
        return;
      }
      if (!Number.isFinite(w) || w < 20 || w > 350) {
        setError('Weight must be between 20 kg and 350 kg.');
        return;
      }
      if (!Number.isFinite(a) || a < 10 || a > 120) {
        setError('Age must be between 10 and 120 years.');
        return;
      }
    }

    const localRes = calculateLocal(h, w, a, gender, selectedActivity);
    setResult(localRes);
    setLastCalculatedAt(new Date());

    if (saveToHistory) {
      setIsCalculating(true);
      try {
        const res = await calculatorApi.calculateTdee({
          heightCm: h,
          weightKg: w,
          age: a,
          gender,
          activityLevel: selectedActivity,
        });
        if (res.success && res.data) {
          setResult(res.data);
          setSavedNotice('TDEE calculation saved to history.');
          onCalculationComplete?.();
          setTimeout(() => setSavedNotice(''), 3500);
        }
      } catch (err) {
        console.error('Failed to save TDEE calculation:', err);
        setError(err?.message || 'Could not save TDEE calculation.');
      } finally {
        setIsCalculating(false);
      }
    }
  };

  const activeLevelObj =
    ACTIVITY_LEVELS.find((al) => al.id === selectedActivity) || ACTIVITY_LEVELS[2];

  const getTargetCalories = () => {
    if (!result) return 2500;
    switch (selectedGoal) {
      case 'MILD_LOSS':
        return result.mildLossCalories;
      case 'MODERATE_LOSS':
        return result.moderateLossCalories;
      case 'MILD_GAIN':
        return result.mildGainCalories;
      case 'MODERATE_GAIN':
        return result.moderateGainCalories;
      case 'MAINTAIN':
      default:
        return result.maintenanceCalories;
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-display font-bold text-dark-text flex items-center gap-2">
            <Zap className="w-5 h-5 text-lime" /> Total Daily Energy Expenditure (TDEE)
          </h2>
          <p className="text-xs text-dark-muted mt-0.5 max-w-2xl">
            Multiplies your Mifflin-St Jeor BMR by physical activity level to estimate daily maintenance calories.
          </p>
        </div>

        {lastCalculatedAt && (
          <div className="text-left md:text-right shrink-0">
            <span className="text-[10px] text-dark-muted uppercase font-semibold block">
              Calculated on
            </span>
            <span className="text-xs font-mono text-lime font-semibold">
              {formatDate(lastCalculatedAt.toISOString())} at {formatTime(lastCalculatedAt.toISOString())}
            </span>
          </div>
        )}
      </div>

      {error && <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />}
      {savedNotice && <AlertBanner variant="success" message={savedNotice} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Activity Level & Temporary Biometric Controls */}
        <Card className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-dark-border">
            <span className="text-xs font-semibold text-dark-muted uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-lime" /> Physical Activity Level
            </span>
            <Badge variant="lime" size="sm" className="font-mono">
              {activeLevelObj.tag}
            </Badge>
          </div>

          <div className="space-y-2">
            {ACTIVITY_LEVELS.map((level) => {
              const isSelected = selectedActivity === level.id;
              return (
                <button
                  type="button"
                  key={level.id}
                  onClick={() => setSelectedActivity(level.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-lime-dim border-lime/45'
                      : 'bg-dark-secondary border-dark-border hover:border-lime/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${isSelected ? 'text-lime' : 'text-dark-text'}`}>
                      {level.name}
                    </span>
                    <span className="font-mono text-[11px] text-dark-muted tabular-nums">
                      {level.multiplier.toFixed(3)}x
                    </span>
                  </div>
                  <p className="text-[11px] text-dark-muted mt-0.5 leading-snug">
                    {level.description}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-dark-border space-y-3">
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="text-[10px] uppercase font-semibold text-dark-muted block mb-1">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  min="20"
                  max="350"
                  step="0.5"
                  value={weightKg}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => setWeightKg(e.target.value === '' ? '' : Number(e.target.value))}
                  onBlur={() => {
                    const v = Number(weightKg);
                    setWeightKg(!Number.isFinite(v) || v < 20 ? 74 : Math.min(350, v));
                  }}
                  className="w-full bg-dark-input text-dark-text text-xs font-mono font-bold rounded-xl border border-dark-border p-2 focus:outline-none focus:border-lime"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-semibold text-dark-muted block mb-1">
                  Height (cm)
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  min="50"
                  max="270"
                  step="0.5"
                  value={heightCm}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => setHeightCm(e.target.value === '' ? '' : Number(e.target.value))}
                  onBlur={() => {
                    const v = Number(heightCm);
                    setHeightCm(!Number.isFinite(v) || v < 50 ? 175 : Math.min(270, v));
                  }}
                  className="w-full bg-dark-input text-dark-text text-xs font-mono font-bold rounded-xl border border-dark-border p-2 focus:outline-none focus:border-lime"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="text-[10px] uppercase font-semibold text-dark-muted block mb-1">
                  Age (years)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="10"
                  max="120"
                  value={age}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => setAge(e.target.value === '' ? '' : Number(e.target.value))}
                  onBlur={() => {
                    const v = Number(age);
                    setAge(!Number.isFinite(v) || v < 10 ? 28 : Math.min(120, Math.round(v)));
                  }}
                  className="w-full bg-dark-input text-dark-text text-xs font-mono font-bold rounded-xl border border-dark-border p-2 focus:outline-none focus:border-lime"
                />
              </div>

              <Select
                label="Biological Sex"
                value={gender}
                options={[
                  { value: 'MALE', label: 'Male (+5)' },
                  { value: 'FEMALE', label: 'Female (-161)' },
                ]}
                onChange={(e) => setGender(e.target.value)}
              />
            </div>
          </div>

          <Button
            variant="primary"
            size="md"
            className="w-full"
            icon={Sparkles}
            isLoading={isCalculating}
            onClick={() => handleCalculate(true)}
          >
            Calculate &amp; Save TDEE
          </Button>
        </Card>

        {/* Right: Results & Sustainable Targets */}
        <div className="lg:col-span-7 space-y-4">
          {result && (
            <>
              <Card className="border-lime/35 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] uppercase font-semibold tracking-wider text-dark-muted block mb-1">
                      Estimated Maintenance Calories (TDEE)
                    </span>
                    <div className="flex items-baseline gap-2">
                      <h3 className="text-4xl font-display font-bold text-dark-text font-mono tabular-nums">
                        {result.maintenanceCalories.toLocaleString()}
                      </h3>
                      <span className="text-sm font-bold text-lime">kcal / day</span>
                    </div>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-lime text-lime-fg flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5" />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-4 border-t border-dark-border text-xs tabular-nums">
                  <div className="p-2.5 rounded-xl bg-dark-secondary border border-dark-border">
                    <span className="text-[10px] text-dark-muted uppercase font-semibold block">Basal BMR</span>
                    <span className="font-mono text-sm font-bold text-dark-text">
                      {Math.round(result.bmrValue)} kcal
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-dark-secondary border border-dark-border">
                    <span className="text-[10px] text-dark-muted uppercase font-semibold block">Multiplier</span>
                    <span className="font-mono text-sm font-bold text-lime">
                      {result.activityMultiplier.toFixed(3)}x
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-dark-secondary border border-dark-border col-span-2 sm:col-span-1">
                    <span className="text-[10px] text-dark-muted uppercase font-semibold block">Activity Level</span>
                    <span className="text-xs font-semibold text-dark-text truncate block">
                      {result.activityLevel}
                    </span>
                  </div>
                </div>
              </Card>

              <Card className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-dark-text uppercase tracking-wider flex items-center gap-2">
                    <Scale className="w-4 h-4 text-lime" /> Configurable Goal Targets
                  </h4>
                  <span className="text-[11px] text-dark-muted">Tap to preview goal delta</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 font-mono text-xs tabular-nums">
                  {[
                    {
                      id: 'MODERATE_LOSS',
                      label: 'Standard Loss',
                      cal: result.moderateLossCalories,
                      delta: '-500 kcal/d',
                      tone: 'text-accent-orange border-accent-orange/45 bg-accent-orangeDim',
                    },
                    {
                      id: 'MILD_LOSS',
                      label: 'Mild Loss',
                      cal: result.mildLossCalories,
                      delta: '-250 kcal/d',
                      tone: 'text-accent-blue border-accent-blue/45 bg-accent-blueDim',
                    },
                    {
                      id: 'MAINTAIN',
                      label: 'Maintenance',
                      cal: result.maintenanceCalories,
                      delta: '0 kcal/d',
                      tone: 'text-lime border-lime bg-lime-dim',
                    },
                    {
                      id: 'MILD_GAIN',
                      label: 'Lean Bulk',
                      cal: result.mildGainCalories,
                      delta: '+250 kcal/d',
                      tone: 'text-accent-purple border-accent-purple/45 bg-accent-purpleDim',
                    },
                    {
                      id: 'MODERATE_GAIN',
                      label: 'Muscle Mass',
                      cal: result.moderateGainCalories,
                      delta: '+500 kcal/d',
                      tone: 'text-accent-cyan border-accent-cyan/45 bg-accent-cyanDim',
                    },
                  ].map((option) => {
                    const active = selectedGoal === option.id;
                    return (
                      <button
                        type="button"
                        key={option.id}
                        onClick={() => setSelectedGoal(option.id)}
                        className={`p-3 rounded-xl border text-center transition-colors ${
                          active
                            ? option.tone
                            : 'bg-dark-secondary border-dark-border hover:border-lime/40 text-dark-muted'
                        }`}
                      >
                        <span className="text-[10px] uppercase font-bold block">{option.label}</span>
                        <span className="text-base font-bold text-dark-text block mt-1">{option.cal}</span>
                        <span className="text-[10px] text-dark-muted block">{option.delta}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="p-3.5 rounded-xl bg-dark-secondary border border-dark-border flex items-center justify-between text-xs tabular-nums">
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-dark-muted block">
                      Selected Target
                    </span>
                    <span className="text-dark-text font-bold">
                      {selectedGoal.replace('_', ' ')}: {getTargetCalories()} kcal / day
                    </span>
                  </div>
                  <span className="font-mono text-lime font-bold">
                    {getTargetCalories() - result.maintenanceCalories > 0 ? '+' : ''}
                    {getTargetCalories() - result.maintenanceCalories} kcal delta
                  </span>
                </div>
              </Card>

              <div className="p-3.5 rounded-xl bg-dark-surface border border-dark-border flex items-start gap-3 text-xs text-dark-muted">
                <ShieldCheck className="w-4 h-4 text-lime shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-dark-text block mb-0.5">
                    Sustainable Energy Standards
                  </span>
                  {result.safetyNotice}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
