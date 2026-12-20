import React, { useState, useEffect } from 'react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Tabs } from '../../components/common/Tabs';
import { PageHeader } from '../../components/common/PageHeader';
import { StatMetric } from '../../components/common/StatMetric';
import { ChartContainer } from '../../components/common/ChartContainer';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonCard } from '../../components/common/Skeleton';
import { AlertBanner } from '../../components/common/AlertBanner';
import { ConsistencyChart } from '../../components/charts/ConsistencyChart';
import { clientApi } from '../../api/clientApi';
import { formatDate, formatTime } from '../../utils/formatters';
import {
  TrendingUp,
  CheckCircle2,
  XCircle,
  Calendar,
  Clock,
} from 'lucide-react';

const PERIOD_TABS = [
  { id: 7, label: 'Past 7 Days' },
  { id: 30, label: 'Past 30 Days' },
];

export function ClientProgressPage() {
  const [days, setDays] = useState(7);
  const [progressData, setProgressData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProgress(days);
  }, [days]);

  const loadProgress = async (selectedDays) => {
    setIsLoading(true);
    setError('');
    try {
      const res = await clientApi.getProgress(selectedDays);
      if (res.success && res.data) {
        setProgressData(res.data);
      }
    } catch (err) {
      console.error('Failed to load progress data:', err);
      setError('Could not load consistency history right now.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-7 animate-fade-in">
      <PageHeader
        eyebrow="Progress Analytics"
        title="Activity Progress"
        subtitle="Verified task completion ratios across active days—excluding rest days and future schedules."
        actions={<Tabs items={PERIOD_TABS} activeTab={days} onChange={setDays} size="sm" />}
      />

      {error && <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />}

      {/* Overview Metrics */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatMetric
            label="Overall Consistency"
            value={`${progressData?.consistencyPercentage ?? 0}%`}
            subtext={`Past ${days} days average adherence`}
            icon={TrendingUp}
            accentColor="lime"
          />
          <StatMetric
            label="Tasks Completed"
            value={progressData?.totalCompleted ?? 0}
            subtext="Verified daily check-offs"
            icon={CheckCircle2}
            accentColor="emerald"
          />
          <StatMetric
            label="Tasks Missed"
            value={progressData?.totalMissed ?? 0}
            subtext="Assigned due tasks incomplete"
            icon={XCircle}
            accentColor="red"
          />
        </div>
      )}

      {/* Main Consistency Trend Graph */}
      <ChartContainer
        title="Adherence Trend Line"
        subtitle="Daily percentage based on completed ÷ assigned due tasks"
        actions={
          <Badge variant="lime" size="sm">
            {days === 7 ? '7-Day View' : '30-Day View'}
          </Badge>
        }
        loading={isLoading}
        heightClass="h-[260px]"
        isEmpty={!isLoading && (!progressData?.trendData || progressData.trendData.length === 0)}
        legend={
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-lime" />
              Daily Consistency (%)
            </span>
            <span>Rest days with zero due tasks do not penalize your trend.</span>
          </div>
        }
      >
        <ConsistencyChart data={progressData?.trendData} height={260} />
      </ChartContainer>

      {/* Daily Task Adherence History */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-display font-bold text-dark-text tracking-tight">
            Daily Task Adherence Log
          </h2>
          <p className="text-xs text-dark-muted">
            Detailed completed vs missed breakdown and recorded check-off times per date
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-24 bg-dark-surface border border-dark-border rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : !progressData?.daysHistory || progressData.daysHistory.length === 0 ? (
          <EmptyState
            icon={Calendar}
            compact
            title="No History Recorded"
            description="No scheduled tasks or completions found in this timeframe."
          />
        ) : (
          <div className="space-y-3">
            {progressData.daysHistory.map((dayItem, idx) => {
              const isPerfect =
                dayItem.tasksDue > 0 && dayItem.tasksCompleted === dayItem.tasksDue;
              const hasMissed =
                dayItem.tasksDue > 0 && dayItem.tasksCompleted < dayItem.tasksDue;

              return (
                <Card key={idx} className="space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-4 h-4 text-lime shrink-0" />
                      <span className="text-sm font-bold text-dark-text">
                        {formatDate(dayItem.date)} ({dayItem.dayOfWeek})
                      </span>
                    </div>

                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="text-xs font-mono font-bold text-dark-text">
                        {dayItem.tasksCompleted} / {dayItem.tasksDue} Done
                      </span>
                      {isPerfect && <Badge variant="lime" size="sm">100% Complete</Badge>}
                      {hasMissed && <Badge variant="orange" size="sm">Partial</Badge>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-3 border-t border-dark-border">
                    {dayItem.tasks.map((task) => (
                      <div
                        key={task.taskId}
                        className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
                          task.completed
                            ? 'bg-lime-dim border-lime/25 text-dark-text'
                            : 'bg-dark-secondary border-dark-border text-dark-muted'
                        }`}
                      >
                        <div className="overflow-hidden flex-1 min-w-0 pr-2">
                          <span className="truncate block font-medium">{task.title}</span>
                          {task.completed && task.completedAt && (
                            <span className="text-[10px] text-lime font-mono flex items-center gap-1 mt-0.5">
                              <Clock className="w-3 h-3 shrink-0" />
                              {formatTime(task.completedAt)}
                            </span>
                          )}
                        </div>
                        {task.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-lime shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-dark-muted shrink-0" />
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
