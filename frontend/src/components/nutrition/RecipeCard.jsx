import React from 'react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Clock, Flame } from 'lucide-react';
import { resolveAssetUrl } from '../../utils/formatters';

export function RecipeCard({ recipe, onClick }) {
  return (
    <Card
      hoverEffect
      onClick={onClick}
      className="p-0 overflow-hidden cursor-pointer group flex flex-col justify-between hover:border-lime/40 active:scale-[0.99] transition-all"
    >
      <div>
        <div className="relative h-44 w-full overflow-hidden bg-dark-elevated">
          <img
            src={resolveAssetUrl(recipe.imageUrl) || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500'}
            alt={recipe.title}
            className="w-full h-full object-cover group-hover:scale-105 group-active:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-surface via-transparent to-black/35" />

          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <Badge variant="lime" size="sm">
              {recipe.category}
            </Badge>
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-dark-bg/85 text-[11px] font-semibold text-dark-text border border-dark-border tabular-nums">
              <Clock className="w-3 h-3 text-lime" />
              <span>{recipe.prepTimeMinutes || 20}m</span>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-1.5">
          <h3 className="text-sm font-display font-bold text-dark-text group-hover:text-lime group-active:text-lime transition-colors line-clamp-1">
            {recipe.title}
          </h3>
          <p className="text-xs text-dark-muted line-clamp-2 leading-relaxed">
            {recipe.description}
          </p>
        </div>
      </div>

      <div className="px-4 py-3 border-t border-dark-border flex items-center justify-between text-xs tabular-nums">
        <div className="flex items-center gap-1 font-bold text-dark-text">
          <Flame className="w-3.5 h-3.5 text-accent-orange" />
          <span>{recipe.calories} kcal</span>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono font-semibold">
          <span className="text-lime">{recipe.proteinGrams}g P</span>
          <span className="text-accent-orange">{recipe.carbsGrams}g C</span>
          <span className="text-accent-purple">{recipe.fatGrams}g F</span>
        </div>
      </div>
    </Card>
  );
}
