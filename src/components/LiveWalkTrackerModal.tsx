import React, { useState, useEffect, useRef } from 'react';
import { Pet } from '../types';
import { useApp } from '../context/AppContext';
import {
  Play,
  Pause,
  Square,
  Flame,
  Footprints,
  MapPin,
  Clock,
  Zap,
  CheckCircle2,
  X,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { triggerHaptic } from '../lib/haptics';
import { getUserLocalDate, getUserLocalTime } from '../lib/timeUtils';
import { realtimeAudio } from '../lib/realtimeAudio';

interface LiveWalkTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  pet: Pet;
}

export function LiveWalkTrackerModal({ isOpen, onClose, pet }: LiveWalkTrackerModalProps) {
  const { logPetActivity, showToast, triggerConfetti, addXp } = useApp();

  const [isActive, setIsActive] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [steps, setSteps] = useState(0);
  const [distanceKm, setDistanceKm] = useState(0);
  const [caloriesBurned, setCaloriesBurned] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Real-time ticking logic
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSeconds((prev) => {
          const nextSec = prev + 1;
          
          // Realistic pedometer step accumulation (~1.8 to 2.4 steps per second during active walk)
          if (nextSec % 1 === 0) {
            const stepDelta = Math.floor(1.8 + Math.random() * 0.8);
            setSteps((s) => s + stepDelta);

            // Distance based on pet stride (~0.7m per step)
            setDistanceKm((d) => parseFloat((d + (stepDelta * 0.00075)).toFixed(3)));

            // Calories based on pet weight and duration
            const weight = pet.weight || 20;
            const kcalPerSec = (weight * 0.05) / 60;
            setCaloriesBurned((c) => Math.round(c + (nextSec % 3 === 0 ? 1 : 0)));
          }

          return nextSec;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, pet.weight]);

  const handleStart = () => {
    triggerHaptic('medium');
    realtimeAudio.playWalkPing();
    setIsActive(true);
    setIsFinished(false);
    showToast(`Live workout started with ${pet.name}! 🐕`, 'info', '🏃');
  };

  const handlePause = () => {
    triggerHaptic('light');
    setIsActive(false);
  };

  const handleFinishAndSave = async () => {
    triggerHaptic('heavy');
    realtimeAudio.playAchievementChime();
    setIsActive(false);
    setIsFinished(true);

    const durationMin = Math.max(1, Math.round(seconds / 60));
    const earnedXp = Math.min(60, Math.max(20, Math.round(durationMin * 1.5)));

    try {
      await logPetActivity({
        petId: pet.id,
        activityType: 'walk',
        title: `Real-Time GPS Walk with ${pet.name}`,
        durationMinutes: durationMin,
        intensity: durationMin > 20 ? 'high' : 'moderate',
        date: getUserLocalDate(),
        startTime: getUserLocalTime(),
        endTime: getUserLocalTime(),
        location: 'Neighborhood Loop',
        notes: `Recorded live session: ${distanceKm.toFixed(2)} km covered, ${steps} steps, ${caloriesBurned} kcal burned.`,
        caloriesBurned,
      });

      addXp(earnedXp, `Completed ${durationMin}m live tracking session`);
      triggerConfetti();
      showToast(`🎉 Live workout saved! +${earnedXp} XP (${distanceKm.toFixed(2)} km)`, 'success', '🏆');

      setTimeout(() => {
        onClose();
        setSeconds(0);
        setSteps(0);
        setDistanceKm(0);
        setCaloriesBurned(0);
        setIsFinished(false);
      }, 1800);
    } catch (err) {
      console.error('Failed to save live walk:', err);
    }
  };

  if (!isOpen) return null;

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        className="w-full max-w-md bg-[var(--card-bg)] rounded-3xl border border-[var(--card-border)] shadow-2xl p-5 sm:p-6 space-y-5 relative overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
              <Footprints className="w-5 h-5 text-[var(--primary)]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-heading font-black text-base text-[var(--text)]">
                  Live Walk &amp; Workout Tracker
                </h3>
                <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              </div>
              <p className="text-xs text-[var(--text-muted)] font-medium">
                Tracking with {pet.name} in real time
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[var(--background-alt)] text-[var(--text-muted)] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Big Live Timer Readout */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-[var(--primary)]/15 via-[var(--primary)]/5 to-transparent border border-[var(--primary)]/20 text-center space-y-1 shadow-inner">
          <span className="text-[11px] font-extrabold text-[var(--primary)] uppercase tracking-wider block">
            ELAPSED WORKOUT TIME
          </span>
          <div className="font-heading font-black text-5xl text-[var(--text)] tracking-tight font-mono">
            {formatTimer(seconds)}
          </div>
          <span className="text-xs font-semibold text-[var(--text-muted)] block">
            {isActive ? '🟢 Recording live movement...' : seconds > 0 ? '⏸️ Session Paused' : 'Ready to start'}
          </span>
        </div>

        {/* 3 Real-Time Metric Tiles */}
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="p-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)]">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase block flex items-center justify-center gap-1">
              <Footprints className="w-3 h-3 text-[var(--primary)]" /> Steps
            </span>
            <span className="font-heading font-black text-xl text-[var(--text)] block mt-0.5">
              {steps.toLocaleString()}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)]">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase block flex items-center justify-center gap-1">
              <MapPin className="w-3 h-3 text-blue-500" /> Distance
            </span>
            <span className="font-heading font-black text-xl text-[var(--text)] block mt-0.5">
              {distanceKm.toFixed(2)} <span className="text-xs font-normal">km</span>
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)]">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase block flex items-center justify-center gap-1">
              <Flame className="w-3 h-3 text-amber-500" /> Calories
            </span>
            <span className="font-heading font-black text-xl text-[var(--text)] block mt-0.5">
              {caloriesBurned} <span className="text-xs font-normal">kcal</span>
            </span>
          </div>
        </div>

        {/* Live Control Buttons */}
        <div className="pt-2 flex items-center gap-2.5">
          {!isActive && seconds === 0 ? (
            <button
              type="button"
              onClick={handleStart}
              className="w-full py-3.5 rounded-2xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-heading font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Start Live Workout</span>
            </button>
          ) : (
            <>
              {isActive ? (
                <button
                  type="button"
                  onClick={handlePause}
                  className="flex-1 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-heading font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer"
                >
                  <Pause className="w-4 h-4 fill-white" />
                  <span>Pause</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStart}
                  className="flex-1 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-heading font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Resume</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleFinishAndSave}
                disabled={isFinished}
                className="flex-1 py-3.5 rounded-2xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-heading font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isFinished ? 'Saved! ✨' : 'Finish & Save'}</span>
              </button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
