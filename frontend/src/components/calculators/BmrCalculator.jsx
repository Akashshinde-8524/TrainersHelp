import React, { useState, useEffect } from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { AlertBanner } from '../common/AlertBanner';
import { EditableSliderValue } from './EditableSliderValue';
import { calculatorApi } from '../../api/calculatorApi';
import { formatDate, formatTime } from '../../utils/formatters';
import {
  Flame,
  Scale,
  Ruler,
  Calendar,
  Sparkles,
  HeartPulse,
  ArrowRight,
  UserCheck,
} from 'lucide-react';

export function BmrCalculator({ profile, onCalculationComplete, onSelectBmrForTdee }) {
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(74);
  const [age, setAge] = useState(28);
  const [gender, setGender] = useState('MALE');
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

  useEffect(() => {
    const h = Number(heightCm);
    const w = Number(weightKg);
    const a = Number(age);
    if (
      Number.isFinite(h) && h >= 50 && h <= 270 &&
      Number.isFinite(w) && w >= 20 && w <= 350 &&
      Number.isFinite(a) && a >= 10 && a <= 120
    ) {
      setResult(calculateLocal(h, w, a, gender));
      setLastCalculatedAt(new Date());
    }
  }, [heightCm, weightKg, age, gender]);

  const calculateLocal = (h, w, a, g) => {
    const isMale = g !== 'FEMALE';
    let bmrVal = 10.0 * w + 6.25 * h - 5.0 * a;
    bmrVal += isMale ? 5.0 : -161.0;

    const bmrRounded = Math.round(bmrVal * 10) / 10;
    const caloriesAtRest = Math.round(bmrRounded);

    return {
      bmrValue: bmrRounded,
      caloriesAtRest,
      heightCm: h,
      weightKg: w,
      age: a,
      gender: g,
      formulaUsed: 'Mifflin-St Jeor',
      calculatedAt: new Date().toISOString(),
    };
  };

  const handleCalculate = async (saveToHistory = true) => {
    setError('');
    setSavedNotice('');

    const h = Number(heightCm);
    const w = Number(weightKg);
    const a = Number(age);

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

    const localRes = calculateLocal(h, w, a, gender);
    setResult(localRes);
    setLastCalculatedAt(new Date());

    if (saveToHistory) {
      setIsCalculating(true);
      try {
        const res = await calculatorApi.calculateBmr({
          heightCm: h,
          weightKg: w,
          age: a,
          gender,
        });
        if (res.success && res.data) {
          setResult(res.data);
          setSavedNotice('BMR calculation saved to history.');
          onCalculationComplete?.();
          setTimeout(() => setSavedNotice(''), 3500);
        }
      } catch (err) {
        console.error('Failed to save BMR calculation:', err);
        setError(err?.message || 'Could not save BMR calculation.');
      } finally {
        setIsCalculating(false);
      }
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-display font-bold text-dark-text flex items-center gap-2">
            <Flame className="w-5 h-5 text-lime" /> Basal Metabolic Rate (BMR) Calculator
          </h2>
          <p className="text-xs text-dark-muted mt-0.5 max-w-2xl">
            Uses the <strong>Mifflin-St Jeor</strong> equation to estimate daily calories burned at complete rest.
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
        <Card className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-dark-border">
            <span className="text-xs font-semibold text-dark-muted uppercase tracking-wider flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-lime" /> Biometric Inputs
            </span>
            <span className="text-[10px] font-mono text-lime bg-lime-dim px-2 py-0.5 rounded-full border border-lime/25">
              Mifflin-St Jeor
            </span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-dark-text block">Biological Sex</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setGender('MALE')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-colors ${
                  gender === 'MALE'
                    ? 'bg-lime text-lime-fg border-lime'
                    : 'bg-dark-input border-dark-border text-dark-muted hover:text-dark-text'
                }`}
              >
                Male (+5)
              </button>
              <button
                type="button"
                onClick={() => setGender('FEMALE')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-colors ${
                  gender === 'FEMALE'
                    ? 'bg-lime text-lime-fg border-lime'
                    : 'bg-dark-input border-dark-border text-dark-muted hover:text-dark-text'
                }`}
              >
                Female (-161)
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs gap-2">
              <label htmlFor="bmr-age" className="font-semibold text-dark-text flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-lime" /> Age
              </label>
              <EditableSliderValue
                value={age}
                onChange={setAge}
                min={10}
                max={120}
                integerOnly
                widthClass="w-14"
                unit="years"
                ariaLabel="Age in years"
              />
            </div>
            <input
              id="bmr-age"
              type="range"
              min="14"
              max="90"
              value={Math.min(90, Math.max(14, Number(age) || 28))}
              onChange={(e) => setAge(Number(e.target.value))}
              className="w-full accent-lime bg-dark-input h-2 rounded-lg cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs gap-2">
              <label htmlFor="bmr-height" className="font-semibold text-dark-text flex items-center gap-1.5">
                <Ruler className="w-3.5 h-3.5 text-lime" /> Height
              </label>
              <EditableSliderValue
                value={heightCm}
                onChange={setHeightCm}
                min={50}
                max={270}
                unit="cm"
                ariaLabel="Height in centimeters"
              />
            </div>
            <input
              id="bmr-height"
              type="range"
              min="120"
              max="220"
              step="0.5"
              value={Math.min(220, Math.max(120, Number(heightCm) || 175))}
              onChange={(e) => setHeightCm(Number(e.target.value))}
              className="w-full accent-lime bg-dark-input h-2 rounded-lg cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs gap-2">
              <label htmlFor="bmr-weight" className="font-semibold text-dark-text flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-lime" /> Weight
              </label>
              <EditableSliderValue
                value={weightKg}
                onChange={setWeightKg}
                min={20}
                max={350}
                unit="kg"
                ariaLabel="Weight in kilograms"
              />
            </div>
            <input
              id="bmr-weight"
              type="range"
              min="35"
              max="160"
              step="0.5"
              value={Math.min(160, Math.max(35, Number(weightKg) || 74))}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full accent-lime bg-dark-input h-2 rounded-lg cursor-pointer"
            />
          </div>

          <Button
            variant="primary"
            size="md"
            className="w-full"
            icon={Sparkles}
            isLoading={isCalculating}
            onClick={() => handleCalculate(true)}
          >
            Calculate &amp; Save BMR
          </Button>
        </Card>

        <div className="lg:col-span-7 space-y-4">
          {result && (
            <>
              <Card className="border-lime/35 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] uppercase font-semibold tracking-wider text-dark-muted block mb-1">
                      Estimated Basal Metabolic Rate
                    </span>
                    <div className="flex items-baseline gap-2">
                      <h3 className="text-4xl font-display font-bold text-dark-text font-mono tabular-nums">
                        {result.caloriesAtRest.toLocaleString()}
                      </h3>
                      <span className="text-sm font-bold text-lime">kcal / day</span>
                    </div>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-lime text-lime-fg flex items-center justify-center shrink-0">
                    <Flame className="w-5 h-5" />
                  </div>
                </div>

                <p className="text-xs text-dark-muted leading-relaxed">
                  Approximate calories burned per 24 hours at rest sustaining vital organ and cellular function.
                </p>

                <div className="pt-4 border-t border-dark-border">
                  <span className="text-[10px] uppercase font-semibold text-dark-muted block mb-2 tracking-wider">
                    Inputs Used
                  </span>
                  <div className="flex flex-wrap gap-2 text-xs tabular-nums">
                    <span className="px-3 py-1 rounded-lg bg-dark-secondary border border-dark-border font-mono text-dark-text">
                      Weight: <strong className="text-lime">{result.weightKg} kg</strong>
                    </span>
                    <span className="px-3 py-1 rounded-lg bg-dark-secondary border border-dark-border font-mono text-dark-text">
                      Height: <strong className="text-lime">{result.heightCm} cm</strong>
                    </span>
                    <span className="px-3 py-1 rounded-lg bg-dark-secondary border border-dark-border font-mono text-dark-text">
                      Age: <strong className="text-lime">{result.age} yrs</strong>
                    </span>
                    <span className="px-3 py-1 rounded-lg bg-dark-secondary border border-dark-border font-mono text-dark-text">
                      Sex: <strong className="text-lime">{result.gender}</strong>
                    </span>
                  </div>
                </div>
              </Card>

              <Card className="space-y-3">
                <h4 className="text-xs font-bold text-dark-text uppercase tracking-wider flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-lime" /> Resting Energy Share by Organ
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs tabular-nums">
                  {[
                    { pct: '~20%', label: 'Brain' },
                    { pct: '~21%', label: 'Liver' },
                    { pct: '~22%', label: 'Muscles' },
                    { pct: '~9%', label: 'Heart' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="p-2.5 rounded-xl bg-dark-secondary border border-dark-border text-center"
                    >
                      <span className="text-lime font-bold block text-sm">{item.pct}</span>
                      <span className="text-[10px] text-dark-muted uppercase font-semibold">{item.label}</span>
                    </div>
                  ))}
                </div>
              </Card>

              {onSelectBmrForTdee && (
                <Card className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h5 className="text-xs font-bold text-dark-text">Next Step: Estimate TDEE</h5>
                    <p className="text-[11px] text-dark-muted">
                      Carry your inputs and {result.caloriesAtRest} kcal BMR directly into the TDEE calculator.
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    icon={ArrowRight}
                    iconPosition="right"
                    onClick={() =>
                      onSelectBmrForTdee({
                        bmr: result.caloriesAtRest,
                        heightCm,
                        weightKg,
                        age,
                        gender,
                      })
                    }
                  >
                    Calculate TDEE
                  </Button>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
