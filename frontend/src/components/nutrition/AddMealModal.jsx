import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { AlertBanner } from '../common/AlertBanner';
import { Flame } from 'lucide-react';

const MEAL_SLOTS = [
  { value: 'BREAKFAST', label: 'Breakfast' },
  { value: 'LUNCH', label: 'Lunch' },
  { value: 'DINNER', label: 'Dinner' },
  { value: 'SNACK', label: 'Snack / Post-Workout' },
];

export function AddMealModal({ isOpen, onClose, onAddMeal }) {
  const [mealType, setMealType] = useState('SNACK');
  const [name, setName] = useState('');
  const [calories, setCalories] = useState(300);
  const [proteinGrams, setProteinGrams] = useState(20);
  const [carbsGrams, setCarbsGrams] = useState(30);
  const [fatGrams, setFatGrams] = useState(10);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    setError('');
    try {
      await onAddMeal({
        mealType,
        name: name.trim(),
        calories: Number(calories) || 0,
        proteinGrams: Number(proteinGrams) || 0,
        carbsGrams: Number(carbsGrams) || 0,
        fatGrams: Number(fatGrams) || 0,
        imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300',
      });
      onClose();
      setName('');
      setCalories(300);
    } catch (err) {
      console.error('Failed to add meal:', err);
      setError(err?.message || 'Failed to log meal.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Log a Meal or Snack" maxWidth="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <AlertBanner variant="error" message={error} />}

        <Select
          label="Meal Slot"
          value={mealType}
          options={MEAL_SLOTS}
          onChange={(e) => setMealType(e.target.value)}
        />

        <Input
          label="Meal / Food Name"
          placeholder="e.g. Protein Shake & Banana, Greek Yogurt"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Calories (kcal)"
            type="number"
            min="0"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            required
            icon={Flame}
          />
          <Input
            label="Protein (g)"
            type="number"
            min="0"
            value={proteinGrams}
            onChange={(e) => setProteinGrams(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Carbohydrates (g)"
            type="number"
            min="0"
            value={carbsGrams}
            onChange={(e) => setCarbsGrams(e.target.value)}
          />
          <Input
            label="Fats (g)"
            type="number"
            min="0"
            value={fatGrams}
            onChange={(e) => setFatGrams(e.target.value)}
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-dark-border">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            Add Meal
          </Button>
        </div>
      </form>
    </Modal>
  );
}
