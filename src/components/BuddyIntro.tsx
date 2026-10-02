import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Heart,
  Calendar,
  Award,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  Zap,
  Activity,
  Bot
} from 'lucide-react';
import { safeStorage } from '../lib/safeStorage';

interface BuddyIntroProps {
  onComplete: () => void;
  userName?: string;
  petName?: string;
}

const FEATURE_HIGHLIGHTS = [
  {
    icon: '⚡',
    title: 'Smart Care Schedules',
    desc: 'Feeding, hydration, and medical alerts tailored to your pet.',
    color: 'bg-amber-500/10 text-amber-500 border-amber-500/20'
  },
  {
    icon: '🪙',
    title: 'Real PAW Points',
    desc: 'Earn points for everyday care, walks, and check-ins.',
    color: 'bg-orange-500/10 text-orange-500 border-orange-500/20'
  },
  {
    icon: '🩺',
    title: 'Clinical Passport & Vouchers',
    desc: 'Redeem verified veterinary care, diagnostics, and perks.',
    color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
  }
];

export function BuddyIntro({ onComplete, userName, petName }: BuddyIntroProps) {
  const [slide, setSlide] = useState<number>(0);
  const [isWaving, setIsWaving] = useState(false);

  useEffect(() => {
    // Wave greeting animation
    const timer = setTimeout(() => setIsWaving(true), 600);
    const stopTimer = setTimeout(() => setIsWaving(false), 2600);
    return () => {
      clearTimeout(timer);
      clearTimeout(stopTimer);
    };
  }, [slide]);

  const handleFinish = () => {
    try {
      safeStorage.setItem('hasSeenBuddyWelcome', 'true');
      safeStorage.setItem('pawdicure_buddy_welcomed_at', Date.now().toString());
    } catch (e) {
      console.warn('Storage error on buddy welcome completion:', e);
    }
    onComplete();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="fixed inset-0 z-[300] flex flex-col items-center justify-between bg-gradient-to-b from-[#FFF5EE] via-[#FFFBF8] to-[#FFFFFF] px-6 py-8 overflow-y-auto"
    >
      {/* Ambient background glow & sparkles */}
      <div className="absolute top-10 -left-12 w-64 h-64 bg-orange-200/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-12 w-72 h-72 bg-amber-200/30 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Branding */}
      <div className="w-full max-w-md flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#ff6b4a] to-amber-400 flex items-center justify-center text-white font-black text-sm shadow-md shadow-orange-500/20">
            🐾
          </div>
          <div>
            <h1 className="text-xs font-black uppercase tracking-widest text-[#ff6b4a]">
              PAWdiCURE
            </h1>
            <p className="text-[10px] font-semibold text-slate-400">Intelligent Companion Care</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleFinish}
          className="text-xs font-bold text-slate-400 hover:text-slate-600 px-3 py-1 rounded-full transition"
        >
          Skip Intro
        </button>
      </div>

      {/* Center Character Experience */}
      <div className="w-full max-w-md my-auto flex flex-col items-center text-center relative z-10 py-4">
        {/* Buddy Character Avatar with Breathing & Floating Motion */}
        <motion.div
          animate={{
            y: [0, -8, 0],
            rotate: isWaving ? [0, -3, 3, -2, 0] : 0
          }}
          transition={{
            y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
            rotate: { duration: 0.6, repeat: isWaving ? 3 : 0, ease: 'easeInOut' }
          }}
          className="relative mb-5"
        >
          {/* Subtle Halo / Badge */}
          <div className="absolute -inset-2 bg-gradient-to-tr from-orange-400/25 via-amber-300/30 to-pink-300/20 rounded-full blur-xl" />
          
          <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full p-2 bg-white/90 shadow-2xl shadow-orange-500/15 border-4 border-orange-100/80 flex items-center justify-center overflow-hidden">
            <img
              src="/assets/buddy-shepherd.jpg"
              onError={(e) => {
                // Graceful fallback to buddy transparent or avatar if local server variant
                const target = e.currentTarget;
                if (!target.src.includes('buddy-welcome.png')) {
                  target.src = '/assets/pet-guides/buddy-welcome.png';
                }
              }}
              alt="Buddy the AI Companion"
              className="w-full h-full object-cover rounded-full"
            />

            {/* AI Assistant Badge */}
            <div className="absolute bottom-2 bg-slate-900/90 backdrop-blur-md text-white px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 border border-white/20 shadow-lg">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              AI Guide
            </div>
          </div>

          {/* Floating Reaction Bubble */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4, type: 'spring' }}
            className="absolute -top-3 -right-2 bg-white px-3 py-1.5 rounded-2xl rounded-bl-xs shadow-lg border border-orange-100 flex items-center gap-1.5 text-xs font-bold text-slate-800"
          >
            <span>Woof!</span>
            <span className="text-sm">👋</span>
          </motion.div>
        </motion.div>

        {/* Dynamic Content Carousel */}
        <AnimatePresence mode="wait">
          {slide === 0 ? (
            <motion.div
              key="slide-0"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-3"
            >
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100/70 text-[#ff6b4a] text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Meet Buddy • Your Smart Pet Ally</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-heading font-black text-slate-900 tracking-tight">
                {userName ? `Welcome, ${userName}!` : 'Hello there, Pet Parent!'}
              </h2>

              <p className="text-sm text-slate-600 max-w-sm leading-relaxed mx-auto">
                I'm <strong>Buddy</strong>, your AI companion. I'll help you track daily routines, safeguard vital health milestones, and award you <strong>Paw Points</strong> for every loving gesture.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="slide-1"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="w-full space-y-3"
            >
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/70 text-emerald-700 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>How PAWdiCURE Works For You</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-heading font-black text-slate-900 tracking-tight">
                Care, Earn &amp; Unlock Rewards
              </h2>

              <div className="space-y-2 pt-1 text-left">
                {FEATURE_HIGHLIGHTS.map((feat, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-white border border-slate-100 shadow-2xs flex items-center gap-3"
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center text-base border shrink-0 ${feat.color}`}
                    >
                      {feat.icon}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{feat.title}</h4>
                      <p className="text-[11px] text-slate-500 leading-snug">{feat.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Controls */}
      <div className="w-full max-w-md space-y-3 relative z-10 pt-2">
        {/* Step Indicators */}
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setSlide(0)}
            className={`h-1.5 rounded-full transition-all ${
              slide === 0 ? 'w-6 bg-[#ff6b4a]' : 'w-2 bg-slate-200'
            }`}
          />
          <button
            type="button"
            onClick={() => setSlide(1)}
            className={`h-1.5 rounded-full transition-all ${
              slide === 1 ? 'w-6 bg-[#ff6b4a]' : 'w-2 bg-slate-200'
            }`}
          />
        </div>

        {slide === 0 ? (
          <button
            type="button"
            onClick={() => setSlide(1)}
            className="w-full py-3.5 px-6 rounded-2xl bg-[#ff6b4a] hover:bg-[#ed4d26] text-white font-heading font-bold text-sm shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 transition active:scale-[0.98]"
          >
            <span>Meet Buddy</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleFinish}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#ff6b4a] to-amber-500 hover:opacity-95 text-white font-heading font-bold text-sm shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 transition active:scale-[0.98]"
          >
            <span>Start Interactive Tour</span>
            <Sparkles className="w-4 h-4" />
          </button>
        )}

        <p className="text-center text-[10px] text-slate-400 font-medium">
          You can revisit the guided tour anytime from Settings
        </p>
      </div>
    </motion.div>
  );
}
