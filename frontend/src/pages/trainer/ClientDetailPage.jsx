import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { PageHeader } from '../../components/common/PageHeader';
import { ChartContainer } from '../../components/common/ChartContainer';
import { Tabs } from '../../components/common/Tabs';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ProgressRing } from '../../components/common/ProgressRing';
import { EmptyState } from '../../components/common/EmptyState';
import { ConsistencyChart } from '../../components/charts/ConsistencyChart';
import { TaskCreateEditModal } from '../../components/tasks/TaskCreateEditModal';
import { TaskDetailModal } from '../../components/tasks/TaskDetailModal';
import { EditNutritionModal } from '../../components/nutrition/EditNutritionModal';
import { trainerApi } from '../../api/trainerApi';
import { taskApi } from '../../api/taskApi';
import { nutritionApi } from '../../api/nutritionApi';
import { formatDate, formatTime, resolveAssetUrl } from '../../utils/formatters';
import {
  CheckCircle2,
  Circle,
  Plus,
  Pencil,
  Trash2,
  Dumbbell,
  Droplets,
  Footprints,
  Moon,
  Apple,
  CheckSquare,
  AlertTriangle,
  Award,
  SlidersHorizontal,
  Clock,
  UtensilsCrossed,
  ChevronRight,
} from 'lucide-react';

const CATEGORY_ICONS = {
  WORKOUT: Dumbbell,
  WATER: Droplets,
  STEPS: Footprints,
  SLEEP: Moon,
  NUTRITION: Apple,
  HABIT: CheckSquare,
};

export function ClientDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [client, setClient] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [nutritionPlan, setNutritionPlan] = useState(null);
  const [clientMeals, setClientMeals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('tasks'); // 'tasks' | 'meals'
  const [taskStatusFilter, setTaskStatusFilter] = useState('ALL'); // 'ALL' | 'DONE' | 'PENDING'
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isMacroModalOpen, setIsMacroModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [selectedTaskForDetail, setSelectedTaskForDetail] = useState(null);

  useEffect(() => {
    loadClientData();
  }, [id]);

  const loadClientData = async () => {
    setIsLoading(true);
    try {
      const [clientRes, tasksRes, planRes, mealsRes] = await Promise.all([
        trainerApi.getClientDetails(id),
        taskApi.getTasksForClient(id),
        nutritionApi.getClientPlan(id),
        nutritionApi.getClientMeals(id),
      ]);

      if (clientRes.success && clientRes.data) {
        setClient(clientRes.data);
      }
      if (tasksRes.success && tasksRes.data) {
        setTasks(tasksRes.data);
      }
      if (planRes.success && planRes.data) {
        setNutritionPlan(planRes.data);
      }
      if (mealsRes.success && mealsRes.data) {
        setClientMeals(mealsRes.data);
      }
    } catch (err) {
      console.error('Failed to load client details:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await taskApi.deleteTask(taskId);
      loadClientData();
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  const openCreateTask = () => {
    setTaskToEdit(null);
    setIsTaskModalOpen(true);
  };

  const openEditTask = (task) => {
    setTaskToEdit(task);
    setIsTaskModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-7 w-44 bg-dark-surface rounded-xl animate-pulse" />
        <div className="h-32 bg-dark-surface border border-dark-border rounded-2xl animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 h-72 bg-dark-surface border border-dark-border rounded-2xl animate-pulse" />
          <div className="lg:col-span-5 h-72 bg-dark-surface border border-dark-border rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Client Not Found"
        description="The requested client could not be loaded or you do not have permission to view this profile."
        action={
          <Button variant="secondary" onClick={() => navigate('/trainer/clients')}>
            Back to Clients
          </Button>
        }
      />
    );
  }

  const isStruggling = client.weeklyConsistency < 60;
  const dailyCalTarget = nutritionPlan?.dailyCalories ?? 2400;
  const caloriesConsumed = nutritionPlan?.caloriesConsumed ?? 0;
  const calPct = dailyCalTarget > 0 ? Math.min(100, Math.round((caloriesConsumed / dailyCalTarget) * 100)) : 0;

  const filteredTasks = tasks.filter((t) => {
    if (taskStatusFilter === 'DONE') return Boolean(t.completedToday);
    if (taskStatusFilter === 'PENDING') return !t.completedToday;
    return true;
  });

  const sectionTabs = [
    { id: 'tasks', label: 'Assigned Habits & Tasks', count: tasks.length },
    { id: 'meals', label: "Today's Meal Logs & Timings", count: clientMeals.length },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        backTo="/trainer/clients"
        backLabel="Back to Client Directory"
        title={client.fullName}
        badge={
          <div className="flex items-center gap-2">
            <Badge variant={client.status === 'ACTIVE' ? 'lime' : 'muted'} size="sm" dot>
              {client.status}
            </Badge>
            {isStruggling && (
              <Badge variant="orange" size="sm">Needs Attention</Badge>
            )}
          </div>
        }
        subtitle={`${client.email} · Joined ${formatDate(client.joinedAt)}`}
        actions={
          <>
            <Button variant="outline" size="sm" icon={SlidersHorizontal} onClick={() => setIsMacroModalOpen(true)}>
              Set Macros
            </Button>
            <Button variant="primary" size="sm" icon={Plus} onClick={openCreateTask}>
              Assign Task
            </Button>
          </>
        }
      />

      {/* Profile Overview & Weekly Consistency Strip */}
      <Card className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src={resolveAssetUrl(client.avatarUrl) || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160'}
            alt={client.fullName}
            className="w-16 h-16 rounded-2xl object-cover border border-dark-border shrink-0"
          />
          <div>
            {client.fitnessGoal ? (
              <p className="text-sm text-dark-text font-medium flex items-center gap-2">
                <Award className="w-4 h-4 text-lime shrink-0" />
                <span>Goal: {client.fitnessGoal}</span>
              </p>
            ) : (
              <p className="text-sm text-dark-muted">No primary fitness goal recorded yet.</p>
            )}
            <p className="text-xs text-dark-muted mt-1">
              Consistency measures completed tasks against assigned tasks due in the active window.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-5 bg-dark-secondary border border-dark-border rounded-xl px-5 py-3.5 shrink-0">
          <div>
            <span className="text-[10px] text-dark-muted font-semibold uppercase tracking-wider block">
              7-Day Consistency
            </span>
            <span
              className={`text-2xl sm:text-3xl font-display font-bold tabular-nums ${
                isStruggling ? 'text-accent-orange' : 'text-lime'
              }`}
            >
              {client.weeklyConsistency}%
            </span>
          </div>
          <div className="pl-5 border-l border-dark-border text-xs text-dark-muted space-y-0.5 tabular-nums">
            <p>
              Completed: <span className="text-dark-text font-bold">{client.totalCompletedTasksWeek}</span>
            </p>
            <p>
              Due: <span className="text-dark-text font-bold">{client.totalDueTasksWeek}</span>
            </p>
          </div>
        </div>
      </Card>

      {/* Middle Analytical Cockpit Grid: Consistency Chart + Nutrition Budget Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ChartContainer
          className="lg:col-span-7"
          title="Activity Consistency Trend"
          subtitle="Live 7-day percentage calculated from daily due vs completed tasks"
          actions={<Badge variant="lime" size="sm">Last 7 Days</Badge>}
          heightClass="h-[240px]"
          isEmpty={!client.trendData || client.trendData.length === 0}
        >
          <ConsistencyChart data={client.trendData} height={240} />
        </ChartContainer>

        {/* Nutrition Target Snapshot */}
        <Card className="lg:col-span-5 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-dark-muted block">
                Nutrition &amp; Energy Target
              </span>
              <h3 className="text-base font-display font-bold text-dark-text mt-0.5">
                {nutritionPlan?.trainerName
                  ? `Coach ${nutritionPlan.trainerName} Plan`
                  : 'Coach Prescribed Macros'}
              </h3>
            </div>
            <Button
              variant="ghost"
              size="xs"
              icon={UtensilsCrossed}
              onClick={() => navigate('/trainer/diet-manager')}
            >
              Full Editor
            </Button>
          </div>

          <div className="flex items-center gap-4">
            <ProgressRing percentage={calPct} subtext="Consumed" size={94} strokeWidth={8} />
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-display font-bold text-dark-text tabular-nums">
                  {caloriesConsumed}
                </span>
                <span className="text-xs font-semibold text-dark-muted tabular-nums">
                  / {dailyCalTarget} kcal
                </span>
              </div>
              <p className="text-xs text-dark-muted mt-1 tabular-nums">
                {Math.max(0, dailyCalTarget - caloriesConsumed)} kcal remaining today
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-dark-border">
            <ProgressBar
              label="Protein"
              value={nutritionPlan?.proteinConsumed ?? 0}
              max={nutritionPlan?.proteinGrams ?? 160}
              valueLabel={`${nutritionPlan?.proteinConsumed ?? 0}g / ${nutritionPlan?.proteinGrams ?? 160}g`}
              color="lime"
            />
            <ProgressBar
              label="Carbohydrates"
              value={nutritionPlan?.carbsConsumed ?? 0}
              max={nutritionPlan?.carbsGrams ?? 250}
              valueLabel={`${nutritionPlan?.carbsConsumed ?? 0}g / ${nutritionPlan?.carbsGrams ?? 250}g`}
              color="orange"
            />
            <ProgressBar
              label="Healthy Fats"
              value={nutritionPlan?.fatConsumed ?? 0}
              max={nutritionPlan?.fatGrams ?? 80}
              valueLabel={`${nutritionPlan?.fatConsumed ?? 0}g / ${nutritionPlan?.fatGrams ?? 80}g`}
              color="purple"
            />
          </div>
        </Card>
      </div>

      {/* Bottom Tabbed Section: Assigned Tasks vs Today's Meal Logs */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Tabs
            items={sectionTabs}
            activeTab={activeSection}
            onChange={setActiveSection}
          />

          {activeSection === 'tasks' && (
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center p-1 rounded-xl bg-dark-secondary border border-dark-border text-xs">
                {[
                  { id: 'ALL', label: 'All' },
                  { id: 'DONE', label: 'Completed' },
                  { id: 'PENDING', label: 'Pending' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTaskStatusFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                      taskStatusFilter === f.id
                        ? 'bg-dark-elevated text-lime font-semibold'
                        : 'text-dark-muted hover:text-dark-text'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <Button variant="primary" size="sm" icon={Plus} onClick={openCreateTask}>
                Assign Task
              </Button>
            </div>
          )}
        </div>

        {activeSection === 'tasks' ? (
          filteredTasks.length === 0 ? (
            <EmptyState
              icon={CheckSquare}
              compact
              title={tasks.length === 0 ? 'No Tasks Assigned Yet' : 'No Matching Tasks'}
              description={
                tasks.length === 0
                  ? `Assign workouts, hydration, steps, or daily habits for ${client.fullName} to complete.`
                  : 'Try switching the status filter above.'
              }
              action={
                tasks.length === 0 && (
                  <Button variant="outline" size="sm" icon={Plus} onClick={openCreateTask}>
                    Create First Task
                  </Button>
                )
              }
            />
          ) : (
            <div className="space-y-2.5">
              {filteredTasks.map((task) => {
                const Icon = CATEGORY_ICONS[task.category] || CheckSquare;
                const isDone = task.completedToday;

                return (
                  <div
                    key={task.id}
                    onClick={() => setSelectedTaskForDetail(task)}
                    className={`flex items-start sm:items-center justify-between gap-3 p-4 rounded-2xl border transition-colors cursor-pointer group ${
                      isDone
                        ? 'bg-lime/[0.04] border-lime/25'
                        : 'bg-dark-surface border-dark-border hover:border-lime/40 hover:bg-dark-cardHover'
                    }`}
                    title="Click to inspect full task details"
                  >
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                      <div
                        className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center border mt-0.5 ${
                          isDone
                            ? 'bg-lime-dim text-lime border-lime/30'
                            : 'bg-dark-secondary text-dark-muted border-dark-border'
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-dark-text group-hover:text-lime transition-colors truncate">
                            {task.title}
                          </span>
                          <Badge variant="muted" size="sm">{task.category}</Badge>
                          {isDone ? (
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <Badge variant="lime" size="sm">Completed</Badge>
                              {task.completedAt && (
                                <span className="text-[11px] text-lime font-mono flex items-center gap-1 bg-lime-dim px-2 py-0.5 rounded-lg border border-lime/20">
                                  <Clock className="w-3 h-3" />
                                  {formatDate(task.completedAt)} at {formatTime(task.completedAt)}
                                </span>
                              )}
                            </div>
                          ) : (
                            <Badge variant="orange" size="sm">Pending Athlete</Badge>
                          )}
                        </div>

                        {task.description && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="mt-2 p-2.5 rounded-xl bg-dark-secondary border border-dark-border text-xs text-dark-muted leading-relaxed max-h-24 overflow-y-auto whitespace-pre-line break-words select-text"
                          >
                            {task.description}
                          </div>
                        )}

                        <div className="flex items-center gap-2 mt-1.5 text-[11px] text-dark-muted">
                          <span className="font-semibold text-dark-text/80">
                            {task.frequency === 'DAILY' ? 'Every Day' : 'Specific Days'}
                          </span>
                          <span>•</span>
                          <span className="font-mono text-lime/80 truncate">
                            {task.applicableDays?.replace(/,/g, ' ')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditTask(task);
                        }}
                        className="p-2 rounded-lg text-dark-muted hover:text-dark-text hover:bg-dark-tint transition-colors"
                        title="Edit Task"
                        aria-label="Edit Task"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTask(task.id);
                        }}
                        className="p-2 rounded-lg text-dark-muted hover:text-accent-red hover:bg-accent-redDim transition-colors"
                        title="Delete Task"
                        aria-label="Delete Task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <ChevronRight className="w-4 h-4 text-dark-muted hidden sm:block ml-1" />
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : clientMeals.length === 0 ? (
          <EmptyState
            icon={UtensilsCrossed}
            compact
            title="No Meal Records Found Today"
            description="Assign a meal schedule via the Universal Diet & Macro Manager so meals appear here with live completion timings."
            action={
              <Button variant="outline" size="sm" onClick={() => navigate('/trainer/diet-manager')}>
                Open Diet Manager
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {clientMeals.map((meal) => {
              const isDone = meal.isCompleted;
              return (
                <Card
                  key={meal.id}
                  className={`flex flex-col justify-between gap-3 ${
                    isDone ? 'border-lime/35 bg-lime/[0.03]' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={
                        resolveAssetUrl(meal.imageUrl) ||
                        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=120'
                      }
                      alt={meal.name}
                      className="w-12 h-12 rounded-xl object-cover shrink-0 border border-dark-border"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase">
                        {meal.scheduledTime && (
                          <span className="text-lime font-mono">{meal.scheduledTime} ·</span>
                        )}
                        <span className="text-dark-muted truncate">{meal.mealType}</span>
                      </div>
                      <h5 className="text-xs font-bold text-dark-text truncate mt-0.5">{meal.name}</h5>
                      {meal.foodItems && (
                        <p className="text-[11px] text-dark-muted line-clamp-1 mt-0.5">{meal.foodItems}</p>
                      )}
                      <p className="text-[11px] text-accent-orange font-mono font-semibold mt-1 tabular-nums">
                        {meal.calories} kcal · {meal.proteinGrams}g P
                      </p>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-dark-border flex items-center justify-between text-xs">
                    {isDone ? (
                      <>
                        <span className="flex items-center gap-1.5 text-lime font-semibold">
                          <CheckCircle2 className="w-4 h-4" /> Eaten
                        </span>
                        <span className="flex items-center gap-1 text-[11px] font-mono text-lime bg-lime-dim px-2 py-0.5 rounded-lg border border-lime/25">
                          <Clock className="w-3 h-3" />
                          {meal.completedAt ? formatTime(meal.completedAt) : 'Today'}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="flex items-center gap-1.5 text-dark-muted">
                          <Circle className="w-4 h-4" /> Pending
                        </span>
                        <Badge variant="orange" size="sm">Not Marked Yet</Badge>
                      </>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Modals */}
      <TaskCreateEditModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        clientId={client.id}
        taskToEdit={taskToEdit}
        onSuccess={loadClientData}
      />

      <EditNutritionModal
        isOpen={isMacroModalOpen}
        onClose={() => setIsMacroModalOpen(false)}
        plan={nutritionPlan}
        clientId={id}
        onSuccess={loadClientData}
      />

      <TaskDetailModal
        task={selectedTaskForDetail}
        isOpen={!!selectedTaskForDetail}
        onClose={() => setSelectedTaskForDetail(null)}
        isTrainer={true}
      />
    </div>
  );
}
