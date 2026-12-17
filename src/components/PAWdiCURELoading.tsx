import React from 'react';
import { motion } from 'motion/react';
import { MainContentSkeleton, SkeletonBlock } from './MainContentSkeleton';

interface PAWdiCURELoadingProps {
  route?: string;
  message?: string;
  fullscreen?: boolean;
}

export const PAWdiCURELoading: React.FC<PAWdiCURELoadingProps> = ({
  route = '/home',
  message,
  fullscreen = true,
}) => {
  const content = (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="w-full max-w-md md:max-w-2xl lg:max-w-4xl mx-auto px-3 sm:px-4 py-4 space-y-4 select-none pointer-events-none"
      aria-label={message || 'Loading PAWdiCURE'}
      role="status"
    >
      {/* Top Header Shell Skeleton */}
      <div className="p-3.5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <SkeletonBlock className="w-10 h-10 rounded-2xl shrink-0" />
          <div className="space-y-1.5">
            <SkeletonBlock className="h-4 w-28 rounded-md" />
            <SkeletonBlock className="h-3 w-20 rounded" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <SkeletonBlock className="w-9 h-9 rounded-xl" />
          <SkeletonBlock className="w-9 h-9 rounded-xl" />
        </div>
      </div>

      {message && (
        <p className="text-xs font-semibold text-[var(--text-muted)] text-center tracking-wide">
          {message}
        </p>
      )}

      {/* Route-Matched Shimmer Skeleton Content */}
      <MainContentSkeleton route={route} />
    </motion.div>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-[100] bg-[var(--background)] overflow-y-auto flex flex-col items-center justify-start pt-2 pb-10">
        {content}
      </div>
    );
  }

  return content;
};
