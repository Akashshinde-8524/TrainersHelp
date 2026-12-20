import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Plus, Trash2 } from 'lucide-react';

const BILLING_OPTIONS = [
  { value: 'Per Session', label: 'Per Session' },
  { value: 'Per Month', label: 'Per Month' },
  { value: '3 Months', label: '3 Months / Quarter' },
  { value: '6 Months', label: '6 Months' },
  { value: 'Per Week', label: 'Per Week' },
  { value: 'One-Time', label: 'One-Time Fee' },
];

export function PlanModal({ isOpen, onClose, onSave, planToEdit }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState(1000);
  const [billingPeriod, setBillingPeriod] = useState('Per Month');
  const [features, setFeatures] = useState(['']);

  useEffect(() => {
    if (planToEdit) {
      setName(planToEdit.name || '');
      setPrice(planToEdit.price || 1000);
      setBillingPeriod(planToEdit.billingPeriod || 'Per Month');
      setFeatures(
        Array.isArray(planToEdit.features) && planToEdit.features.length > 0
          ? planToEdit.features
          : ['']
      );
    } else {
      setName('');
      setPrice(1000);
      setBillingPeriod('Per Month');
      setFeatures(['Personalized workout programming', 'Daily habit & nutrition tracking']);
    }
  }, [planToEdit, isOpen]);

  const handleAddFeature = () => {
    setFeatures([...features, '']);
  };

  const handleFeatureChange = (index, val) => {
    const updated = [...features];
    updated[index] = val;
    setFeatures(updated);
  };

  const handleRemoveFeature = (index) => {
    if (features.length <= 1) {
      setFeatures(['']);
    } else {
      setFeatures(features.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const filteredFeatures = features.map((f) => f.trim()).filter(Boolean);

    const planData = {
      id: planToEdit?.id || 'plan_' + Date.now(),
      name: name.trim(),
      price: Number(price) || 0,
      billingPeriod,
      features: filteredFeatures.length > 0 ? filteredFeatures : ['Personalized coaching'],
    };

    onSave(planData);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={planToEdit ? 'Edit Session Plan' : 'Add Session Plan'}
      subtitle="Define package pricing and client coaching deliverables."
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Plan Name"
          placeholder="e.g. 12-Week Transformation Pro"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Plan Price (₹)"
            type="number"
            min="0"
            step="50"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />

          <Select
            label="Billing / Duration"
            value={billingPeriod}
            options={BILLING_OPTIONS}
            onChange={(e) => setBillingPeriod(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-dark-muted tracking-wider uppercase">
              Plan Features &amp; Deliverables
            </label>
            <button
              type="button"
              onClick={handleAddFeature}
              className="inline-flex items-center gap-1 text-xs text-lime hover:underline font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Feature</span>
            </button>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {features.map((feat, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={feat}
                  onChange={(e) => handleFeatureChange(idx, e.target.value)}
                  placeholder={`Feature #${idx + 1} (e.g. 60-min personal session)`}
                  className="flex-1 bg-dark-input text-dark-text text-xs rounded-xl border border-dark-border px-3 py-2 outline-none focus:border-lime"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveFeature(idx)}
                  className="p-2 rounded-lg text-dark-muted hover:text-accent-red hover:bg-accent-redDim transition-colors"
                  title="Remove feature"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-dark-border">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {planToEdit ? 'Save Changes' : 'Create Plan'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
