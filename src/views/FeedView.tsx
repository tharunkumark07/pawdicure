import { useState, useEffect } from 'react';
import { Pet } from '../types';
import { TapButton } from '../components/ui/TapButton';
import { useApp } from '../context/AppContext';
import { PetNutritionSearchEngine } from '../components/PetNutritionSearchEngine';
import { realtimeAudio } from '../lib/realtimeAudio';
import { calculateWaterFreshness, formatLiveRelativeTime } from '../lib/realtimeEngine';
import { triggerHaptic } from '../lib/haptics';
import {
  Utensils,
  Clock,
  ShieldCheck,
  Droplet,
  Package,
  Calculator,
  TrendingUp,
  Sparkles,
  Check,
  ChevronDown,
  ChevronUp,
  Search,
  Scale,
  Flame,
  ChevronRight,
} from 'lucide-react';

interface FeedViewProps {
  pet: Pet;
  onFeedMeal: (grams: number, toppers: string[]) => void;
  onRefreshWater: () => void;
  onOrderFoodRefill: () => void;
}

export function FeedView({
  pet,
  onFeedMeal,
  onRefreshWater,
  onOrderFoodRefill,
}: FeedViewProps) {
  const { householdData } = useApp();
  const [portionGrams, setPortionGrams] = useState(pet.targetPortionGrams || (pet.species === 'Cat' ? 65 : 180));
  const [topperSalmon, setTopperSalmon] = useState(true);
  const [topperJoint, setTopperJoint] = useState(pet.species !== 'Cat');
  const [isFeeding, setIsFeeding] = useState(false);
  const [justFed, setJustFed] = useState(false);
  const [showMathDetails, setShowMathDetails] = useState(false);
  const [limitWarning, setLimitWarning] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'feeding' | 'calculator'>('feeding');
  const [now, setNow] = useState(new Date());

  // Real-time ticking clock updating every second
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const currentHour = now.getHours();
  
  const getCurrentMealSlot = (hour: number) => {
    if (hour >= 5 && hour < 12) return 'Morning';
    if (hour >= 12 && hour < 17) return 'Afternoon';
    return 'Evening';
  };

  const getSlotTimeRange = (slot: string) => {
    if (slot === 'Morning') return '05:00 AM - 12:00 PM';
    if (slot === 'Afternoon') return '12:00 PM - 05:00 PM';
    return '05:00 PM - 05:00 AM';
  };

  const currentSlot = getCurrentMealSlot(currentHour);
  const currentSlotRange = getSlotTimeRange(currentSlot);

  // Real-time countdown to slot expiration
  const getSlotCountdown = () => {
    const target = new Date(now);
    if (currentHour >= 5 && currentHour < 12) {
      target.setHours(12, 0, 0, 0);
    } else if (currentHour >= 12 && currentHour < 17) {
      target.setHours(17, 0, 0, 0);
    } else if (currentHour >= 17) {
      target.setDate(target.getDate() + 1);
      target.setHours(5, 0, 0, 0);
    } else {
      target.setHours(5, 0, 0, 0);
    }
    const diffMs = Math.max(0, target.getTime() - now.getTime());
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diffMs % (1000 * 60)) / 1000);
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Find if already fed during the current slot today
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const startOfTodayTime = startOfToday.getTime();

  const feedingsToday = (householdData.feedingHistory || [])
    .filter((fh) => {
      if (fh.petId !== pet.id) return false;
      const ts = parseInt(fh.id.replace('feed-', ''));
      return !isNaN(ts) && ts >= startOfTodayTime;
    });

  const alreadyFedInCurrentSlot = feedingsToday.some((fh) => {
    const ts = parseInt(fh.id.replace('feed-', ''));
    const d = new Date(ts);
    return getCurrentMealSlot(d.getHours()) === currentSlot;
  });

  useEffect(() => {
    setPortionGrams(pet.targetPortionGrams || (pet.species === 'Cat' ? 65 : 180));
    setTopperJoint(pet.species !== 'Cat');
    setJustFed(false);
    setLimitWarning(null);
  }, [pet.id, pet.targetPortionGrams, pet.species]);

  // -------------------------------------------------------------
  // CLINICAL & METABOLIC MATHEMATICAL LOGIC
  // -------------------------------------------------------------
  // 1. Caloric density of food formula: 3.44 kcal per gram
  const CALORIC_DENSITY = 3.44;
  const SALMON_OIL_KCAL = 45; // 2 pumps (5ml) omega-3 lipid matrix = 45 kcal
  const JOINT_CHEW_KCAL = 25; // 1 glucosamine/chondroitin chew = 25 kcal

  // Current meal calculations
  const baseKcal = Math.round(portionGrams * CALORIC_DENSITY);
  const toppersKcal = (topperSalmon ? SALMON_OIL_KCAL : 0) + (topperJoint ? JOINT_CHEW_KCAL : 0);
  const mealKcal = baseKcal + toppersKcal;

  // Macros for this selected meal
  const mealProteinGrams = (portionGrams * 0.32).toFixed(1);
  const mealFatGrams = (portionGrams * 0.18).toFixed(1);
  const mealFiberGrams = (portionGrams * 0.045).toFixed(1);
  const mealMoistureGrams = (portionGrams * 0.10).toFixed(1);

  // 2. Monotonically increasing cumulative daily intake values
  const currentDailyGrams = pet.dailyGramsFed ?? 0;
  const dailyGoalGrams = pet.dailyGramsGoal ?? 360;
  const currentDailyKcal = pet.dailyCaloriesFed ?? 0;
  const dailyGoalKcal = pet.dailyCaloriesGoal ?? 1240;
  const maxMealsLimit = pet.maxMeals ?? 4;
  const currentMeals = pet.mealsToday ?? 0;

  // Projected cumulative values after feeding this portion
  const projectedDailyGrams = currentDailyGrams + portionGrams;
  const projectedDailyKcal = currentDailyKcal + mealKcal;
  const currentNutritionPct = Math.min(100, Math.round((currentDailyGrams / Math.max(1, dailyGoalGrams)) * 100));
  const projectedNutritionPct = Math.min(100, Math.round((projectedDailyGrams / Math.max(1, dailyGoalGrams)) * 100));

  // 3. Veterinary Energy Equation (Kleiber's Law):
  // RER = 70 * (Weight in kg)^0.75
  const rerKcal = Math.round(70 * Math.pow(Math.max(0.5, pet.weight || 10), 0.75));
  // MER = Maintenance Energy Requirement multiplier (1.4 for active neutered adult canine, 1.2 for feline)
  const merMultiplier = pet.species === 'Cat' ? 1.2 : 1.4;
  const calculatedMerKcal = Math.round(rerKcal * merMultiplier);
  const calculatedDailyGrams = Math.round(calculatedMerKcal / CALORIC_DENSITY);

  // 4. Pantry Mathematical calculation: days of supply remaining
  const pantryGrams = (pet.pantryKg || 5.2) * 1000;
  const daysOfFoodSupply = Math.max(1, Math.floor(pantryGrams / dailyGoalGrams));

  const handleExecuteFeeding = () => {
    const safetyMaxGrams = dailyGoalGrams * 1.3;

    if (alreadyFedInCurrentSlot) {
      const nextSlot = currentSlot === 'Morning' ? 'Afternoon (12:00 PM)' : currentSlot === 'Afternoon' ? 'Evening (5:00 PM)' : 'Morning (5:00 AM tomorrow)';
      setLimitWarning(`Feeding limit reached for the ${currentSlot} slot (${currentSlotRange})! The feeding limit will reset for the ${nextSlot}.`);
      return;
    }

    if (projectedDailyGrams > safetyMaxGrams) {
      setLimitWarning(`Daily feed limit exceeded (${projectedDailyGrams}g / max ${Math.round(safetyMaxGrams)}g limit). Please reduce portion size.`);
      return;
    }
    setLimitWarning(null);

    setIsFeeding(true);
    triggerHaptic('medium');
    realtimeAudio.playFeedCrunch();

    setTimeout(() => {
      setIsFeeding(false);
      setJustFed(true);
      triggerHaptic('heavy');
      const toppers: string[] = [];
      if (topperSalmon) toppers.push('Salmon Oil (2 pumps)');
      if (topperJoint) toppers.push('Glucosamine Chew');
      onFeedMeal(portionGrams, toppers);
      setTimeout(() => setJustFed(false), 4000);
    }, 600);
  };

  return (
    <div className="flex flex-col w-full pb-8 space-y-4 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex items-center justify-between gap-3 px-1">
        <div>
          <span className="text-xs font-bold text-[var(--primary)] bg-[var(--primary)]/10 border border-[var(--primary)]/20 px-3 py-1 rounded-full uppercase tracking-wider inline-block">
            {currentSlot} Slot ({alreadyFedInCurrentSlot ? 'Fed ✓' : 'Pending 🥣'})
          </span>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--text)] mt-1.5 tracking-tight">
            Pet Nutrition &amp; Feeding
          </h2>
        </div>
        <span className="text-xs sm:text-sm font-semibold text-[var(--text-muted)] bg-[var(--primary)]/10 px-3 py-1.5 rounded-full flex items-center gap-1.5 shrink-0">
          <Clock className="w-4 h-4 opacity-70" />
          <span>Last fed: {pet.lastFed}</span>
        </span>
      </div>

      {/* Sub-Navigation Tabs: Bowl vs Search & Calculation Engine */}
      <div className="surface-textured flex items-center gap-1.5 p-1.5 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveTab('feeding')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer min-h-[44px] ${
            activeTab === 'feeding'
              ? 'bg-[var(--primary)] text-white shadow-xs'
              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          <Utensils className="w-4 h-4" />
          <span>Meal Dispenser &amp; Bowl</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('calculator')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer min-h-[44px] ${
            activeTab === 'calculator'
              ? 'bg-[var(--primary)] text-white shadow-xs'
              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          <Scale className="w-4 h-4 text-amber-300" />
          <span>Nutrition Engine</span>
        </button>
      </div>

      {/* RENDER ACTIVE SECTION */}
      {activeTab === 'calculator' ? (
        <PetNutritionSearchEngine
          activePet={pet}
          onApplyGoalToPet={(calculatedDailyGrams, newPortionGrams) => {
            setPortionGrams(newPortionGrams);
            setActiveTab('feeding');
          }}
        />
      ) : (
        <>
          {/* CUMULATIVE DAILY INTAKE PROGRESSION CARD (NEVER DECREASES) */}
          <div className="surface-textured bg-[var(--card-bg)]/90 backdrop-blur-md rounded-3xl p-4 sm:p-5 border border-[var(--card-border)] shadow-xs space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text)]">
                  Daily Nutrition &amp; Intake
                </h3>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-500/25 px-3 py-1 rounded-full shrink-0">
                {currentNutritionPct}% Fulfilled
              </span>
            </div>

            {/* Monotonically Increasing Progress Meter */}
            <div>
              <div className="flex justify-between text-xs sm:text-sm font-bold text-[var(--text-muted)] mb-2">
                <span>Food Consumed Today:</span>
                <span className="font-mono tabular-nums text-base text-[var(--primary)]">
                  {currentDailyGrams}g{' '}
                  <span className="text-xs font-normal opacity-75">
                    / {dailyGoalGrams}g target
                  </span>
                </span>
              </div>

              <div className="w-full bg-[var(--primary)]/10 rounded-full h-3.5 p-0.5 overflow-hidden relative">
                {/* Current base fill */}
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-700 ease-out"
                  style={{ width: `${Math.min(100, (currentDailyGrams / dailyGoalGrams) * 100)}%` }}
                />
              </div>

              {/* Mathematical Calorie & Meal Status */}
              <div className="flex justify-between items-center text-xs sm:text-sm text-[var(--text-muted)] mt-2.5">
                <span>
                  ⚡ Energy:{' '}
                  <strong className="font-mono tabular-nums text-[var(--text)]">
                    {currentDailyKcal.toLocaleString()} kcal
                  </strong>{' '}
                  / {dailyGoalKcal.toLocaleString()}
                </span>
                <span>
                  🥣 Meals:{' '}
                  <strong className="font-mono tabular-nums text-[var(--text)]">{pet.mealsToday || 2}</strong>
                </span>
              </div>
            </div>

            {/* Live Mathematical Projection Callout */}
            <div className="p-3 rounded-2xl bg-[var(--primary)]/10 border border-[var(--primary)]/20 flex items-center justify-between text-xs sm:text-sm">
              <div className="flex items-center gap-2 text-[var(--primary)]">
                <TrendingUp className="w-4 h-4 shrink-0" />
                <span>
                  Feeding <strong className="font-mono">+{portionGrams}g</strong> brings total to{' '}
                  <strong className="font-mono">{projectedDailyGrams}g</strong> ({projectedNutritionPct}% goal).
                </span>
              </div>
            </div>
          </div>

          {/* QUICK PROMPT BANNER FOR SEARCH & CALCULATION ENGINE */}
          <div
            onClick={() => setActiveTab('calculator')}
            className="surface-textured p-4 rounded-2xl bg-gradient-to-r from-[var(--primary)]/15 via-[var(--primary)]/5 to-[var(--background-alt)] border border-[var(--primary)]/30 hover:border-[var(--primary)] transition flex items-center justify-between cursor-pointer shadow-2xs group min-h-[72px]"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center font-bold text-lg shadow-xs group-hover:scale-105 transition-transform shrink-0">
                ⚖️
              </div>
              <div>
                <div className="text-sm font-bold text-[var(--text)] flex items-center gap-2 flex-wrap">
                  <span>Weight &amp; Energy Search Engine</span>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-[var(--primary)] text-white">
                    Auto-Math
                  </span>
                </div>
                <div className="text-xs text-[var(--text-muted)] font-medium mt-0.5">
                  Calculate exact RER, DER &amp; macros for {pet.weight} kg
                </div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[var(--primary)] group-hover:translate-x-0.5 transition-transform shrink-0" />
          </div>

          {/* SMART INTERACTIVE FOOD BOWL COMPONENT */}
          <div className="surface-textured bg-[var(--card-bg)]/90 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-[var(--card-border)] shadow-xs text-center relative overflow-hidden">
            {/* Vet Calibrated Tag */}
            <div className="inline-flex items-center gap-1.5 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold mb-4">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>
                Calibrated for {pet.breed} ({pet.weight} kg)
              </span>
            </div>

            {/* Visual Food Bowl Circle with Interactive Level */}
            <div className="relative w-52 h-52 mx-auto my-2 flex items-center justify-center">
              <div className="w-48 h-48 rounded-full bg-[var(--background)] border-8 border-[var(--card-bg)] shadow-xl flex items-center justify-center relative overflow-hidden">
                {/* Cumulative + current portion food fill layer */}
                <div
                  id="food-bowl-fill-layer"
                  className="absolute bottom-0 w-full bg-[var(--primary)] opacity-80 transition-all duration-700 ease-out"
                  style={{
                    height: `${Math.min(100, Math.max(30, (projectedDailyGrams / dailyGoalGrams) * 85))}%`,
                  }}
                />

                {/* Center readout overlay */}
                <div className="relative z-10 bg-[var(--card-bg)]/95 backdrop-blur-md px-5 py-3 rounded-2xl shadow-md border border-[var(--card-border)]">
                  <span className="text-xs font-bold text-[var(--text-muted)] block uppercase tracking-wider">
                    PORTION TO ADD
                  </span>
                  <span className="font-mono tabular-nums font-bold text-3xl text-[var(--text)] block leading-none mt-1">
                    +{portionGrams}g
                  </span>
                  <span className="text-xs font-mono text-[var(--primary)] font-bold block mt-1">
                    +{mealKcal} kcal
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Portion Slider */}
            <div className="mt-5 px-2">
              <div className="flex justify-between text-xs sm:text-sm font-bold text-[var(--text-muted)] mb-2">
                <span>Light (40g)</span>
                <span className="text-[var(--primary)] font-extrabold">
                  Target ({pet.targetPortionGrams || 180}g)
                </span>
                <span>Feast (350g)</span>
              </div>
              <input
                id="portion-range-slider"
                type="range"
                min="40"
                max="350"
                step="5"
                value={portionGrams}
                onChange={(e) => setPortionGrams(parseInt(e.target.value))}
                className="w-full h-3 bg-[var(--primary)]/15 rounded-lg appearance-none cursor-pointer accent-[var(--primary)]"
              />
            </div>

            {/* Active Meal Enhancers / Toppers */}
            <div className="mt-5 text-left border-t border-[var(--card-border)] pt-4">
              <span className="text-xs sm:text-sm font-bold text-[var(--text-muted)] block mb-2.5">
                Active Meal Enhancers &amp; Toppers:
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setTopperSalmon(!topperSalmon)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition flex items-center gap-2 min-h-[42px] cursor-pointer ${
                    topperSalmon
                      ? 'bg-[var(--primary)]/15 border-[var(--primary)]/30 text-[var(--primary)] shadow-2xs'
                      : 'bg-[var(--background-alt)] border-[var(--card-border)] text-[var(--text-muted)] opacity-75'
                  }`}
                >
                  <span>🐟</span>
                  <span>Salmon Oil (+45 kcal)</span>
                  {topperSalmon && <Check className="w-4 h-4 text-[var(--primary)]" />}
                </button>

                <button
                  type="button"
                  onClick={() => setTopperJoint(!topperJoint)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition flex items-center gap-2 min-h-[42px] cursor-pointer ${
                    topperJoint
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300 shadow-2xs'
                      : 'bg-[var(--background-alt)] border-[var(--card-border)] text-[var(--text-muted)] opacity-75'
                  }`}
                >
                  <span>💊</span>
                  <span>Joint Chew (+25 kcal)</span>
                  {topperJoint && <Check className="w-4 h-4 text-emerald-500" />}
                </button>
              </div>
            </div>

            {/* Primary Feed Button */}
            <div className="mt-5 space-y-2.5">
              {limitWarning && (
                <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs sm:text-sm font-bold flex items-start gap-2 animate-in fade-in text-left">
                  <span className="text-base shrink-0">⚠️</span>
                  <div>
                    <span className="font-extrabold block mb-0.5">Feeding Limit Safeguard</span>
                    <span>{limitWarning}</span>
                  </div>
                </div>
              )}
              <TapButton
                id="feed-milo-cta-button"
                disabled={isFeeding}
                onClick={handleExecuteFeeding}
                className={`w-full py-4 px-4 rounded-2xl text-white font-heading font-extrabold text-sm sm:text-base shadow-md flex items-center justify-center gap-2 transition-colors min-h-[52px] ${
                  justFed
                    ? 'bg-emerald-600'
                    : 'bg-[var(--primary)]'
                }`}
              >
                <Utensils className="w-4 h-4" />
                <span>
                  {isFeeding
                    ? 'Calculating & Adding Portion...'
                    : justFed
                    ? `Intake Updated to ${currentDailyGrams}g! ✨`
                    : `Feed ${pet.name} (+${portionGrams}g • +${mealKcal} kcal)`}
                </span>
              </TapButton>
            </div>

            {justFed && (
              <div className="mt-3 p-3 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs sm:text-sm font-bold border border-emerald-500/25 flex items-center justify-center gap-2 animate-in fade-in">
                <Sparkles className="w-4 h-4 text-emerald-500" />
                <span>
                  Cumulative food intake increased to {currentDailyGrams}g ({currentNutritionPct}% of daily goal)!
                </span>
              </div>
            )}
          </div>

          {/* VETERINARY CLINICAL MATHEMATICS COLLAPSIBLE CARD */}
          <div className="surface-textured bg-[var(--card-bg)] rounded-3xl p-4 sm:p-5 border border-[var(--card-border)] shadow-xs space-y-3">
            <button
              type="button"
              onClick={() => setShowMathDetails(!showMathDetails)}
              className="w-full flex items-center justify-between text-left cursor-pointer min-h-[44px]"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center shrink-0">
                  <Calculator className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-sm sm:text-base text-[var(--text)]">
                    Metabolic Math Equations
                  </h4>
                  <p className="text-xs text-[var(--text-muted)]">
                    Kleiber's Law RER &amp; Maintenance Energy
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs sm:text-sm font-bold text-[var(--primary)] shrink-0">
                <span>{showMathDetails ? 'Hide' : 'Explain Math'}</span>
                {showMathDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </button>

            {showMathDetails && (
              <div className="pt-3 border-t border-[var(--card-border)] space-y-2.5 text-xs sm:text-sm text-[var(--text-muted)] animate-in fade-in">
                <div className="p-3.5 bg-[var(--background-alt)] rounded-2xl font-mono text-xs sm:text-sm space-y-1">
                  <div className="text-[var(--text-muted)] font-bold uppercase tracking-wider text-xs">
                    1. Resting Energy Requirement (RER)
                  </div>
                  <div className="text-[var(--text)] font-semibold">
                    RER = 70 × ({pet.weight} kg)^0.75 = <strong>{rerKcal} kcal/day</strong>
                  </div>
                </div>

                <div className="p-3.5 bg-[var(--background-alt)] rounded-2xl font-mono text-xs sm:text-sm space-y-1">
                  <div className="text-[var(--text-muted)] font-bold uppercase tracking-wider text-xs">
                    2. Maintenance Energy Requirement (MER)
                  </div>
                  <div className="text-[var(--text)] font-semibold">
                    MER = {rerKcal} kcal × {merMultiplier} = <strong>{calculatedMerKcal} kcal/day</strong>
                  </div>
                </div>

                <div className="p-3.5 bg-[var(--background-alt)] rounded-2xl font-mono text-xs sm:text-sm space-y-1">
                  <div className="text-[var(--text-muted)] font-bold uppercase tracking-wider text-xs">
                    3. Daily Food Weight Calibration
                  </div>
                  <div className="text-[var(--text)] font-semibold">
                    Target = {calculatedMerKcal} kcal ÷ {CALORIC_DENSITY} kcal/g = <strong>{calculatedDailyGrams}g/day</strong>
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    Divided across {pet.species === 'Cat' ? 3 : 2} meals = {pet.targetPortionGrams || 180}g per meal.
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* MACRO NUTRITION BREAKDOWN CALCULATED FROM CURRENT MEAL */}
          <div className="surface-textured bg-[var(--card-bg)] p-4 sm:p-5 rounded-3xl border border-[var(--card-border)] shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <div>
                <h4 className="font-display font-bold text-sm sm:text-base text-[var(--text)]">
                  Formula Macros ({portionGrams}g)
                </h4>
                <p className="text-xs text-[var(--text-muted)]">
                  Wild Pacific Salmon &amp; Sweet Potato Formula
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 px-2.5 py-1 rounded-full border border-emerald-500/25 shrink-0">
                Grain-Free
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="p-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)]">
                <span className="font-mono tabular-nums font-bold text-base text-[var(--text)]">
                  {mealProteinGrams}g
                </span>
                <span className="text-xs text-[var(--text-muted)] block font-semibold mt-0.5">
                  Protein (32%)
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)]">
                <span className="font-mono tabular-nums font-bold text-base text-[var(--text)]">
                  {mealFatGrams}g
                </span>
                <span className="text-xs text-[var(--text-muted)] block font-semibold mt-0.5">
                  Fats (18%)
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)]">
                <span className="font-mono tabular-nums font-bold text-base text-[var(--text)]">
                  {mealFiberGrams}g
                </span>
                <span className="text-xs text-[var(--text-muted)] block font-semibold mt-0.5">
                  Fiber (4.5%)
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)]">
                <span className="font-mono tabular-nums font-bold text-base text-[var(--text)]">
                  {mealMoistureGrams}g
                </span>
                <span className="text-xs text-[var(--text-muted)] block font-semibold mt-0.5">
                  Moisture (10%)
                </span>
              </div>
            </div>
          </div>

          {/* SMART FOUNTAIN & PANTRY STOCK (MATHEMATICALLY LINKED) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="surface-textured bg-[var(--card-bg)]/90 backdrop-blur-md p-4 sm:p-5 rounded-3xl border border-[var(--card-border)] shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[var(--text-muted)] mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                    Smart Fountain
                  </span>
                  <Droplet className="w-4 h-4 text-blue-500 fill-blue-500/20" />
                </div>
                <div className="text-lg font-extrabold text-[var(--text)] font-mono tabular-nums">
                  {pet.hydrationMl} / {pet.goalMl} ml
                </div>
                <div className="flex items-center justify-between text-xs mt-1.5">
                  <span className="text-blue-500 font-bold">
                    {pet.hydrationPercent}% Goal
                  </span>
                  <span className="text-emerald-500 font-bold">
                    Clean &amp; Fresh
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  realtimeAudio.playWaterSplash();
                  onRefreshWater();
                }}
                className="mt-3.5 w-full py-2.5 bg-blue-500/15 hover:bg-blue-500/25 text-blue-600 dark:text-blue-300 rounded-xl text-xs sm:text-sm font-bold transition active:scale-95 flex items-center justify-center gap-1.5 shadow-2xs min-h-[42px] cursor-pointer"
              >
                <Droplet className="w-4 h-4" />
                <span>+ Refresh Water (+170ml)</span>
              </button>
            </div>

            <div className="surface-textured bg-[var(--card-bg)]/90 backdrop-blur-md p-4 sm:p-5 rounded-3xl border border-[var(--card-border)] shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[var(--text-muted)] mb-1.5">
                  <span>Pantry Food Stock</span>
                  <Package className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-lg font-extrabold text-[var(--text)] font-mono tabular-nums">
                  {pet.pantryKg} kg remaining
                </div>
                <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold mt-1">
                  Calculated {daysOfFoodSupply} days supply
                </p>
              </div>
              <button
                type="button"
                onClick={onOrderFoodRefill}
                className="mt-3.5 w-full py-2.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 rounded-xl text-xs sm:text-sm font-bold transition active:scale-95 min-h-[42px] cursor-pointer"
              >
                Order Refill Bag
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
