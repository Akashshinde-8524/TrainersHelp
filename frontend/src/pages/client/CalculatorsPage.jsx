import React, { useState, useEffect } from 'react';
import {
  Scale,
  Flame,
  Zap,
  History,
  User,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Tabs } from '../../components/common/Tabs';
import { BmiCalculator } from '../../components/calculators/BmiCalculator';
import { BmrCalculator } from '../../components/calculators/BmrCalculator';
import { TdeeCalculator } from '../../components/calculators/TdeeCalculator';
import { CalculationHistoryView } from '../../components/calculators/CalculationHistoryView';
import { calculatorApi } from '../../api/calculatorApi';

export function CalculatorsPage() {
  const [activeTab, setActiveTab] = useState('bmi');
  const [profile, setProfile] = useState(null);
  const [passedBmrData, setPassedBmrData] = useState(null);
  const [refreshHistoryCount, setRefreshHistoryCount] = useState(0);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const res = await calculatorApi.getProfile();
      if (res.success && res.data) {
        setProfile(res.data);
      }
    } catch (err) {
      console.error('Failed to load profile for calculators:', err);
    }
  };

  const handleCalculationComplete = () => {
    setRefreshHistoryCount((prev) => prev + 1);
  };

  const handleSelectBmrForTdee = (bmrPayload) => {
    setPassedBmrData(bmrPayload);
    setActiveTab('tdee');
  };

  const tabs = [
    { id: 'bmi', label: 'BMI Calculator', icon: Scale },
    { id: 'bmr', label: 'BMR Calculator', icon: Flame },
    { id: 'tdee', label: 'TDEE Calculator', icon: Zap },
    { id: 'history', label: 'History & Compare', icon: History },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        eyebrow="Metabolic & Health Suite"
        title="Fitness & Body Calculators"
        subtitle="Estimate BMI, Mifflin-St Jeor BMR, and TDEE from profile defaults or temporary inputs—without overwriting your saved profile."
        actions={
          profile && (
            <div className="bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2.5 flex items-center gap-3 shrink-0">
              <div className="w-8 h-8 rounded-lg bg-lime-dim text-lime flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-dark-text flex items-center gap-1.5">
                  <span>{profile.displayName || 'Client'}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-dark-secondary text-dark-muted border border-dark-border">
                    {profile.gender || 'MALE'}
                  </span>
                </div>
                <div className="text-[11px] text-dark-muted flex items-center gap-1.5 tabular-nums">
                  <span>{profile.heightCm || 175} cm</span>
                  <span>·</span>
                  <span>{profile.weightKg || 74} kg</span>
                  <span>·</span>
                  <span>{profile.age || 26} yrs</span>
                </div>
              </div>
            </div>
          )
        }
      />

      {/* Profile Sandbox Banner */}
      <div className="bg-dark-surface border border-dark-border rounded-xl p-3.5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-accent-blueDim text-accent-blue flex items-center justify-center shrink-0">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <p className="text-xs text-dark-muted leading-relaxed">
          <strong className="text-dark-text">Profile Sandbox:</strong> Measurements are prepopulated from your profile. Adjust values temporarily to model changes—saving adds an estimate to history without changing profile biometrics.
        </p>
      </div>

      {/* Navigation Tabs */}
      <Tabs items={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* Active Calculator Workspace */}
      <div>
        {activeTab === 'bmi' && (
          <BmiCalculator
            profile={profile}
            onCalculationComplete={handleCalculationComplete}
          />
        )}

        {activeTab === 'bmr' && (
          <BmrCalculator
            profile={profile}
            onCalculationComplete={handleCalculationComplete}
            onSelectBmrForTdee={handleSelectBmrForTdee}
          />
        )}

        {activeTab === 'tdee' && (
          <TdeeCalculator
            profile={profile}
            initialBmr={passedBmrData}
            onCalculationComplete={handleCalculationComplete}
          />
        )}

        {activeTab === 'history' && (
          <CalculationHistoryView onRefreshHistorySignal={refreshHistoryCount} />
        )}
      </div>
    </div>
  );
}
