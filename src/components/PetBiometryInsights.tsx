import React from 'react';
import { Pet } from '../types';
import { Cpu, Heart, Zap, Scale, ChevronRight } from 'lucide-react';
import { triggerHaptic } from '../lib/haptics';
import { safeNumber, formatWeight } from '../lib/formatters';

interface PetBiometryInsightsProps {
  pet: Pet;
  onNavigate: (route: string) => void;
}

export function PetBiometryInsights({ pet, onNavigate }: PetBiometryInsightsProps) {
  return (
    <section aria-labelledby="biometry-insights-heading" className="space-y-3">
      <div className="flex justify-between items-baseline px-1">
        <h2
          id="biometry-insights-heading"
          className="text-xs sm:text-sm font-extrabold text-[var(--text-muted)] uppercase tracking-widest flex items-center gap-1.5"
        >
          <Cpu className="w-4 h-4 text-[var(--primary)]" />
          Pet Biometry Insights
        </h2>
        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            onNavigate('biometry');
          }}
          className="text-xs sm:text-sm font-bold text-[var(--primary)] hover:underline flex items-center gap-1 py-1 cursor-pointer"
        >
          <span>Full Telemetry</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="surface-textured bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-5 shadow-2xs space-y-4">
        {/* Biometry Quick-Look Cards Grid */}
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onNavigate('biometry');
            }}
            className="p-3 sm:p-3.5 min-h-[96px] rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] hover:border-[var(--primary)]/40 transition text-left cursor-pointer group flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-xs font-extrabold uppercase text-[var(--text-muted)]">
              <span className="flex items-center gap-1">
                <Scale className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                Weight
              </span>
            </div>
            <div className="mt-2">
              <p className="text-base sm:text-lg font-extrabold text-[var(--text)] font-mono tabular-nums">
                {pet.weight ? formatWeight(pet.weight, pet.species) : '--'}
              </p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">
                {pet.weight ? 'Stable' : 'No data'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onNavigate('biometry');
            }}
            className="p-3 sm:p-3.5 min-h-[96px] rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] hover:border-[var(--primary)]/40 transition text-left cursor-pointer group flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-xs font-extrabold uppercase text-[var(--text-muted)]">
              <span className="flex items-center gap-1">
                <Heart className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                Heart
              </span>
            </div>
            <div className="mt-2">
              <p className="text-base sm:text-lg font-extrabold text-[var(--text)] font-mono tabular-nums">
                {safeNumber(pet.restingBpm, 0) > 0 ? `${safeNumber(pet.restingBpm, 0)} bpm` : '--'}
              </p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold mt-0.5 truncate">
                {safeNumber(pet.restingBpm, 0) > 0 ? 'Optimal' : 'Unpaired'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onNavigate('biometry');
            }}
            className="p-3 sm:p-3.5 min-h-[96px] rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] hover:border-[var(--primary)]/40 transition text-left cursor-pointer group flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-xs font-extrabold uppercase text-[var(--text-muted)]">
              <span className="flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                Steps
              </span>
            </div>
            <div className="mt-2">
              <p className="text-base sm:text-lg font-extrabold text-[var(--text)] font-mono tabular-nums">
                {safeNumber(pet.stepsToday, 0) > 0 ? `${safeNumber(pet.stepsToday, 0).toLocaleString()}` : '--'}
              </p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">
                {safeNumber(pet.stepsToday, 0) > 0 ? 'Active' : 'No data'}
              </p>
            </div>
          </button>
        </div>

        <div className="flex items-center justify-between pt-2.5 border-t border-[var(--card-border)]/60 text-xs sm:text-sm">
          <span className="text-[var(--text-muted)] font-medium">Smart Collar Sensors</span>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onNavigate('biometry');
            }}
            className="font-bold text-[var(--primary)] hover:underline flex items-center gap-1 py-1 cursor-pointer"
          >
            <span>Connect Wearable</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
