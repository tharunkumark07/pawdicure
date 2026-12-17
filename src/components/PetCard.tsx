import React, { useState } from 'react';
import { Pet } from '../types';
import { Copy, ChevronRight, Heart, Sparkles, ShieldCheck, RefreshCw, Plus, PawPrint } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { PetAvatar } from './ui/PetAvatar';

interface PetCardProps {
  pet: Pet;
  className?: string;
}

export function PetCard({ pet, className = '' }: PetCardProps) {
  const { navigate, showToast, householdData, setActivePetId, setIsAddPetOpen } = useApp();
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; emoji: string; angle: number; velocity: number }[]>([]);
  const [avatarAnim, setAvatarAnim] = useState<any>({});
  const [isAnimating, setIsAnimating] = useState(false);
  const [showQuickSwitch, setShowQuickSwitch] = useState(false);

  const petList = (Object.values(householdData?.pets || {}) as Pet[]).filter(
    (p): p is Pet => Boolean(p && p.id && p.id !== 'empty')
  );

  const copyToClipboard = (e: React.MouseEvent) => {
    e.stopPropagation();
    const idText = pet.applicationNumber || 'Pending Reg';
    navigator.clipboard.writeText(idText);
    showToast('Companion ID copied.', 'success', '📋');
  };

  const handlePetAvatarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isAnimating) return;
    setIsAnimating(true);

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Calculate overall average affinity resonance score (0 - 100%)
    const pillars = pet.affinityPillars || [];
    const averageResonance = pillars.length > 0
      ? Math.round(pillars.reduce((acc, p) => acc + (p.resonance ?? 50), 0) / pillars.length)
      : 50;

    let level: 'exalted' | 'strong' | 'developing' = 'developing';
    let emojis = ['🌱', '✨', '🐾', '💛'];
    let toastMsg = `🌱 Nurturing Trust! ${pet.name} feels safe and appreciates the gentle pats! +5 Bond XP`;
    let toastIcon = '🐾';
    let animConfig = {};

    if (averageResonance >= 85) {
      level = 'exalted';
      emojis = ['👑', '🌟', '💖', '🔥', '🌈', '🐾'];
      toastMsg = `🌟 Divine Connection! ${pet.name} does a joyful double spin! You share an exalted bond! +5 Bond XP`;
      toastIcon = '👑';
      animConfig = {
        scale: [1, 1.25, 0.85, 1.15, 1],
        rotate: [0, -15, 15, -8, 8, 0],
        y: [0, -25, 4, -10, 0],
      };
    } else if (averageResonance >= 60) {
      level = 'strong';
      emojis = ['💖', '✨', '🌸', '🐾'];
      toastMsg = `💖 Warm devotion! ${pet.name} leans into your hand with happy vertical wiggles! +5 Bond XP`;
      toastIcon = '✨';
      animConfig = {
        scale: [1, 1.15, 0.92, 1.05, 1],
        y: [0, -12, 2, -4, 0],
        rotate: [0, -4, 4, 0],
      };
    } else {
      level = 'developing';
      emojis = ['🌱', '✨', '🐾', '💛'];
      toastMsg = `🌱 Trust growing! ${pet.name} looks up with soft eyes and gentle wiggles. +5 Bond XP`;
      toastIcon = '🐾';
      animConfig = {
        scale: [1, 1.08, 0.96, 1.02, 1],
        rotate: [0, -3, 3, 0],
      };
    }

    // Trigger physical reaction animation
    setAvatarAnim(animConfig);

    // Spawn rich radial particles
    const particleCount = level === 'exalted' ? 8 : level === 'strong' ? 5 : 3;
    const newParticles = Array.from({ length: particleCount }).map((_, i) => {
      // Direct velocity angle spreading upwards and outwards (-120deg to -60deg)
      const angle = (-90 + (Math.random() - 0.5) * 60) * (Math.PI / 180);
      const velocity = 40 + Math.random() * 50;
      const emoji = emojis[Math.floor(Math.random() * emojis.length)];
      return {
        id: Date.now() + i + Math.random(),
        x,
        y,
        emoji,
        angle,
        velocity,
      };
    });

    setParticles((prev) => [...prev, ...newParticles]);

    // Cleanup animations and particles
    setTimeout(() => {
      setAvatarAnim({});
      setIsAnimating(false);
    }, 600);

    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !newParticles.some((np) => np.id === p.id)));
    }, 1100);

    // Provide premium vibration patterns if available
    if (navigator.vibrate) {
      if (level === 'exalted') {
        navigator.vibrate([40, 30, 40]);
      } else if (level === 'strong') {
        navigator.vibrate(30);
      } else {
        navigator.vibrate(15);
      }
    }

    showToast(toastMsg, 'success', toastIcon);
  };

  const activityPct = pet.stepsGoal ? Math.min(100, Math.round(((pet.stepsToday ?? 0) / pet.stepsGoal) * 100)) : 0;
  const dynamicCareScore = typeof pet.careScore === 'number'
    ? Math.min(100, Math.max(0, Math.round(pet.careScore)))
    : Math.min(100, Math.round(((pet.nutritionPercent ?? 0) * 0.4) + ((pet.hydrationPercent ?? 0) * 0.3) + (activityPct * 0.3)));

  return (
    <div
      id="pet-card"
      className={`relative bg-[var(--card-bg)] surface-textured backdrop-blur-xl rounded-3xl border border-[var(--card-border)] shadow-xl shadow-[var(--primary)]/5 p-6 sm:p-8 flex flex-col space-y-6 overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-[var(--primary)]/10 group ${className}`}
    >
      {/* Premium background accents */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-[var(--primary)]/5 rounded-full blur-3xl pointer-events-none transition-transform group-hover:scale-110 duration-700" />
      <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-[var(--primary)]/5 rounded-full blur-2xl pointer-events-none" />

      {/* Primary Row: Beautiful Image & Meta Details */}
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8">
        
        {/* Interactive Pet Photo Hub */}
        <div 
          className="relative shrink-0 cursor-pointer select-none group" 
          onClick={handlePetAvatarClick}
          title="Tap to give head pats!"
        >
          <motion.div 
            animate={avatarAnim.scale ? avatarAnim : undefined}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden ring-4 ring-[var(--primary)]/10 shadow-lg shadow-[var(--primary)]/10"
          >
            <PetAvatar
              src={pet.avatarUrl}
              name={pet.name}
              species={pet.species}
              breed={pet.breed}
              color={pet.color}
              mood={pet.mood}
              size="2xl"
              className="w-full h-full border-0 rounded-3xl"
              shape="rounded"
            />

            <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors flex items-center justify-center">
              <span className="opacity-0 group-hover:opacity-100 text-white font-heading font-semibold text-xs bg-slate-900/65 px-2.5 py-1 rounded-lg backdrop-blur-xs transition-opacity select-none">
                Pat Head 👋
              </span>
            </div>
          </motion.div>
          
          {/* Paw status Badge on Photo */}
          <div className="absolute -bottom-2 -right-2 bg-[var(--primary)] border-2 border-white w-7 h-7 rounded-full flex items-center justify-center shadow-md">
            <span className="text-white text-xs">✨</span>
          </div>

          <AnimatePresence>
            {particles.map((p) => (
              <motion.span
                key={p.id}
                initial={{ opacity: 1, scale: 0.4, x: p.x, y: p.y }}
                animate={{ 
                  opacity: [1, 1, 0], 
                  scale: [0.4, 1.5, 0.8],
                  x: p.x + (Math.sin(p.angle) * p.velocity),
                  y: p.y - p.velocity,
                  rotate: [0, (Math.random() - 0.5) * 60]
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.0, ease: "easeOut" }}
                className="absolute text-2xl pointer-events-none z-30 select-none"
                style={{ left: -12, top: -12 }}
              >
                {p.emoji}
              </motion.span>
            ))}
          </AnimatePresence>
        </div>

        {/* Pet Meta Information */}
        <div className="flex-1 text-center sm:text-left space-y-3 min-w-0 w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <div className="flex items-center justify-center sm:justify-start gap-2.5 flex-wrap">
                <h3 className="font-display font-bold text-[length:var(--text-3xl)] text-[var(--text)] tracking-[-0.01em] leading-[1.15]">
                  {pet.name}
                </h3>
                <span className="pet-badge px-3 py-1 rounded-full bg-[var(--primary)]/12 text-[var(--primary)] border border-[var(--primary)]/20 shrink-0">
                  {pet.species}
                </span>
              </div>
              <p className="font-sans text-[length:var(--text-sm)] sm:text-[length:var(--text-base)] font-semibold text-[var(--text-muted)] mt-1 leading-[1.6]">
                {pet.breed} · {pet.age}
              </p>
            </div>
            
            {/* Action buttons & Companion ID block */}
            <div className="flex items-center justify-center sm:justify-start gap-2 self-center sm:self-start flex-wrap">
              {/* Switch pet quick action */}
              <button
                type="button"
                onClick={() => setShowQuickSwitch((prev) => !prev)}
                className="flex items-center gap-1.5 bg-[var(--primary)]/10 hover:bg-[var(--primary)]/20 border border-[var(--primary)]/30 text-[var(--primary)] px-3.5 py-2 min-h-[40px] rounded-xl font-heading text-[length:var(--text-sm)] font-semibold transition active:scale-95 cursor-pointer shadow-2xs"
                title="Switch active companion animal"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${showQuickSwitch ? 'rotate-180 text-[var(--primary)]' : ''} transition-transform`} />
                <span>Switch Pet</span>
              </button>

              {/* Companion ID block */}
              <div className="flex items-center justify-center sm:justify-start gap-1.5 bg-[var(--background)]/60 border border-[var(--card-border)] px-3 py-1.5 min-h-[40px] rounded-xl">
                <span className="font-sans text-xs font-semibold text-[var(--text-muted)]">Pet ID:</span>
                <span className="font-sans tabular-nums text-[length:var(--text-sm)] font-semibold text-[var(--text)]">{pet.applicationNumber || 'Pending Reg'}</span>
                <button 
                  type="button"
                  onClick={copyToClipboard} 
                  className="text-[var(--text-muted)] hover:text-[var(--primary)] p-1 transition active:scale-90 cursor-pointer"
                  title="Copy Companion ID"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Switch Dropdown if toggled */}
          <AnimatePresence>
            {showQuickSwitch && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden bg-[var(--card-bg)]/90 backdrop-blur-md rounded-2xl border border-[var(--primary)]/20 p-2.5 shadow-sm space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-sans font-semibold text-[var(--text-muted)]">
                  <span className="flex items-center gap-1">
                    <PawPrint className="w-3.5 h-3.5 text-[var(--primary)]" />
                    Select Household Pet:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setShowQuickSwitch(false);
                      setIsAddPetOpen(true);
                    }}
                    className="text-[var(--primary)] hover:underline flex items-center gap-0.5 font-heading font-semibold cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Add Pet
                  </button>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                  {petList.map((p) => {
                    const isSelected = p.id === pet.id;
                    const emoji =
                      p.species?.toLowerCase().includes('cat') ? '🐱' :
                      p.species?.toLowerCase().includes('dog') ? '🐶' :
                      p.species?.toLowerCase().includes('rabbit') || p.species?.toLowerCase().includes('bunny') ? '🐰' :
                      p.species?.toLowerCase().includes('bird') ? '🦜' : '🐾';
                    return (
                      <button
                        key={`quick-switch-${p.id}`}
                        type="button"
                        onClick={() => {
                          if (!isSelected) {
                            setActivePetId(p.id);
                            showToast(`Active pet switched to ${p.name}!`, 'info', emoji);
                          }
                          setShowQuickSwitch(false);
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl font-heading text-xs sm:text-sm font-semibold transition shrink-0 cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--primary)] text-white shadow-xs'
                            : 'bg-[var(--background)] text-[var(--text)] border border-[var(--card-border)] hover:border-[var(--primary)]/40'
                        }`}
                      >
                        <span>{emoji}</span>
                        <span>{p.name}</span>
                        {isSelected && <span className="text-[11px] font-sans font-normal opacity-85">(Active)</span>}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Premium Status Metrics */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="bg-[var(--primary)]/5 rounded-2xl p-3.5 border border-[var(--primary)]/15 flex flex-col justify-center">
              <div className="flex items-center gap-1.5 text-[length:var(--text-xs)] text-[var(--text-muted)] font-heading font-semibold">
                <Heart className="w-3.5 h-3.5 text-[var(--primary)] fill-[var(--primary)]" />
                <span>Bond Level</span>
              </div>
              <span className="text-[length:var(--text-lg)] sm:text-[length:var(--text-xl)] font-bold text-[var(--text)] font-heading mt-0.5 tabular-nums">
                Level {pet.level}{' '}
                <span className="font-sans text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)] block sm:inline">
                  ({pet.levelTitle || 'New Friend'})
                </span>
              </span>
            </div>

            <div className="bg-[var(--primary)]/5 rounded-2xl p-3.5 border border-[var(--primary)]/15 flex flex-col justify-center">
              <div className="flex items-center gap-1.5 text-[length:var(--text-xs)] text-[var(--text-muted)] font-heading font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Care Score</span>
              </div>
              <span className="text-[length:var(--text-lg)] sm:text-[length:var(--text-xl)] font-bold text-emerald-700 dark:text-emerald-400 font-heading mt-0.5 tabular-nums">
                {dynamicCareScore}/100{' '}
                <span className="font-sans text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)] block sm:inline">
                  ({dynamicCareScore >= 80 ? 'Excellent' : 'Healthy'})
                </span>
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Progression XP Bar */}
      <div className="space-y-2 border-t border-[var(--primary)]/10 pt-4">
        <div className="flex justify-between items-center text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)]">
          <span className="font-sans font-semibold text-[var(--text-muted)]">Relationship Maturity</span>
          <span className="font-sans tabular-nums font-semibold text-[var(--primary)]">
            {Math.round(((pet.xp ?? 0) / (pet.nextLevelXp || 1000)) * 100)}% to next level
          </span>
        </div>
        <div className="w-full h-3 bg-[var(--primary)]/10 rounded-full overflow-hidden">
          <div 
            className="h-full rounded-full bg-[var(--primary)] transition-all duration-500"
            style={{ width: `${Math.min(100, Math.round(((pet.xp ?? 0) / (pet.nextLevelXp || 1000)) * 100))}%` }}
          />
        </div>
      </div>

      {/* Main Call to Action Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => navigate(`/pet/${pet.id}`)}
          className="w-full py-3.5 px-5 min-h-[48px] rounded-2xl bg-[var(--primary)] hover:opacity-95 text-white font-heading font-semibold text-[length:var(--text-base)] shadow-md flex items-center justify-center gap-2 transition duration-200 active:scale-99 cursor-pointer"
        >
          <span>View Pet Profile &amp; Health Passport</span>
          <ChevronRight className="w-4.5 h-4.5 text-white/85" />
        </button>
      </div>

    </div>
  );
}

