import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { AlertBanner } from '../common/AlertBanner';
import { taskApi } from '../../api/taskApi';
import { Dumbbell, Droplets, Footprints, Moon, Apple, CheckSquare } from 'lucide-react';

const CATEGORIES = [
  { value: 'WORKOUT', label: 'Workout', icon: Dumbbell },
  { value: 'WATER', label: 'Water', icon: Droplets },
  { value: 'STEPS', label: 'Steps', icon: Footprints },
  { value: 'SLEEP', label: 'Sleep', icon: Moon },
  { value: 'NUTRITION', label: 'Nutrition', icon: Apple },
  { value: 'HABIT', label: 'Habit', icon: CheckSquare },
];

const DAYS_OF_WEEK = [
  { id: 'MONDAY', label: 'Mon' },
  { id: 'TUESDAY', label: 'Tue' },
  { id: 'WEDNESDAY', label: 'Wed' },
  { id: 'THURSDAY', label: 'Thu' },
  { id: 'FRIDAY', label: 'Fri' },
  { id: 'SATURDAY', label: 'Sat' },
  { id: 'SUNDAY', label: 'Sun' },
];

export function TaskCreateEditModal({
  isOpen,
  onClose,
  clientId,
  taskToEdit,
  onSuccess,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('HABIT');
  const [frequency, setFrequency] = useState('DAILY');
  const [selectedDays, setSelectedDays] = useState([
    'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY',
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title || '');
      setDescription(taskToEdit.description || '');
      setCategory(taskToEdit.category || 'HABIT');
      setFrequency(taskToEdit.frequency || 'DAILY');
      if (taskToEdit.applicableDays) {
        setSelectedDays(taskToEdit.applicableDays.split(',').map((d) => d.trim().toUpperCase()));
      }
    } else {
      setTitle('');
      setDescription('');
      setCategory('HABIT');
      setFrequency('DAILY');
      setSelectedDays(['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']);
    }
    setError('');
  }, [taskToEdit, isOpen]);

  const toggleDay = (dayId) => {
    if (selectedDays.includes(dayId)) {
      if (selectedDays.length === 1) return;
      setSelectedDays(selectedDays.filter((d) => d !== dayId));
    } else {
      setSelectedDays([...selectedDays, dayId]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    setIsLoading(true);
    setError('');

    const payload = {
      title: title.trim(),
      description: description.trim(),
      category,
      frequency,
      applicableDays:
        frequency === 'DAILY'
          ? 'MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY,SATURDAY,SUNDAY'
          : selectedDays.join(','),
    };

    try {
      if (taskToEdit) {
        await taskApi.updateTask(taskToEdit.id, payload);
      } else {
        await taskApi.createTask(clientId, payload);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save task');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={taskToEdit ? 'Edit Assigned Task' : 'Assign New Task or Habit'}
      subtitle="Preserves existing category and weekday scheduling rules."
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <AlertBanner variant="error" message={error} />}

        <Input
          label="Task / Habit Title"
          placeholder="e.g. Drink 3 Litres of Water"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-dark-muted tracking-wider uppercase">
            Description / Instructions
          </label>
          <textarea
            rows={4}
            placeholder="e.g. Duration: 45 mins. 4 sets x 12 reps bench press, dumbbell flyes. Rest 60s..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-dark-input text-dark-text text-sm rounded-xl border border-dark-border p-3 placeholder:text-dark-muted/60 focus:outline-none focus:border-lime focus:ring-2 focus:ring-lime/25 resize-y max-h-48 overflow-y-auto leading-relaxed"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-dark-muted tracking-wider uppercase">
            Category
          </label>
          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = category === cat.value;
              return (
                <button
                  type="button"
                  key={cat.value}
                  onClick={() => setCategory(cat.value)}
                  className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'bg-lime text-lime-fg border-lime font-bold'
                      : 'bg-dark-secondary border-dark-border text-dark-muted hover:text-dark-text hover:border-lime/40'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-dark-muted tracking-wider uppercase">
            Frequency
          </label>
          <div className="p-1 rounded-xl bg-dark-input border border-dark-border grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => setFrequency('DAILY')}
              className={`py-2 rounded-lg text-xs font-bold transition-colors ${
                frequency === 'DAILY'
                  ? 'bg-lime text-lime-fg'
                  : 'text-dark-muted hover:text-dark-text'
              }`}
            >
              Every Day
            </button>
            <button
              type="button"
              onClick={() => setFrequency('SPECIFIC_DAYS')}
              className={`py-2 rounded-lg text-xs font-bold transition-colors ${
                frequency === 'SPECIFIC_DAYS'
                  ? 'bg-lime text-lime-fg'
                  : 'text-dark-muted hover:text-dark-text'
              }`}
            >
              Specific Days
            </button>
          </div>
        </div>

        {frequency === 'SPECIFIC_DAYS' && (
          <div className="space-y-2 animate-fade-in">
            <label className="block text-xs font-semibold text-dark-muted tracking-wider uppercase">
              Select Applicable Days
            </label>
            <div className="flex items-center justify-between gap-1.5 bg-dark-input p-2 rounded-xl border border-dark-border">
              {DAYS_OF_WEEK.map((day) => {
                const active = selectedDays.includes(day.id);
                return (
                  <button
                    type="button"
                    key={day.id}
                    onClick={() => toggleDay(day.id)}
                    className={`w-10 h-9 rounded-lg text-xs font-bold transition-colors ${
                      active
                        ? 'bg-lime text-lime-fg'
                        : 'bg-dark-secondary text-dark-muted hover:text-dark-text'
                    }`}
                  >
                    {day.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-dark-border">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isLoading}>
            {taskToEdit ? 'Save Changes' : 'Assign Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
