import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAtmosphere } from '../hooks/useAtmosphere';

interface DynamicPetBackgroundProps {
  route: string;
}

export function DynamicPetBackground({ route }: DynamicPetBackgroundProps) {
  const { period, weather, isRaining } = useAtmosphere();

  // Determine if it's currently bright and sunny
  const isSunny = (period === 'morning' || period === 'afternoon') && !isRaining;

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 select-none">
      <AnimatePresence mode="wait">
        <motion.div
          key={`${period}-${isRaining ? 'rain' : 'clear'}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          className="absolute inset-0 overflow-hidden"
        >
          {/* ========================================================= */}
          {/* 1. MORNING SUNSHINE SCENERY 🌅                            */}
          {/* ========================================================= */}
          {period === 'morning' && (
            <div className="absolute inset-0 bg-gradient-to-b from-amber-100/35 via-orange-50/15 to-transparent">
              {/* Soft Morning Sunrise Corona */}
              <div className="absolute -top-16 -right-8 w-80 h-80 rounded-full bg-gradient-to-br from-amber-300/30 via-orange-200/15 to-transparent blur-3xl pointer-events-none" />
              <div className="absolute top-16 -left-12 w-64 h-64 rounded-full bg-yellow-200/20 blur-3xl pointer-events-none" />

              {/* Rising Morning Sun with Radiant Rays & Corona */}
              <motion.div
                className="absolute top-8 right-6 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-amber-400 via-amber-300 to-yellow-100 shadow-[0_0_60px_rgba(245,158,11,0.45)] opacity-80 flex items-center justify-center pointer-events-none"
                animate={{ scale: [1, 1.04, 1], opacity: [0.75, 0.9, 0.75] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                {/* Sun god-rays ring */}
                <motion.div
                  className="w-36 h-36 rounded-full border border-dashed border-amber-300/50"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
                />
              </motion.div>

              {/* Morning Horizon Glow */}
              <div className="absolute top-0 inset-x-0 h-44 bg-gradient-to-b from-amber-200/20 via-yellow-100/10 to-transparent" />

              {/* Floating Morning Dew / Sunbeam light specks */}
              <motion.div
                className="absolute top-28 left-12 w-2 h-2 rounded-full bg-amber-400/40 blur-xs"
                animate={{ y: [-10, 10, -10], opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 3, repeat: Infinity }}
              />
              <motion.div
                className="absolute top-44 right-28 w-2.5 h-2.5 rounded-full bg-yellow-300/50 blur-xs"
                animate={{ y: [8, -8, 8], opacity: [0.4, 0.8, 0.4] }}
                transition={{ duration: 4, repeat: Infinity, delay: 0.5 }}
              />

              {/* Gentle Morning Pet Silhouette */}
              <div className="absolute right-4 bottom-24 opacity-[0.04] text-amber-900 pointer-events-none">
                <svg width="180" height="180" viewBox="0 0 100 100" fill="currentColor">
                  <path d="M20 70 Q30 30 50 25 Q70 20 80 45 Q85 65 75 85 Q50 90 20 70 Z M70 30 Q75 15 85 25 Q80 40 70 30 Z" />
                </svg>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 2. AFTERNOON BRIGHT SUN SCENERY ☀️                        */}
          {/* ========================================================= */}
          {period === 'afternoon' && (
            <div className="absolute inset-0 bg-gradient-to-b from-sky-100/35 via-blue-50/15 to-transparent">
              {/* High Bright Sun Ambiance */}
              <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-gradient-to-b from-sky-300/25 via-amber-200/15 to-transparent blur-3xl pointer-events-none" />

              {/* Overhead Radiant Sun with Bright Lens Flare */}
              <motion.div
                className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-tr from-amber-300 via-yellow-200 to-white shadow-[0_0_80px_rgba(2,132,199,0.35),0_0_40px_rgba(250,204,21,0.5)] opacity-90 flex items-center justify-center pointer-events-none"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              >
                {/* Outer solar flare ring */}
                <motion.div
                  className="w-44 h-44 rounded-full border border-sky-300/30"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 45, repeat: Infinity, ease: 'linear' }}
                />
              </motion.div>

              {/* Bright Afternoon Pet Silhouette */}
              <div className="absolute right-6 bottom-28 opacity-[0.04] text-sky-950 pointer-events-none">
                <svg width="180" height="180" viewBox="0 0 100 100" fill="currentColor">
                  <ellipse cx="50" cy="55" rx="35" ry="25" />
                  <polygon points="25,40 30,10 45,35" />
                  <polygon points="55,35 70,10 75,40" />
                  <circle cx="50" cy="45" r="22" />
                </svg>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 3. EVENING SUNSET SCENERY 🌇                              */}
          {/* ========================================================= */}
          {period === 'sunset' && (
            <div className="absolute inset-0 bg-gradient-to-b from-rose-200/30 via-orange-100/20 to-purple-100/15">
              {/* Fiery Sunset Horizon Glow */}
              <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-rose-400/20 via-orange-300/15 to-transparent blur-xl pointer-events-none" />
              <div className="absolute top-24 -left-12 w-80 h-80 rounded-full bg-rose-400/20 blur-3xl pointer-events-none" />
              <div className="absolute top-32 -right-12 w-80 h-80 rounded-full bg-amber-400/20 blur-3xl pointer-events-none" />

              {/* Sinking Sunset Sun on Twilight Horizon */}
              <motion.div
                className="absolute top-24 left-1/4 w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-tr from-rose-500 via-orange-400 to-yellow-300 shadow-[0_0_70px_rgba(244,63,94,0.45)] opacity-85 pointer-events-none"
                animate={{ scale: [1, 1.03, 1], y: [0, 4, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              />

              {/* Twilight Dusk Clouds tinged with magenta */}
              <motion.div
                className="absolute top-28 left-0 right-0 h-10 bg-gradient-to-r from-purple-400/15 via-rose-300/20 to-orange-300/15 blur-sm"
                animate={{ opacity: [0.5, 0.8, 0.5] }}
                transition={{ duration: 5, repeat: Infinity }}
              />

              {/* Resting Sunset Pet Silhouette */}
              <div className="absolute right-4 bottom-24 opacity-[0.04] text-rose-950 pointer-events-none">
                <svg width="180" height="180" viewBox="0 0 100 100" fill="currentColor">
                  <circle cx="50" cy="55" r="28" />
                  <ellipse cx="30" cy="30" rx="10" ry="18" transform="rotate(-15 30 30)" />
                  <ellipse cx="70" cy="30" rx="10" ry="18" transform="rotate(15 70 30)" />
                </svg>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 4. TRUE OLED NIGHT SCENERY 🌙 (Pitch Black #000000, Moon, Stars) */}
          {/* ========================================================= */}
          {period === 'night' && (
            <div className="absolute inset-0 bg-[#000000] text-white">
              {/* Ethereal Zenith Starlight Vignette (leaves true black across screen) */}
              <div className="absolute top-0 inset-x-0 h-80 bg-gradient-to-b from-indigo-950/25 via-transparent to-transparent pointer-events-none" />

              {/* Ultra-Crisp Glowing Crescent Silver-Pearl Moon with Atmospheric Lunar Halo */}
              <motion.div
                className="absolute top-8 right-6 w-20 h-20 sm:w-24 sm:h-24 pointer-events-none z-10"
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
              >
                {/* Luminous Lunar Aura Halo */}
                <div className="absolute -inset-4 rounded-full bg-indigo-300/20 blur-xl animate-pulse" />
                <div className="absolute -inset-8 rounded-full bg-blue-500/10 blur-2xl" />

                {/* Silver Pearl Moon with Detailed Crater Relief */}
                <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_22px_rgba(224,231,255,0.75)]">
                  {/* Crescent Moon Body */}
                  <path
                    d="M 52 8 A 42 42 0 1 0 92 50 A 34 34 0 1 1 52 8 Z"
                    fill="url(#oled-moon-gradient)"
                  />
                  {/* Subtle Moon Crater details */}
                  <circle cx="34" cy="46" r="4.5" fill="#c7d2fe" opacity="0.3" />
                  <circle cx="44" cy="62" r="3" fill="#c7d2fe" opacity="0.25" />
                  <circle cx="28" cy="60" r="2.5" fill="#c7d2fe" opacity="0.2" />
                  <circle cx="48" cy="36" r="3.5" fill="#c7d2fe" opacity="0.25" />
                  <defs>
                    <linearGradient id="oled-moon-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="40%" stopColor="#f8fafc" />
                      <stop offset="80%" stopColor="#e0e7ff" />
                      <stop offset="100%" stopColor="#c7d2fe" />
                    </linearGradient>
                  </defs>
                </svg>
              </motion.div>

              {/* Starry Night Sky: High-Contrast OLED Twinkling & Sparkling Stars */}
              <div className="absolute inset-0 pointer-events-none">
                {/* 4-Point Diamond Sparkle Stars */}
                {[
                  { top: '6%', left: '22%', size: 'w-4 h-4', color: '#ffffff', dur: 2.8, delay: 0 },
                  { top: '14%', left: '55%', size: 'w-3 h-3', color: '#93c5fd', dur: 3.4, delay: 0.7 },
                  { top: '22%', left: '12%', size: 'w-4 h-4', color: '#fef08a', dur: 2.5, delay: 1.2 },
                  { top: '28%', left: '78%', size: 'w-3.5 h-3.5', color: '#ffffff', dur: 3.1, delay: 0.3 },
                  { top: '38%', left: '35%', size: 'w-4 h-4', color: '#c084fc', dur: 3.8, delay: 1.8 },
                  { top: '52%', left: '88%', size: 'w-3 h-3', color: '#7dd3fc', dur: 2.6, delay: 0.5 },
                  { top: '65%', left: '16%', size: 'w-3.5 h-3.5', color: '#ffffff', dur: 3.3, delay: 1.4 },
                ].map((star, idx) => (
                  <motion.div
                    key={`sparkle-${idx}`}
                    className={`absolute ${star.top} ${star.left} ${star.size} flex items-center justify-center`}
                    animate={{
                      scale: [0.7, 1.25, 0.7],
                      opacity: [0.3, 1, 0.3],
                      rotate: [0, 90, 180],
                    }}
                    transition={{
                      duration: star.dur,
                      repeat: Infinity,
                      delay: star.delay,
                      ease: 'easeInOut',
                    }}
                  >
                    <svg viewBox="0 0 24 24" fill={star.color} className="w-full h-full drop-shadow-[0_0_8px_#ffffff]">
                      <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" />
                    </svg>
                  </motion.div>
                ))}

                {/* Pure White Pinpoint Twinkling Stars */}
                {[
                  { top: '9%', left: '10%', size: 'w-1 h-1', dur: 2.1, delay: 0.2 },
                  { top: '11%', left: '42%', size: 'w-1.5 h-1.5', dur: 2.9, delay: 0.6 },
                  { top: '16%', left: '68%', size: 'w-1 h-1', dur: 2.3, delay: 1.1 },
                  { top: '25%', left: '28%', size: 'w-2 h-2', dur: 3.1, delay: 0.4 },
                  { top: '32%', left: '84%', size: 'w-1.5 h-1.5', dur: 2.7, delay: 1.9 },
                  { top: '35%', left: '50%', size: 'w-1 h-1', dur: 2.2, delay: 0.8 },
                  { top: '44%', left: '8%', size: 'w-1.5 h-1.5', dur: 3.5, delay: 1.3 },
                  { top: '49%', left: '72%', size: 'w-1 h-1', dur: 2.4, delay: 0.1 },
                  { top: '58%', left: '26%', size: 'w-1.5 h-1.5', dur: 3.2, delay: 1.0 },
                  { top: '64%', left: '94%', size: 'w-1 h-1', dur: 2.5, delay: 0.7 },
                  { top: '72%', left: '18%', size: 'w-1 h-1', dur: 2.9, delay: 1.5 },
                  { top: '78%', left: '64%', size: 'w-1.5 h-1.5', dur: 2.8, delay: 0.3 },
                  { top: '85%', left: '42%', size: 'w-1 h-1', dur: 3.6, delay: 1.7 },
                  { top: '92%', left: '80%', size: 'w-1 h-1', dur: 2.6, delay: 0.9 },
                ].map((star, idx) => (
                  <motion.div
                    key={`pinpoint-${idx}`}
                    className={`absolute ${star.top} ${star.left} ${star.size} rounded-full bg-white shadow-[0_0_8px_#ffffff]`}
                    animate={{ opacity: [0.15, 0.95, 0.15], scale: [0.7, 1.25, 0.7] }}
                    transition={{
                      duration: star.dur,
                      repeat: Infinity,
                      delay: star.delay,
                      ease: 'easeInOut',
                    }}
                  />
                ))}

                {/* Shooting Star / Celestial Meteor Streak */}
                <motion.div
                  className="absolute top-12 left-1/3 w-32 h-0.5 bg-gradient-to-r from-transparent via-indigo-200 to-white -rotate-30 rounded-full blur-[0.4px] shadow-[0_0_8px_#ffffff]"
                  animate={{
                    x: [-60, 220],
                    y: [-30, 110],
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: 1.6,
                    repeat: Infinity,
                    repeatDelay: 7,
                    ease: 'easeOut',
                  }}
                />
              </div>

              {/* Glowing Night Fireflies floating in the atmosphere */}
              <motion.div
                className="absolute bottom-36 left-12 w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]"
                animate={{
                  y: [-18, 12, -18],
                  x: [0, 14, 0],
                  opacity: [0.2, 0.95, 0.2],
                  scale: [0.8, 1.2, 0.8],
                }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.div
                className="absolute bottom-56 right-16 w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_12px_#fde047]"
                animate={{
                  y: [12, -14, 12],
                  x: [-10, 8, -10],
                  opacity: [0.2, 0.9, 0.2],
                  scale: [0.8, 1.15, 0.8],
                }}
                transition={{ duration: 5, repeat: Infinity, delay: 1, ease: 'easeInOut' }}
              />

              {/* Peaceful Night Sleeping Pet Silhouette */}
              <div className="absolute right-4 bottom-24 opacity-[0.09] text-indigo-300 pointer-events-none">
                <svg width="180" height="180" viewBox="0 0 100 100" fill="currentColor">
                  <ellipse cx="50" cy="60" rx="30" ry="24" />
                  <circle cx="50" cy="40" r="18" />
                  <polygon points="36,32 40,15 48,28" />
                  <polygon points="52,28 60,15 64,32" />
                </svg>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 5. BRIGHT & SUNNY: CLOUDS & FLYING BIRDS 🕊️☁️              */}
          {/* ========================================================= */}
          {isSunny && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {/* Fluffy Cumulus Cloud 1 (Drifting left to right) */}
              <motion.div
                className="absolute top-16 -left-36 w-60 h-20 opacity-60"
                animate={{ x: [0, 480] }}
                transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
              >
                <svg viewBox="0 0 200 80" className="w-full h-full fill-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
                  <path d="M 30 60 A 20 20 0 0 1 50 30 A 30 30 0 0 1 100 20 A 35 35 0 0 1 155 35 A 25 25 0 0 1 180 60 Z" />
                </svg>
              </motion.div>

              {/* Fluffy Cumulus Cloud 2 (Higher altitude, slower drift) */}
              <motion.div
                className="absolute top-36 -left-28 w-48 h-16 opacity-45"
                animate={{ x: [0, 450] }}
                transition={{ duration: 42, repeat: Infinity, ease: 'linear', delay: 10 }}
              >
                <svg viewBox="0 0 180 70" className="w-full h-full fill-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
                  <path d="M 25 50 A 18 18 0 0 1 45 25 A 26 26 0 0 1 90 15 A 30 30 0 0 1 140 28 A 20 20 0 0 1 165 50 Z" />
                </svg>
              </motion.div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 6. RAIN LAYER WHEN RAINING 🌧️                            */}
          {/* ========================================================= */}
          {isRaining && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
              {/* Rainy Atmospheric Mist Overlay */}
              <div className="absolute inset-0 bg-slate-900/10 backdrop-blur-[0.3px]" />

              {/* Overcast Rain Clouds */}
              <div className="absolute -top-10 inset-x-0 h-40 bg-gradient-to-b from-slate-700/25 via-slate-600/15 to-transparent blur-md" />

              {/* Falling Diagonal Rain Streaks */}
              <div className="absolute inset-0">
                {[
                  { left: '4%', delay: 0.1, dur: 0.75, height: 'h-10 sm:h-12', opacity: 'opacity-40' },
                  { left: '9%', delay: 0.4, dur: 0.65, height: 'h-12 sm:h-16', opacity: 'opacity-60' },
                  { left: '15%', delay: 0.2, dur: 0.8, height: 'h-8 sm:h-10', opacity: 'opacity-35' },
                  { left: '21%', delay: 0.6, dur: 0.7, height: 'h-14 sm:h-18', opacity: 'opacity-55' },
                  { left: '27%', delay: 0.05, dur: 0.85, height: 'h-9 sm:h-12', opacity: 'opacity-45' },
                  { left: '33%', delay: 0.5, dur: 0.6, height: 'h-12 sm:h-14', opacity: 'opacity-65' },
                  { left: '39%', delay: 0.3, dur: 0.75, height: 'h-10 sm:h-12', opacity: 'opacity-40' },
                  { left: '45%', delay: 0.15, dur: 0.8, height: 'h-14 sm:h-16', opacity: 'opacity-50' },
                  { left: '52%', delay: 0.45, dur: 0.65, height: 'h-8 sm:h-11', opacity: 'opacity-35' },
                  { left: '58%', delay: 0.25, dur: 0.7, height: 'h-12 sm:h-15', opacity: 'opacity-60' },
                  { left: '64%', delay: 0.55, dur: 0.85, height: 'h-10 sm:h-14', opacity: 'opacity-45' },
                  { left: '71%', delay: 0.1, dur: 0.6, height: 'h-14 sm:h-18', opacity: 'opacity-70' },
                  { left: '77%', delay: 0.35, dur: 0.75, height: 'h-8 sm:h-12', opacity: 'opacity-40' },
                  { left: '83%', delay: 0.65, dur: 0.8, height: 'h-12 sm:h-16', opacity: 'opacity-55' },
                  { left: '89%', delay: 0.2, dur: 0.65, height: 'h-10 sm:h-13', opacity: 'opacity-50' },
                  { left: '95%', delay: 0.4, dur: 0.7, height: 'h-14 sm:h-16', opacity: 'opacity-60' },
                ].map((drop, idx) => (
                  <motion.div
                    key={`rain-${idx}`}
                    className={`absolute -top-16 ${drop.height} w-[1.5px] bg-gradient-to-b from-transparent via-sky-300 to-sky-100/90 rounded-full ${drop.opacity} shadow-[0_0_2px_#38bdf8]`}
                    style={{ left: drop.left, transform: 'rotate(12deg)' }}
                    animate={{
                      y: ['0vh', '115vh'],
                      x: [0, 40],
                    }}
                    transition={{
                      duration: drop.dur,
                      repeat: Infinity,
                      delay: drop.delay,
                      ease: 'linear',
                    }}
                  />
                ))}
              </div>

              {/* Rain Splash Ground Ripples at the bottom */}
              <div className="absolute bottom-16 inset-x-0 h-16 pointer-events-none">
                {[
                  { left: '12%', delay: 0.2 },
                  { left: '35%', delay: 0.5 },
                  { left: '60%', delay: 0.1 },
                  { left: '82%', delay: 0.4 },
                ].map((splash, idx) => (
                  <motion.div
                    key={`splash-${idx}`}
                    className="absolute bottom-2 w-5 h-1.5 rounded-full border border-sky-300/60"
                    style={{ left: splash.left }}
                    animate={{
                      scale: [0.3, 1.8],
                      opacity: [0.8, 0],
                    }}
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                      delay: splash.delay,
                      ease: 'easeOut',
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Subtle Universal Decorative Paws */}
          <div className="absolute inset-0 opacity-[0.025] select-none pointer-events-none">
            <div className="absolute top-20 left-8 text-xl rotate-12">🐾</div>
            <div className="absolute top-80 right-10 text-2xl -rotate-15">🐾</div>
            <div className="absolute bottom-36 left-12 text-xl rotate-45">🐾</div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
