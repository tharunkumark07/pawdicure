import React, { useState, useEffect } from 'react';
import { Pet } from '../types';
import {
  fetchBreedCareInsights,
  CareInsightItem,
  CareInsightsResponse,
} from '../services/aiCareInsightsService';
import {
  Sparkles,
  RefreshCw,
  ExternalLink,
  ShieldAlert,
  ChevronRight,
  AlertTriangle,
  Info,
  CheckCircle2,
  Globe,
  Sun,
  Flame,
  HeartHandshake,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AICareInsightsSectionProps {
  pet: Pet;
  onNavigate: (route: string) => void;
}

export function AICareInsightsSection({ pet, onNavigate }: AICareInsightsSectionProps) {
  const [data, setData] = useState<CareInsightsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeInsightIndex, setActiveInsightIndex] = useState<number | null>(null);

  const loadInsights = async (force: boolean = false) => {
    if (!pet || !pet.breed || pet.id === 'empty') return;
    setLoading(true);
    try {
      const res = await fetchBreedCareInsights(
        pet.name,
        pet.breed,
        pet.species || 'Dog',
        pet.age || 'Adult',
        pet.weight || 20,
        force
      );
      setData(res);
    } catch (err) {
      console.error('Failed to load AI Care Insights:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInsights(false);
  }, [pet.id, pet.breed, pet.species, pet.weight]);

  if (!pet || pet.id === 'empty') return null;

  const insights = data?.insights || [];
  const sources = data?.groundingSources || [];

  return (
    <div className="surface-textured bg-[var(--card-bg)]/95 backdrop-blur-md rounded-3xl p-4 sm:p-5 border border-[var(--card-border)] shadow-xs space-y-4 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-[var(--primary)]/12 text-[var(--primary)] flex items-center justify-center shadow-2xs shrink-0">
            <Sparkles className="w-5 h-5 text-[var(--primary)]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text)]">
                AI Care Insights &amp; Alerts
              </h3>
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                <Globe className="w-3.5 h-3.5" />
                <span>Search Grounded</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] font-medium">
              Live intelligence for {pet.name} ({pet.breed} · {pet.weight} kg)
            </p>
          </div>
        </div>

        {/* Refresh button */}
        <button
          type="button"
          onClick={() => loadInsights(true)}
          disabled={loading}
          className="p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-[var(--background-alt)] hover:bg-[var(--primary)]/10 text-[var(--text-muted)] hover:text-[var(--primary)] border border-[var(--card-border)] transition active:scale-95 cursor-pointer disabled:opacity-50 shrink-0"
          title="Refresh real-time search insights"
        >
          {loading ? (
            <div className="skeleton-shimmer w-4 h-4 rounded-md" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-2.5 py-1" aria-label="Loading insights">
          {[1, 2].map((idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] flex items-start gap-3"
            >
              <div className="skeleton-shimmer w-9 h-9 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton-shimmer h-4 w-40 rounded-md" />
                <div className="skeleton-shimmer h-3 w-full rounded" />
                <div className="skeleton-shimmer h-3 w-3/4 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Insight Cards Grid */}
      <div className="grid grid-cols-1 gap-3">
        {insights.map((item, idx) => {
          const isUrgent = item.urgency === 'high';
          const isMedium = item.urgency === 'medium';

          const cardBorder = isUrgent
            ? 'border-red-500/30 bg-red-500/8'
            : isMedium
            ? 'border-amber-500/30 bg-amber-500/8'
            : 'border-[var(--card-border)] bg-[var(--background-alt)]';

          const urgencyBadge = isUrgent ? (
            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Health Alert</span>
            </span>
          ) : isMedium ? (
            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 flex items-center gap-1">
              <Sun className="w-3.5 h-3.5" />
              <span>Seasonal Advisory</span>
            </span>
          ) : (
            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-[var(--primary)]/12 text-[var(--primary)] flex items-center gap-1">
              <Info className="w-3.5 h-3.5" />
              <span>Care Guidance</span>
            </span>
          );

          return (
            <motion.div
              key={item.id || `insight-${idx}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              className={`p-3.5 sm:p-4 rounded-2xl border transition-all ${cardBorder} shadow-2xs hover:shadow-xs`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="text-xl leading-none shrink-0 mt-0.5">
                    {item.icon || '🐾'}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h4 className="font-display font-bold text-sm sm:text-base text-[var(--text)]">
                        {item.title}
                      </h4>
                      {urgencyBadge}
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text)] opacity-90 leading-relaxed font-medium">
                      {item.summary}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Link & Navigation */}
              <div className="mt-3 pt-2.5 border-t border-[var(--card-border)]/60 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                  For {pet.breed}
                </span>

                <button
                  type="button"
                  onClick={() => onNavigate(item.actionRoute || '/health')}
                  className="flex items-center gap-1 text-xs sm:text-sm font-extrabold text-[var(--primary)] hover:underline cursor-pointer group py-1"
                >
                  <span>{item.actionLabel || 'View Details'}</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Google Search Grounding Sources Footnote */}
      {sources.length > 0 && (
        <div className="pt-2.5 border-t border-[var(--card-border)] flex items-center justify-between text-xs text-[var(--text-muted)] flex-wrap gap-2">
          <div className="flex items-center gap-1.5 opacity-90 flex-wrap">
            <Globe className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
            <span>Search Sources:</span>
            <div className="flex items-center gap-2.5 flex-wrap">
              {sources.map((s, sIdx) => (
                <a
                  key={`src-${sIdx}`}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--primary)] hover:underline flex items-center gap-1 truncate max-w-[160px]"
                  title={s.title}
                >
                  <span>{s.title}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
