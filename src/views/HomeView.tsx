import { useState } from 'react';
import { Pet, RoutineTask, PetActivityRecord } from '../types';
import { PetCard } from '../components/PetCard';
import { PetBiometryInsights } from '../components/PetBiometryInsights';
import { PetActivityTimeline } from '../components/PetActivityTimeline';
import { TodaysRoutineWidget } from '../components/routine/TodaysRoutineWidget';
import { AICareInsightsSection } from '../components/AICareInsightsSection';
import { LogActivityModal } from '../components/LogActivityModal';
import { DeleteActivityModal } from '../components/DeleteActivityModal';
import { PetPhotoUploadModal } from '../components/PetPhotoUploadModal';
import { GalleryWidget } from '../components/GalleryWidget';
import { AtmosphereWeatherBar } from '../components/AtmosphereWeatherBar';
import { getTimeAwareGreeting, getUserLocalDate } from '../lib/timeUtils';
import { useApp } from '../context/AppContext';
import { safeStorage } from '../lib/safeStorage';
import { motion, AnimatePresence } from 'motion/react';
import { useRealtimeState } from '../hooks/useRealtimeState';
import { realtimeAudio } from '../lib/realtimeAudio';
import { triggerHaptic } from '../lib/haptics';
import {
  Utensils,
  Footprints,
  Clock,
  Check,
  Heart,
  Calendar,
  Flame,
  Camera,
  ChevronRight,
  ShieldAlert,
  Stethoscope,
  Pill,
  Plus,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Award,
  ArrowRight,
  Droplets,
  Cpu,
  Scale,
  Zap,
  Activity,
  PawPrint,
  Dog,
  Cat,
  Compass,
} from 'lucide-react';

interface HomeViewProps {
  pet: Pet;
  tasks: RoutineTask[];
  streakDays?: number;
  lastCheckInDate?: string;
  onDailyCheckIn?: () => void;
  onNavigate: (route: string) => void;
  onToggleTask: (taskId: string) => void;
  onLogExercise: () => void;
  memories?: any[];
}

export function HomeView({
  pet,
  tasks,
  streakDays = 0,
  lastCheckInDate,
  onDailyCheckIn,
  onNavigate,
  onToggleTask,
  onLogExercise,
  memories = [],
}: HomeViewProps) {
  const {
    householdData,
    setActivePetId,
    showToast,
    triggerConfetti,
    addCareActivity,
    activities = [],
    logPetActivity,
    updatePetActivity,
    deletePetActivity,
    userProfile,
    setIsAddPetOpen,
    restartTutorial,
    claimWelcomeBonus,
  } = useApp();
  const [completedAnimationId, setCompletedAnimationId] = useState<string | null>(null);

  // Activity modal states
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<PetActivityRecord | null>(null);
  const [deletingActivity, setDeletingActivity] = useState<PetActivityRecord | null>(null);
  const [isPhotoUploadOpen, setIsPhotoUploadOpen] = useState(false);
  const hasClaimedWelcome = Boolean(
    userProfile?.welcomeBonusClaimed || householdData.welcomeBonusClaimed
  );

  const userDisplayName =
    userProfile?.preferredName?.split(' ')[0] ||
    userProfile?.displayName?.split(' ')[0] ||
    userProfile?.name?.split(' ')[0] ||
    householdData.userProfile?.name?.split(' ')[0] ||
    'Pet Parent';

  // Check-in status
  const todayDateKey = getUserLocalDate();
  const isCheckedInToday = lastCheckInDate === todayDateKey;

  // Multi-pet list
  const petList: Pet[] = Object.values(householdData.pets || {}) as Pet[];

  // Real-time reminder & medication monitor
  useRealtimeState({
    activePet: pet,
    tasks,
    medications: householdData.medications || [],
    onDueReminder: (title, type) => {
      showToast(title, type === 'medication' ? 'warning' : 'info');
    },
  });

  // 2. Today's Care Routine metrics
  const petTasks = tasks.filter((t) => !t.petId || t.petId === pet.id);
  const totalTasks = petTasks.length;
  const completedTasks = petTasks.filter((t) => t.completed).length;
  const careProgressPercent =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 100;

  // Pet's today activities and minutes
  const todayActivities = activities.filter(
    (act) => (!act.petId || act.petId === pet.id) && act.date === todayDateKey
  );
  const dailyTotalMinutes = todayActivities.reduce((acc, curr) => acc + (curr.durationMinutes || 0), 0);

  // 1. Time-aware & Context-aware Greeting
  const timeGreeting = getTimeAwareGreeting(
    userDisplayName,
    pet.name,
    careProgressPercent,
    todayActivities.length
  );

  // Dynamic Care Score (0 until meals, hydration, or activity are logged)
  const dynamicCareScore =
    pet.careScore !== undefined
      ? Math.min(100, Math.max(0, Math.round(pet.careScore)))
      : Math.min(
          100,
          Math.round(
            (pet.nutritionPercent ?? 0) * 0.4 +
              (pet.hydrationPercent ?? 0) * 0.3 +
              Math.min(100, Math.round(((pet.stepsToday ?? 0) / Math.max(1, pet.stepsGoal || 10000)) * 100)) * 0.3
          )
        );

  // 3. Priority / Needs Attention Items (from real data)
  const pendingMeds = (householdData.medications || []).filter(
    (m) => !m.takenToday && (!m.petId || m.petId === pet.id)
  );
  const dueVaccines = (householdData.vaccinationHistory || []).filter(
    (v) =>
      (v.status === 'Due' || v.status === 'Overdue') &&
      (!v.petId || v.petId === pet.id)
  );
  const highPriorityReminders = (householdData.reminders || []).filter(
    (r) => !r.completed && r.priority === 'high' && (!r.petId || r.petId === pet.id)
  );

  // Handle direct task toggle with micro-interaction feedback
  const handleTaskAction = (task: RoutineTask) => {
    setCompletedAnimationId(task.id);
    setTimeout(() => setCompletedAnimationId(null), 800);

    onToggleTask(task.id);
    if (!task.completed) {
      triggerConfetti();
      showToast(`✓ ${task.title} completed! (+${task.xp} XP)`, 'success', '✨');
      addCareActivity(task.title, task.xp, '✓');
    }
  };

  // Handle task row contextual action
  const handleTaskRowClick = (task: RoutineTask) => {
    if (task.completed) {
      handleTaskAction(task);
      return;
    }
    if (task.category === 'feed') {
      onNavigate('feed');
    } else if (task.category === 'walk') {
      onLogExercise();
    } else if (task.category === 'med') {
      onNavigate('health');
    } else if (task.category === 'play') {
      triggerConfetti();
      addCareActivity(`Agility Playtime with ${pet.name}`, 25, '🎾');
      showToast(`Playtime logged! (+25 XP) 🎾`, 'success', '✨');
    } else {
      handleTaskAction(task);
    }
  };

  // 4. Upcoming Care (next 2-3 items)
  const pendingTasks = petTasks.filter((t) => !t.completed);
  const upcomingReminders = (householdData.reminders || [])
    .filter((r) => !r.completed && (!r.petId || r.petId === pet.id))
    .slice(0, 2);

  // 5. Intelligent PAW Insight derived from real data
  let pawInsight = '';
  if (careProgressPercent >= 80) {
    pawInsight = `${pet.name} has completed ${completedTasks} of ${totalTasks} care activities today. Your routine consistency is in the top tier!`;
  } else if (streakDays >= 3) {
    pawInsight = `You and ${pet.name} are maintaining a ${streakDays}-day active care streak. Daily walks keep tails wagging!`;
  } else if (completedTasks > 0) {
    pawInsight = `${pet.name} is making great progress with today's routine. Keep up the rhythm!`;
  } else {
    pawInsight = `Starting today's care routine with ${pet.name} builds lasting health and mutual bond.`;
  }

  // 6. Recent Memory for Active Pet
  const petMemories = (memories.length > 0 ? memories : householdData.memories || []).filter(
    (m) => !m.petId || m.petId === pet.id
  );
  const latestMemory = petMemories.length > 0 ? petMemories[0] : null;

  if (pet.id === 'empty') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] w-full text-center p-6 space-y-6 animate-in fade-in zoom-in duration-500">
        <div className="relative">
          <div className="w-32 h-32 rounded-full bg-[var(--primary)]/10 flex items-center justify-center border-2 border-dashed border-[var(--primary)]/30">
            <Plus className="w-12 h-12 text-[var(--primary)]" />
          </div>
          <div className="absolute -top-3 -right-3 bg-[var(--card-bg)] p-2.5 rounded-2xl shadow-lg border border-[var(--card-border)]">
            <Sparkles className="w-6 h-6 text-amber-500" />
          </div>
        </div>

        <div className="space-y-2.5 max-w-md">
          <h2 className="font-display font-bold text-[length:var(--text-3xl)] text-[var(--text)] tracking-[-0.01em]">
            Ready for a Companion?
          </h2>
          <p className="font-sans text-[var(--text-muted)] text-[length:var(--text-base)] leading-[1.6]">
            Every journey starts with a paw print. Add your first pet to unlock health tracking, routines, and bonding milestones.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddPetOpen(true)}
          className="flex items-center gap-2.5 px-8 py-4 min-h-[52px] rounded-3xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-heading text-[length:var(--text-base)] font-semibold shadow-[0_12px_24px_rgba(var(--primary-rgb),0.3)] transition transform hover:-translate-y-1 active:scale-95 cursor-pointer"
        >
          <PawPrint className="w-5 h-5" fill="currentColor" />
          <span>Add Your First Pet</span>
        </button>

        <div className="pt-4 flex items-center gap-6 opacity-40 grayscale">
          <Dog className="w-8 h-8" />
          <Cat className="w-8 h-8" />
          <Heart className="w-8 h-8" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full pb-24 space-y-8 sm:space-y-10 animate-in fade-in duration-400">
      
      {/* ================================================== */}
      {/* 1. HEADER / GREETING & CONTEXT                      */}
      {/* ================================================== */}
      <div className="flex flex-col gap-4 px-1 pt-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <h1 className="font-display font-bold text-[length:var(--text-3xl)] sm:text-[length:var(--text-4xl)] text-[var(--text)] tracking-[-0.01em] leading-[1.18] flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span>{timeGreeting.headline}</span>
              <span className="relative inline-flex items-center gap-1.5 text-[var(--primary)]">
                <span>with {pet.name}</span>
                <PawPrint className="w-6 h-6 sm:w-7 sm:h-7 text-[var(--primary)] shrink-0" />
                <svg
                  viewBox="0 0 120 12"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="absolute -bottom-1 left-0 w-full h-2.5 text-[var(--primary)]/55 pointer-events-none"
                >
                  <path
                    d="M2 7 Q 18 2, 34 7 T 66 7 T 98 7 T 118 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <p className="font-sans text-[length:var(--text-base)] font-normal text-[var(--text-muted)] leading-[1.6] max-w-2xl">
              {timeGreeting.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="pet-badge inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--primary)]/30 font-heading font-bold text-xs">
                <PawPrint className="w-3.5 h-3.5" />
                <span>{pet.breed || (pet.species === 'Cat' ? 'Domestic Shorthair' : 'Indian Indie')}</span>
              </span>
              <span className="pet-badge inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--primary)]/12 text-[var(--text)] border border-[var(--primary)]/25">
                <PawPrint className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>{pet.species?.toLowerCase().includes('cat') ? 'Kitty Friendly' : 'Puppy Friendly'}</span>
              </span>
              <span className="pet-badge inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500/12 text-[var(--text)] border border-emerald-500/25">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Vet Approved</span>
              </span>
              <span className="pet-badge inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/14 text-[var(--text)] border border-amber-500/30">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>{pet.mood || 'Playful & Happy 🐾'}</span>
              </span>
            </div>
          </div>

          {/* Quick Actions: Streak Check-In & Log Activity */}
          <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
            <button
              type="button"
              onClick={() => {
                setEditingActivity(null);
                setIsLogModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-2xl font-heading text-[length:var(--text-sm)] font-semibold bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white transition shadow-sm cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Log Activity</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (onDailyCheckIn) {
                  triggerHaptic('heavy');
                  realtimeAudio.playAchievementChime();
                  onDailyCheckIn();
                }
              }}
              disabled={isCheckedInToday}
              className={`flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-2xl font-heading text-[length:var(--text-sm)] font-semibold tabular-nums transition shadow-2xs ${
                isCheckedInToday
                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 cursor-default'
                  : 'bg-[var(--primary)]/12 hover:bg-[var(--primary)]/20 border border-[var(--primary)]/30 text-[var(--primary)] cursor-pointer active:scale-95'
              }`}
              title={isCheckedInToday ? 'Checked in for today' : 'Tap to claim daily check-in'}
            >
              <Flame
                className={`w-4 h-4 ${
                  isCheckedInToday
                    ? 'text-emerald-500'
                    : 'text-amber-500'
                }`}
              />
              <span>
                {isCheckedInToday
                  ? `${streakDays}d Streak Active`
                  : 'Claim Check-In (+15 Pts)'}
              </span>
            </button>
          </div>
        </div>

        {/* Multi-Pet & Animal Switcher */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1.5 px-0.5">
          <div className="flex items-center gap-1.5 font-heading text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)] shrink-0 mr-0.5">
            <PawPrint className="w-4 h-4 text-[var(--primary)]" />
            <span>Switch Pet:</span>
          </div>
          {petList.map((p, idx) => {
            const isSelected = p.id === pet.id;
            const speciesEmoji =
              p.species?.toLowerCase().includes('cat') ? '🐱' :
              p.species?.toLowerCase().includes('dog') ? '🐶' :
              p.species?.toLowerCase().includes('rabbit') || p.species?.toLowerCase().includes('bunny') ? '🐰' :
              p.species?.toLowerCase().includes('bird') || p.species?.toLowerCase().includes('parrot') ? '🦜' :
              p.species?.toLowerCase().includes('hamster') ? '🐹' : '🐾';

            return (
              <button
                key={`pet-tab-${p.id || idx}`}
                type="button"
                onClick={() => {
                  if (!isSelected) {
                    setActivePetId(p.id);
                    showToast(`Switched active companion to ${p.name}! 🐾`, 'info', speciesEmoji);
                  }
                }}
                className={`flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-full font-heading text-[length:var(--text-sm)] font-semibold transition-all cursor-pointer shrink-0 shadow-2xs ${
                  isSelected
                    ? 'bg-[var(--primary)] text-white shadow-md ring-2 ring-[var(--primary)]/30'
                    : 'bg-[var(--card-bg)] text-[var(--text)] border border-[var(--card-border)] hover:border-[var(--primary)]/50 hover:bg-[var(--primary)]/5'
                }`}
                title={isSelected ? `Current active pet: ${p.name}` : `Switch to ${p.name} (${p.species || 'Pet'})`}
              >
                <span className="text-base leading-none">
                  {speciesEmoji}
                </span>
                <span className="font-heading font-semibold">{p.name}</span>
                <span
                  className={`font-sans text-[length:var(--text-xs)] font-normal ${
                    isSelected
                      ? 'text-white/90'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  · {p.species || 'Pet'}
                </span>
              </button>
            );
          })}

          {/* Quick Add Another Pet Button */}
          <button
            type="button"
            onClick={() => setIsAddPetOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-full font-heading text-[length:var(--text-sm)] font-semibold bg-[var(--primary)]/10 hover:bg-[var(--primary)]/20 border border-dashed border-[var(--primary)]/40 text-[var(--primary)] transition shrink-0 cursor-pointer active:scale-95 shadow-2xs"
            title="Add another pet animal companion"
          >
            <Plus className="w-4 h-4" />
            <span>Add Pet</span>
          </button>
        </div>
      </div>

      {/* Real-time Atmospheric Weather & Clock Synchronizer */}
      <AtmosphereWeatherBar />

      {/* ================================================== */}
      {/* NEW PET PARENT SETUP CHECKLIST WIDGET               */}
      {/* ================================================== */}
      {(() => {
        const hasPhoto = Boolean(pet.avatarUrl && pet.avatarUrl.trim() !== '');
        const hasActivity = Boolean((pet.mealsToday && pet.mealsToday > 0) || (pet.stepsToday && pet.stepsToday > 0) || activities.length > 0);
        const hasRoutine = Boolean((householdData.routineTasks && householdData.routineTasks.length > 0) || (tasks && tasks.length > 0));
        const completedCount = (hasPhoto ? 1 : 0) + (hasActivity ? 1 : 0) + (hasRoutine ? 1 : 0) + (hasClaimedWelcome ? 1 : 0);
        const totalSteps = 4;

        return (
          <div className="surface-textured rounded-3xl bg-[var(--card-bg)]/95 backdrop-blur-md border border-[var(--card-border)] p-5 shadow-sm space-y-4 relative overflow-hidden">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[var(--primary)]/12 text-[var(--primary)] flex items-center justify-center font-bold shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-[length:var(--text-lg)] text-[var(--text)] tracking-[-0.01em]">
                    Pet Parent Setup Guide
                  </h3>
                  <p className="font-sans text-[length:var(--text-sm)] sm:text-[length:var(--text-base)] text-[var(--text-muted)] leading-[1.6]">
                    Complete setup steps to unlock rewards &amp; care score badges
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={restartTutorial}
                className="px-4 py-2 min-h-[44px] rounded-2xl bg-[var(--primary)] text-white font-heading text-[length:var(--text-sm)] font-semibold hover:bg-[var(--primary-hover)] transition flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
              >
                <Compass className="w-4 h-4" />
                <span>Start Interactive Tour</span>
              </button>
            </div>

            {/* Progress bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-sans text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
                <span>Setup Progress</span>
                <span className="font-sans tabular-nums text-[var(--primary)]">{completedCount} / {totalSteps} Completed</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[var(--card-border)]/40 overflow-hidden">
                <div
                  className="h-full bg-[var(--primary)] rounded-full transition-all duration-500"
                  style={{ width: `${(completedCount / totalSteps) * 100}%` }}
                />
              </div>
            </div>

            {/* Checklist items */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {/* Step 1: Upload Photo */}
              <div className="p-3.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] flex items-center justify-between gap-2 min-h-[54px]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center font-heading text-xs font-semibold tabular-nums shrink-0 ${hasPhoto ? 'bg-emerald-500 text-white' : 'bg-[var(--card-border)]/60 text-[var(--text)]'}`}>
                    {hasPhoto ? <Check className="w-4 h-4 stroke-[3]" /> : '1'}
                  </div>
                  <span className="font-sans text-[length:var(--text-sm)] font-semibold text-[var(--text)] truncate">Add Pet Profile Image</span>
                </div>
                {!hasPhoto ? (
                  <button
                    type="button"
                    onClick={() => setIsPhotoUploadOpen(true)}
                    className="font-heading text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer shrink-0 py-1 px-1.5"
                  >
                    + Add Image
                  </button>
                ) : (
                  <span className="pet-badge text-emerald-700 dark:text-emerald-400 shrink-0">Done</span>
                )}
              </div>

              {/* Step 2: Log Activity */}
              <div className="p-3.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] flex items-center justify-between gap-2 min-h-[54px]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center font-heading text-xs font-semibold tabular-nums shrink-0 ${hasActivity ? 'bg-emerald-500 text-white' : 'bg-[var(--card-border)]/60 text-[var(--text)]'}`}>
                    {hasActivity ? <Check className="w-4 h-4 stroke-[3]" /> : '2'}
                  </div>
                  <span className="font-sans text-[length:var(--text-sm)] font-semibold text-[var(--text)] truncate">Log First Meal or Walk</span>
                </div>
                {!hasActivity ? (
                  <button
                    type="button"
                    onClick={() => setIsLogModalOpen(true)}
                    className="font-heading text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer shrink-0 py-1 px-1.5"
                  >
                    + Log
                  </button>
                ) : (
                  <span className="pet-badge text-emerald-700 dark:text-emerald-400 shrink-0">Done</span>
                )}
              </div>

              {/* Step 3: Set Routine */}
              <div className="p-3.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] flex items-center justify-between gap-2 min-h-[54px]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center font-heading text-xs font-semibold tabular-nums shrink-0 ${hasRoutine ? 'bg-emerald-500 text-white' : 'bg-[var(--card-border)]/60 text-[var(--text)]'}`}>
                    {hasRoutine ? <Check className="w-4 h-4 stroke-[3]" /> : '3'}
                  </div>
                  <span className="font-sans text-[length:var(--text-sm)] font-semibold text-[var(--text)] truncate">Set Daily Care Routine</span>
                </div>
                {!hasRoutine ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('routines')}
                    className="font-heading text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer shrink-0 py-1 px-1.5"
                  >
                    + Setup
                  </button>
                ) : (
                  <span className="pet-badge text-emerald-700 dark:text-emerald-400 shrink-0">Done</span>
                )}
              </div>

              {/* Step 4: Claim Welcome Bonus */}
              <div className="p-3.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] flex items-center justify-between gap-2 min-h-[54px]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center font-heading text-xs font-semibold shrink-0 ${hasClaimedWelcome ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'}`}>
                    {hasClaimedWelcome ? <Check className="w-4 h-4 stroke-[3]" /> : '🎁'}
                  </div>
                  <span className="font-sans text-[length:var(--text-sm)] font-semibold text-[var(--text)] truncate">Claim Welcome Bonus</span>
                </div>
                {!hasClaimedWelcome ? (
                  <button
                    type="button"
                    onClick={async () => {
                      const claimed = await claimWelcomeBonus();
                      if (claimed) {
                        triggerConfetti();
                      }
                    }}
                    className="px-3 py-1.5 min-h-[36px] rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-heading text-xs font-semibold tabular-nums shadow-2xs transition active:scale-95 cursor-pointer shrink-0"
                  >
                    Claim +100 Pts
                  </button>
                ) : (
                  <span className="pet-badge text-emerald-700 dark:text-emerald-400 shrink-0">Claimed!</span>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ================================================== */}
      {/* MAIN RESPONSIVE GRID (Desktop 12-col / Mobile 1-col) */}
      {/* ================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        
        {/* ================================================== */}
        {/* LEFT COLUMN: PRIMARY ANCHORS (Hero, Today, Actions) */}
        {/* ================================================== */}
        <div className="lg:col-span-7 flex flex-col space-y-8">
          
          {/* 2. FEATURED PET HERO */}
          <section aria-labelledby="featured-pet-heading" className="space-y-3">
            <div className="flex justify-between items-baseline px-1">
              <h2
                id="featured-pet-heading"
                className="font-display font-bold text-[length:var(--text-lg)] text-[var(--text)] tracking-[-0.01em] flex items-center gap-2"
              >
                <PawPrint className="w-4 h-4 text-[var(--primary)]" />
                <span>Featured Companion</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate(`/pet/${pet.id}`)}
                className="font-heading text-[length:var(--text-sm)] font-semibold text-[var(--primary)] hover:underline flex items-center gap-1 py-1 cursor-pointer"
              >
                <span>View Pet Profile</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <PetCard pet={pet} />
          </section>

          {/* 2.5 AI CARE INSIGHTS & HEALTH ALERTS (Google Search Grounded) */}
          <section aria-labelledby="ai-care-insights-heading">
            <AICareInsightsSection pet={pet} onNavigate={onNavigate} />
          </section>

          {/* 2.6 PET INFORMATION & CLINICAL NUTRITION HUB */}
          <section aria-labelledby="pet-knowledge-heading" className="surface-textured bg-[var(--card-bg)]/95 backdrop-blur-md rounded-3xl p-4 sm:p-5 border border-[var(--card-border)] shadow-xs space-y-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <span className="text-xl leading-none mt-0.5">🐾</span>
                <div>
                  <h3 id="pet-knowledge-heading" className="font-display font-bold text-[length:var(--text-lg)] text-[var(--text)] tracking-[-0.01em]">
                    Pet Information &amp; Nutritional Formulas
                  </h3>
                  <p className="font-sans text-[length:var(--text-sm)] sm:text-[length:var(--text-base)] text-[var(--text-muted)] font-normal mt-0.5 leading-[1.6]">
                    Clinical energy requirements, food safety toxicology, and symptom guides
                  </p>
                </div>
              </div>
              <span className="pet-badge px-2.5 py-1 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/20 shrink-0">
                Vet Approved
              </span>
            </div>

            {/* Buddy AI Assistant Banner */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] flex items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center shrink-0">
                  <PawPrint className="w-5 h-5" fill="currentColor" />
                </div>
                <div className="min-w-0">
                  <div className="font-heading text-[length:var(--text-base)] font-semibold text-[var(--text)]">
                    Buddy AI Assistant
                  </div>
                  <p className="font-sans text-[length:var(--text-sm)] text-[var(--text-muted)] leading-[1.6]">
                    Hi! I&apos;m Buddy, here to help with daily care, nutrition, and veterinary answers.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('open-buddy-assistant'));
                }}
                className="px-3.5 py-2 min-h-[44px] rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-heading text-[length:var(--text-sm)] font-semibold transition cursor-pointer shrink-0 flex items-center gap-1.5 active:scale-95"
              >
                <PawPrint className="w-3.5 h-3.5" fill="currentColor" />
                <span>Ask Buddy</span>
              </button>
            </div>

            {/* Quick Formula Banner for Active Pet */}
            <div className="p-3.5 rounded-2xl bg-[var(--primary)]/8 border border-[var(--primary)]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="font-heading text-[length:var(--text-sm)] sm:text-[length:var(--text-base)] font-semibold text-[var(--text)] tabular-nums">
                  ⚖️ {pet.name}&apos;s Kleiber Basal Metabolic Need ({pet.weight} kg)
                </div>
                <p className="font-sans tabular-nums text-[length:var(--text-sm)] text-[var(--text-muted)] leading-[1.6]">
                  RER = 70 × ({pet.weight} kg)^0.75 = ~{Math.round(70 * Math.pow(Math.max(1, pet.weight || 20), 0.75))} kcal/day · Target: ~{Math.round(70 * Math.pow(Math.max(1, pet.weight || 20), 0.75) * 1.6)} kcal
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/feed')}
                className="self-start sm:self-auto px-3.5 py-2 min-h-[42px] rounded-xl bg-[var(--primary)] text-white font-heading text-[length:var(--text-sm)] font-semibold hover:bg-[var(--primary-hover)] transition flex items-center gap-1 shrink-0 cursor-pointer shadow-2xs"
              >
                <span>Calculate Diet</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Topic Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('pawdicure-open-pet-query', { detail: { query: 'toxic foods' } }));
                }}
                className="p-3 min-h-[64px] rounded-2xl bg-rose-500/10 hover:bg-rose-500/15 border border-rose-500/20 text-left transition cursor-pointer"
              >
                <div className="font-heading font-semibold text-[length:var(--text-sm)] text-rose-800 dark:text-rose-300 flex items-center gap-1">
                  <span>🛑 Toxic Foods</span>
                </div>
                <p className="font-sans text-[length:var(--text-xs)] text-[var(--text-muted)] mt-0.5 leading-[1.5]">Check chocolate, grapes...</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('pawdicure-open-pet-query', { detail: { query: 'safe treat' } }));
                }}
                className="p-3 min-h-[64px] rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/20 text-left transition cursor-pointer"
              >
                <div className="font-heading font-semibold text-[length:var(--text-sm)] text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                  <span>🥕 Safe Foods</span>
                </div>
                <p className="font-sans text-[length:var(--text-xs)] text-[var(--text-muted)] mt-0.5 leading-[1.5]">Pumpkin, blueberries...</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('pawdicure-open-pet-query', { detail: { query: 'symptoms vomiting' } }));
                }}
                className="p-3 min-h-[64px] rounded-2xl bg-sky-500/10 hover:bg-sky-500/15 border border-sky-500/20 text-left transition cursor-pointer"
              >
                <div className="font-heading font-semibold text-[length:var(--text-sm)] text-sky-800 dark:text-sky-300 flex items-center gap-1">
                  <span>🩺 Symptom Triage</span>
                </div>
                <p className="font-sans text-[length:var(--text-xs)] text-[var(--text-muted)] mt-0.5 leading-[1.5]">Red flags &amp; clinical steps</p>
              </button>

              <button
                type="button"
                onClick={() => onNavigate(`/pet/${pet.id}`)}
                className="p-3 min-h-[64px] rounded-2xl bg-[var(--background-alt)] hover:bg-[var(--primary)]/10 border border-[var(--card-border)] text-left transition cursor-pointer"
              >
                <div className="font-heading font-semibold text-[length:var(--text-sm)] text-[var(--text)] flex items-center gap-1">
                  <span>🐾 Pet Dossier</span>
                </div>
                <p className="font-sans text-[length:var(--text-xs)] text-[var(--text-muted)] mt-0.5 leading-[1.5]">Microchip, weight, age</p>
              </button>
            </div>
          </section>

          {/* 3. TODAY'S CUSTOM CARE ROUTINE */}
          <TodaysRoutineWidget pet={pet} onNavigate={onNavigate} />

          {/* 3.5 INTERACTIVE DAILY ACTIVITY TIMELINE */}
          <section aria-labelledby="activity-timeline-heading" className="space-y-3">
            <div className="flex justify-between items-baseline px-1">
              <h2
                id="activity-timeline-heading"
                className="font-display font-bold text-[length:var(--text-lg)] text-[var(--text)] tracking-[-0.01em] flex items-center gap-2"
              >
                <Footprints className="w-4 h-4 text-[var(--primary)]" />
                <span>Daily Activity Timeline</span>
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingActivity(null);
                  setIsLogModalOpen(true);
                }}
                className="font-heading text-[length:var(--text-sm)] font-semibold text-[var(--primary)] hover:underline flex items-center gap-1 py-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Log Activity</span>
              </button>
            </div>

            <PetActivityTimeline
              activities={activities}
              pet={pet}
              selectedDate={todayDateKey}
              careProgressPercent={careProgressPercent}
              onLogActivityClick={() => {
                setEditingActivity(null);
                setIsLogModalOpen(true);
              }}
              onEditActivity={(act) => {
                setEditingActivity(act);
                setIsLogModalOpen(true);
              }}
              onDeleteActivity={(act) => {
                setDeletingActivity(act);
              }}
              showSummaryHeader={true}
            />
          </section>

          {/* 4. QUICK ACTIONS SECTION */}
          <section aria-labelledby="quick-actions-heading" className="space-y-3">
            <h2
              id="quick-actions-heading"
              className="font-display font-bold text-[length:var(--text-lg)] text-[var(--text)] tracking-[-0.01em] px-1 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[var(--primary)]" />
              <span>Quick Actions</span>
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {[
                {
                  id: 'feed',
                  label: 'Feed',
                  icon: Utensils,
                  color: 'text-amber-500',
                  bg: 'bg-amber-500/12 hover:bg-amber-500/18',
                  action: () => onNavigate('feed'),
                },
                {
                  id: 'activity',
                  label: 'Activity',
                  icon: Footprints,
                  color: 'text-emerald-500',
                  bg: 'bg-emerald-500/12 hover:bg-emerald-500/18',
                  action: () => {
                    setEditingActivity(null);
                    setIsLogModalOpen(true);
                  },
                },
                {
                  id: 'health',
                  label: 'Health',
                  icon: Stethoscope,
                  color: 'text-teal-500',
                  bg: 'bg-teal-500/12 hover:bg-teal-500/18',
                  action: () => onNavigate('health'),
                },
                {
                  id: 'memory',
                  label: 'Memory',
                  icon: Camera,
                  color: 'text-pink-500',
                  bg: 'bg-pink-500/12 hover:bg-pink-500/18',
                  action: () => onNavigate('bond'),
                },
                {
                  id: 'reminder',
                  label: 'Remind',
                  icon: Calendar,
                  color: 'text-indigo-500',
                  bg: 'bg-indigo-500/12 hover:bg-indigo-500/18',
                  action: () => onNavigate('reminders'),
                },
                {
                  id: 'clinics',
                  label: 'Clinics',
                  icon: Heart,
                  color: 'text-rose-500',
                  bg: 'bg-rose-500/12 hover:bg-rose-500/18',
                  action: () => onNavigate('health/clinics'),
                },
              ].map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={act.action}
                  className="surface-textured p-3.5 sm:p-4 min-h-[88px] rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] flex flex-col items-center justify-center gap-2 transition-all cursor-pointer active:scale-95 shadow-2xs hover:border-[var(--primary)]/40 group"
                >
                  <div
                    className={`w-11 h-11 rounded-xl ${act.bg} flex items-center justify-center transition-transform group-hover:scale-105`}
                  >
                    <act.icon className={`w-5 h-5 ${act.color}`} />
                  </div>
                  <span className="font-heading text-[length:var(--text-sm)] font-semibold text-[var(--text)] truncate">
                    {act.label}
                  </span>
                </button>
              ))}
            </div>
          </section>

        </div>

        {/* ================================================== */}
        {/* RIGHT COLUMN: SECONDARY HIERARCHY (Alerts, Health)  */}
        {/* ================================================== */}
        <div className="lg:col-span-5 flex flex-col space-y-6">

          {/* 5. PRIORITY / NEEDS ATTENTION (Dynamic State) */}
          <section aria-labelledby="priority-heading">
            {pendingMeds.length > 0 ? (
              <div className="surface-textured bg-amber-500/[0.08] border border-amber-500/30 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 bg-amber-500/15 text-amber-600 dark:text-amber-400 rounded-2xl shrink-0">
                    <Pill className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <span className="pet-badge inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                      Needs Attention
                    </span>
                    <h3 className="font-display font-bold text-[length:var(--text-base)] text-[var(--text)] tracking-[-0.01em]">
                      Medication Due Today
                    </h3>
                    <p className="font-sans text-[length:var(--text-sm)] text-[var(--text-muted)] font-normal leading-[1.6]">
                      {pendingMeds[0].name} ({pendingMeds[0].dose})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('health')}
                  className="px-4 py-2.5 min-h-[44px] bg-[var(--primary)] text-white font-heading text-[length:var(--text-sm)] font-semibold rounded-xl shadow-xs hover:opacity-90 transition self-stretch sm:self-auto text-center shrink-0 cursor-pointer"
                >
                  View Health
                </button>
              </div>
            ) : dueVaccines.length > 0 ? (
              <div className="surface-textured bg-rose-500/[0.08] border border-rose-500/25 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 bg-rose-500/15 text-rose-500 rounded-2xl shrink-0">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <span className="pet-badge inline-flex items-center px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-800 dark:text-rose-300 border border-rose-500/30">
                      Needs Attention
                    </span>
                    <h3 className="font-display font-bold text-[length:var(--text-base)] text-[var(--text)] tracking-[-0.01em]">
                      Vaccine Due: {dueVaccines[0].name}
                    </h3>
                    <p className="font-sans text-[length:var(--text-sm)] text-[var(--text-muted)] font-normal leading-[1.6] tabular-nums">
                      Due date: {dueVaccines[0].dueDate}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('health/passport')}
                  className="px-4 py-2.5 min-h-[44px] bg-[var(--primary)] text-white font-heading text-[length:var(--text-sm)] font-semibold rounded-xl shadow-xs hover:opacity-90 transition self-stretch sm:self-auto text-center shrink-0 cursor-pointer"
                >
                  Open Passport
                </button>
              </div>
            ) : (
              <div className="surface-textured bg-emerald-500/[0.08] border border-emerald-500/20 rounded-3xl p-4 sm:p-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/15 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-heading text-[length:var(--text-base)] font-semibold text-[var(--text)]">
                      Everything is taken care of for today
                    </h4>
                    <p className="font-sans text-[length:var(--text-sm)] text-[var(--text-muted)] font-normal leading-[1.6]">
                      {pet.name} is happy, nourished, and all set!
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 6. UPCOMING CARE / UP NEXT (Lightweight 2-3 items) */}
          <section aria-labelledby="up-next-heading" className="space-y-3">
            <div className="flex justify-between items-baseline px-1">
              <h2
                id="up-next-heading"
                className="font-display font-bold text-[length:var(--text-lg)] text-[var(--text)] tracking-[-0.01em] flex items-center gap-2"
              >
                <Clock className="w-4 h-4 text-[var(--primary)]" />
                <span>Up Next</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('reminders')}
                className="font-heading text-[length:var(--text-sm)] font-semibold text-[var(--primary)] hover:underline flex items-center gap-1 py-1 cursor-pointer"
              >
                <span>View All</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="surface-textured bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-4 space-y-2.5 shadow-2xs">
              {pendingTasks.slice(0, 2).map((task, idx) => (
                <div
                  key={`home-pending-task-${task.id || idx}`}
                  onClick={() => handleTaskRowClick(task)}
                  className="p-3.5 min-h-[56px] rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] flex items-center justify-between gap-3 hover:border-[var(--primary)]/35 cursor-pointer transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-[var(--primary)]/12 text-[var(--primary)] flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-sans text-[length:var(--text-sm)] font-semibold text-[var(--text)] truncate">
                        {task.title}
                      </p>
                      <p className="font-sans tabular-nums text-[length:var(--text-xs)] text-[var(--text-muted)] font-normal">
                        {task.time}
                      </p>
                    </div>
                  </div>
                  <span className="pet-badge tabular-nums text-[var(--primary)] bg-[var(--primary)]/12 px-2.5 py-1 rounded-full shrink-0">
                    +{task.xp} XP
                  </span>
                </div>
              ))}

              {upcomingReminders.slice(0, 1).map((reminder, idx) => (
                <div
                  key={`home-reminder-${reminder.id || idx}`}
                  onClick={() => onNavigate('reminders')}
                  className="p-3.5 min-h-[56px] rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] flex items-center justify-between gap-3 hover:border-[var(--primary)]/35 cursor-pointer transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-sans text-[length:var(--text-sm)] font-semibold text-[var(--text)] truncate">
                        {reminder.title}
                      </p>
                      <p className="font-sans tabular-nums text-[length:var(--text-xs)] text-[var(--text-muted)] font-normal">
                        {reminder.time}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                </div>
              ))}

              {pendingTasks.length === 0 && upcomingReminders.length === 0 && (
                <p className="font-sans text-[length:var(--text-sm)] text-[var(--text-muted)] text-center py-2.5 leading-[1.6]">
                  No further pending activities scheduled.
                </p>
              )}
            </div>
          </section>

          {/* 7. PET BIOMETRY INSIGHTS */}
          <PetBiometryInsights pet={pet} onNavigate={onNavigate} />

          {/* 8. RELATIONSHIP PROGRESS */}
          <section aria-labelledby="relationship-heading" className="space-y-3">
            <div className="flex justify-between items-baseline px-1">
              <h2
                id="relationship-heading"
                className="font-display font-bold text-[length:var(--text-lg)] text-[var(--text)] tracking-[-0.01em] flex items-center gap-2"
              >
                <Heart className="w-4 h-4 text-[var(--primary)]" />
                <span>Your Bond</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('bond')}
                className="font-heading text-[length:var(--text-sm)] font-semibold text-[var(--primary)] hover:underline flex items-center gap-1 py-1 cursor-pointer"
              >
                <span>View Relationship</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="surface-textured bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-5 shadow-2xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[length:var(--text-base)] font-display font-bold text-[var(--text)] tabular-nums block">
                    {pet.levelTitle || 'Best Buddy'} · Level {pet.level}
                  </span>
                  <p className="font-sans tabular-nums text-[length:var(--text-sm)] text-[var(--text-muted)] font-semibold mt-0.5">
                    {pet.xp ?? 0} / {pet.nextLevelXp || 1000} XP
                  </p>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-[var(--primary)]/12 text-[var(--primary)] flex items-center justify-center font-bold text-base shrink-0">
                  ❤️
                </div>
              </div>

              <div className="w-full h-2.5 bg-[var(--primary)]/12 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--primary)] rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(((pet.xp ?? 0) / (pet.nextLevelXp || 1000)) * 100)
                    )}%`,
                  }}
                />
              </div>

              <p className="font-sans text-[length:var(--text-sm)] text-[var(--text-muted)] leading-[1.6] pt-1">
                &ldquo;You&apos;re building a stronger bond with {pet.name} every day.&rdquo;
              </p>
            </div>
          </section>

          {/* 9. ONE USEFUL PAW INSIGHT */}
          {pawInsight && (
            <section aria-labelledby="paw-insight-heading">
              <div className="surface-textured bg-gradient-to-br from-[var(--primary)]/[0.08] to-purple-500/[0.05] border border-[var(--primary)]/20 rounded-3xl p-5 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[var(--primary)]/15 text-[var(--primary)] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <h3 id="paw-insight-heading" className="font-display font-bold text-[length:var(--text-base)] text-[var(--text)] tracking-[-0.01em]">
                    PAW Insight
                  </h3>
                  <p className="font-sans text-[length:var(--text-sm)] sm:text-[length:var(--text-base)] text-[var(--text-muted)] leading-[1.6]">
                    {pawInsight}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* 10. GALLERY WIDGET (Carousel of latest 3 memories with direct click to MemoryView) */}
          <GalleryWidget
            memories={petMemories}
            petName={pet.name}
            petSpecies={pet.species}
            onOpenMemoryView={() => onNavigate('/memories')}
          />

          {/* 11. TODAY WITH PET SUMMARY (Minimalist scannable metrics) */}
          <div className="surface-textured bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-4 flex items-center justify-around text-center shadow-2xs">
            <div>
              <span className="block text-[length:var(--text-lg)] font-bold text-[var(--text)] font-heading tabular-nums">
                {pet.mealsToday ?? petTasks.filter((t) => t.completed && t.category === 'feed').length}
              </span>
              <span className="font-sans text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">Meals</span>
            </div>
            <div className="h-7 w-px bg-[var(--card-border)]" />
            <div>
              <span className="block text-[length:var(--text-lg)] font-bold text-[var(--text)] font-heading tabular-nums">
                {dailyTotalMinutes}m
              </span>
              <span className="font-sans text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">Walks</span>
            </div>
            <div className="h-7 w-px bg-[var(--card-border)]" />
            <div>
              <span className="block text-[length:var(--text-lg)] font-bold text-[var(--text)] font-heading tabular-nums">
                {dynamicCareScore}%
              </span>
              <span className="font-sans text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">Care Score</span>
            </div>
            <div className="h-7 w-px bg-[var(--card-border)]" />
            <div>
              <span className="block text-[length:var(--text-lg)] font-bold text-[var(--text)] font-heading tabular-nums">
                {streakDays}d
              </span>
              <span className="font-sans text-[length:var(--text-xs)] font-semibold text-[var(--text-muted)]">Streak</span>
            </div>
          </div>

        </div>

      </div>

      {/* ================================================== */}
      {/* WARM PET-FRIENDLY FOOTER                           */}
      {/* ================================================== */}
      <footer className="mt-4 pt-6 border-t border-[var(--card-border)]/80 px-2 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[var(--primary)]/12 text-[var(--primary)] flex items-center justify-center shrink-0">
            <PawPrint className="w-4 h-4" />
          </div>
          <div>
            <span className="font-display font-bold text-[length:var(--text-base)] text-[var(--text)] tracking-[-0.01em] block leading-tight">
              PAWdiCURE Companion Care
            </span>
            <p className="font-sans text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)] text-[var(--text-muted)] leading-[1.5]">
              Warm daily routines, nutrition science, and gentle care for happy paws.
            </p>
          </div>
        </div>

        <nav aria-label="Footer Quick Links" className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('health/passport')}
            className="font-heading text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)] hover:text-[var(--primary)] px-3 py-1.5 min-h-[38px] rounded-xl hover:bg-[var(--primary)]/10 transition cursor-pointer"
          >
            Health Passport
          </button>
          <button
            type="button"
            onClick={() => onNavigate('feed')}
            className="font-heading text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)] hover:text-[var(--primary)] px-3 py-1.5 min-h-[38px] rounded-xl hover:bg-[var(--primary)]/10 transition cursor-pointer"
          >
            Nutrition Guide
          </button>
          <button
            type="button"
            onClick={() => onNavigate('reminders')}
            className="font-heading text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)] hover:text-[var(--primary)] px-3 py-1.5 min-h-[38px] rounded-xl hover:bg-[var(--primary)]/10 transition cursor-pointer"
          >
            Care Reminders
          </button>
        </nav>
      </footer>

      {/* Activity Creation & Editing Modal */}
      <LogActivityModal
        isOpen={isLogModalOpen}
        onClose={() => {
          setIsLogModalOpen(false);
          setEditingActivity(null);
        }}
        onSave={async (activityData) => {
          if (editingActivity) {
            await updatePetActivity(editingActivity.id, activityData);
          } else {
            await logPetActivity(activityData);
          }
        }}
        pet={pet}
        editingActivity={editingActivity}
        dailyTotalMinutes={dailyTotalMinutes}
      />

      {/* Activity Deletion Confirmation Modal */}
      <DeleteActivityModal
        isOpen={!!deletingActivity}
        activity={deletingActivity}
        onClose={() => setDeletingActivity(null)}
        onConfirm={async () => {
          if (deletingActivity) {
            await deletePetActivity(deletingActivity.id);
            setDeletingActivity(null);
          }
        }}
      />

      {/* Pet Photo Upload Modal */}
      <PetPhotoUploadModal
        isOpen={isPhotoUploadOpen}
        onClose={() => setIsPhotoUploadOpen(false)}
        pet={pet}
      />
    </div>
  );
}
