import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Tabs } from '../../components/common/Tabs';
import { PageHeader } from '../../components/common/PageHeader';
import { ProgressRing } from '../../components/common/ProgressRing';
import { EmptyState } from '../../components/common/EmptyState';
import { AlertBanner } from '../../components/common/AlertBanner';
import { MacroCard } from '../../components/nutrition/MacroCard';
import { RecipeCard } from '../../components/nutrition/RecipeCard';
import { RecipeDetailModal } from '../../components/nutrition/RecipeDetailModal';
import { AddMealModal } from '../../components/nutrition/AddMealModal';
import { nutritionApi } from '../../api/nutritionApi';
import { exportDietPlanToPdf } from '../../utils/DietPlanPdfExporter';
import { formatDate, formatTime, resolveAssetUrl } from '../../utils/formatters';
import {
  UtensilsCrossed,
  Search,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  Download,
} from 'lucide-react';

const RECIPE_CATEGORIES = [
  { id: 'ALL', label: 'All Recipes' },
  { id: 'BREAKFAST', label: 'Breakfast' },
  { id: 'LUNCH', label: 'Lunch' },
  { id: 'DINNER', label: 'Dinner' },
  { id: 'SNACK', label: 'Snacks' },
];

const getLocalTodayStr = () => new Date().toLocaleDateString('en-CA');

const shiftDateStr = (dateStr, deltaDays) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  return dt.toLocaleDateString('en-CA');
};

export function NutritionPage() {
  const { user } = useAuth();
  const todayStr = getLocalTodayStr();

  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [plan, setPlan] = useState(null);
  const [meals, setMeals] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [category, setCategory] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [isAddMealOpen, setIsAddMealOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadNutritionData(selectedDate);
  }, [selectedDate]);

  useEffect(() => {
    loadRecipes();
  }, [category, search]);

  const loadNutritionData = async (dateStr = selectedDate) => {
    setError('');
    try {
      const [planRes, mealsRes] = await Promise.all([
        nutritionApi.getPlan(),
        nutritionApi.getMeals(dateStr === todayStr ? undefined : dateStr),
      ]);

      if (planRes.success && planRes.data) {
        setPlan(planRes.data);
      }
      if (mealsRes.success && mealsRes.data) {
        setMeals(mealsRes.data);
      }
    } catch (err) {
      console.error('Failed to load nutrition data:', err);
      setError('Could not load nutrition data right now.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadRecipes = async () => {
    try {
      const res = await nutritionApi.getRecipes(category, search);
      if (res.success && res.data) {
        setRecipes(res.data);
      }
    } catch (err) {
      console.error('Failed to load recipes:', err);
    }
  };

  const handleToggleMeal = async (mealId) => {
    setMeals((prev) =>
      prev.map((m) =>
        m.id === mealId
          ? {
              ...m,
              isCompleted: !m.isCompleted,
              completedAt: !m.isCompleted ? new Date().toISOString() : null,
            }
          : m
      )
    );

    try {
      const res = await nutritionApi.toggleMeal(mealId);
      if (res.success && res.data) {
        setMeals((prev) => prev.map((m) => (m.id === mealId ? res.data : m)));
      }
      const updatedPlanRes = await nutritionApi.getPlan();
      if (updatedPlanRes.success && updatedPlanRes.data) {
        setPlan(updatedPlanRes.data);
      }
    } catch (err) {
      console.error('Failed to toggle meal:', err);
      loadNutritionData(selectedDate);
    }
  };

  const handleAddMeal = async (mealData) => {
    await nutritionApi.createMeal(mealData);
    await loadNutritionData(todayStr);
    setSelectedDate(todayStr);
  };

  const handleLogRecipeAsMeal = async (recipe) => {
    try {
      await nutritionApi.createMeal({
        mealType: recipe.category || 'LUNCH',
        name: recipe.title,
        calories: recipe.calories,
        proteinGrams: recipe.proteinGrams,
        carbsGrams: recipe.carbsGrams,
        fatGrams: recipe.fatGrams,
        imageUrl: recipe.imageUrl,
      });
      setSelectedDate(todayStr);
      await loadNutritionData(todayStr);
    } catch (err) {
      console.error('Failed to log recipe as meal:', err);
      setError('Failed to log recipe as a meal.');
    }
  };

  const handleDownloadPdf = () => {
    exportDietPlanToPdf({
      plan,
      clientName: user?.fullName || 'Client',
      trainerName: plan?.trainerName || 'Coach',
      meals,
    });
  };

  const getDateLabel = () => {
    if (selectedDate === todayStr) return 'Today';
    if (selectedDate === shiftDateStr(todayStr, -1)) return 'Yesterday';
    return formatDate(selectedDate);
  };

  const caloriesConsumed = plan?.caloriesConsumed ?? 0;
  const dailyCaloriesTarget = plan?.dailyCalories ?? 0;
  const caloriePct =
    dailyCaloriesTarget > 0
      ? Math.min(100, Math.round((caloriesConsumed / dailyCaloriesTarget) * 100))
      : 0;

  return (
    <div className="space-y-7 animate-fade-in">
      <PageHeader
        eyebrow="Nutrition Hub"
        title="Nutrition & Diet Plan"
        badge={
          plan?.trainerName && (
            <Badge variant="lime" size="sm" dot>
              Coach {plan.trainerName}
            </Badge>
          )
        }
        subtitle={
          plan?.planTitle ||
          'Track coach-assigned daily calories, macros, meal logs, and high-protein recipes.'
        }
        actions={
          <>
            {/* Interactive Date Navigator */}
            <div className="inline-flex items-center gap-1 p-1 bg-dark-secondary rounded-xl border border-dark-border">
              <button
                type="button"
                onClick={() => setSelectedDate((prev) => shiftDateStr(prev, -1))}
                aria-label="Previous day"
                className="p-1.5 rounded-lg hover:bg-dark-tint text-dark-muted hover:text-dark-text transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold text-dark-text px-2.5 min-w-[78px] text-center">
                {getDateLabel()}
              </span>
              <button
                type="button"
                disabled={selectedDate >= todayStr}
                onClick={() => setSelectedDate((prev) => shiftDateStr(prev, 1))}
                aria-label="Next day"
                className="p-1.5 rounded-lg hover:bg-dark-tint text-dark-muted hover:text-dark-text disabled:opacity-35 disabled:pointer-events-none transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <Button variant="outline" size="sm" icon={Download} onClick={handleDownloadPdf}>
              Download PDF
            </Button>
          </>
        }
      />

      {error && <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />}

      {/* Coach Guidelines Banner */}
      {plan?.guidelines && (
        <Card className="border-lime/25 flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-lime-dim border border-lime/30 flex items-center justify-center text-lime shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="space-y-1 flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-lime">
                Coach Guidelines &amp; Instructions
              </span>
              {plan?.trainerName && (
                <span className="text-[11px] text-dark-muted font-medium">
                  · Assigned by Coach {plan.trainerName}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-dark-text/90 whitespace-pre-line leading-relaxed">
              {plan.guidelines}
            </p>
          </div>
        </Card>
      )}

      {/* Calorie Gauge & Macro Targets Card */}
      {isLoading ? (
        <div className="h-52 bg-dark-surface border border-dark-border rounded-2xl animate-pulse" />
      ) : (
        <Card className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <ProgressRing percentage={caloriePct} subtext="Consumed" size={108} strokeWidth={9} />
              <div>
                <span className="text-[11px] text-dark-muted font-semibold uppercase tracking-wider block">
                  Daily Calorie Budget
                </span>
                <div className="flex items-baseline gap-1.5 mt-0.5 tabular-nums">
                  <span className="text-2xl sm:text-3xl font-display font-bold text-dark-text">
                    {caloriesConsumed}
                  </span>
                  <span className="text-sm font-semibold text-dark-muted">
                    / {dailyCaloriesTarget > 0 ? dailyCaloriesTarget : '—'} kcal
                  </span>
                </div>
                <p className="text-xs text-dark-muted mt-1 tabular-nums">
                  {dailyCaloriesTarget > 0
                    ? `${Math.max(0, dailyCaloriesTarget - caloriesConsumed)} kcal remaining today`
                    : 'Awaiting macro targets from trainer'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-dark-secondary border border-dark-border self-start md:self-center">
              <div className="w-8 h-8 rounded-lg bg-lime-dim border border-lime/30 flex items-center justify-center text-lime shrink-0">
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-semibold text-dark-muted uppercase tracking-wider block">
                  Nutrition Prescription
                </span>
                <span className="text-xs font-bold text-dark-text">
                  {plan?.trainerName ? `Set by Coach ${plan.trainerName}` : 'Trainer Managed Plan'}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-dark-border">
            <MacroCard
              label="Protein"
              consumed={plan?.proteinConsumed ?? 0}
              target={plan?.proteinGrams ?? 0}
              unit="g"
              color="lime"
            />
            <MacroCard
              label="Carbohydrates"
              consumed={plan?.carbsConsumed ?? 0}
              target={plan?.carbsGrams ?? 0}
              unit="g"
              color="orange"
            />
            <MacroCard
              label="Healthy Fats"
              consumed={plan?.fatConsumed ?? 0}
              target={plan?.fatGrams ?? 0}
              unit="g"
              color="purple"
            />
          </div>
        </Card>
      )}

      {/* Prescribed & Logged Meals */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-bold text-dark-text tracking-tight flex items-center gap-2">
              <Clock className="w-4 h-4 text-lime" /> Meal Schedule ({getDateLabel()})
            </h2>
            <p className="text-xs text-dark-muted">
              Mark meals eaten to update consumed calories and share exact meal timings with your coach.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" icon={Download} onClick={handleDownloadPdf}>
              Export Chart
            </Button>
            <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsAddMealOpen(true)}>
              Log Custom Food
            </Button>
          </div>
        </div>

        {meals.length === 0 ? (
          <EmptyState
            icon={UtensilsCrossed}
            compact
            title={`No Meals Recorded for ${getDateLabel()}`}
            description="Meals assigned by your trainer or logged manually will appear here."
            action={
              <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsAddMealOpen(true)}>
                Log a Meal Manually
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {meals.map((meal) => {
              const isDone = meal.isCompleted;

              return (
                <Card
                  key={meal.id}
                  className={`flex flex-col justify-between gap-3.5 ${
                    isDone ? 'border-lime/35 bg-lime/[0.03]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      {meal.scheduledTime ? (
                        <span className="px-2.5 py-1 rounded-lg bg-lime-dim border border-lime/25 text-lime font-mono font-bold text-xs flex items-center gap-1.5 shrink-0">
                          <Clock className="w-3 h-3" />
                          {meal.scheduledTime}
                        </span>
                      ) : (
                        <Badge variant="muted" size="sm">Scheduled</Badge>
                      )}
                      <span className="text-[10px] text-dark-muted font-bold uppercase tracking-wider truncate">
                        {meal.mealType}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleMeal(meal.id)}
                      className={`px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1.5 text-xs font-bold shrink-0 ${
                        isDone
                          ? 'bg-lime text-lime-fg'
                          : 'bg-dark-secondary hover:bg-dark-cardHover text-dark-muted hover:text-dark-text border border-dark-border'
                      }`}
                    >
                      {isDone ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Eaten</span>
                        </>
                      ) : (
                        <>
                          <Circle className="w-3.5 h-3.5" />
                          <span>Mark Eaten</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <img
                      src={
                        resolveAssetUrl(meal.imageUrl) ||
                        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=160'
                      }
                      alt={meal.name}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border border-dark-border"
                    />
                    <div className="overflow-hidden flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-dark-text truncate">{meal.name}</h4>
                      {meal.foodItems ? (
                        <p className="text-xs text-dark-muted mt-1 leading-relaxed line-clamp-2">
                          <span className="text-dark-text/80 font-semibold">Foods: </span>
                          {meal.foodItems}
                        </p>
                      ) : (
                        <p className="text-xs text-dark-muted mt-1 italic">
                          Standard portion as prescribed
                        </p>
                      )}

                      {isDone && meal.completedAt && (
                        <div className="flex items-center gap-1 mt-2 text-[11px] text-lime font-mono">
                          <Clock className="w-3 h-3 shrink-0" />
                          <span>Recorded at {formatTime(meal.completedAt)}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-dark-border flex items-center justify-between text-xs tabular-nums">
                    <span className="font-mono font-bold text-accent-orange">{meal.calories} kcal</span>
                    <div className="flex items-center gap-3 font-mono text-[11px] text-dark-muted">
                      <span><strong className="text-lime">{meal.proteinGrams}g</strong> P</span>
                      <span><strong className="text-accent-orange">{meal.carbsGrams}g</strong> C</span>
                      <span><strong className="text-accent-purple">{meal.fatGrams}g</strong> F</span>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Recipe Discovery */}
      <div className="space-y-5 pt-4 border-t border-dark-border">
        <div>
          <h2 className="text-lg font-display font-bold text-dark-text tracking-tight">
            Recipe Discovery
          </h2>
          <p className="text-xs text-dark-muted">
            Explore nutrient-dense meals with interactive ingredient checklists and step-by-step instructions.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="w-full lg:max-w-sm">
            <Input
              placeholder="Search healthy recipes or ingredients..."
              icon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Tabs
            items={RECIPE_CATEGORIES}
            activeTab={category}
            onChange={setCategory}
            size="sm"
          />
        </div>

        {recipes.length === 0 ? (
          <EmptyState
            icon={UtensilsCrossed}
            compact
            title="No Recipes Found"
            description="Try searching for another ingredient or switching categories."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                onClick={() => setSelectedRecipe(recipe)}
              />
            ))}
          </div>
        )}
      </div>

      <RecipeDetailModal
        recipe={selectedRecipe}
        isOpen={!!selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
        onLogRecipe={handleLogRecipeAsMeal}
      />

      <AddMealModal
        isOpen={isAddMealOpen}
        onClose={() => setIsAddMealOpen(false)}
        onAddMeal={handleAddMeal}
      />
    </div>
  );
}
