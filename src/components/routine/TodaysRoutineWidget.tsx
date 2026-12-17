import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Sparkles,
  ChevronRight,
  Plus,
  RotateCcw,
  Check,
  MapPin,
  Utensils,
  Footprints,
  Pill,
  Droplets,
  Calendar,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ScheduledRoutineItem, RoutineItem, Pet } from '../../types';
import { triggerHaptic } from '../../lib/haptics';

interface TodaysRoutineWidgetProps {
  pet?: Pet;
  onNavigate?: (route: string) => void;
  onOpenRoutineBuilder?: () => void;
  onNavigateToRoutines?: () => void;
}

export function TodaysRoutineWidget({
  pet,
  onNavigate,
  onOpenRoutineBuilder,
  onNavigateToRoutines,
}: TodaysRoutineWidgetProps) {
  const {
    activePet: contextActivePet,
    todayScheduledRoutineItems,
    completeRoutineItem,
    skipRoutineItem,
    resetRoutineItemExecution,
    navigate: contextNavigate,
  } = useApp();

  const activePet = pet || contextActivePet;
  const navigate = onNavigate || contextNavigate;

  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [activeItemId, setActiveItemId] = useState<string | null>(null);

  const items = todayScheduledRoutineItems || [];

  const completedCount = items.filter((i) => i.status === 'completed').length;
  const totalCount = items.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Filtered list
  const displayItems = items.filter((i) => {
    if (filter === 'completed') return i.status === 'completed';
    if (filter === 'pending') return i.status !== 'completed';
    return true;
  });

  const handleComplete = async (sched: ScheduledRoutineItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    triggerHaptic('medium');
    await completeRoutineItem(sched.item.id, sched.item);
  };

  const handleSkip = async (sched: ScheduledRoutineItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    triggerHaptic('light');
    await skipRoutineItem(sched.item.id, 'Skipped by user');
  };

  const handleReset = async (sched: ScheduledRoutineItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    triggerHaptic('light');
    await resetRoutineItemExecution(sched.item.id);
  };

  // When no routine exists yet
  if (items.length === 0) {
    return (
      <div className="surface-textured p-4 sm:p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs">
        <div className="flex items-center justify-between mb-3 gap-2">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">🗓️</span>
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text)]">
                Today's Care Routine
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                Personalized care rhythm for {activePet.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenRoutineBuilder || (() => navigate('/routines'))}
            className="px-3.5 py-2 min-h-[38px] rounded-full text-xs sm:text-sm font-bold bg-[var(--primary)] text-white hover:opacity-90 transition flex items-center gap-1 shadow-xs cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create Routine</span>
          </button>
        </div>

        <div className="p-5 rounded-2xl bg-[var(--background-alt)] border border-dashed border-[var(--card-border)] text-center space-y-2.5">
          <div className="text-2xl">✨</div>
          <h4 className="font-display text-sm sm:text-base font-bold text-[var(--text)]">No Routine Scheduled for Today</h4>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-xs mx-auto leading-relaxed">
            Design a custom routine with scheduled meals, walks, meds, and hydration checks to keep {activePet.name}'s day in sync.
          </p>
          <div className="pt-2 flex justify-center gap-2">
            <button
              type="button"
              onClick={onOpenRoutineBuilder || (() => navigate('/routines'))}
              className="px-4 py-2.5 min-h-[42px] rounded-xl bg-[var(--primary)] text-white text-xs sm:text-sm font-bold shadow-xs hover:opacity-95 transition cursor-pointer"
            >
              Choose a Starter Template
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="surface-textured p-4 sm:p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs space-y-4">
      {/* Widget Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-[var(--primary)]/12 text-[var(--primary)] flex items-center justify-center font-bold text-lg shrink-0">
            🗓️
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text)]">
                Today's Care Routine
              </h3>
              <span className="font-mono text-xs font-bold text-[var(--primary)]">
                · {completedCount}/{totalCount}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] font-medium">
              Daily timeline calibrated for {activePet.name}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onNavigateToRoutines || (() => navigate('/routines'))}
          className="text-xs sm:text-sm font-bold text-[var(--primary)] hover:underline flex items-center gap-0.5 py-1 cursor-pointer shrink-0"
        >
          <span>Manage</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Progress Bar Strip */}
      <div>
        <div className="flex justify-between items-center text-xs font-bold mb-1.5">
          <span className="text-[var(--text-muted)] uppercase tracking-wider">
            Daily Rhythm Progress
          </span>
          <span className="font-mono text-[var(--primary)]">{progressPercent}%</span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-[var(--background-alt)] overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-amber-500 to-[var(--primary)] rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 pb-1">
        {(['all', 'pending', 'completed'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 min-h-[36px] rounded-xl text-xs sm:text-sm font-bold capitalize transition cursor-pointer ${
              filter === f
                ? 'bg-[var(--text)] text-[var(--background)] shadow-2xs'
                : 'bg-[var(--background-alt)] text-[var(--text-muted)] hover:bg-[var(--card-border)]/40'
            }`}
          >
            {f === 'all' ? `All (${items.length})` : f}
          </button>
        ))}
      </div>

      {/* Chronological Timeline List */}
      <div className="space-y-2.5">
        <AnimatePresence>
          {displayItems.map((sched) => {
            const item = sched.item;
            const isCompleted = sched.status === 'completed';
            const isSkipped = sched.status === 'skipped';
            const isDue = sched.status === 'due';
            const isMissed = sched.status === 'missed';

            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`p-3.5 rounded-2xl border transition-all ${
                  isCompleted
                    ? 'bg-emerald-500/10 border-emerald-500/30 opacity-85'
                    : isSkipped
                    ? 'bg-[var(--background-alt)] border-[var(--card-border)] opacity-65'
                    : isDue
                    ? 'bg-amber-500/12 border-amber-500/40 ring-1 ring-amber-500/20 shadow-xs'
                    : isMissed
                    ? 'bg-rose-500/10 border-rose-500/30'
                    : 'bg-[var(--background-alt)] border-[var(--card-border)]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  {/* Left info & time */}
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Time Badge */}
                    <div className="flex flex-col items-center justify-center w-14 py-1.5 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-2xs shrink-0">
                      <span className="font-mono text-xs font-extrabold text-[var(--text)] leading-tight">
                        {sched.displayTime.split(' ')[0]}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-tight">
                        {sched.displayTime.split(' ')[1] || 'AM'}
                      </span>
                    </div>

                    {/* Icon & Title */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-base shrink-0">{item.icon || '🐾'}</span>
                        <h4
                          className={`text-sm font-bold truncate ${
                            isCompleted || isSkipped
                              ? 'line-through text-[var(--text-muted)]'
                              : 'text-[var(--text)]'
                          }`}
                        >
                          {item.title}
                        </h4>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mt-0.5 flex-wrap">
                        <span className="capitalize">{item.activityType}</span>
                        {item.durationMinutes && (
                          <>
                            <span>·</span>
                            <span className="font-mono">{item.durationMinutes}m</span>
                          </>
                        )}
                        {item.quantity && (
                          <>
                            <span>·</span>
                            <span className="font-mono">
                              {item.quantity}
                              {item.unit || 'g'}
                            </span>
                          </>
                        )}
                        {item.location && (
                          <>
                            <span>·</span>
                            <span className="truncate max-w-[140px]">{item.location}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Status / Action Buttons */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {isCompleted ? (
                      <div className="flex items-center gap-1">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Done</span>
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleReset(sched, e)}
                          className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] rounded-lg transition cursor-pointer"
                          title="Undo completion"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : isSkipped ? (
                      <div className="flex items-center gap-1">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--card-border)]/40 text-[var(--text-muted)] text-xs font-bold">
                          <span>Skipped</span>
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleReset(sched, e)}
                          className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] rounded-lg transition cursor-pointer"
                          title="Undo skip"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => handleSkip(sched, e)}
                          className="px-2.5 py-1.5 min-h-[38px] rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] hover:bg-[var(--background-alt)] text-xs font-bold text-[var(--text-muted)] transition cursor-pointer"
                        >
                          Skip
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleComplete(sched, e)}
                          className="px-3.5 py-1.5 min-h-[38px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1 shadow-sm transition active:scale-95 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                          <span>Complete</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
