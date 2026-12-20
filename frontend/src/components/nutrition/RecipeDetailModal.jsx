import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Clock, Check, Utensils, ChefHat, Plus } from 'lucide-react';
import { resolveAssetUrl } from '../../utils/formatters';

export function RecipeDetailModal({ recipe, isOpen, onClose, onLogRecipe }) {
  const [checkedIngredients, setCheckedIngredients] = useState({});

  if (!recipe) return null;

  const toggleIngredient = (idx) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const handleLog = () => {
    if (onLogRecipe) {
      onLogRecipe(recipe);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={recipe.title}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5">
        <div className="relative h-56 md:h-64 w-full rounded-xl overflow-hidden border border-dark-border bg-dark-elevated">
          <img
            src={resolveAssetUrl(recipe.imageUrl) || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=700'}
            alt={recipe.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-surface/90 via-transparent to-transparent" />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <Badge variant="lime" size="md">
              {recipe.category}
            </Badge>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-dark-bg/85 text-xs font-semibold text-dark-text border border-dark-border tabular-nums">
              <Clock className="w-3.5 h-3.5 text-lime" />
              <span>{recipe.prepTimeMinutes || 20} min prep</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 text-center p-3.5 rounded-xl bg-dark-secondary border border-dark-border tabular-nums">
          <div className="border-r border-dark-border">
            <span className="text-[10px] text-dark-muted uppercase font-semibold block">Energy</span>
            <span className="text-sm font-bold text-dark-text">{recipe.calories} kcal</span>
          </div>
          <div className="border-r border-dark-border">
            <span className="text-[10px] text-dark-muted uppercase font-semibold block">Protein</span>
            <span className="text-sm font-bold text-lime">{recipe.proteinGrams}g</span>
          </div>
          <div className="border-r border-dark-border">
            <span className="text-[10px] text-dark-muted uppercase font-semibold block">Carbs</span>
            <span className="text-sm font-bold text-accent-orange">{recipe.carbsGrams}g</span>
          </div>
          <div>
            <span className="text-[10px] text-dark-muted uppercase font-semibold block">Fats</span>
            <span className="text-sm font-bold text-accent-purple">{recipe.fatGrams}g</span>
          </div>
        </div>

        <p className="text-xs md:text-sm text-dark-muted leading-relaxed">{recipe.description}</p>

        <div className="space-y-2.5">
          <h4 className="text-xs font-bold text-dark-text uppercase tracking-wider flex items-center gap-2">
            <Utensils className="w-4 h-4 text-lime" />
            <span>Ingredients Checklist</span>
          </h4>
          <div className="space-y-1.5">
            {recipe.ingredients?.map((ing, idx) => {
              const isChecked = checkedIngredients[idx];
              return (
                <div
                  key={idx}
                  onClick={() => toggleIngredient(idx)}
                  className={`flex items-center gap-3 p-2.5 rounded-xl border text-xs cursor-pointer select-none transition-colors ${
                    isChecked
                      ? 'bg-lime-dim border-lime/25 text-dark-muted line-through'
                      : 'bg-dark-secondary border-dark-border text-dark-text hover:border-lime/40'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                      isChecked
                        ? 'bg-lime border-lime text-lime-fg'
                        : 'border-dark-border bg-dark-input'
                    }`}
                  >
                    {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <span>{ing}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-xs font-bold text-dark-text uppercase tracking-wider flex items-center gap-2">
            <ChefHat className="w-4 h-4 text-lime" />
            <span>Instructions</span>
          </h4>
          <div className="space-y-2">
            {recipe.instructions?.map((step, idx) => (
              <div key={idx} className="flex items-start gap-3 text-xs leading-relaxed">
                <span className="w-6 h-6 rounded-full bg-lime-dim text-lime font-bold flex items-center justify-center shrink-0 border border-lime/25 mt-0.5 tabular-nums">
                  {idx + 1}
                </span>
                <p className="text-dark-text/90 pt-0.5">{step}</p>
              </div>
            ))}
          </div>
        </div>

        {onLogRecipe && (
          <div className="pt-4 border-t border-dark-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-dark-muted">
              Add this recipe to today&apos;s meal log to track calories and macros.
            </p>
            <Button type="button" variant="primary" size="sm" icon={Plus} onClick={handleLog}>
              Add to Today&apos;s Meals
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
