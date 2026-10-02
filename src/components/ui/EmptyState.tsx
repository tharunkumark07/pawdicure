import React from 'react';
import { LucideIcon, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
  compact?: boolean;
}

export function EmptyState({
  icon: Icon = Sparkles,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
  compact = false,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className={`flex flex-col items-center justify-center text-center rounded-3xl border border-[var(--card-border)] bg-[var(--card-bg)] p-6 sm:p-8 shadow-xs ${className}`}
    >
      <div className={`rounded-2xl bg-[var(--primary-light)] text-[var(--primary)] flex items-center justify-center mb-3 ${compact ? 'w-10 h-10 p-2' : 'w-14 h-14 p-3.5'}`}>
        <Icon className="w-full h-full stroke-[1.8px]" />
      </div>

      <h3 className={`font-heading font-bold text-[var(--text)] tracking-tight ${compact ? 'text-sm' : 'text-base sm:text-lg'}`}>
        {title}
      </h3>

      {description && (
        <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-xs sm:max-w-sm mt-1 leading-relaxed">
          {description}
        </p>
      )}

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 px-4 py-2 rounded-2xl bg-[var(--primary)] text-white text-xs font-bold shadow-sm hover:opacity-95 active:scale-95 transition cursor-pointer flex items-center gap-1.5"
        >
          <span>{actionLabel}</span>
        </button>
      )}
    </motion.div>
  );
}
