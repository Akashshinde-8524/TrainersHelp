import React, { useState, useEffect } from 'react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Tabs } from '../../components/common/Tabs';
import { AlertBanner } from '../../components/common/AlertBanner';
import { PageHeader } from '../../components/common/PageHeader';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ProgressRing } from '../../components/common/ProgressRing';
import { EmptyState } from '../../components/common/EmptyState';
import { trainerApi } from '../../api/trainerApi';
import { nutritionApi } from '../../api/nutritionApi';
import { exportDietPlanToPdf } from '../../utils/DietPlanPdfExporter';
import { resolveAssetUrl } from '../../utils/formatters';
import {
  UtensilsCrossed,
  Plus,
  Trash2,
  Save,
  Download,
  Clock,
  Sparkles,
  UserCheck,
  FileText,
  Eye,
} from 'lucide-react';

const PRESET_TEMPLATES = [
  {
    name: 'Lean Muscle Bulk',
    calories: 2800,
    protein: 180,
    carbs: 340,
    fat: 80,
    title: 'Hypertrophy & Clean Mass Blueprint',
    guidelines:
      '1. Maintain a slight caloric surplus for muscle synthesis.\n2. Hydrate with 4L water daily.\n3. Take 5g Creatine Monohydrate with post-workout meal.\n4. Prioritize complex carbs around training windows.',
  },
  {
    name: 'Fat Loss & Cutting',
    calories: 1950,
    protein: 175,
    carbs: 170,
    fat: 60,
    title: 'Aggressive Fat Shred & Definition',
    guidelines:
      '1. Caloric deficit with high satiety whole foods.\n2. Minimum 3.5L water daily.\n3. No starchy carbs after 8:00 PM.\n4. Consume 25-35g fiber across daily meals.',
  },
  {
    name: 'Body Recomposition',
    calories: 2400,
    protein: 165,
    carbs: 250,
    fat: 75,
    title: 'Lean Recomposition & Athletic Performance',
    guidelines:
      '1. Keep protein steady at 1.8-2g per kg bodyweight.\n2. Time high-glycemic carbs within 60 minutes after lifting.\n3. Drink 3.5L water daily.\n4. Avoid liquid sugars and processed seed oils.',
  },
  {
    name: 'High Protein Keto',
    calories: 2100,
    protein: 160,
    carbs: 35,
    fat: 145,
    title: 'Ketogenic Fat Adaptation & Focus',
    guidelines:
      '1. Restrict net carbohydrates under 35g.\n2. Supplement with sodium, potassium, and magnesium electrolytes.\n3. Emphasize wild fish, eggs, avocado, and olive oil.\n4. Drink 4L water daily.',
  },
];

const DEFAULT_SAMPLE_MEALS = [
  {
    id: 1,
    mealType: 'BREAKFAST',
    scheduledTime: '08:00 AM',
    name: 'High Protein Oats & Berries',
    foodItems:
      '80g Rolled Oats, 1 Scoop Whey Isolate, 100g Fresh Blueberries, 15g Crushed Almonds, 200ml Almond Milk',
    calories: 520,
    proteinGrams: 42,
    carbsGrams: 65,
    fatGrams: 12,
    imageUrl: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=400',
  },
  {
    id: 2,
    mealType: 'LUNCH',
    scheduledTime: '01:00 PM',
    name: 'Grilled Chicken Breast & Herb Quinoa',
    foodItems:
      '180g Grilled Herb Chicken Breast, 150g Cooked Tri-color Quinoa, 100g Steamed Broccoli, 1 tbsp Extra Virgin Olive Oil',
    calories: 680,
    proteinGrams: 58,
    carbsGrams: 55,
    fatGrams: 18,
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
  },
  {
    id: 3,
    mealType: 'SNACK',
    scheduledTime: '04:30 PM',
    name: 'Greek Yogurt & Mixed Nut Parfait',
    foodItems:
      '200g 0% Greek Yogurt, 1 tbsp Organic Chia Seeds, 20g Mixed Walnuts & Pumpkin Seeds, Dash of Cinnamon',
    calories: 380,
    proteinGrams: 26,
    carbsGrams: 28,
    fatGrams: 16,
    imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400',
  },
  {
    id: 4,
    mealType: 'DINNER',
    scheduledTime: '08:00 PM',
    name: 'Pan-Seared Salmon & Sweet Potato',
    foodItems:
      '170g Pan-seared Wild Salmon Fillet, 200g Roasted Sweet Potato Wedges, Grilled Asparagus Spears with Lemon Zest',
    calories: 720,
    proteinGrams: 50,
    carbsGrams: 62,
    fatGrams: 24,
    imageUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400',
  },
];

const MEAL_TYPE_OPTIONS = [
  { value: 'BREAKFAST', label: 'Breakfast' },
  { value: 'MORNING_SNACK', label: 'Morning Snack' },
  { value: 'LUNCH', label: 'Lunch' },
  { value: 'PRE_WORKOUT', label: 'Pre-Workout' },
  { value: 'POST_WORKOUT', label: 'Post-Workout' },
  { value: 'DINNER', label: 'Dinner' },
  { value: 'SNACK', label: 'Snack' },
  { value: 'EVENING_SNACK', label: 'Evening Snack' },
];

export function DietMacroManagerPage() {
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [loadingClients, setLoadingClients] = useState(true);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [activeTab, setActiveTab] = useState('editor');

  // Plan Form State
  const [planTitle, setPlanTitle] = useState('Personalized Nutrition & Diet Plan');
  const [guidelines, setGuidelines] = useState('');
  const [dailyCalories, setDailyCalories] = useState(2400);
  const [proteinGrams, setProteinGrams] = useState(160);
  const [carbsGrams, setCarbsGrams] = useState(250);
  const [fatGrams, setFatGrams] = useState(80);
  const [meals, setMeals] = useState([]);

  const clientDisplayName = selectedClient?.fullName || selectedClient?.name || 'Client';

  useEffect(() => {
    loadClients();
  }, []);

  useEffect(() => {
    if (selectedClient) {
      loadClientNutrition(selectedClient.id);
    }
  }, [selectedClient]);

  const loadClients = async () => {
    try {
      setLoadingClients(true);
      const res = await trainerApi.getClients();
      if (res.success && res.data) {
        setClients(res.data);
        if (res.data.length > 0) {
          setSelectedClient(res.data[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load clients:', err);
      setErrorMessage('Failed to load clients list.');
    } finally {
      setLoadingClients(false);
    }
  };

  const loadClientNutrition = async (clientId) => {
    try {
      setLoadingPlan(true);
      setSuccessMessage('');
      setErrorMessage('');

      const res = await nutritionApi.getClientPlan(clientId);
      if (res.success && res.data) {
        const plan = res.data;
        setDailyCalories(plan.dailyCalories || 2400);
        setProteinGrams(plan.proteinGrams || 160);
        setCarbsGrams(plan.carbsGrams || 250);
        setFatGrams(plan.fatGrams || 80);
        setPlanTitle(
          plan.planTitle ||
            `${selectedClient?.fullName || selectedClient?.name || 'Client'}'s Custom Diet Plan`
        );
        setGuidelines(plan.guidelines || '');

        if (plan.mealsJson) {
          try {
            const parsed = JSON.parse(plan.mealsJson);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setMeals(parsed);
              return;
            }
          } catch (e) {
            console.error('Failed to parse mealsJson:', e);
          }
        }

        const mealsRes = await nutritionApi.getClientMeals(clientId);
        if (mealsRes.success && mealsRes.data && mealsRes.data.length > 0) {
          setMeals(mealsRes.data);
        } else {
          setMeals([]);
        }
      }
    } catch (err) {
      console.error('Failed to load client nutrition plan:', err);
      setErrorMessage('Could not load existing nutrition plan for client.');
    } finally {
      setLoadingPlan(false);
    }
  };

  const handleApplyPreset = (preset) => {
    setDailyCalories(preset.calories);
    setProteinGrams(preset.protein);
    setCarbsGrams(preset.carbs);
    setFatGrams(preset.fat);
    setPlanTitle(preset.title);
    setGuidelines(preset.guidelines);
    setSuccessMessage(`Preset "${preset.name}" applied. Customize targets or meal items below.`);
    setTimeout(() => setSuccessMessage(''), 4000);
  };

  const handleLoadSampleMeals = () => {
    setMeals(DEFAULT_SAMPLE_MEALS.map((m) => ({ ...m, id: Date.now() + Math.random() })));
    setSuccessMessage('Loaded 4-meal athlete schedule template. Customize times and items as needed.');
    setTimeout(() => setSuccessMessage(''), 4000);
  };

  const handleAddMeal = () => {
    const newMeal = {
      id: Date.now(),
      mealType: 'MEAL',
      scheduledTime: '12:00 PM',
      name: 'Scheduled Meal',
      foodItems: 'Specify exact ingredients and portion sizes...',
      calories: 450,
      proteinGrams: 30,
      carbsGrams: 45,
      fatGrams: 15,
      imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
    };
    setMeals([...meals, newMeal]);
  };

  const handleUpdateMeal = (index, field, value) => {
    setMeals((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleRemoveMeal = (index) => {
    setMeals((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveAndAssign = async () => {
    if (!selectedClient) {
      setErrorMessage('Please select a client to assign the plan to.');
      return;
    }

    if (!dailyCalories || Number(dailyCalories) < 800) {
      setErrorMessage('Daily calories must be at least 800 kcal.');
      return;
    }

    try {
      setSaving(true);
      setErrorMessage('');
      setSuccessMessage('');

      const payload = {
        dailyCalories: Number(dailyCalories),
        proteinGrams: Number(proteinGrams),
        carbsGrams: Number(carbsGrams),
        fatGrams: Number(fatGrams),
        planTitle: planTitle.trim() || 'Personalized Diet & Macro Plan',
        guidelines: guidelines.trim(),
        mealsJson: JSON.stringify(meals),
      };

      const res = await nutritionApi.updatePlan(selectedClient.id, payload);
      if (res.success) {
        setSuccessMessage(`Diet & Macro Plan successfully assigned to ${clientDisplayName}!`);
        setTimeout(() => setSuccessMessage(''), 5000);
      }
    } catch (err) {
      console.error('Failed to assign nutrition plan:', err);
      setErrorMessage(err.response?.data?.message || 'Failed to save and assign nutrition plan.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportPdf = () => {
    if (!selectedClient) return;
    exportDietPlanToPdf({
      plan: {
        planTitle,
        guidelines,
        dailyCalories: Number(dailyCalories),
        proteinGrams: Number(proteinGrams),
        carbsGrams: Number(carbsGrams),
        fatGrams: Number(fatGrams),
        mealsJson: JSON.stringify(meals),
      },
      clientName: clientDisplayName,
      trainerName: 'You (Certified Coach)',
      meals,
    });
  };

  const totalMealCalories = meals.reduce((sum, m) => sum + (Number(m.calories) || 0), 0);
  const totalMealProtein = meals.reduce((sum, m) => sum + (Number(m.proteinGrams) || 0), 0);
  const totalMealCarbs = meals.reduce((sum, m) => sum + (Number(m.carbsGrams) || 0), 0);
  const totalMealFat = meals.reduce((sum, m) => sum + (Number(m.fatGrams) || 0), 0);

  const calculatedMacroKcal = proteinGrams * 4 + carbsGrams * 4 + fatGrams * 9;
  const kcalDiff = dailyCalories - totalMealCalories;

  const editorTabs = [
    { id: 'editor', label: 'Plan & Meal Editor', icon: FileText },
    { id: 'preview', label: 'Live Client Preview', icon: Eye },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        eyebrow="Nutrition Programming"
        title="Universal Diet & Macro Manager"
        subtitle="Create macro budgets, schedule daily meals, and export PDF diet charts per client."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={Download}
              onClick={handleExportPdf}
              disabled={!selectedClient}
            >
              Export PDF
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={Save}
              isLoading={saving}
              onClick={handleSaveAndAssign}
              disabled={!selectedClient || loadingPlan}
            >
              Assign to Client
            </Button>
          </>
        }
      />

      {successMessage && (
        <AlertBanner variant="success" message={successMessage} onDismiss={() => setSuccessMessage('')} />
      )}
      {errorMessage && (
        <AlertBanner variant="error" message={errorMessage} onDismiss={() => setErrorMessage('')} />
      )}

      {/* 1. Client Selector */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-dark-muted flex items-center gap-1.5">
            <UserCheck className="w-4 h-4 text-lime" /> Select Client to Manage
          </span>
          <span className="text-xs text-dark-muted font-mono tabular-nums">
            {clients.length} Active Clients
          </span>
        </div>

        {loadingClients ? (
          <div className="py-4 text-center text-xs text-dark-muted animate-pulse">
            Loading your clients...
          </div>
        ) : clients.length === 0 ? (
          <p className="text-xs text-dark-muted py-2">No active clients found yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {clients.map((client) => {
              const isSelected = selectedClient?.id === client.id;
              return (
                <button
                  type="button"
                  key={client.id}
                  onClick={() => setSelectedClient(client)}
                  className={`text-left p-3 rounded-xl border transition-colors flex items-center gap-3 ${
                    isSelected
                      ? 'bg-lime-dim border-lime/50 text-dark-text'
                      : 'bg-dark-secondary border-dark-border hover:border-lime/40 text-dark-muted hover:text-dark-text'
                  }`}
                >
                  <img
                    src={
                      resolveAssetUrl(client.avatarUrl) ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'
                    }
                    alt={client.fullName || client.name}
                    className="w-10 h-10 rounded-xl object-cover shrink-0 border border-dark-border"
                  />
                  <div className="overflow-hidden flex-1">
                    <p className="text-xs font-bold text-dark-text truncate">
                      {client.fullName || client.name}
                    </p>
                    <p className="text-[11px] text-dark-muted truncate">
                      {client.weeklyConsistency !== undefined
                        ? `${client.weeklyConsistency}% Consistency`
                        : client.goal || 'Active Client'}
                    </p>
                  </div>
                  {isSelected && <span className="w-2 h-2 rounded-full bg-lime shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </Card>

      {/* Tabs */}
      <Tabs items={editorTabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'editor' ? (
        <div className="space-y-6">
          {/* Quick Macro Presets */}
          <div className="space-y-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-dark-muted flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-lime" /> Quick Macro Presets
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {PRESET_TEMPLATES.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="p-3.5 rounded-xl bg-dark-surface border border-dark-border hover:border-lime/45 text-left transition-colors group"
                >
                  <span className="text-xs font-bold text-dark-text block group-hover:text-lime">
                    {preset.name}
                  </span>
                  <span className="text-[11px] text-dark-muted block mt-0.5 tabular-nums">
                    {preset.calories} kcal · {preset.protein}g P
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 1. Plan Details */}
          <Card className="space-y-4">
            <h3 className="text-sm font-display font-bold text-dark-text uppercase tracking-wider">
              1. Plan Details &amp; Nutritional Guidelines
            </h3>

            <div className="grid grid-cols-1 gap-4">
              <Input
                label="Plan Title"
                placeholder="e.g. 12-Week Lean Hypertrophy & Recomposition"
                value={planTitle}
                onChange={(e) => setPlanTitle(e.target.value)}
              />

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-dark-muted uppercase tracking-wider block">
                  Coach Instructions &amp; Guidelines
                </label>
                <textarea
                  rows={4}
                  value={guidelines}
                  onChange={(e) => setGuidelines(e.target.value)}
                  placeholder="e.g. 1. Drink 3.5L of water throughout the day.&#10;2. Space meals 3-4 hours apart."
                  className="w-full bg-dark-input border border-dark-border rounded-xl p-3.5 text-xs text-dark-text placeholder:text-dark-muted/60 focus:outline-none focus:border-lime focus:ring-2 focus:ring-lime/25 transition-colors leading-relaxed"
                />
              </div>
            </div>
          </Card>

          {/* 2. Daily Macro Targets */}
          <Card className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-display font-bold text-dark-text uppercase tracking-wider">
                  2. Daily Macronutrient Targets
                </h3>
                <p className="text-xs text-dark-muted">
                  Set energy and macro breakdown for {clientDisplayName}.
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[10px] text-dark-muted uppercase font-semibold block">
                  Macro Energy Sum
                </span>
                <span className="text-xs font-mono font-bold text-accent-orange tabular-nums">
                  {calculatedMacroKcal} kcal
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Input
                label="Daily Calories (kcal)"
                type="number"
                value={dailyCalories}
                onChange={(e) => setDailyCalories(e.target.value)}
                min="800"
                max="10000"
              />
              <Input
                label="Protein (g) · 4 kcal/g"
                type="number"
                value={proteinGrams}
                onChange={(e) => setProteinGrams(e.target.value)}
                min="20"
                max="500"
              />
              <Input
                label="Carbs (g) · 4 kcal/g"
                type="number"
                value={carbsGrams}
                onChange={(e) => setCarbsGrams(e.target.value)}
                min="0"
                max="1000"
              />
              <Input
                label="Fat (g) · 9 kcal/g"
                type="number"
                value={fatGrams}
                onChange={(e) => setFatGrams(e.target.value)}
                min="10"
                max="300"
              />
            </div>
          </Card>

          {/* 3. Scheduled Meals */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-display font-bold text-dark-text uppercase tracking-wider flex items-center gap-2">
                  <Clock className="w-4 h-4 text-lime" /> 3. Meal Schedule &amp; Food Prescriptions ({meals.length})
                </h3>
                <p className="text-xs text-dark-muted">
                  Configure exact timings, meal names, ingredients, and nutritional values.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" icon={Sparkles} onClick={handleLoadSampleMeals}>
                  Load 4-Meal Template
                </Button>
                <Button variant="primary" size="sm" icon={Plus} onClick={handleAddMeal}>
                  Add Meal
                </Button>
              </div>
            </div>

            {/* Balance Bar */}
            <div className="p-4 rounded-xl bg-dark-secondary border border-dark-border flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-6 text-xs tabular-nums">
                <div>
                  <span className="text-[10px] text-dark-muted uppercase font-semibold block">Meals Total</span>
                  <span className="font-mono font-bold text-dark-text">{totalMealCalories} kcal</span>
                </div>
                <div>
                  <span className="text-[10px] text-dark-muted uppercase font-semibold block">Target</span>
                  <span className="font-mono font-bold text-lime">{dailyCalories} kcal</span>
                </div>
                <div>
                  <span className="text-[10px] text-dark-muted uppercase font-semibold block">Difference</span>
                  <span
                    className={`font-mono font-bold ${
                      Math.abs(kcalDiff) <= 100 ? 'text-lime' : 'text-accent-orange'
                    }`}
                  >
                    {kcalDiff > 0 ? `-${kcalDiff} kcal remaining` : `+${Math.abs(kcalDiff)} kcal over`}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                <span className="text-lime font-semibold">P: {totalMealProtein}g / {proteinGrams}g</span>
                <span className="text-accent-orange font-semibold">C: {totalMealCarbs}g / {carbsGrams}g</span>
                <span className="text-accent-purple font-semibold">F: {totalMealFat}g / {fatGrams}g</span>
              </div>
            </div>

            {meals.length === 0 ? (
              <EmptyState
                icon={UtensilsCrossed}
                compact
                title="No Scheduled Meals Configured"
                description="Add meals manually or load our 4-meal athlete template to prescribe exact timings and ingredients."
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button variant="primary" size="sm" icon={Plus} onClick={handleAddMeal}>
                      Add First Meal
                    </Button>
                    <Button variant="outline" size="sm" icon={Sparkles} onClick={handleLoadSampleMeals}>
                      Load Template
                    </Button>
                  </div>
                }
              />
            ) : (
              <div className="space-y-4">
                {meals.map((meal, index) => (
                  <Card key={meal.id || index} className="space-y-4">
                    <div className="flex items-center justify-between border-b border-dark-border pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-full bg-lime-dim text-lime font-bold text-xs flex items-center justify-center tabular-nums">
                          {index + 1}
                        </span>
                        <span className="text-xs font-bold text-dark-text uppercase tracking-wider">
                          Meal #{index + 1}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveMeal(index)}
                        className="p-1.5 rounded-lg hover:bg-accent-redDim text-dark-muted hover:text-accent-red transition-colors"
                        title="Remove Meal"
                        aria-label="Remove Meal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <Input
                        label="Scheduled Time"
                        placeholder="e.g. 08:00 AM, 01:30 PM"
                        value={meal.scheduledTime || ''}
                        onChange={(e) => handleUpdateMeal(index, 'scheduledTime', e.target.value)}
                      />

                      <Select
                        label="Meal Type"
                        value={meal.mealType || 'BREAKFAST'}
                        options={MEAL_TYPE_OPTIONS}
                        onChange={(e) => handleUpdateMeal(index, 'mealType', e.target.value)}
                      />

                      <Input
                        label="Meal Name"
                        placeholder="e.g. Grilled Chicken & Quinoa Bowl"
                        value={meal.name || ''}
                        onChange={(e) => handleUpdateMeal(index, 'name', e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-dark-muted uppercase tracking-wider block">
                        Prescribed Food Items &amp; Quantities
                      </label>
                      <textarea
                        rows={2}
                        value={meal.foodItems || ''}
                        onChange={(e) => handleUpdateMeal(index, 'foodItems', e.target.value)}
                        placeholder="e.g. 180g Grilled Chicken Breast, 150g Tri-color Quinoa, 100g Steamed Broccoli"
                        className="w-full bg-dark-input border border-dark-border rounded-xl p-3 text-xs text-dark-text placeholder:text-dark-muted/60 focus:outline-none focus:border-lime focus:ring-2 focus:ring-lime/25 transition-colors"
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-dark-border">
                      <Input
                        label="Calories (kcal)"
                        type="number"
                        value={meal.calories || 0}
                        onChange={(e) => handleUpdateMeal(index, 'calories', Number(e.target.value))}
                      />
                      <Input
                        label="Protein (g)"
                        type="number"
                        value={meal.proteinGrams || 0}
                        onChange={(e) => handleUpdateMeal(index, 'proteinGrams', Number(e.target.value))}
                      />
                      <Input
                        label="Carbs (g)"
                        type="number"
                        value={meal.carbsGrams || 0}
                        onChange={(e) => handleUpdateMeal(index, 'carbsGrams', Number(e.target.value))}
                      />
                      <Input
                        label="Fat (g)"
                        type="number"
                        value={meal.fatGrams || 0}
                        onChange={(e) => handleUpdateMeal(index, 'fatGrams', Number(e.target.value))}
                      />
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Action Bar */}
          <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-dark-border">
            <span className="text-xs text-dark-muted">
              Assigning will immediately sync today&apos;s meal schedule for {clientDisplayName}.
            </span>
            <Button
              variant="primary"
              size="md"
              icon={Save}
              isLoading={saving}
              onClick={handleSaveAndAssign}
              disabled={!selectedClient}
            >
              Save &amp; Assign to {clientDisplayName}
            </Button>
          </div>
        </div>
      ) : (
        /* LIVE CLIENT PREVIEW TAB */
        <div className="space-y-6">
          <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] text-lime uppercase font-bold tracking-wider block">
                Live Client Screen Preview
              </span>
              <h3 className="text-sm font-bold text-dark-text">
                This is the exact diet chart {clientDisplayName} will see in their portal.
              </h3>
            </div>
            <Button variant="outline" size="sm" icon={Download} onClick={handleExportPdf}>
              Export PDF
            </Button>
          </Card>

          <Card className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-5">
                <ProgressRing percentage={0} subtext="Consumed" size={104} strokeWidth={9} />
                <div>
                  <span className="text-[10px] text-dark-muted font-semibold uppercase tracking-wider block">
                    Daily Energy Target
                  </span>
                  <div className="flex items-baseline gap-1.5 mt-0.5 tabular-nums">
                    <span className="text-2xl font-display font-bold text-dark-text">0</span>
                    <span className="text-sm font-semibold text-dark-muted">/ {dailyCalories} kcal</span>
                  </div>
                  <p className="text-xs text-dark-muted mt-1">{dailyCalories} kcal remaining today</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-dark-secondary border border-dark-border self-start sm:self-center">
                <div className="w-8 h-8 rounded-lg bg-lime-dim border border-lime/30 flex items-center justify-center text-lime shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-semibold text-dark-muted uppercase tracking-wider block">
                    Plan Prescribed
                  </span>
                  <span className="text-xs font-bold text-dark-text">
                    {planTitle || 'Customized Nutrition Plan'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-dark-border">
              <ProgressBar
                label="Protein"
                value={0}
                max={Number(proteinGrams) || 1}
                valueLabel={`0 / ${proteinGrams}g`}
                color="lime"
              />
              <ProgressBar
                label="Carbohydrates"
                value={0}
                max={Number(carbsGrams) || 1}
                valueLabel={`0 / ${carbsGrams}g`}
                color="orange"
              />
              <ProgressBar
                label="Healthy Fats"
                value={0}
                max={Number(fatGrams) || 1}
                valueLabel={`0 / ${fatGrams}g`}
                color="purple"
              />
            </div>
          </Card>

          {guidelines && (
            <Card variant="secondary" className="space-y-1.5">
              <span className="text-[10px] text-lime uppercase font-bold tracking-wider block">
                Coach Guidelines &amp; Instructions
              </span>
              <p className="text-xs text-dark-text/90 whitespace-pre-line leading-relaxed">
                {guidelines}
              </p>
            </Card>
          )}

          <div className="space-y-3">
            <h4 className="text-sm font-display font-bold text-dark-text uppercase tracking-wider">
              Scheduled Meals ({meals.length})
            </h4>

            {meals.map((meal, i) => (
              <Card
                key={i}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-11 h-11 rounded-xl bg-dark-secondary flex items-center justify-center text-lime shrink-0 border border-dark-border">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div className="overflow-hidden">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-lime uppercase">
                        {meal.scheduledTime || 'Scheduled'}
                      </span>
                      <span className="text-[10px] text-dark-muted uppercase">· {meal.mealType}</span>
                    </div>
                    <h5 className="text-xs font-bold text-dark-text truncate">{meal.name}</h5>
                    <p className="text-[11px] text-dark-muted truncate mt-0.5">{meal.foodItems}</p>
                  </div>
                </div>

                <div className="text-right shrink-0 tabular-nums">
                  <span className="text-xs font-bold font-mono text-accent-orange block">
                    {meal.calories} kcal
                  </span>
                  <span className="text-[10px] text-dark-muted font-mono block">
                    P: {meal.proteinGrams}g | C: {meal.carbsGrams}g | F: {meal.fatGrams}g
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
