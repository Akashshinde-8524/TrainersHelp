import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { ImageUploader } from '../common/ImageUploader';
import { Trophy, Calendar } from 'lucide-react';

export function TransformationModal({ isOpen, onClose, onSave, itemToEdit }) {
  const [clientName, setClientName] = useState('');
  const [duration, setDuration] = useState('12 Weeks');
  const [achievement, setAchievement] = useState('');
  const [beforeImageUrl, setBeforeImageUrl] = useState('');
  const [afterImageUrl, setAfterImageUrl] = useState('');
  const [story, setStory] = useState('');

  useEffect(() => {
    if (itemToEdit) {
      setClientName(itemToEdit.clientName || '');
      setDuration(itemToEdit.duration || '12 Weeks');
      setAchievement(itemToEdit.achievement || '');
      setBeforeImageUrl(itemToEdit.beforeImageUrl || '');
      setAfterImageUrl(itemToEdit.afterImageUrl || '');
      setStory(itemToEdit.story || '');
    } else {
      setClientName('');
      setDuration('12 Weeks');
      setAchievement('');
      setBeforeImageUrl('');
      setAfterImageUrl('');
      setStory('');
    }
  }, [itemToEdit, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!clientName.trim() || !achievement.trim()) return;

    const data = {
      id: itemToEdit?.id || 'trans_' + Date.now(),
      clientName: clientName.trim(),
      duration: duration.trim(),
      achievement: achievement.trim(),
      beforeImageUrl:
        beforeImageUrl || 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400',
      afterImageUrl:
        afterImageUrl || 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=400',
      story: story.trim(),
    };

    onSave(data);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={itemToEdit ? 'Edit Client Transformation' : 'Add Client Transformation'}
      subtitle="Showcase before and after photos, duration, and results."
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Client Name"
            placeholder="e.g. Rohan Sharma"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            required
          />
          <Input
            label="Duration / Timeline"
            placeholder="e.g. 12 Weeks / 4 Months"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            icon={Calendar}
            required
          />
        </div>

        <Input
          label="Achievement Headline"
          placeholder="e.g. Lost 14 kg & reduced body fat from 28% to 15%"
          value={achievement}
          onChange={(e) => setAchievement(e.target.value)}
          icon={Trophy}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-dark-secondary border border-dark-border">
          <div>
            <span className="text-[10px] font-bold text-dark-muted uppercase tracking-wider block mb-2">
              1. Before Photo
            </span>
            <ImageUploader
              value={beforeImageUrl}
              onChange={setBeforeImageUrl}
              label=""
              shape="rounded"
              size="md"
            />
          </div>
          <div>
            <span className="text-[10px] font-bold text-lime uppercase tracking-wider block mb-2">
              2. After Photo
            </span>
            <ImageUploader
              value={afterImageUrl}
              onChange={setAfterImageUrl}
              label=""
              shape="rounded"
              size="md"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-dark-muted tracking-wider uppercase">
            Client Story / Notes
          </label>
          <textarea
            rows={3}
            value={story}
            onChange={(e) => setStory(e.target.value)}
            placeholder="Describe their journey, habit progress, and training outcome..."
            className="w-full bg-dark-input text-dark-text text-xs rounded-xl border border-dark-border p-3 outline-none focus:border-lime resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-dark-border">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {itemToEdit ? 'Save Changes' : 'Publish Transformation'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
