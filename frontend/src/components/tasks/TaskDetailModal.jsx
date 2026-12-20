import React from 'react';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { formatDate, formatTime } from '../../utils/formatters';
import {
  CheckCircle2,
  Clock,
  Calendar,
  Dumbbell,
  Droplets,
  Footprints,
  Moon,
  Apple,
  CheckSquare,
  FileText,
  Sparkles,
} from 'lucide-react';

const CATEGORY_ICONS = {
  WORKOUT: Dumbbell,
  WATER: Droplets,
  STEPS: Footprints,
  SLEEP: Moon,
  NUTRITION: Apple,
  HABIT: CheckSquare,
};

export function TaskDetailModal({
  task,
  isOpen,
  onClose,
  onToggle,
  isTrainer = false,
}) {
  if (!task) return null;

  const Icon = CATEGORY_ICONS[task.category] || CheckSquare;
  const isDone = task.completedToday;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Task & Habit Details"
      maxWidth="max-w-xl"
    >
      <div className="space-y-5">
        <div className="p-4 rounded-xl bg-dark-secondary border border-dark-border flex items-start gap-3.5">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
              isDone
                ? 'bg-lime text-lime-fg border-lime font-bold'
                : 'bg-dark-surface text-dark-muted border-dark-border'
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>

          <div className="overflow-hidden flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <Badge variant="muted" size="sm" className="uppercase font-mono text-[10px]">
                {task.category || 'HABIT'}
              </Badge>
              <Badge variant={isDone ? 'lime' : 'orange'} size="sm">
                {isDone ? 'Completed Today' : 'Pending'}
              </Badge>
            </div>
            <h3 className="text-base font-display font-bold text-dark-text tracking-tight break-words">
              {task.title}
            </h3>
          </div>
        </div>

        <div
          className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs ${
            isDone
              ? 'bg-lime-dim border-lime/25 text-lime'
              : 'bg-dark-secondary border-dark-border text-dark-muted'
          }`}
        >
          <div className="flex items-center gap-2">
            {isDone ? (
              <CheckCircle2 className="w-4 h-4 text-lime shrink-0" />
            ) : (
              <Clock className="w-4 h-4 text-dark-muted shrink-0" />
            )}
            <span className="font-semibold">
              {isDone ? 'Status: Completed' : 'Status: Pending completion today'}
            </span>
          </div>

          {isDone && task.completedAt && (
            <span className="font-mono text-[11px] text-lime font-bold">
              {formatDate(task.completedAt)} at {formatTime(task.completedAt)}
            </span>
          )}
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold text-dark-muted uppercase tracking-wider flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-lime" /> Description &amp; Routine Details
          </span>
          <div className="p-4 rounded-xl bg-dark-secondary border border-dark-border border-l-2 border-l-lime text-sm text-dark-text/90 leading-relaxed max-h-72 overflow-y-auto whitespace-pre-line break-words select-text">
            {task.description && task.description.trim().length > 0 ? (
              task.description
            ) : (
              <span className="text-dark-muted italic text-xs">
                No extra instructions provided for this task.
              </span>
            )}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-dark-secondary border border-dark-border space-y-1.5">
          <span className="text-[10px] text-dark-muted uppercase font-semibold tracking-wider flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-lime" /> Scheduled Frequency
          </span>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-dark-text font-semibold">
              {task.frequency === 'DAILY' ? 'Every Day (Daily Habit)' : 'Specific Days'}
            </span>
            <span className="text-dark-muted font-mono text-[11px]">
              {task.applicableDays ? task.applicableDays.replace(/,/g, ' · ') : 'All Days'}
            </span>
          </div>
        </div>

        <div className="pt-3 flex items-center justify-between gap-3 border-t border-dark-border">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>

          {!isTrainer && onToggle && (
            <Button
              variant={isDone ? 'danger' : 'primary'}
              size="sm"
              icon={isDone ? CheckCircle2 : Sparkles}
              onClick={() => onToggle(task.id)}
            >
              {isDone ? 'Mark as Incomplete' : 'Mark Task Completed'}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
