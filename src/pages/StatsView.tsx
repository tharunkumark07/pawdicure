import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Gauge } from '../components/Gauge';
import { AnimatedChart } from '../components/AnimatedChart';
import { WeeklyHealthChart } from '../components/WeeklyHealthChart';
import { ShinyText } from '../components/ui/reactbits/ShinyText';
import { getUserLocalDate, getUserLocalTime } from '../lib/timeUtils';
import { wearableSyncService } from '../services/wearableSyncService';
import {
  Activity,
  Footprints,
  Flame,
  Droplet,
  Heart,
  TrendingUp,
  Plus,
  Sparkles,
  Brain,
  Award,
  Zap,
  ShieldCheck,
} from 'lucide-react';

export function StatsView() {
  const {
    activePet,
    activities = [],
    householdData,
    logPetActivity,
    userId,
  } = useApp();

  const [connectedDevices, setConnectedDevices] = useState<any[]>([]);
  useEffect(() => {
    if (!userId) return;
    wearableSyncService.getConnectedDevices(userId).then(setConnectedDevices).catch(() => {});
  }, [userId]);

  const isWearableConnected = connectedDevices.some(d => d.status === 'connected');

  const petActivities = useMemo(
    () => activities.filter((a) => !a.petId || a.petId === activePet.id),
    [activities, activePet.id]
  );

  // 5 Core Pillars Mapping for Overall Wellness Gauge (0-based unless user has progress)
  const pillars = activePet.affinityPillars || [];
  const getPillarLevel = (key: string) => {
    const p = pillars.find((item) => item.name.toLowerCase().includes(key) || item.id.toLowerCase().includes(key));
    return p ? Math.min(100, Math.max(0, (p.level || 0) * 10)) : 0;
  };
  const hygieneVal = getPillarLevel('hygiene') || getPillarLevel('grooming');
  const nutritionVal = Math.min(100, Math.max(0, activePet.nutritionPercent ?? 0));
  const hydrationVal = Math.min(100, Math.max(0, activePet.hydrationPercent ?? 0));
  const stepsToday = Math.max(0, activePet.stepsToday ?? 0);
  const stepsGoalVal = Math.max(1, activePet.stepsGoal || 10000);
  const activityVal = isWearableConnected ? Math.min(100, Math.round((stepsToday / stepsGoalVal) * 100)) : 0;
  const careVal = Math.min(100, Math.max(0, activePet.careScore ?? 0));

  const overallWellness = Number(((hygieneVal + nutritionVal + hydrationVal + activityVal + careVal) / 5).toFixed(1));

  // Real KPI calculations starting from 0 and rising dynamically
  const rawStepsToday = Math.round(stepsToday);
  const formattedStepsToday = isWearableConnected ? rawStepsToday.toLocaleString() : '-';
  const stepsPercent = isWearableConnected ? Number(Math.min(100, (stepsToday / stepsGoalVal) * 100).toFixed(1)) : 0;

  const caloriesBurned = Math.max(0, activePet.caloriesBurned ?? 0);
  const rawCalories = Math.round(caloriesBurned);
  const formattedCalories = isWearableConnected ? rawCalories.toLocaleString() : '-';
  const dailyCaloriesGoal = Math.max(1, activePet.dailyCaloriesGoal || (activePet.species === 'Cat' ? 240 : 1240));
  const formattedCaloriesGoal = Math.round(dailyCaloriesGoal);

  const hydrationMl = Math.max(0, activePet.currentMl ?? activePet.hydrationMl ?? 0);
  const goalMl = Math.max(1, activePet.goalMl ?? (activePet.species === 'Cat' ? 250 : 750));
  const hydrationPercent = Math.min(100, Math.round(activePet.hydrationPercent ?? (hydrationMl / goalMl) * 100));
  const formattedHydrationPercent = hydrationPercent;
  const formattedHydrationMl = Math.round(hydrationMl);
  const formattedGoalMl = Math.round(goalMl);

  const restingBpm = Math.max(0, activePet.restingBpm ?? 0);
  const rawRestingBpm = Math.round(restingBpm);
  const formattedRestingBpm = isWearableConnected && rawRestingBpm > 0 ? `${rawRestingBpm} BPM` : '-';

  const [activeMetric, setActiveMetric] = useState<'steps' | 'calories' | 'hydration' | 'heart'>('steps');
  const [activeTab, setActiveTab] = useState<'Biometrics' | 'Telemetry' | 'Wellness' | 'History'>('Biometrics');

  const todayKey = getUserLocalDate();
  const isDog = activePet.species !== 'Cat';
  const stepsGoal = stepsGoalVal;

  // Build real 7-day rolling window ending today from logged activities & today's activePet totals
  const last7Days = useMemo(() => {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result: { dateKey: string; label: string; isToday: boolean }[] = [];
    const now = new Date();
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(now);
      d.setDate(now.getDate() - offset);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateKey = `${y}-${m}-${day}`;
      result.push({
        dateKey,
        label: dayNames[d.getDay()],
        isToday: dateKey === todayKey,
      });
    }
    return result;
  }, [todayKey]);

  const weeklyStepsData = useMemo(() => {
    return last7Days.map((d) => {
      const dayActs = petActivities.filter((a) => a.date === d.dateKey);
      const actSteps = dayActs.reduce((sum, a) => sum + (a.stepsEstimated || 0), 0);
      const actKcal = dayActs.reduce((sum, a) => sum + (a.caloriesBurned || 0), 0);
      const actMins = dayActs.reduce((sum, a) => sum + (a.durationMinutes || 0), 0);
      const val = d.isToday ? Math.max(stepsToday, actSteps) : actSteps;
      const kcal = d.isToday ? Math.max(caloriesBurned, actKcal) : actKcal;
      return {
        label: d.label,
        value: Math.round(val),
        secondary: `${Math.round(kcal)} kcal • ${actMins}m`,
      };
    });
  }, [last7Days, petActivities, stepsToday, caloriesBurned]);

  const weeklyCaloriesData = useMemo(() => {
    return last7Days.map((d) => {
      const dayActs = petActivities.filter((a) => a.date === d.dateKey);
      const actKcal = dayActs.reduce((sum, a) => sum + (a.caloriesBurned || 0), 0);
      const val = d.isToday ? Math.max(caloriesBurned, actKcal) : actKcal;
      const topTitle = dayActs[0]?.title || (d.isToday ? 'Today' : 'No logs');
      return {
        label: d.label,
        value: Math.round(val),
        secondary: topTitle,
      };
    });
  }, [last7Days, petActivities, caloriesBurned]);

  const weeklyHydrationData = useMemo(() => {
    return last7Days.map((d) => {
      const val = d.isToday ? hydrationMl : 0;
      return {
        label: d.label,
        value: Math.round(val),
        secondary: d.isToday ? (val >= goalMl ? 'Goal Reached' : `${hydrationPercent}% of goal`) : 'No logs',
      };
    });
  }, [last7Days, hydrationMl, goalMl, hydrationPercent]);

  const weeklyHeartData = useMemo(() => {
    return last7Days.map((d) => ({
      label: d.label,
      value: d.isToday && isWearableConnected ? rawRestingBpm : 0,
      secondary: d.isToday && isWearableConnected ? (rawRestingBpm > 0 ? 'Logged BPM' : 'No reading') : 'No reading',
    }));
  }, [last7Days, rawRestingBpm, isWearableConnected]);

  // 6-Month Vitality & Activity trend built from real logged activities + current careScore
  const vitalityScore = Math.min(100, Math.round(overallWellness));
  const vitalityHistoryData = useMemo(() => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const months: { key: string; label: string; isCurrent: boolean }[] = [];
    for (let offset = 5; offset >= 0; offset--) {
      const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months.push({
        key,
        label: monthNames[d.getMonth()],
        isCurrent: offset === 0,
      });
    }
    return months.map((m) => {
      const monthActs = petActivities.filter((a) => (a.date || '').startsWith(m.key));
      const monthScore = Math.min(100, monthActs.length * 10);
      return {
        label: m.label,
        value: m.isCurrent ? Math.max(vitalityScore, monthScore) : monthScore,
      };
    });
  }, [petActivities, vitalityScore]);

  const todayActivities = useMemo(
    () => petActivities.filter((a) => a.date === todayKey),
    [petActivities, todayKey]
  );
  const todayActiveMins = todayActivities.reduce((sum, a) => sum + (a.durationMinutes || 0), 0);
  const todayTrainingTrials = todayActivities.filter((a) => a.activityType === 'training').length;
  const totalLoggedDays = new Set(petActivities.map((a) => a.date)).size;

  const handleLogWalk = async () => {
    await logPetActivity({
      petId: activePet.id,
      activityType: 'walk',
      title: `Agility Walk with ${activePet.name}`,
      durationMinutes: 35,
      stepsEstimated: isDog ? 3500 : 1200,
      intensity: 'moderate',
      date: getUserLocalDate(),
      startTime: getUserLocalTime(),
      source: 'manual',
      xpEarned: 35,
    });
  };

  const TabButton = ({ label }: { label: 'Biometrics' | 'Telemetry' | 'Wellness' | 'History' }) => (
    <button
      onClick={() => setActiveTab(label)}
      className={`relative px-6 py-2.5 rounded-full text-xs font-bold transition-all duration-300 ${
        activeTab === label ? 'text-white' : 'text-slate-600 hover:text-slate-900'
      }`}
    >
      {activeTab === label && (
        <motion.div
          layoutId="activeTab"
          className="absolute inset-0 bg-[#ff6b4a] rounded-full shadow-md"
          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
        />
      )}
      <span className="relative z-10">{label}</span>
    </button>
  );

  return (
    <div className="flex flex-col w-full max-w-7xl mx-auto pb-16 space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="bg-[var(--primary-light)] backdrop-blur-md rounded-3xl p-5 sm:p-6 lg:p-7 border border-[var(--primary-border)] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--primary)]/10 text-xs font-bold text-[var(--primary)] shadow-2xs mb-2 border border-[var(--primary-border)]">
            <Activity className="w-3.5 h-3.5 text-[var(--primary)] animate-pulse" />
            <ShinyText text="PAW Insights &amp; Analytics" speed={4} />
          </span>
          <h1 className="font-heading font-black text-2xl sm:text-3xl text-slate-900 tracking-tight">
            <span className="text-[var(--primary)]">{activePet.name}'s Telemetry</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
            Dynamic care metrics synced directly from {activePet.name}'s Firebase records
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogWalk}
          className="px-4 py-2.5 rounded-2xl bg-[#ff6b4a] hover:bg-[#ed4d26] text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-md shadow-orange-500/20 transition active:scale-95 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Log 35m Walk</span>
        </button>
      </div>

      {/* Segmented Tab Navigation */}
      <div className="flex bg-slate-100 p-1 rounded-full w-fit">
        <TabButton label="Biometrics" />
        <TabButton label="Telemetry" />
        <TabButton label="Wellness" />
        <TabButton label="History" />
      </div>

      {/* Tab Content with Animation */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          {activeTab === 'Biometrics' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8"
            >
              <Gauge 
                value={stepsPercent} 
                label="Daily Steps" 
                sublabel={isWearableConnected ? `${formattedStepsToday} / ${stepsGoal.toLocaleString()} steps` : '-'} 
                color="orange"
                unit="%"
                icon={<Footprints className="w-4 h-4" />}
              />
              <Gauge 
                value={isWearableConnected ? Math.min(100, Number(((caloriesBurned / formattedCaloriesGoal) * 100).toFixed(1))) : 0} 
                label="Calories Burned" 
                sublabel={isWearableConnected ? `${formattedCalories} / ${formattedCaloriesGoal} kcal` : '-'} 
                color="rose"
                unit="%"
                icon={<Flame className="w-4 h-4" />}
              />
              <Gauge 
                value={formattedHydrationPercent} 
                label="Hydration Level" 
                sublabel={`${formattedHydrationMl} / ${formattedGoalMl} ml`} 
                color="sky"
                unit="%"
                icon={<Droplet className="w-4 h-4" />}
              />
              <Gauge 
                value={isWearableConnected && restingBpm > 0 ? Math.min(100, Math.round((restingBpm / (activePet.species === 'Cat' ? 160 : 120)) * 100)) : 0} 
                label="Heart Rate" 
                sublabel={isWearableConnected ? formattedRestingBpm : '-'} 
                color="indigo"
                unit="%"
                icon={<Heart className="w-4 h-4" />}
              />
            </motion.div>
          )}

          {activeTab === 'Telemetry' && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Telemetry Selector */}
              <div className="flex flex-wrap items-center gap-2 bg-[var(--background-alt)] p-1.5 rounded-2xl border border-[var(--card-border)] w-fit">
                {[
                  { id: 'steps', label: 'Steps', icon: <Footprints className="w-3.5 h-3.5" />, color: 'orange' },
                  { id: 'calories', label: 'Calories', icon: <Flame className="w-3.5 h-3.5" />, color: 'rose' },
                  { id: 'hydration', label: 'Hydration', icon: <Droplet className="w-3.5 h-3.5" />, color: 'sky' },
                  { id: 'heart', label: 'Heart Rate', icon: <Heart className="w-3.5 h-3.5" />, color: 'indigo' }
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setActiveMetric(m.id as any)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${
                      activeMetric === m.id 
                        ? 'bg-white text-slate-900 shadow-sm border border-slate-200 scale-102' 
                        : 'text-slate-500 hover:bg-white/50'
                    }`}
                  >
                    {m.icon}
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
                {activeMetric === 'steps' && (
                  <AnimatedChart 
                    data={weeklyStepsData} 
                    title="Step Dynamics" 
                    subtitle="Logged step tracking over the active 7-day cycle"
                    color="orange"
                    unit="steps"
                    goalValue={stepsGoal}
                    icon={<Footprints className="w-4 h-4" />}
                  />
                )}
                {activeMetric === 'calories' && (
                  <AnimatedChart 
                    data={weeklyCaloriesData} 
                    title="Energy Expenditure" 
                    subtitle="Calibrated kcal burn based on logged activities"
                    color="rose"
                    unit="kcal"
                    goalValue={formattedCaloriesGoal}
                    icon={<Flame className="w-4 h-4" />}
                  />
                )}
                {activeMetric === 'hydration' && (
                  <AnimatedChart 
                    data={weeklyHydrationData} 
                    title="Hydration Intake" 
                    subtitle="Volumetric water intake tracking"
                    color="indigo"
                    unit="ml"
                    goalValue={formattedGoalMl}
                    icon={<Droplet className="w-4 h-4" />}
                  />
                )}
                {activeMetric === 'heart' && (
                  <AnimatedChart 
                    data={weeklyHeartData} 
                    title="Cardiac Rate" 
                    subtitle="Resting heart rate readings when recorded"
                    color="indigo"
                    unit="BPM"
                    icon={<Heart className="w-4 h-4" />}
                  />
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'Wellness' && (
            <motion.div 
              initial={{ opacity: 0, filter: 'blur(4px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.4 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch"
            >
              <div className="space-y-6">
                <Gauge 
                  value={overallWellness} 
                  label="Overall Wellness Quotient" 
                  sublabel="Aggregated from logged nutrition, hydration & activity" 
                  color="emerald"
                  unit="%"
                  icon={<ShieldCheck className="w-5 h-5" />}
                />
                <div className="bg-[var(--card-bg)] p-6 rounded-[2.5rem] border border-[var(--card-border)] shadow-xs flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                    <Brain className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-[var(--text)] uppercase tracking-wider">Live Wellness Summary</h4>
                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed mt-0.5">
                      {petActivities.length > 0 || (activePet.mealsToday ?? 0) > 0 || hydrationMl > 0
                        ? `${activePet.name}'s current wellness quotient is ${overallWellness}% across ${petActivities.length} logged activities and ${activePet.mealsToday ?? 0} meals.`
                        : `Log ${activePet.name}'s first meal, hydration, or walk to start tracking dynamic wellness trends.`}
                    </p>
                  </div>
                </div>
              </div>
              <WeeklyHealthChart petName={activePet.name} species={activePet.species} />
            </motion.div>
          )}

          {activeTab === 'History' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <AnimatedChart 
                    data={vitalityHistoryData} 
                    title="Vitality &amp; Endurance Index" 
                    subtitle="6-month logged activity &amp; care trend"
                    color="indigo"
                    unit="%"
                    goalValue={95}
                    icon={<Zap className="w-4 h-4" />}
                  />
                </div>
                <div className="bg-[var(--card-bg)] rounded-[2.5rem] border border-[var(--card-border)] p-6 space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-[var(--card-border)]">
                    <TrendingUp className="w-4 h-4 text-[var(--primary)]" />
                    <h4 className="text-xs font-black text-[var(--text)] uppercase tracking-wider">Registered Summary</h4>
                  </div>
                  <div className="space-y-4">
                    {[
                      { label: 'Vitality Index', value: `${vitalityScore}%`, detail: `${householdData.streakDays ?? activePet.streakDays ?? 0}d streak` },
                      { label: 'Active Days Logged', value: `${totalLoggedDays} days`, detail: `${petActivities.length} records` },
                      { label: 'Today Activity', value: `${todayActiveMins} mins`, detail: `${formattedStepsToday.toLocaleString()} steps` },
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between">
                        <div>
                          <p className="text-[10px] text-[var(--text-muted)] font-bold uppercase">{item.label}</p>
                          <p className="text-xs font-black text-[var(--text)]">{item.value}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-black text-emerald-500">{item.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="bg-white/70 backdrop-blur-[12px] p-6 sm:p-8 rounded-3xl border border-white/50 shadow-xl shadow-slate-200/30 ring-1 ring-slate-900/5 space-y-6 animate-in slide-in-from-bottom duration-300 delay-200">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-lg bg-amber-100 text-amber-600">
                <Award className="w-4 h-4 animate-bounce" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#ff6b4a]">
                Milestone Badges
              </span>
            </div>
            <h2 className="font-heading font-black text-lg sm:text-xl text-slate-900 tracking-tight">
              {activePet.name}'s Fitness Achievements
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Track earned trophies and active badges from real daily care targets.
            </p>
          </div>
          
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-700 font-bold shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
            <span>{activePet.levelTitle || 'Companion'} • Lvl {activePet.level || 1}</span>
          </div>
        </div>

        {/* 3-Column Achievements Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          
          {/* Card 1: Morning Trailblazer */}
          <div className="bg-white/90 p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md">
                  Active Milestone
                </span>
                <span className="text-2xl">🌅</span>
              </div>
              
              <div className="space-y-0.5">
                <h3 className="font-heading font-bold text-sm text-slate-900">
                  Morning Trailblazer
                </h3>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Earned for exceeding 5,000 steps logged today.
                </p>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-slate-700">
                  <span>{formattedStepsToday} / 5,000 steps</span>
                  <span>{isWearableConnected ? `${Math.min(100, Math.round((rawStepsToday / 5000) * 100))}%` : '-'}</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${isWearableConnected ? Math.min(100, Math.round((rawStepsToday / 5000) * 100)) : 0}%` }}
                    className="h-full bg-orange-500 rounded-full transition-all duration-500"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-50 flex items-center justify-between text-[10px] font-bold">
              <span className="text-slate-400">STATUS:</span>
              <span className={isWearableConnected && rawStepsToday >= 5000 ? "text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full" : "text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full"}>
                {isWearableConnected && rawStepsToday >= 5000 ? "✓ Unlocked" : "⏳ In Progress (-)"}
              </span>
            </div>
          </div>

          {/* Card 2: Hydration Hero */}
          <div className="bg-white/90 p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md">
                  Renal Milestone
                </span>
                <span className="text-2xl">💧</span>
              </div>
              
              <div className="space-y-0.5">
                <h3 className="font-heading font-bold text-sm text-slate-900">
                  Hydration Hero Badge
                </h3>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Earned by meeting daily hydration goals consistently.
                </p>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-slate-700">
                  <span>{formattedHydrationMl} / {formattedGoalMl} ml</span>
                  <span>{Math.min(100, Math.round((formattedHydrationMl / formattedGoalMl) * 100))}%</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${Math.min(100, Math.round((formattedHydrationMl / formattedGoalMl) * 100))}%` }}
                    className="h-full bg-sky-500 rounded-full transition-all duration-500"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-50 flex items-center justify-between text-[10px] font-bold">
              <span className="text-slate-400">STATUS:</span>
              <span className={formattedHydrationMl >= formattedGoalMl ? "text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full" : "text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full"}>
                {formattedHydrationMl >= formattedGoalMl ? "✓ Unlocked" : "⏳ In Progress"}
              </span>
            </div>
          </div>

          {/* Card 3: Obedience Champion */}
          <div className="bg-white/90 p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md">
                  Training Milestone
                </span>
                <span className="text-2xl">🎓</span>
              </div>
              
              <div className="space-y-0.5">
                <h3 className="font-heading font-bold text-sm text-slate-900">
                  Obedience Champion
                </h3>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Earned by logging 3 positive reinforcement training sessions today.
                </p>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-slate-700">
                  <span>{Math.min(3, todayTrainingTrials)} / 3 daily trials</span>
                  <span>{Math.min(100, Math.round((todayTrainingTrials / 3) * 100))}%</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${Math.min(100, Math.round((todayTrainingTrials / 3) * 100))}%` }}
                    className="h-full bg-purple-500 rounded-full transition-all duration-500"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-50 flex items-center justify-between text-[10px] font-bold">
              <span className="text-slate-400">STATUS:</span>
              <span className={todayTrainingTrials >= 3 ? "text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full" : "text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full"}>
                {todayTrainingTrials >= 3 ? "✓ Unlocked" : "⏳ In Progress"}
              </span>
            </div>
          </div>

        </div>

        {/* Android Friendly Info Footer Banner */}
        <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 flex items-center gap-3">
          <span className="text-xl shrink-0">🏆</span>
          <p className="text-[10px] sm:text-xs text-amber-900/90 leading-relaxed text-left">
            Milestone achievements are synced directly to your <strong>Companion Medical Passport</strong>. Reaching milestones boosts your total XP level and rewards extra Paw Points!
          </p>
        </div>
      </div>
    </div>
  );
}


