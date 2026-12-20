import React, { useState, useEffect } from 'react';
import {
  History,
  Scale,
  Flame,
  Zap,
  Trash2,
  ArrowUpDown,
  TrendingDown,
  TrendingUp,
  Minus,
  Calendar,
  Clock,
  Sparkles,
  RefreshCw,
  X,
} from 'lucide-react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Tabs } from '../common/Tabs';
import { AlertBanner } from '../common/AlertBanner';
import { EmptyState } from '../common/EmptyState';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { calculatorApi } from '../../api/calculatorApi';

const FILTER_TABS = [
  { id: 'ALL', label: 'All Estimates' },
  { id: 'BMI', label: 'BMI' },
  { id: 'BMR', label: 'BMR' },
  { id: 'TDEE', label: 'TDEE' },
];

export function CalculationHistoryView({ onRefreshHistorySignal }) {
  const [history, setHistory] = useState([]);
  const [filterType, setFilterType] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedForCompare, setSelectedForCompare] = useState([]);
  const [comparisonResult, setComparisonResult] = useState(null);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, [filterType, onRefreshHistorySignal]);

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const res = await calculatorApi.getHistory(filterType);
      if (res.success && res.data) {
        setHistory(res.data);
      }
    } catch (err) {
      console.error('Failed to load calculation history:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteItem = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this historical calculation?')) return;
    try {
      await calculatorApi.deleteHistoryItem(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
      setSelectedForCompare((prev) => prev.filter((item) => item.id !== id));
      if (
        comparisonResult &&
        (comparisonResult.itemA.id === id || comparisonResult.itemB.id === id)
      ) {
        setComparisonResult(null);
      }
      showNotification('Calculation record removed.');
    } catch (err) {
      console.error('Failed to delete history item:', err);
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm('Clear all calculation history records? This cannot be undone.')) return;
    try {
      await calculatorApi.clearHistory();
      setHistory([]);
      setSelectedForCompare([]);
      setComparisonResult(null);
      showNotification('Calculation history cleared.');
    } catch (err) {
      console.error('Failed to clear history:', err);
    }
  };

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const toggleSelectForCompare = (item) => {
    if (selectedForCompare.some((x) => x.id === item.id)) {
      setSelectedForCompare((prev) => prev.filter((x) => x.id !== item.id));
      setComparisonResult(null);
      return;
    }

    if (selectedForCompare.length >= 2) {
      setSelectedForCompare([selectedForCompare[0], item]);
    } else {
      setSelectedForCompare((prev) => [...prev, item]);
    }
  };

  const handleRunComparison = () => {
    if (selectedForCompare.length !== 2) return;

    const [first, second] = selectedForCompare;
    const dateA = new Date(first.calculatedAt).getTime();
    const dateB = new Date(second.calculatedAt).getTime();

    const itemA = dateA <= dateB ? first : second;
    const itemB = dateA <= dateB ? second : first;

    const diff = +(itemB.resultValue - itemA.resultValue).toFixed(1);
    const percentChange =
      itemA.resultValue > 0
        ? +(((itemB.resultValue - itemA.resultValue) / itemA.resultValue) * 100).toFixed(1)
        : 0;

    setComparisonResult({
      itemA,
      itemB,
      diff,
      percentChange,
      isSameType: itemA.calculatorType === itemB.calculatorType,
    });
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'BMI':
        return <Scale className="w-4 h-4 text-accent-cyan" />;
      case 'BMR':
        return <Flame className="w-4 h-4 text-accent-orange" />;
      case 'TDEE':
        return <Zap className="w-4 h-4 text-lime" />;
      default:
        return <History className="w-4 h-4 text-dark-text" />;
    }
  };

  const getTypeVariant = (type) => {
    switch (type) {
      case 'BMI':
        return 'cyan';
      case 'BMR':
        return 'orange';
      case 'TDEE':
        return 'lime';
      default:
        return 'muted';
    }
  };

  const formatUnit = (type) => (type === 'BMI' ? 'kg/m²' : 'kcal/day');

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-5">
      {notification && <AlertBanner variant="success" message={notification} />}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-display font-bold text-dark-text flex items-center gap-2">
            <History className="w-5 h-5 text-lime" /> Calculation History &amp; Comparison
          </h2>
          <p className="text-xs text-dark-muted mt-0.5">
            Select any two saved calculations to compare older and newer estimates side by side.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <Button variant="danger" size="xs" icon={Trash2} onClick={handleClearHistory}>
              Clear All
            </Button>
          )}
          <Button variant="secondary" size="xs" icon={RefreshCw} onClick={fetchHistory}>
            Refresh
          </Button>
        </div>
      </div>

      {/* Filters & Compare Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-dark-surface p-3 rounded-2xl border border-dark-border">
        <Tabs
          items={FILTER_TABS}
          activeTab={filterType}
          onChange={(type) => {
            setFilterType(type);
            setSelectedForCompare([]);
            setComparisonResult(null);
          }}
          size="sm"
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs text-dark-muted tabular-nums">
            {selectedForCompare.length} of 2 selected
          </span>
          <Button
            size="xs"
            variant="primary"
            icon={ArrowUpDown}
            disabled={selectedForCompare.length !== 2}
            onClick={handleRunComparison}
          >
            Compare Selected
          </Button>
          {selectedForCompare.length > 0 && (
            <Button
              size="xs"
              variant="ghost"
              onClick={() => {
                setSelectedForCompare([]);
                setComparisonResult(null);
              }}
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Side-by-Side Comparison Panel */}
      {comparisonResult && (
        <Card className="border-lime/45 relative space-y-4">
          <button
            type="button"
            onClick={() => setComparisonResult(null)}
            aria-label="Close comparison"
            className="absolute top-4 right-4 text-dark-muted hover:text-dark-text p-1.5 rounded-lg hover:bg-dark-tint"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-lime-dim text-lime flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-display font-bold text-dark-text">
                Historical Comparison Analysis
              </h3>
              <p className="text-[11px] text-dark-muted">
                {comparisonResult.itemA.calculatorType} from {formatDate(comparisonResult.itemA.calculatedAt)} vs{' '}
                {formatDate(comparisonResult.itemB.calculatedAt)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            <div className="bg-dark-secondary border border-dark-border rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-dark-muted uppercase tracking-wider">
                  Earlier Record
                </span>
                <Badge variant={getTypeVariant(comparisonResult.itemA.calculatorType)} size="sm">
                  {comparisonResult.itemA.calculatorType}
                </Badge>
              </div>
              <div className="text-2xl font-display font-bold text-dark-text tabular-nums">
                {comparisonResult.itemA.resultValue}
                <span className="text-xs font-normal text-dark-muted ml-1">
                  {formatUnit(comparisonResult.itemA.calculatorType)}
                </span>
              </div>
              <div className="text-xs text-lime font-semibold">
                {comparisonResult.itemA.resultCategory || 'Computed Value'}
              </div>
              <div className="text-[11px] text-dark-muted pt-2 border-t border-dark-border">
                {comparisonResult.itemA.inputsSummary}
              </div>
              <div className="text-[10px] text-dark-muted flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatDate(comparisonResult.itemA.calculatedAt)}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center text-center p-4 bg-dark-elevated rounded-xl border border-dark-border tabular-nums">
              <span className="text-[10px] font-bold text-dark-muted uppercase tracking-wider mb-1">
                Net Change (Δ)
              </span>
              <div
                className={`text-2xl font-display font-bold flex items-center gap-1 ${
                  comparisonResult.diff > 0
                    ? 'text-accent-orange'
                    : comparisonResult.diff < 0
                    ? 'text-accent-cyan'
                    : 'text-dark-text'
                }`}
              >
                {comparisonResult.diff > 0 ? (
                  <TrendingUp className="w-5 h-5" />
                ) : comparisonResult.diff < 0 ? (
                  <TrendingDown className="w-5 h-5" />
                ) : (
                  <Minus className="w-5 h-5" />
                )}
                {comparisonResult.diff > 0 ? `+${comparisonResult.diff}` : comparisonResult.diff}
                <span className="text-xs font-normal text-dark-muted">
                  {formatUnit(comparisonResult.itemB.calculatorType)}
                </span>
              </div>
              <div className="text-xs font-semibold text-dark-muted mt-1">
                {comparisonResult.percentChange > 0
                  ? `+${comparisonResult.percentChange}%`
                  : `${comparisonResult.percentChange}%`}{' '}
                change
              </div>
            </div>

            <div className="bg-dark-secondary border border-lime/35 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-lime uppercase tracking-wider">
                  Latest Record
                </span>
                <Badge variant={getTypeVariant(comparisonResult.itemB.calculatorType)} size="sm">
                  {comparisonResult.itemB.calculatorType}
                </Badge>
              </div>
              <div className="text-2xl font-display font-bold text-dark-text tabular-nums">
                {comparisonResult.itemB.resultValue}
                <span className="text-xs font-normal text-dark-muted ml-1">
                  {formatUnit(comparisonResult.itemB.calculatorType)}
                </span>
              </div>
              <div className="text-xs text-lime font-semibold">
                {comparisonResult.itemB.resultCategory || 'Computed Value'}
              </div>
              <div className="text-[11px] text-dark-muted pt-2 border-t border-dark-border">
                {comparisonResult.itemB.inputsSummary}
              </div>
              <div className="text-[10px] text-dark-muted flex items-center gap-1">
                <Clock className="w-3 h-3 text-lime" />
                {formatDate(comparisonResult.itemB.calculatedAt)}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Saved History Cards */}
      {isLoading ? (
        <div className="py-12 flex justify-center">
          <LoadingSpinner label="Loading historical calculations..." />
        </div>
      ) : history.length === 0 ? (
        <EmptyState
          icon={History}
          title="No Calculations Saved Yet"
          description="Save estimates using the BMI, BMR, or TDEE tabs above. Historical records remain untouched so you can compare progress over time."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {history.map((item) => {
            const isSelected = selectedForCompare.some((x) => x.id === item.id);
            return (
              <Card
                key={item.id}
                hoverEffect
                onClick={() => toggleSelectForCompare(item)}
                className={`p-4 cursor-pointer transition-colors border ${
                  isSelected
                    ? 'border-lime bg-lime/[0.04]'
                    : 'border-dark-border'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-dark-secondary border border-dark-border flex items-center justify-center shrink-0">
                      {getTypeIcon(item.calculatorType)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant={getTypeVariant(item.calculatorType)} size="sm">
                          {item.calculatorType}
                        </Badge>
                        <span className="text-[11px] text-dark-muted flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(item.calculatedAt)}
                        </span>
                      </div>
                      <div className="text-lg font-display font-bold text-dark-text mt-1 tabular-nums">
                        {item.resultValue}{' '}
                        <span className="text-xs font-normal text-dark-muted">
                          {formatUnit(item.calculatorType)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <div
                      className={`w-5 h-5 rounded border flex items-center justify-center text-xs font-bold transition-colors ${
                        isSelected
                          ? 'bg-lime border-lime text-lime-fg'
                          : 'border-dark-border bg-dark-input text-transparent'
                      }`}
                    >
                      {isSelected ? '✓' : ''}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteItem(item.id, e)}
                      aria-label="Delete history entry"
                      className="p-1.5 text-dark-muted hover:text-accent-red rounded-lg hover:bg-accent-redDim transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-dark-border flex items-center justify-between gap-2 text-xs">
                  <span className="text-lime font-semibold">
                    {item.resultCategory || 'Calculated Metric'}
                  </span>
                  <span className="text-[11px] text-dark-muted truncate max-w-[210px]">
                    {item.inputsSummary}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
