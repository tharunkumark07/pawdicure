import React, { useState, useEffect } from 'react';
import { Calendar, RefreshCw, CloudRain, Heart } from 'lucide-react';
import { useAtmosphere } from '../hooks/useAtmosphere';
import { triggerHaptic } from '../lib/haptics';
import { motion } from 'motion/react';

interface AtmosphereWeatherBarProps {
  className?: string;
}

function DoubleOutlinedText({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  return (
    <span className={`relative inline-block font-heading font-bold tabular-nums select-none leading-none ${className}`}>
      <span
        aria-hidden="true"
        className="absolute inset-0 double-outline-outer translate-y-[1.5px] opacity-90 pointer-events-none"
      >
        {text}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 double-outline-inner pointer-events-none"
      >
        {text}
      </span>
      <span className="relative z-10 text-[var(--primary)]">{text}</span>
    </span>
  );
}

export function AtmosphereWeatherBar({
  className = '',
}: AtmosphereWeatherBarProps) {
  const { timeString, weather, isAuto, isRaining, refreshWeather } = useAtmosphere();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [fullDateString, setFullDateString] = useState('');
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const updateDate = () => {
      const now = new Date();
      const formatted = now.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
      setFullDateString(formatted);
    };
    updateDate();
    const interval = setInterval(updateDate, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = async (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('light');
    setIsRefreshing(true);
    try {
      await refreshWeather();
    } finally {
      setTimeout(() => setIsRefreshing(false), 800);
    }
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`rounded-3xl bg-[var(--card-bg)]/95 surface-textured backdrop-blur-md border border-[var(--card-border)] p-4 sm:p-5 shadow-sm transition-all relative overflow-hidden group ${className}`}
    >
      {/* Background Ambient Glow & Paw Silhouette Pattern */}
      <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[var(--primary)]/8 blur-2xl pointer-events-none z-0" />

      {/* Layer 0: Interactive Playing Pets Background (Below Clock) */}
      <div className="absolute bottom-1 right-3 sm:right-6 flex items-end gap-2 opacity-35 group-hover:opacity-85 transition-opacity duration-300 pointer-events-none z-0">
        {/* Playing Dog */}
        <motion.div
          animate={isHovered ? { y: [0, -6, 0], rotate: [0, -4, 0] } : { y: [0, -2, 0] }}
          transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
          className="flex items-center text-[var(--primary)]"
          title="Playing dog"
        >
          <svg viewBox="0 0 48 40" className="w-12 h-10 sm:w-16 sm:h-14" fill="currentColor">
            {/* Dog body & tail wagging */}
            <path d="M12 24 C12 18, 20 16, 26 18 C32 20, 36 24, 36 30 C36 34, 30 36, 24 36 C16 36, 12 32, 12 24 Z" />
            {/* Dog head */}
            <circle cx="10" cy="18" r="8" />
            <path d="M4 14 L2 8 L8 12 Z" /> {/* Ear */}
            <circle cx="7" cy="16" r="1.2" fill="#fff" />
            {/* Wagging Tail */}
            <motion.path
              animate={isHovered ? { rotate: [-15, 15, -15] } : { rotate: 0 }}
              transition={{ repeat: Infinity, duration: 0.35 }}
              d="M36 28 L44 22"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>

        {/* Bouncing Ball / Yarn */}
        <motion.div
          animate={isHovered ? { y: [0, -12, 0], x: [0, 4, 0] } : { y: [0, -3, 0] }}
          transition={{ repeat: Infinity, duration: 0.8, ease: 'easeOut' }}
          className="w-4 h-4 rounded-full bg-[var(--primary)] shadow-xs mb-2"
        />

        {/* Playing Cat */}
        <motion.div
          animate={isHovered ? { y: [0, -8, 0], rotate: [0, 6, 0] } : { y: [0, -2, 0] }}
          transition={{ repeat: Infinity, duration: 1.0, ease: 'easeInOut', delay: 0.2 }}
          className="flex items-center text-[var(--primary)]"
          title="Playing cat"
        >
          <svg viewBox="0 0 44 40" className="w-11 h-10 sm:w-14 sm:h-13" fill="currentColor">
            {/* Cat body */}
            <ellipse cx="24" cy="26" rx="12" ry="10" />
            {/* Cat head */}
            <circle cx="14" cy="18" r="7.5" />
            <path d="M8 12 L11 4 L14 13 Z" /> {/* Left ear */}
            <path d="M16 12 L19 5 L21 14 Z" /> {/* Right ear */}
            <circle cx="11.5" cy="16" r="1" fill="#fff" />
            {/* Cat tail curved */}
            <motion.path
              animate={isHovered ? { rotate: [0, 10, -5, 0] } : { rotate: 0 }}
              transition={{ repeat: Infinity, duration: 0.6 }}
              d="M34 26 Q 40 22, 38 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>
      </div>

      {/* Layer 1: Clock & Temperature on Top */}
      <div className="relative z-10 flex flex-col xs:flex-row items-stretch xs:items-center justify-between gap-3 sm:gap-4">
        {/* Left: Pet-Eared Clock & Date */}
        <div className="flex items-center gap-3">
          {/* Cute Pet-Eared Clock Badge */}
          <div className="relative w-12 h-12 rounded-2xl bg-[var(--primary-light)] text-[var(--primary)] border border-[var(--primary-border)] flex items-center justify-center shrink-0 shadow-2xs">
            {/* Tiny Pet Ears */}
            <span className="absolute -top-1.5 left-1.5 w-3 h-3 rounded-tl-md rounded-tr-sm bg-[var(--primary-light)] border-t border-l border-[var(--primary-border)] -rotate-12" />
            <span className="absolute -top-1.5 right-1.5 w-3 h-3 rounded-tr-md rounded-tl-sm bg-[var(--primary-light)] border-t border-r border-[var(--primary-border)] rotate-12" />
            {/* Paw Dial SVG */}
            <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
              <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeWidth="2.2" />
              <path d="M16 10 v6 l4 2.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="16" cy="22" r="1.4" fill="currentColor" />
            </svg>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <DoubleOutlinedText
                text={timeString || '12:00 PM'}
                className="text-[clamp(1.55rem,1.3rem+0.9vw,1.95rem)] tracking-[-0.01em]"
              />
            </div>
            <div className="flex items-center gap-1.5 font-sans text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)] text-[var(--text-muted)] font-semibold mt-1 tabular-nums">
              <Calendar className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
              <span>{fullDateString || 'Local Date'}</span>
              {isAuto && (
                <span className="hidden sm:inline-block font-heading text-[var(--primary)] font-semibold">
                  · Live
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Medium Outlined Temperature & Weather */}
        <div className="flex items-center justify-between xs:justify-end gap-2.5 p-2.5 sm:p-3 rounded-2xl bg-[var(--background)]/85 border border-[var(--card-border)] shadow-2xs">
          <div className="flex items-center gap-2.5">
            <span
              className="text-2xl shrink-0"
              role="img"
              aria-label="weather-icon"
            >
              {weather.icon || '☀️'}
            </span>
            <div>
              <div className="flex items-baseline gap-1.5">
                <DoubleOutlinedText
                  text={`${weather.tempF}°F`}
                  className="text-[clamp(1.25rem,1.1rem+0.6vw,1.55rem)] tracking-[-0.01em]"
                />
                <span className="font-sans text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)] tabular-nums">
                  ({weather.tempC}°C)
                </span>
              </div>
              <div className="font-sans text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)] flex items-center gap-1.5 mt-0.5">
                <span>{weather.condition}</span>
                {isRaining && (
                  <span className="inline-flex items-center gap-1 font-heading text-[length:var(--text-xs)] font-semibold text-sky-700 dark:text-sky-400">
                    <CloudRain className="w-3.5 h-3.5" /> Rain
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Refresh Forecast Button (44px touch target) */}
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="w-11 h-11 rounded-xl bg-[var(--card-bg)] hover:bg-[var(--primary-light)] text-[var(--text-muted)] hover:text-[var(--primary)] border border-[var(--card-border)] flex items-center justify-center transition cursor-pointer active:scale-95 shadow-2xs shrink-0"
            title="Refresh live weather forecast"
            aria-label="Refresh weather"
          >
            {isRefreshing ? (
              <div className="skeleton-shimmer w-4 h-4 rounded-md" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
