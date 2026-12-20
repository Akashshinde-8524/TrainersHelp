import React, { useState, useEffect } from 'react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { AlertBanner } from '../../components/common/AlertBanner';
import { TrainerDetailModal } from '../../components/trainers/TrainerDetailModal';
import { clientApi } from '../../api/clientApi';
import { formatCurrencyINR, resolveAssetUrl } from '../../utils/formatters';
import {
  Search,
  Star,
  Users,
  Briefcase,
  Layers,
  Trophy,
  ArrowRight,
  ShieldCheck,
  Compass,
} from 'lucide-react';

const CATEGORY_FILTERS = [
  'All',
  'Weight Loss',
  'Muscle Gain',
  'Strength',
  'HIIT',
  'Pilates',
  'Mobility',
];

export function FindTrainersPage() {
  const [trainers, setTrainers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadTrainers();
  }, []);

  const loadTrainers = async (search = '') => {
    setIsLoading(true);
    setError('');
    try {
      const res = await clientApi.getAvailableTrainers(search);
      if (res.success && res.data) {
        setTrainers(res.data);
      }
    } catch (err) {
      console.error('Failed to load trainers:', err);
      setError('Could not load available coaches.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadTrainers(searchQuery);
  };

  const handleOpenTrainer = (trainer) => {
    setSelectedTrainer(trainer);
    setIsModalOpen(true);
  };

  const filteredTrainers = trainers.filter((t) => {
    if (selectedCategory === 'All') return true;
    const specs = (t.specializations || '').toLowerCase();
    const bio = (t.bio || '').toLowerCase();
    const cat = selectedCategory.toLowerCase();
    return specs.includes(cat) || bio.includes(cat);
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        eyebrow="Coaching Directory"
        title="Find Your Personal Trainer"
        subtitle="Browse coach profiles, coaching credentials, session packages, and transformation showcases."
        actions={
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full sm:w-80">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by coach or skill..."
              icon={Search}
              containerClassName="flex-1"
            />
            <Button type="submit" variant="primary" size="md">
              Search
            </Button>
          </form>
        }
      />

      {error && <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />}

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORY_FILTERS.map((cat) => (
          <button
            type="button"
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold shrink-0 border transition-colors ${
              selectedCategory === cat
                ? 'bg-lime text-lime-fg border-lime font-bold'
                : 'bg-dark-surface border-dark-border text-dark-muted hover:text-dark-text'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Coaches Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 bg-dark-surface border border-dark-border rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filteredTrainers.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No Coaches Found"
          description="Try adjusting your search keyword or clearing the specialty filter."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                loadTrainers('');
              }}
            >
              Clear Filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTrainers.map((trainer) => {
            const specList = trainer.specializations
              ? trainer.specializations.split(',').map((s) => s.trim()).filter(Boolean)
              : [];

            let plansCount = 0;
            if (trainer.sessionPlansJson) {
              try {
                const parsed = JSON.parse(trainer.sessionPlansJson);
                if (Array.isArray(parsed)) plansCount = parsed.length;
              } catch {}
            }

            let transCount = 0;
            if (trainer.transformationsJson) {
              try {
                const parsed = JSON.parse(trainer.transformationsJson);
                if (Array.isArray(parsed)) transCount = parsed.length;
              } catch {}
            }

            return (
              <Card
                key={trainer.id}
                className={`p-5 flex flex-col justify-between relative ${
                  trainer.isConnected ? 'border-lime/40 bg-lime/[0.02]' : ''
                }`}
              >
                {trainer.isConnected && (
                  <div className="absolute top-4 right-4">
                    <Badge variant="lime" size="sm">
                      <ShieldCheck className="w-3 h-3" />
                      Your Coach
                    </Badge>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div className="relative shrink-0">
                      <img
                        src={
                          resolveAssetUrl(trainer.avatarUrl) ||
                          'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=200'
                        }
                        alt={trainer.fullName}
                        className="w-14 h-14 rounded-2xl object-cover border border-dark-border"
                      />
                      {trainer.rating != null && (
                        <span className="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-dark-bg border border-lime/35 text-[9px] font-bold text-lime flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5 fill-lime text-lime" />
                          {trainer.rating}
                        </span>
                      )}
                    </div>

                    <div className="overflow-hidden pr-10">
                      <h3 className="text-base font-display font-bold text-dark-text truncate">
                        {trainer.fullName}
                      </h3>
                      <p className="text-xs text-lime font-medium">Personal Trainer</p>

                      <div className="flex items-center gap-2.5 mt-1 text-[11px] text-dark-muted tabular-nums">
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-3 h-3 text-lime" />
                          {trainer.experienceYears || 5}+ yrs
                        </span>
                        {trainer.activeClientsCount != null && (
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3 text-lime" />
                            {trainer.activeClientsCount} athletes
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-dark-muted line-clamp-2 leading-relaxed">
                    {trainer.bio ||
                      'Certified trainer helping clients build sustainable habits and progressive training routines.'}
                  </p>

                  {specList.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {specList.slice(0, 3).map((spec, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-lg bg-dark-secondary border border-dark-border text-dark-muted text-[10px] font-medium"
                        >
                          {spec}
                        </span>
                      ))}
                      {specList.length > 3 && (
                        <span className="text-[10px] text-lime font-semibold self-center">
                          +{specList.length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-dark-border text-[11px]">
                    <div className="p-2 rounded-xl bg-dark-secondary border border-dark-border flex items-center gap-1.5 text-dark-text">
                      <Layers className="w-3.5 h-3.5 text-lime shrink-0" />
                      <span className="truncate">
                        {plansCount > 0 ? `${plansCount} Plans` : 'Custom Plans'}
                      </span>
                    </div>
                    <div className="p-2 rounded-xl bg-dark-secondary border border-dark-border flex items-center gap-1.5 text-dark-text">
                      <Trophy className="w-3.5 h-3.5 text-lime shrink-0" />
                      <span className="truncate">
                        {transCount > 0 ? `${transCount} Results` : 'Transformations'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-dark-border flex items-center justify-between gap-2">
                  <div className="tabular-nums">
                    <span className="text-[10px] text-dark-muted uppercase font-semibold block">
                      Starting At
                    </span>
                    <span className="text-sm font-bold text-dark-text">
                      {formatCurrencyINR(trainer.sessionFeeSingle || 750)}
                      <span className="text-[10px] text-dark-muted font-normal"> / session</span>
                    </span>
                  </div>

                  <Button
                    variant={trainer.isConnected ? 'outline' : 'primary'}
                    size="sm"
                    icon={ArrowRight}
                    iconPosition="right"
                    onClick={() => handleOpenTrainer(trainer)}
                  >
                    View Plans
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <TrainerDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        trainer={selectedTrainer}
      />
    </div>
  );
}
