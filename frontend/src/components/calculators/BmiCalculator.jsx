import React, { useState, useEffect } from 'react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { AlertBanner } from '../common/AlertBanner';
import { EditableSliderValue } from './EditableSliderValue';
import { calculatorApi } from '../../api/calculatorApi';
import { formatDate, formatTime } from '../../utils/formatters';
import {
  Activity,
  Info,
  Scale,
  Ruler,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

export function BmiCalculator({ profile, onCalculationComplete }) {
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(74);
  const [result, setResult] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [lastCalculatedAt, setLastCalculatedAt] = useState(null);

  useEffect(() => {
    if (profile) {
      if (profile.heightCm) setHeightCm(Number(profile.heightCm));
      if (profile.weightKg) setWeightKg(Number(profile.weightKg));
    }
  }, [profile]);

  useEffect(() => {
    const h = Number(heightCm);
    const w = Number(weightKg);
    if (Number.isFinite(h) && h >= 50 && h <= 270 && Number.isFinite(w) && w >= 20 && w <= 350) {
      setResult(calculateLocal(h, w));
      setLastCalculatedAt(new Date());
    }
  }, [heightCm, weightKg]);

  const calculateLocal = (h, w) => {
    const heightM = h / 100.0;
    const bmiVal = Math.round((w / (heightM * heightM)) * 10) / 10;
    let cat = 'Normal';
    if (bmiVal < 18.5) cat = 'Underweight';
    else if (bmiVal <= 24.9) cat = 'Normal';
    else if (bmiVal <= 29.9) cat = 'Overweight';
    else cat = 'Obesity';

    const minWeight = Math.round(18.5 * (heightM * heightM) * 10) / 10;
    const maxWeight = Math.round(24.9 * (heightM * heightM) * 10) / 10;

    return {
      bmiValue: bmiVal,
      category: cat,
      heightCm: h,
      weightKg: w,
      healthyWeightMinKg: minWeight,
      healthyWeightMaxKg: maxWeight,
      calculatedAt: new Date().toISOString(),
    };
  };

  const handleCalculate = async (saveToHistory = true) => {
    setError('');
    setSavedNotice('');

    const h = Number(heightCm);
    const w = Number(weightKg);
    if (!Number.isFinite(h) || h < 50 || h > 270) {
      setError('Height must be between 50 cm and 270 cm.');
      return;
    }
    if (!Number.isFinite(w) || w < 20 || w > 350) {
      setError('Weight must be between 20 kg and 350 kg.');
      return;
    }

    const localRes = calculateLocal(h, w);
    setResult(localRes);
    setLastCalculatedAt(new Date());

    if (saveToHistory) {
      setIsCalculating(true);
      try {
        const res = await calculatorApi.calculateBmi({ heightCm: h, weightKg: w });
        if (res.success && res.data) {
          setResult(res.data);
          setSavedNotice('BMI calculation saved to history.');
          onCalculationComplete?.();
          setTimeout(() => setSavedNotice(''), 3500);
        }
      } catch (err) {
        console.error('Failed to save calculation to history:', err);
        setError(err?.message || 'Could not save calculation to history.');
      } finally {
        setIsCalculating(false);
      }
    }
  };

  const getCategoryTheme = (cat) => {
    switch (cat) {
      case 'Underweight':
        return {
          badge: 'blue',
          text: 'text-accent-blue',
          border: 'border-accent-blue/35',
          description: 'Below standard adult range. Consider reviewing nutritional intake with your trainer.',
        };
      case 'Normal':
        return {
          badge: 'lime',
          text: 'text-lime',
          border: 'border-lime/35',
          description: 'Within the standard adult BMI healthy weight range (18.5–24.9).',
        };
      case 'Overweight':
        return {
          badge: 'orange',
          text: 'text-accent-orange',
          border: 'border-accent-orange/35',
          description: 'Elevated weight-to-height ratio. Athletic muscle mass can also raise BMI above 25.',
        };
      case 'Obesity':
      default:
        return {
          badge: 'danger',
          text: 'text-accent-red',
          border: 'border-accent-red/35',
          description: 'Markedly elevated mass relative to height. Discuss tailored goals with your coach.',
        };
    }
  };

  const theme = result ? getCategoryTheme(result.category) : getCategoryTheme('Normal');

  const minScale = 14;
  const maxScale = 38;
  const currentBmi = result ? result.bmiValue : 24.2;
  const clampedBmi = Math.min(Math.max(currentBmi, minScale), maxScale);
  const gaugePercent = ((clampedBmi - minScale) / (maxScale - minScale)) * 100;

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-display font-bold text-dark-text flex items-center gap-2">
            <Activity className="w-5 h-5 text-lime" /> Body Mass Index (BMI) Calculator
          </h2>
          <p className="text-xs text-dark-muted mt-0.5 max-w-2xl">
            Evaluates body weight relative to height using standard adult classifications.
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
        {/* Input Controls */}
        <Card className="lg:col-span-5 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-dark-border">
            <span className="text-xs font-semibold text-dark-muted uppercase tracking-wider flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-lime" /> Measurement Inputs
            </span>
            <span className="text-[11px] text-dark-muted">Metric (cm / kg)</span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs gap-2">
              <label htmlFor="bmi-height" className="font-semibold text-dark-text flex items-center gap-1.5">
                <Ruler className="w-3.5 h-3.5 text-lime" /> Height
              </label>
              <EditableSliderValue
                value={heightCm}
                onChange={setHeightCm}
                min={50}
                max={270}
                unit="cm"
                secondaryText={`(${(Number(heightCm) / 100).toFixed(2)} m)`}
                ariaLabel="Height in centimeters"
              />
            </div>
            <input
              id="bmi-height"
              type="range"
              min="120"
              max="220"
              step="0.5"
              value={Math.min(220, Math.max(120, Number(heightCm) || 175))}
              onChange={(e) => setHeightCm(Number(e.target.value))}
              className="w-full accent-lime bg-dark-input h-2 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-dark-muted font-mono">
              <span>120 cm</span>
              <span>170 cm</span>
              <span>220 cm</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs gap-2">
              <label htmlFor="bmi-weight" className="font-semibold text-dark-text flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-lime" /> Weight
              </label>
              <EditableSliderValue
                value={weightKg}
                onChange={setWeightKg}
                min={20}
                max={350}
                unit="kg"
                secondaryText={`(${(Number(weightKg) * 2.20462).toFixed(1)} lbs)`}
                ariaLabel="Weight in kilograms"
              />
            </div>
            <input
              id="bmi-weight"
              type="range"
              min="35"
              max="160"
              step="0.5"
              value={Math.min(160, Math.max(35, Number(weightKg) || 74))}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full accent-lime bg-dark-input h-2 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-dark-muted font-mono">
              <span>35 kg</span>
              <span>90 kg</span>
              <span>160 kg</span>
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
            Calculate &amp; Save Estimate
          </Button>
        </Card>

        {/* Results & Disclaimers */}
        <div className="lg:col-span-7 space-y-4">
          {result && (
            <>
              <Card className={`border ${theme.border} space-y-5`}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] uppercase font-semibold tracking-wider text-dark-muted block mb-1">
                      Estimated Body Mass Index
                    </span>
                    <div className="flex items-baseline gap-3">
                      <h3 className="text-4xl font-display font-bold text-dark-text font-mono tabular-nums">
                        {result.bmiValue.toFixed(1)}
                      </h3>
                      <Badge variant={theme.badge} size="md" className="uppercase">
                        {result.category}
                      </Badge>
                    </div>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-dark-secondary border border-dark-border flex items-center justify-center shrink-0">
                    <Activity className={`w-5 h-5 ${theme.text}`} />
                  </div>
                </div>

                <p className="text-xs text-dark-muted max-w-lg leading-relaxed">{theme.description}</p>

                {/* Visual BMI Spectrum Bar */}
                <div className="pt-4 border-t border-dark-border">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-dark-muted mb-2">
                    <span>Visual BMI Spectrum</span>
                    <span className="font-mono text-dark-text tabular-nums">{result.bmiValue.toFixed(1)} BMI</span>
                  </div>

                  <div className="relative w-full h-3.5 rounded-full overflow-hidden flex bg-dark-secondary">
                    <div className="h-full bg-accent-blue/80" style={{ width: '18.75%' }} title="Underweight (< 18.5)" />
                    <div className="h-full bg-lime" style={{ width: '26.6%' }} title="Normal (18.5 - 24.9)" />
                    <div className="h-full bg-accent-orange" style={{ width: '20.8%' }} title="Overweight (25 - 29.9)" />
                    <div className="h-full bg-accent-red" style={{ width: '33.85%' }} title="Obesity (30+)" />
                  </div>

                  <div className="relative w-full h-5 mt-1">
                    <div
                      className="absolute -top-1 transform -translate-x-1/2 flex flex-col items-center transition-all duration-300"
                      style={{ left: `${Math.min(Math.max(gaugePercent, 2), 98)}%` }}
                    >
                      <span className="text-[10px] font-mono font-bold text-dark-text bg-dark-elevated px-1.5 py-0.5 rounded border border-dark-border">
                        ▲ {result.bmiValue.toFixed(1)}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1 text-[10px] text-center pt-3 border-t border-dark-border font-mono">
                    <div className="text-accent-blue">
                      <span className="block font-bold">Underweight</span>
                      <span className="text-dark-muted">&lt; 18.5</span>
                    </div>
                    <div className="text-lime">
                      <span className="block font-bold">Normal</span>
                      <span className="text-dark-muted">18.5–24.9</span>
                    </div>
                    <div className="text-accent-orange">
                      <span className="block font-bold">Overweight</span>
                      <span className="text-dark-muted">25–29.9</span>
                    </div>
                    <div className="text-accent-red">
                      <span className="block font-bold">Obesity</span>
                      <span className="text-dark-muted">30+</span>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="flex items-center justify-between gap-4 p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-lime-dim text-lime flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-dark-text uppercase tracking-wider">
                      Healthy BMI Weight Range ({heightCm} cm)
                    </h4>
                    <p className="text-[11px] text-dark-muted mt-0.5">
                      Corresponds to BMI 18.5 – 24.9
                    </p>
                  </div>
                </div>
                <div className="text-right tabular-nums shrink-0">
                  <span className="text-base font-bold text-lime font-mono block">
                    {result.healthyWeightMinKg} – {result.healthyWeightMaxKg} kg
                  </span>
                  <span className="text-[10px] text-dark-muted">
                    ({(result.healthyWeightMinKg * 2.20462).toFixed(1)} – {(result.healthyWeightMaxKg * 2.20462).toFixed(1)} lbs)
                  </span>
                </div>
              </Card>

              <div className="space-y-2.5">
                <div className="p-3.5 rounded-xl bg-dark-surface border border-dark-border flex items-start gap-3 text-xs text-dark-muted">
                  <Info className="w-4 h-4 text-lime shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-dark-text block mb-0.5">
                      BMI Does Not Distinguish Muscle from Fat
                    </span>
                    BMI measures total mass relative to height without separating skeletal muscle from adipose tissue.
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-accent-orangeDim border border-accent-orange/25 flex items-start gap-3 text-xs text-dark-text/90">
                  <AlertTriangle className="w-4 h-4 text-accent-orange shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-accent-orange block mb-0.5">
                      Adult Classification Standards
                    </span>
                    Do not apply adult BMI categories to children or teenagers; pediatric percentiles depend on age and sex.
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
