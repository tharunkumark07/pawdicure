import { useState } from 'react';
import { Pet, BondMemory, Trophy } from '../types';
import { TROPHIES_LIST } from '../lib/mockData';
import { PetBadgesSection } from '../components/PetBadgesSection';
import {
  Sparkles,
  Camera,
  Check,
  Lock,
  TrendingUp,
  Award,
  Sun,
  ShieldCheck,
  Droplet,
  Heart,
  Flame,
  Scissors,
  CheckCircle2,
  Bone,
  Shield,
  Footprints,
  Utensils,
  Stethoscope,
  Activity,
  Crown,
} from 'lucide-react';
import { BlurImage } from '../components/ui/BlurImage';

interface BondViewProps {
  pet: Pet;
  memories: BondMemory[];
  onOpenAddMemory: () => void;
  onInspectPillar: (pillarId: string) => void;
}

export function BondView({
  pet,
  memories,
  onOpenAddMemory,
  onInspectPillar,
}: BondViewProps) {
  // Radial XP calculation
  // Radius = 40, circumference = 2 * PI * 40 = 251.32
  const currentXp = pet.xp ?? 0;
  const nextXp = pet.nextLevelXp || 1000;
  const progressRatio = Math.min(1, Math.max(0, currentXp / nextXp));
  const strokeDashoffset = 251.32 * (1 - progressRatio);

  // Dynamic vector icon map for achievements
  const getAchievementVectorIcon = (category?: string, title?: string, isUnlocked: boolean = true) => {
    const cat = (category || '').toLowerCase();
    const t = (title || '').toLowerCase();

    if (cat.includes('nutrition') || t.includes('nourish') || t.includes('feed') || t.includes('food') || t.includes('meal')) {
      return {
        icon: <Bone className={`w-5 h-5 sm:w-6 sm:h-6 ${isUnlocked ? 'text-amber-500' : 'text-slate-400'}`} />,
        bgUnlocked: 'bg-amber-50 border-amber-300 ring-2 ring-amber-400/20 text-amber-600',
        badgeBg: 'bg-amber-500'
      };
    }
    if (cat.includes('health') || cat.includes('clinical') || t.includes('sentinel') || t.includes('vaccine') || t.includes('doctor')) {
      return {
        icon: <Shield className={`w-5 h-5 sm:w-6 sm:h-6 ${isUnlocked ? 'text-emerald-500' : 'text-slate-400'}`} />,
        bgUnlocked: 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-400/20 text-emerald-600',
        badgeBg: 'bg-emerald-500'
      };
    }
    if (cat.includes('bonding') || cat.includes('consistency') || t.includes('streak') || t.includes('memory') || t.includes('heart')) {
      return {
        icon: <Heart className={`w-5 h-5 sm:w-6 sm:h-6 ${isUnlocked ? 'text-rose-500 fill-rose-500/20' : 'text-slate-400'}`} />,
        bgUnlocked: 'bg-rose-50 border-rose-300 ring-2 ring-rose-400/20 text-rose-600',
        badgeBg: 'bg-rose-500'
      };
    }
    if (cat.includes('agility') || cat.includes('outdoor') || t.includes('trail') || t.includes('walk') || t.includes('hike')) {
      return {
        icon: <Footprints className={`w-5 h-5 sm:w-6 sm:h-6 ${isUnlocked ? 'text-purple-500' : 'text-slate-400'}`} />,
        bgUnlocked: 'bg-purple-50 border-purple-300 ring-2 ring-purple-400/20 text-purple-600',
        badgeBg: 'bg-purple-500'
      };
    }
    if (cat.includes('intelligence') || t.includes('communicator') || t.includes('trick') || t.includes('ai')) {
      return {
        icon: <Sparkles className={`w-5 h-5 sm:w-6 sm:h-6 ${isUnlocked ? 'text-sky-500 fill-sky-500/20' : 'text-slate-400'}`} />,
        bgUnlocked: 'bg-sky-50 border-sky-300 ring-2 ring-sky-400/20 text-sky-600',
        badgeBg: 'bg-sky-500'
      };
    }

    return {
      icon: <Award className={`w-5 h-5 sm:w-6 sm:h-6 ${isUnlocked ? 'text-indigo-500' : 'text-slate-400'}`} />,
      bgUnlocked: 'bg-indigo-50 border-indigo-300 ring-2 ring-indigo-400/20 text-indigo-600',
      badgeBg: 'bg-indigo-500'
    };
  };

  return (
    <div className="flex flex-col w-full pb-8 space-y-5 animate-in fade-in duration-200">
      {/* Screen Narrative Header */}
      <section className="flex flex-col pt-1 px-1">
        <div className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-[var(--primary)]/10 border border-[var(--primary)]/20 text-[var(--primary)] mb-2 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 fill-[var(--primary)]" />
          <span className="text-xs font-bold tracking-tight">
            Lifetime Connection
          </span>
        </div>
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
          Our Journey with {pet.name}
        </h2>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 leading-relaxed">
          A lifetime bond built one walk, belly rub, and shared adventure at a time.
        </p>
      </section>

      {/* Section 1: Prominent Gamified Relationship Level Card */}
      <section className="surface-textured relative overflow-hidden rounded-3xl bg-[var(--card-bg)] p-5 shadow-sm border border-[var(--card-border)]">
        {/* Ambient background glows */}
        <div className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-[var(--primary)]/10 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-8 -left-8 w-40 h-40 rounded-full bg-[var(--primary)]/5 blur-xl pointer-events-none" />

        <div className="relative z-10 flex flex-col">
          {/* Card Top Pill */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[var(--primary)] text-white shadow-xs">
                <Award className="w-4 h-4" />
              </span>
              <span className="text-xs sm:text-sm font-bold text-[var(--text)] uppercase tracking-wider">
                Current Resonance
              </span>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500 text-xs font-bold border border-emerald-500/25 shrink-0">
              Top 3% Bonded
            </span>
          </div>

          {/* XP Ring and Core Status Block */}
          <div className="flex items-center gap-5 mt-4">
            {/* SVG Radial Gauge */}
            <div className="relative flex items-center justify-center shrink-0 w-28 h-28">
              <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                {/* Background track */}
                <circle
                  className="text-[var(--card-border)]"
                  cx="50"
                  cy="50"
                  fill="transparent"
                  r="40"
                  stroke="currentColor"
                  strokeWidth="9"
                />
                {/* Animated Arc */}
                <circle
                  className="text-[var(--primary)] transition-all duration-1000 ease-out"
                  cx="50"
                  cy="50"
                  fill="transparent"
                  r="40"
                  stroke="currentColor"
                  strokeWidth="9"
                  strokeDasharray="251.32"
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="font-mono tabular-nums text-3xl font-extrabold leading-none text-[var(--primary)]">
                  {pet.level}
                </span>
                <span className="text-xs font-bold text-[var(--text-muted)] uppercase mt-0.5 tracking-wider">
                  Tier Lvl
                </span>
              </div>
            </div>

            {/* Level Details */}
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h3 className="font-display font-bold text-xl text-[var(--text)] truncate">
                  {pet.levelTitle}
                </h3>
                <CheckCircle2 className="w-4 h-4 text-amber-500 fill-amber-500/20 shrink-0" />
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
                <span className="font-mono font-bold text-[var(--primary)]">
                  {(pet.xp ?? 0).toLocaleString()}
                </span>{' '}
                / <span className="font-mono">{(pet.nextLevelXp || 1000).toLocaleString()}</span> XP
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-amber-600 dark:text-amber-400 text-xs sm:text-sm font-semibold">
                <TrendingUp className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="font-mono">
                  {Math.max(0, (pet.nextLevelXp || 1000) - (pet.xp ?? 0))} XP to Lvl {(pet.level || 1) + 1}
                </span>
              </div>
            </div>
          </div>

          {/* Roadmap Progression Preview Bar */}
          <div className="mt-5 bg-[var(--background-alt)] rounded-2xl p-3.5 border border-[var(--card-border)]">
            <div className="flex justify-between items-center gap-2 mb-2.5">
              <span className="text-xs sm:text-sm font-bold text-[var(--text)]">
                Roadmap Milestones
              </span>
              <span className="text-xs text-[var(--primary)] font-bold">
                {pet.level >= 30 ? 'Maximum Bond Reached! 👑' : `Next at Lvl ${pet.level < 5 ? '5' : pet.level < 12 ? '12' : pet.level < 20 ? '20' : '30'} 🏷️`}
              </span>
            </div>

            {(() => {
              const milestonesList = [
                {
                  lvl: 1,
                  label: 'Lvl 1',
                  title: 'First Spark',
                  img: 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=150&q=80',
                  fallbackEmoji: '🐾',
                },
                {
                  lvl: 5,
                  label: 'Lvl 5',
                  title: 'Trusted Companion',
                  img: 'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=150&q=80',
                  fallbackEmoji: '🐶',
                },
                {
                  lvl: 12,
                  label: 'Lvl 12',
                  title: 'Pack Alpha',
                  img: 'https://images.unsplash.com/photo-1561037404-61cd46aa615b?auto=format&fit=crop&w=150&q=80',
                  fallbackEmoji: '👑',
                },
                {
                  lvl: 20,
                  label: 'Lvl 20',
                  title: 'Soulbound',
                  img: 'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=150&q=80',
                  fallbackEmoji: '💖',
                },
                {
                  lvl: 30,
                  label: 'Lvl 30',
                  title: 'Eternal Legend',
                  img: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=150&q=80',
                  fallbackEmoji: '✨',
                },
              ];

              const activeLvl = pet.level || 1;
              // Calculate correct active progress fill width percentage between level 1 and 30
              const progressWidth = Math.min(100, Math.max(0, ((activeLvl - 1) / 29) * 100));

              return (
                <div className="relative flex items-center justify-between w-full mt-2 px-1">
                  {/* Horizontal connector line track */}
                  <div className="absolute left-4 right-4 h-1 bg-slate-200 z-0" />
                  {/* Dynamic progress filler line */}
                  <div 
                    style={{ width: `calc(${progressWidth}% - 8px)` }}
                    className="absolute left-4 h-1 bg-[var(--primary)] transition-all duration-1000 z-0" 
                  />

                  {milestonesList.map((m) => {
                    const isUnlocked = activeLvl >= m.lvl;
                    const isActive = activeLvl === m.lvl;

                    const getMilestoneIcon = (lvl: number) => {
                      if (lvl === 1) return <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500/20" />;
                      if (lvl === 5) return <Bone className="w-4 h-4 text-orange-500" />;
                      if (lvl === 12) return <Award className="w-4 h-4 text-indigo-500" />;
                      if (lvl === 20) return <Heart className="w-4 h-4 text-rose-500 fill-rose-500/20" />;
                      return <Shield className="w-4 h-4 text-emerald-500" />;
                    };

                    return (
                      <div key={m.lvl} className="relative z-10 flex flex-col items-center group cursor-pointer" title={`${m.title} (${m.label})`}>
                        {isUnlocked ? (
                          <div
                            className={`relative w-8 h-8 rounded-full flex items-center justify-center bg-white dark:bg-slate-900 border-2 shadow-xs transition-transform duration-300 ${
                              isActive
                                ? 'border-[var(--primary)] ring-4 ring-[var(--primary)]/30 scale-110 shadow-md'
                                : 'border-[var(--primary)]/80'
                            }`}
                          >
                            {getMilestoneIcon(m.lvl)}
                            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full flex items-center justify-center border border-white">
                              <Check className="w-2 h-2 text-white stroke-[3]" />
                            </div>
                          </div>
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 flex items-center justify-center border border-slate-300 dark:border-slate-700">
                            <Lock className="w-3 h-3 text-slate-400" />
                          </div>
                        )}
                        <span className={`text-xs mt-1.5 font-mono font-semibold ${
                          isActive ? 'text-[var(--primary)] font-bold' : isUnlocked ? 'text-[var(--text)] font-bold' : 'text-[var(--text-muted)]'
                        }`}>
                          {m.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>
      </section>

      {/* Section 2: Visual Affinity Pillars (8 balance vectors) */}
      <section className="flex flex-col space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <div>
            <h3 className="font-display font-bold text-lg text-[var(--text)]">
              Affinity Pillars
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              8 balance vectors defining {pet.name}'s harmony
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[var(--background-alt)] border border-[var(--card-border)] text-[var(--text-muted)] text-xs font-bold shrink-0">
            Tap to inspect
          </span>
        </div>

        {/* 2-Column Grid */}
        <div className="grid grid-cols-2 gap-3">
          {pet.affinityPillars.map((pillar) => (
            <button
              key={pillar.id}
              type="button"
              onClick={() => onInspectPillar(pillar.id)}
              className="surface-textured flex flex-col p-4 rounded-2xl bg-[var(--card-bg)] shadow-xs hover:shadow-md border border-[var(--card-border)] transition-all text-left group active:scale-98 min-h-[120px] cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <div className="w-9 h-9 rounded-full bg-[var(--primary)]/10 border border-[var(--primary)]/20 flex items-center justify-center text-[var(--primary)] font-bold text-base">
                  {pillar.id === 'affection' && '❤️'}
                  {pillar.id === 'nutrition' && '🍖'}
                  {pillar.id === 'play' && '🎾'}
                  {pillar.id === 'outdoors' && '🌲'}
                  {pillar.id === 'grooming' && '🛁'}
                  {pillar.id === 'health' && '🩺'}
                  {pillar.id === 'rest' && '🌙'}
                  {pillar.id === 'tricks' && '🎓'}
                </div>
                <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-[var(--background-alt)] border border-[var(--card-border)] text-[var(--text)]">
                  Lvl {pillar.level}
                </span>
              </div>

              <span className="text-sm font-bold text-[var(--text)] mt-3 truncate">
                {pillar.name}
              </span>

              {/* Resonance Progress Bar */}
              <div className="w-full bg-[var(--background-alt)] rounded-full h-2 mt-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    pillar.category === 'primary'
                      ? 'bg-[var(--primary)]'
                      : pillar.category === 'secondary'
                      ? 'bg-amber-500'
                      : pillar.category === 'tertiary'
                      ? 'bg-emerald-500'
                      : 'bg-blue-500'
                  }`}
                  style={{ width: `${pillar.resonance}%` }}
                />
              </div>

              <span className="text-xs font-mono text-[var(--text-muted)] mt-1.5 self-end font-semibold">
                {pillar.resonance}% resonance
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Section 3: Interactive Bond Journal & Memory Timeline */}
      <section className="flex flex-col space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <div>
            <h3 className="font-display font-bold text-lg text-[var(--text)]">
              Bond Journal
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              Cherished milestones &amp; memories together
            </p>
          </div>
          {/* Add Memory Button */}
          <button
            type="button"
            onClick={onOpenAddMemory}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--primary)] hover:opacity-90 text-white text-xs sm:text-sm font-bold shadow-xs hover:scale-105 active:scale-95 transition-all min-h-[40px] cursor-pointer shrink-0"
          >
            <Camera className="w-4 h-4" />
            <span>Add Memory</span>
          </button>
        </div>

        {/* Timeline list with vertical connector spine */}
        <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-[var(--card-border)]">
          {memories.map((mem) => (
            <div
              key={mem.id}
              className="surface-textured relative flex flex-col bg-[var(--card-bg)] rounded-2xl p-4 shadow-xs border border-[var(--card-border)]"
            >
              {/* Timeline marker node */}
              <div className="absolute -left-6 top-4 w-3.5 h-3.5 rounded-full bg-[var(--primary)] ring-4 ring-[var(--background)]" />

              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[var(--text-muted)] uppercase font-bold tracking-wider">
                  {mem.date}
                </span>
                <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] text-xs font-mono font-bold">
                  +{mem.xp} XP
                </span>
              </div>

              <h4 className="font-display font-bold text-base text-[var(--text)] mt-1.5">
                {mem.title}
              </h4>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 leading-relaxed">
                {mem.desc}
              </p>

              <div className="flex items-center gap-3 mt-3">
                {mem.imageUrl && (
                  <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-[var(--background-alt)] shadow-2xs">
                    <BlurImage
                      src={mem.imageUrl}
                      alt={mem.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-1.5">
                  {mem.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-full bg-[var(--background-alt)] border border-[var(--card-border)] text-[var(--text)] text-xs font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Extreme Digital Milestone Badges (Years of Devotion) */}
      <PetBadgesSection pet={pet} />

      {/* Section 4: Unlocked Trophies */}
      <section className="flex flex-col space-y-3">
        {(() => {
          const unlockedCount = TROPHIES_LIST.filter((t) => t.unlocked === true).length;
          return (
            <div className="flex items-center justify-between px-1">
              <div>
                <h3 className="font-display font-bold text-lg text-[var(--text)]">
                  Unlocked Trophies
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                  {unlockedCount} honors earned through dedicated daily care
                </p>
              </div>
              <span className="text-xs sm:text-sm font-mono text-[var(--primary)] font-bold">
                {unlockedCount} / {TROPHIES_LIST.length}
              </span>
            </div>
          );
        })()}

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {TROPHIES_LIST.map((trophy) => {
            const isUnlocked = trophy.unlocked === true;
            const vectorMeta = getAchievementVectorIcon(trophy.category, trophy.title, isUnlocked);

            return (
              <div
                key={trophy.id}
                className={`surface-textured flex flex-col items-center text-center p-3.5 rounded-2xl bg-[var(--card-bg)] border transition-all group relative overflow-hidden ${
                  isUnlocked
                    ? 'border-[var(--card-border)] hover:border-[var(--primary)]/40 hover:shadow-sm'
                    : 'border-[var(--card-border)] opacity-60 bg-[var(--background-alt)]'
                }`}
              >
                {/* Round Achievement Space with Dynamic Vector Icon */}
                <div
                  className={`relative w-14 h-14 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-105 mb-2 shadow-xs ${
                    isUnlocked
                      ? vectorMeta.bgUnlocked
                      : 'bg-[var(--background-alt)] border-2 border-[var(--card-border)]'
                  }`}
                >
                  {vectorMeta.icon}

                  {/* Corner Status Indicator Badge */}
                  <div
                    className={`absolute bottom-0 right-0 w-5 h-5 rounded-full flex items-center justify-center border-2 border-[var(--card-bg)] shadow-xs ${
                      isUnlocked ? vectorMeta.badgeBg : 'bg-slate-500'
                    }`}
                  >
                    {isUnlocked ? (
                      <Check className="w-3 h-3 text-white stroke-[3]" />
                    ) : (
                      <Lock className="w-2.5 h-2.5 text-white" />
                    )}
                  </div>
                </div>

                <span className="text-xs sm:text-sm font-heading font-bold text-[var(--text)] truncate w-full">
                  {trophy.title}
                </span>
                <span className="text-xs font-medium text-[var(--text-muted)] mt-0.5 line-clamp-2">
                  {trophy.subtitle}
                </span>

                <span
                  className={`mt-2 text-xs font-bold uppercase px-2.5 py-0.5 rounded-full ${
                    isUnlocked
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25'
                      : 'bg-[var(--background-alt)] text-[var(--text-muted)]'
                  }`}
                >
                  {isUnlocked ? 'Unlocked' : 'Locked'}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
