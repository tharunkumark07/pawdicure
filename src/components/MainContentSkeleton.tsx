import React from 'react';
import { motion } from 'motion/react';

interface MainContentSkeletonProps {
  route?: string;
}

export function SkeletonBlock({
  className = '',
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`skeleton-shimmer rounded-2xl ${className}`}
      style={style}
    />
  );
}

export function MainContentSkeleton({ route = '/home' }: MainContentSkeletonProps) {
  const isHome = route === '/home' || route === '/';
  const isFeed = route === '/feed' || route.startsWith('/care');
  const isBiometry = route === '/biometry' || route === '/health/biometry';
  const isHealth =
    !isBiometry &&
    (route.startsWith('/health') ||
      route === '/records' ||
      route === '/emergency' ||
      route === '/reminders' ||
      route === '/stats' ||
      route === '/ai-assistant' ||
      route === '/vaccine-passport' ||
      route === '/routines');
  const isBond =
    route.startsWith('/relationship') ||
    route === '/bond' ||
    route === '/memories' ||
    route === '/family';
  const isBadges = route === '/badges' || route === '/achievements';
  const isRewards = route.startsWith('/rewards') || route.startsWith('/store') || route === '/cart' || route === '/wishlist';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="w-full space-y-4 select-none pointer-events-none"
      aria-label="Loading content"
      role="status"
    >
      {/* 1. HOME VIEW SKELETON */}
      {isHome && (
        <>
          {/* Atmospheric & Quick Navigation Bar Skeleton */}
          <div className="p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <SkeletonBlock className="w-11 h-11 rounded-2xl shrink-0" />
              <div className="space-y-2">
                <SkeletonBlock className="h-4 w-32 rounded-lg" />
                <SkeletonBlock className="h-3 w-44 rounded-md" />
              </div>
            </div>
            <SkeletonBlock className="w-9 h-9 rounded-xl shrink-0" />
          </div>

          <div className="flex gap-2 overflow-hidden py-0.5">
            <SkeletonBlock className="h-9 w-24 rounded-full shrink-0" />
            <SkeletonBlock className="h-9 w-28 rounded-full shrink-0" />
            <SkeletonBlock className="h-9 w-32 rounded-full shrink-0" />
            <SkeletonBlock className="h-9 w-28 rounded-full shrink-0" />
          </div>

          {/* Pet ID & Care Card Skeleton */}
          <div className="surface-textured p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs space-y-4">
            <div className="flex items-center gap-4">
              <SkeletonBlock className="w-16 h-16 rounded-full shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <SkeletonBlock className="h-5 w-32 rounded-lg" />
                  <SkeletonBlock className="h-5 w-16 rounded-full" />
                </div>
                <SkeletonBlock className="h-3.5 w-44 rounded-md" />
              </div>
            </div>

            {/* Vital Care Metric Progress Bars */}
            <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-[var(--card-border)]">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="space-y-2 p-2.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)]"
                >
                  <SkeletonBlock className="h-3 w-12 rounded" />
                  <SkeletonBlock className="h-2.5 w-full rounded-full" />
                </div>
              ))}
            </div>
          </div>

          {/* Daily Streak Card Skeleton */}
          <div className="surface-textured p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <SkeletonBlock className="w-11 h-11 rounded-2xl shrink-0" />
              <div className="space-y-1.5">
                <SkeletonBlock className="h-4 w-36 rounded-md" />
                <SkeletonBlock className="h-3 w-24 rounded" />
              </div>
            </div>
            <SkeletonBlock className="h-9 w-24 rounded-full shrink-0" />
          </div>

          {/* Routine Daily Tasks Skeleton */}
          <div className="surface-textured p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs space-y-3">
            <div className="flex items-center justify-between mb-1">
              <SkeletonBlock className="h-4 w-32 rounded-md" />
              <SkeletonBlock className="h-4 w-14 rounded-full" />
            </div>
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)]"
              >
                <div className="flex items-center gap-3">
                  <SkeletonBlock className="w-5 h-5 rounded-lg shrink-0" />
                  <SkeletonBlock className="h-3.5 w-40 rounded-md" />
                </div>
                <SkeletonBlock className="h-5 w-12 rounded-full" />
              </div>
            ))}
          </div>
        </>
      )}

      {/* 2. FEED & NUTRITION VIEW SKELETON */}
      {isFeed && (
        <>
          <div className="surface-textured p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <SkeletonBlock className="h-5 w-40 rounded-lg" />
              <SkeletonBlock className="h-6 w-20 rounded-full" />
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="p-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-2"
                >
                  <SkeletonBlock className="h-3 w-14 rounded" />
                  <SkeletonBlock className="h-5 w-16 rounded-md" />
                </div>
              ))}
            </div>
            <SkeletonBlock className="h-3 w-full rounded-full" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="surface-textured p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs flex flex-col items-center space-y-2.5"
              >
                <SkeletonBlock className="w-12 h-12 rounded-2xl" />
                <SkeletonBlock className="h-4 w-24 rounded-md" />
                <SkeletonBlock className="h-3 w-16 rounded" />
              </div>
            ))}
          </div>

          <div className="surface-textured p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs space-y-3">
            <SkeletonBlock className="h-4 w-36 rounded-md" />
            <SkeletonBlock className="h-14 w-full rounded-2xl" />
            <SkeletonBlock className="h-14 w-full rounded-2xl" />
          </div>
        </>
      )}

      {/* 3. BIOMETRY & TELEMETRY VIEW SKELETON */}
      {isBiometry && (
        <>
          <div className="surface-textured p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <SkeletonBlock className="w-12 h-12 rounded-2xl shrink-0" />
              <div className="space-y-2">
                <SkeletonBlock className="h-5 w-44 rounded-lg" />
                <SkeletonBlock className="h-3 w-36 rounded-md" />
              </div>
            </div>
            <SkeletonBlock className="h-9 w-24 rounded-xl shrink-0" />
          </div>

          {/* Live ECG & Telemetry Card Skeleton */}
          <div className="surface-textured p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <SkeletonBlock className="h-4 w-40 rounded-md" />
              <SkeletonBlock className="h-5 w-20 rounded-full" />
            </div>
            <SkeletonBlock className="h-36 w-full rounded-2xl" />
            <div className="grid grid-cols-3 gap-2.5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="p-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-2"
                >
                  <SkeletonBlock className="h-3 w-12 rounded" />
                  <SkeletonBlock className="h-6 w-16 rounded-lg" />
                </div>
              ))}
            </div>
          </div>

          {/* Connected Devices Row Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="surface-textured p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <SkeletonBlock className="w-10 h-10 rounded-2xl shrink-0" />
                  <div className="space-y-1.5">
                    <SkeletonBlock className="h-4 w-32 rounded-md" />
                    <SkeletonBlock className="h-3 w-40 rounded" />
                  </div>
                </div>
                <SkeletonBlock className="w-9 h-9 rounded-xl shrink-0" />
              </div>
            ))}
          </div>
        </>
      )}

      {/* 4. HEALTH & RECORDS VIEW SKELETON */}
      {isHealth && (
        <>
          <div className="surface-textured p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs flex items-center justify-between gap-4">
            <div className="space-y-2.5 flex-1">
              <SkeletonBlock className="h-5 w-36 rounded-lg" />
              <SkeletonBlock className="h-3 w-48 rounded-md" />
              <SkeletonBlock className="h-7 w-28 rounded-full" />
            </div>
            <SkeletonBlock className="w-20 h-20 rounded-full shrink-0" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="surface-textured p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] space-y-2">
              <SkeletonBlock className="w-10 h-10 rounded-2xl" />
              <SkeletonBlock className="h-4 w-28 rounded-md" />
              <SkeletonBlock className="h-3 w-20 rounded" />
            </div>
            <div className="surface-textured p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] space-y-2">
              <SkeletonBlock className="w-10 h-10 rounded-2xl" />
              <SkeletonBlock className="h-4 w-28 rounded-md" />
              <SkeletonBlock className="h-3 w-20 rounded" />
            </div>
          </div>

          <div className="surface-textured p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs space-y-3">
            <div className="flex items-center justify-between mb-1">
              <SkeletonBlock className="h-4 w-40 rounded-md" />
              <SkeletonBlock className="h-5 w-16 rounded-full" />
            </div>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="p-3.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] flex items-center justify-between"
              >
                <div className="space-y-1.5">
                  <SkeletonBlock className="h-3.5 w-32 rounded" />
                  <SkeletonBlock className="h-2.5 w-24 rounded" />
                </div>
                <SkeletonBlock className="h-6 w-18 rounded-full" />
              </div>
            ))}
          </div>
        </>
      )}

      {/* 5. BOND & RELATIONSHIP VIEW SKELETON */}
      {isBond && (
        <>
          <div className="surface-textured p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs space-y-3">
            <div className="flex items-center gap-3.5">
              <SkeletonBlock className="w-14 h-14 rounded-2xl shrink-0" />
              <div className="space-y-2 flex-1">
                <SkeletonBlock className="h-5 w-36 rounded-lg" />
                <SkeletonBlock className="h-3 w-44 rounded-md" />
              </div>
            </div>
            <SkeletonBlock className="h-3 w-full rounded-full" />
          </div>

          <div className="surface-textured p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs flex items-center justify-between">
            <SkeletonBlock className="h-4 w-32 rounded-md" />
            <SkeletonBlock className="h-8 w-28 rounded-xl" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="aspect-square rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs p-2.5 flex flex-col justify-end"
              >
                <SkeletonBlock className="w-full h-full rounded-2xl" />
              </div>
            ))}
          </div>
        </>
      )}

      {/* 6. BADGES & ACHIEVEMENTS VIEW SKELETON */}
      {isBadges && (
        <>
          <div className="surface-textured p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs space-y-2.5">
            <SkeletonBlock className="h-5 w-44 rounded-lg" />
            <SkeletonBlock className="h-3.5 w-60 rounded-md" />
            <SkeletonBlock className="h-3 w-full rounded-full mt-2" />
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="surface-textured p-3.5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs flex flex-col items-center space-y-2.5"
              >
                <SkeletonBlock className="w-12 h-12 rounded-full" />
                <SkeletonBlock className="h-3 w-16 rounded" />
              </div>
            ))}
          </div>
        </>
      )}

      {/* 7. REWARDS & STORE VIEW SKELETON */}
      {isRewards && (
        <>
          <div className="surface-textured p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs flex items-center justify-between gap-3">
            <div className="space-y-2">
              <SkeletonBlock className="h-4 w-32 rounded-md" />
              <SkeletonBlock className="h-7 w-36 rounded-lg" />
            </div>
            <SkeletonBlock className="h-10 w-24 rounded-2xl shrink-0" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="surface-textured p-3.5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs space-y-2.5"
              >
                <SkeletonBlock className="w-full h-28 rounded-2xl" />
                <SkeletonBlock className="h-4 w-24 rounded-md" />
                <div className="flex items-center justify-between pt-1">
                  <SkeletonBlock className="h-4 w-12 rounded" />
                  <SkeletonBlock className="h-7 w-16 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* 8. GENERIC FALLBACK FOR SUB-PAGES */}
      {!isHome && !isFeed && !isBiometry && !isHealth && !isBond && !isBadges && !isRewards && (
        <>
          <div className="surface-textured p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs space-y-3">
            <SkeletonBlock className="h-5 w-48 rounded-lg" />
            <SkeletonBlock className="h-3.5 w-64 rounded-md" />
            <SkeletonBlock className="h-24 w-full rounded-2xl mt-2" />
          </div>
          <div className="surface-textured p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs space-y-3">
            <SkeletonBlock className="h-4 w-36 rounded-md" />
            <SkeletonBlock className="h-12 w-full rounded-xl" />
            <SkeletonBlock className="h-12 w-full rounded-xl" />
          </div>
        </>
      )}
    </motion.div>
  );
}
