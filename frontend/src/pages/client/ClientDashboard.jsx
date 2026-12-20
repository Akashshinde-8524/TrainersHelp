import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { PageHeader } from '../../components/common/PageHeader';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ProgressRing } from '../../components/common/ProgressRing';
import { SkeletonCard } from '../../components/common/Skeleton';
import { AlertBanner } from '../../components/common/AlertBanner';
import { clientApi } from '../../api/clientApi';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatTime } from '../../utils/formatters';
import { TaskDetailModal } from '../../components/tasks/TaskDetailModal';
import {
  CheckCircle2,
  Circle,
  Flame,
  Clock,
  Dumbbell,
  Droplets,
  Footprints,
  Moon,
  Apple,
  CheckSquare,
  TrendingUp,
  UtensilsCrossed,
  User,
  Sparkles,
  ChevronRight,
  Calculator,
  Compass,
} from 'lucide-react';

const CATEGORY_ICONS = {
  WORKOUT: Dumbbell,
  WATER: Droplets,
  STEPS: Footprints,
  SLEEP: Moon,
  NUTRITION: Apple,
  HABIT: CheckSquare,
};

export function ClientDashboard() {
  const [data, setData] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await clientApi.getDashboard();
      if (res.success && res.data) {
        setData(res.data);
        setTasks(res.data.todayTasks || []);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
      setError('Unable to load your dashboard right now.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleTask = async (taskId) => {
    const nowIso = new Date().toISOString();
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              completedToday: !t.completedToday,
              completedAt: !t.completedToday ? nowIso : null,
            }
          : t
      )
    );
    setSelectedTask((prev) =>
      prev && prev.id === taskId
        ? {
            ...prev,
            completedToday: !prev.completedToday,
            completedAt: !prev.completedToday ? nowIso : null,
          }
        : prev
    );

    try {
      const res = await clientApi.toggleTask(taskId);
      if (res.success && res.data) {
        setTasks((prev) =>
          prev.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  completedToday: res.data.completed,
                  completedAt: res.data.completedAt || (res.data.completed ? nowIso : null),
                }
              : t
          )
        );
        setSelectedTask((prev) =>
          prev && prev.id === taskId
            ? {
                ...prev,
                completedToday: res.data.completed,
                completedAt: res.data.completedAt || (res.data.completed ? nowIso : null),
              }
            : prev
        );
      }
      const dashRes = await clientApi.getDashboard();
      if (dashRes.success && dashRes.data) {
        setData(dashRes.data);
        if (dashRes.data.todayTasks) {
          setTasks(dashRes.data.todayTasks);
          setSelectedTask((prev) =>
            prev ? dashRes.data.todayTasks.find((t) => t.id === prev.id) || prev : null
          );
        }
      }
    } catch (err) {
      console.error('Failed to toggle task:', err);
      loadDashboard();
    }
  };

  const completedTodayCount = tasks.filter((t) => t.completedToday).length;
  const totalTasksCount = tasks.length;
  const firstName = user?.fullName?.split(' ')[0] || 'Athlete';

  // Derive Today's Focus strictly from today's assigned WORKOUT or pending priority task
  const focusTask =
    tasks.find((t) => t.category === 'WORKOUT' && !t.completedToday) ||
    tasks.find((t) => t.category === 'WORKOUT') ||
    tasks.find((t) => !t.completedToday) ||
    tasks[0] ||
    null;

  return (
    <div className="space-y-7 animate-fade-in">
      <PageHeader
        eyebrow="Athlete Home"
        title={`Hello, ${firstName}`}
        subtitle="Stay consistent with today's assigned activities, nutrition plan, and habit goals."
        actions={
          data?.trainerName ? (
            <Badge variant="lime" size="lg" dot>
              Coach: {data.trainerName}
            </Badge>
          ) : (
            <Button variant="outline" size="sm" icon={Compass} onClick={() => navigate('/client/trainers')}>
              Find a Coach
            </Button>
          )
        }
      />

      {error && <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />}

      {/* Weekly Adherence & Live Snapshots */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <Card className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <ProgressRing
              percentage={data?.weeklyConsistency ?? 0}
              subtext={`${completedTodayCount}/${totalTasksCount}`}
              size={98}
              strokeWidth={8}
            />
            <div>
              <span className="text-[11px] text-dark-muted font-semibold uppercase tracking-wider block">
                7-Day Adherence
              </span>
              <h2 className="text-lg sm:text-xl font-display font-bold text-dark-text tracking-tight mt-0.5">
                {(data?.weeklyConsistency ?? 0) >= 75
                  ? 'Strong Weekly Consistency'
                  : (data?.weeklyConsistency ?? 0) >= 50
                  ? 'Building Steady Momentum'
                  : 'Room to Catch Up'}
              </h2>
              <p className="text-xs text-dark-muted mt-1 max-w-sm leading-relaxed">
                Calculated from completed tasks due over your last 7 days. Rest days never reduce your score.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/client/diet')}
              className="text-left p-3.5 rounded-xl bg-dark-secondary border border-dark-border hover:border-lime/40 transition-colors flex items-center gap-3"
            >
              <div className="p-2 rounded-lg bg-accent-orangeDim text-accent-orange shrink-0">
                <Flame className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-dark-muted font-semibold uppercase block">
                  Calories Today
                </span>
                <span className="text-sm font-bold text-dark-text tabular-nums truncate block">
                  {data?.caloriesConsumed ?? 0} / {data?.caloriesTarget ?? 2400}
                </span>
              </div>
            </button>

            <div className="p-3.5 rounded-xl bg-dark-secondary border border-dark-border flex items-center gap-3">
              <div className="p-2 rounded-lg bg-lime-dim text-lime shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-dark-muted font-semibold uppercase block">
                  Today&apos;s Tasks
                </span>
                <span className="text-sm font-bold text-dark-text tabular-nums block">
                  {completedTodayCount} / {totalTasksCount} Done
                </span>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Dynamic Today's Focus Banner */}
      {!isLoading && (
        <Card className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-dark-border">
          {focusTask ? (
            <>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-lime uppercase tracking-wider">
                    Today&apos;s Focus
                  </span>
                  <Badge variant="muted" size="sm">{focusTask.category}</Badge>
                  {focusTask.completedToday && (
                    <Badge variant="lime" size="sm">Completed</Badge>
                  )}
                </div>
                <h3 className="text-lg font-display font-bold text-dark-text truncate">
                  {focusTask.title}
                </h3>
                {focusTask.description && (
                  <p className="text-xs text-dark-muted line-clamp-2 max-w-2xl">
                    {focusTask.description}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <Button variant="outline" size="sm" onClick={() => setSelectedTask(focusTask)}>
                  View Details
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  icon={TrendingUp}
                  onClick={() => navigate('/client/progress')}
                >
                  Progress Trend
                </Button>
              </div>
            </>
          ) : (
            <>
              <div>
                <span className="text-[11px] font-bold text-lime uppercase tracking-wider block">
                  Today&apos;s Schedule
                </span>
                <h3 className="text-lg font-display font-bold text-dark-text mt-0.5">
                  Scheduled Recovery / Open Day
                </h3>
                <p className="text-xs text-dark-muted mt-0.5">
                  No tasks are scheduled for today. Review your adherence trends or nutrition plan anytime.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                icon={TrendingUp}
                onClick={() => navigate('/client/progress')}
              >
                Progress Trend
              </Button>
            </>
          )}
        </Card>
      )}

      {/* Today's Action Checklist */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-display font-bold text-dark-text tracking-tight">
              Today&apos;s Habits &amp; Tasks
            </h2>
            <p className="text-xs text-dark-muted">
              Check off items to record your exact completion timestamp, or click any card for full instructions.
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-dark-text bg-dark-surface px-3 py-1.5 rounded-xl border border-dark-border tabular-nums self-start sm:self-auto">
            <span className="text-lime">{completedTodayCount}</span> / {totalTasksCount} Completed
          </span>
        </div>

        <ProgressBar
          value={completedTodayCount}
          max={totalTasksCount || 1}
          color="lime"
          size="sm"
        />

        {isLoading ? (
          <div className="space-y-2.5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-20 bg-dark-surface border border-dark-border rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="No Tasks Due Today"
            description="Your coach hasn't scheduled tasks for today, or it is a scheduled recovery day."
          />
        ) : (
          <div className="space-y-2.5">
            {tasks.map((task) => {
              const Icon = CATEGORY_ICONS[task.category] || CheckSquare;
              const isDone = task.completedToday;

              return (
                <div
                  key={task.id}
                  onClick={() => setSelectedTask(task)}
                  className={`flex items-start sm:items-center justify-between gap-3 p-4 rounded-2xl border transition-colors cursor-pointer select-none group ${
                    isDone
                      ? 'bg-lime/[0.04] border-lime/25'
                      : 'bg-dark-surface border-dark-border hover:border-lime/40 hover:bg-dark-cardHover'
                  }`}
                  title="Click to view full task details"
                >
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleTask(task.id);
                      }}
                      className="shrink-0 text-dark-muted hover:text-lime transition-colors p-1 -m-1 mt-0.5"
                      title={isDone ? 'Mark Incomplete' : 'Mark Completed'}
                      aria-label={isDone ? 'Mark Incomplete' : 'Mark Completed'}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-6 h-6 text-lime fill-lime/20" />
                      ) : (
                        <Circle className="w-6 h-6 hover:text-lime" />
                      )}
                    </button>

                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isDone
                          ? 'bg-lime text-lime-fg font-bold'
                          : 'bg-dark-secondary border border-dark-border text-dark-muted'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>

                    <div className="overflow-hidden flex-1 min-w-0">
                      <span
                        className={`text-sm font-bold block truncate transition-colors ${
                          isDone
                            ? 'text-dark-text line-through opacity-75'
                            : 'text-dark-text group-hover:text-lime'
                        }`}
                      >
                        {task.title}
                      </span>

                      {task.description && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="mt-1.5 p-2.5 rounded-xl bg-dark-secondary border border-dark-border text-xs text-dark-muted leading-relaxed max-h-24 overflow-y-auto whitespace-pre-line break-words select-text"
                        >
                          {task.description}
                        </div>
                      )}

                      {isDone && task.completedAt && (
                        <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-lime font-mono truncate">
                          <Clock className="w-3 h-3 shrink-0" />
                          <span className="truncate">
                            Completed on {formatDate(task.completedAt)} at {formatTime(task.completedAt)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant={isDone ? 'lime' : 'muted'} size="sm">
                        {isDone ? 'Done' : task.category}
                      </Badge>
                      {isDone && task.completedAt && (
                        <span className="text-[10px] text-dark-muted font-mono hidden sm:inline">
                          {formatTime(task.completedAt)}
                        </span>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-dark-muted group-hover:text-dark-text transition-colors shrink-0" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Shortcuts */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-dark-muted uppercase tracking-wider">
          Portal Shortcuts
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {
              title: 'Nutrition Hub',
              sub: 'Macros & diet chart',
              to: '/client/diet',
              icon: UtensilsCrossed,
              tone: 'bg-accent-orangeDim text-accent-orange',
            },
            {
              title: 'Calculators',
              sub: 'BMI, BMR & TDEE',
              to: '/client/calculators',
              icon: Calculator,
              tone: 'bg-accent-cyanDim text-accent-cyan',
            },
            {
              title: 'Progress Charts',
              sub: '7 & 30 day trends',
              to: '/client/progress',
              icon: TrendingUp,
              tone: 'bg-lime-dim text-lime',
            },
            {
              title: 'Athlete Profile',
              sub: 'Coach & goals',
              to: '/client/profile',
              icon: User,
              tone: 'bg-accent-purpleDim text-accent-purple',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.to}
                type="button"
                onClick={() => navigate(item.to)}
                className="text-left p-4 rounded-2xl bg-dark-surface border border-dark-border hover:border-lime/40 hover:bg-dark-cardHover transition-colors flex items-center gap-3 group"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.tone}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-dark-text block group-hover:text-lime transition-colors truncate">
                    {item.title}
                  </span>
                  <span className="text-[11px] text-dark-muted block truncate">{item.sub}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <TaskDetailModal
        task={selectedTask}
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        onToggle={handleToggleTask}
      />
    </div>
  );
}
