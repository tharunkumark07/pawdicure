import React from 'react';
import { PawPrint, Sparkles, Plus, Dog, Cat } from 'lucide-react';

interface AddPetPromptStateProps {
  onOpenAddPet: () => void;
  title?: string;
  description?: string;
}

export function AddPetPromptState({
  onOpenAddPet,
  title = "Add a Pet to Continue",
  description = "Every journey starts with a paw print. Add your companion profile to unlock care routines, nutrition calculators, biometry, and stats.",
}: AddPetPromptStateProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[520px] w-full text-center p-6 space-y-6 animate-in fade-in zoom-in duration-500 my-auto">
      <div className="relative">
        <div className="w-32 h-32 rounded-3xl bg-[var(--primary)]/10 flex items-center justify-center border-2 border-dashed border-[var(--primary)]/30 shadow-sm">
          <PawPrint className="w-12 h-12 text-[var(--primary)] animate-pulse" />
        </div>
        <div className="absolute -top-3 -right-3 bg-[var(--card-bg)] p-2.5 rounded-2xl shadow-lg border border-[var(--card-border)]">
          <Sparkles className="w-6 h-6 text-amber-500" />
        </div>
      </div>

      <div className="space-y-2.5 max-w-md">
        <h2 className="font-display font-bold text-[length:var(--text-3xl)] text-[var(--text)] tracking-[-0.01em]">
          {title}
        </h2>
        <p className="font-sans text-[var(--text-muted)] text-[length:var(--text-base)] leading-[1.6]">
          {description}
        </p>
      </div>

      <button
        type="button"
        onClick={onOpenAddPet}
        className="flex items-center gap-2.5 px-8 py-4 min-h-[52px] rounded-3xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-heading text-[length:var(--text-base)] font-semibold shadow-[0_12px_24px_rgba(var(--primary-rgb),0.3)] transition transform hover:-translate-y-1 active:scale-95 cursor-pointer"
      >
        <Plus className="w-5 h-5" />
        <span>Add Companion Profile</span>
      </button>

      <div className="pt-4 flex items-center gap-6 opacity-40 grayscale">
        <Dog className="w-8 h-8 text-[var(--text)]" />
        <Cat className="w-8 h-8 text-[var(--text)]" />
        <PawPrint className="w-8 h-8 text-[var(--text)]" />
      </div>
    </div>
  );
}
