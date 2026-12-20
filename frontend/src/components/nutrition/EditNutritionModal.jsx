import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { AlertBanner } from '../common/AlertBanner';
import { nutritionApi } from '../../api/nutritionApi';
import { Flame } from 'lucide-react';

export function EditNutritionModal({
  isOpen,
  onClose,
  plan,
  clientId,
  onSuccess,
}) {
  const [dailyCalories, setDailyCalories] = useState(2400);
  const [proteinGrams, setProteinGrams] = useState(160);
  const [carbsGrams, setCarbsGrams] = useState(250);
  const [fatGrams, setFatGrams] = useState(80);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (plan) {
      setDailyCalories(plan.dailyCalories || 2400);
      setProteinGrams(plan.proteinGrams || 160);
      setCarbsGrams(plan.carbsGrams || 250);
      setFatGrams(plan.fatGrams || 80);
    }
    setError('');
  }, [plan, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const targetClientId = clientId || plan?.clientId;

    try {
      await nutritionApi.updatePlan(targetClientId, {
        dailyCalories: Number(dailyCalories),
        proteinGrams: Number(proteinGrams),
        carbsGrams: Number(carbsGrams),
        fatGrams: Number(fatGrams),
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to update nutrition targets');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Set Client Macro Targets"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <AlertBanner variant="error" message={error} />}

        <Input
          label="Daily Calorie Target (kcal)"
          type="number"
          min="800"
          max="8000"
          value={dailyCalories}
          onChange={(e) => setDailyCalories(e.target.value)}
          required
          icon={Flame}
        />

        <div className="grid grid-cols-3 gap-3">
          <Input
            label="Protein (g)"
            type="number"
            min="20"
            max="400"
            value={proteinGrams}
            onChange={(e) => setProteinGrams(e.target.value)}
            required
          />
          <Input
            label="Carbs (g)"
            type="number"
            min="20"
            max="600"
            value={carbsGrams}
            onChange={(e) => setCarbsGrams(e.target.value)}
            required
          />
          <Input
            label="Fat (g)"
            type="number"
            min="10"
            max="300"
            value={fatGrams}
            onChange={(e) => setFatGrams(e.target.value)}
            required
          />
        </div>

        <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-dark-border">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isLoading}>
            Save Targets
          </Button>
        </div>
      </form>
    </Modal>
  );
}
