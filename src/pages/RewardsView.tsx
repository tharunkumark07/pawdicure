import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { BlurImage } from '../components/ui/BlurImage';
import {
  Gift,
  Award,
  Sparkles,
  Flame,
  CheckCircle2,
  Clock,
  ArrowRight,
  Ticket,
  Lock,
  ShieldCheck,
  Building2,
  Copy,
  Check,
  ExternalLink,
  ChevronRight,
  HelpCircle,
  X,
  Stethoscope,
  Info,
  History,
  TrendingUp,
  RefreshCw,
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownLeft,
  Coins,
  Zap,
  Heart,
  Calendar,
  Plus,
  BarChart3,
  Tag,
  Activity,
  CheckCircle,
  Dna,
  Syringe,
  Sparkle,
  Bone,
  Footprints,
  Shield,
} from 'lucide-react';
import { RewardItem, RedeemedReward } from '../types';
import { INITIAL_REWARDS } from '../lib/mockData';
import { pawPointsService, PawPointTransaction } from '../services/pawPointsService';
import { AnimatedPointsCounter } from '../components/AnimatedPointsCounter';
import { motion, AnimatePresence } from 'motion/react';

type MainViewMode = 'catalog' | 'my-vouchers' | 'point-history';
type CategoryFilter = 'all' | 'clinical' | 'diagnostic' | 'therapeutic' | 'wellness' | 'gear';
type LedgerTab = 'all' | 'earnings' | 'redemptions';

export function RewardsView() {
  const {
    householdData,
    userProfile,
    activePet,
    redeemReward,
    navigate,
    showToast,
    performDailyCheckIn,
    awardPawPoints,
    userId
  } = useApp();

  const [selectedReward, setSelectedReward] = useState<RewardItem | null>(null);
  const [viewingVoucher, setViewingVoucher] = useState<RedeemedReward | null>(null);
  const [viewMode, setViewMode] = useState<MainViewMode>('catalog');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [isConfirmingRedeem, setIsConfirmingRedeem] = useState(false);
  const [transactions, setTransactions] = useState<PawPointTransaction[]>([]);
  const [isLoadingTxs, setIsLoadingTxs] = useState(false);
  const [ledgerTab, setLedgerTab] = useState<LedgerTab>('all');
  const [txSearchQuery, setTxSearchQuery] = useState('');
  const [rewardSearchQuery, setRewardSearchQuery] = useState('');
  const [isTestingEarn, setIsTestingEarn] = useState(false);

  const rewards = householdData.rewards && householdData.rewards.length > 0 ? householdData.rewards : INITIAL_REWARDS;
  const currentPoints = userProfile?.pawPoints !== undefined ? userProfile.pawPoints : (householdData.pawPoints ?? 0);
  const currentStreak = householdData.careStreakDays ?? householdData.streakDays ?? 0;
  const isCheckedInToday = householdData.lastCheckInDate === new Date().toISOString().slice(0, 10);
  const petLevel = activePet.level || 1;
  const redeemedList = householdData.redeemedRewards || [];

  // Real-time Firestore transaction listener
  useEffect(() => {
    if (!userId) return;

    setIsLoadingTxs(true);
    const unsubscribe = pawPointsService.subscribeTransactions(
      userId,
      (txs) => {
        setTransactions(txs);
        setIsLoadingTxs(false);
      },
      (err) => {
        console.warn('Firestore transactions error:', err);
        setIsLoadingTxs(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [userId]);

  // Manual refresh
  const handleRefreshTransactions = async () => {
    if (!userId) return;
    setIsLoadingTxs(true);
    try {
      const txs = await pawPointsService.getTransactions(userId);
      setTransactions(txs);
      showToast('Points ledger updated', 'info', '🔄');
    } catch (err) {
      console.warn('Error loading transactions:', err);
    } finally {
      setIsLoadingTxs(false);
    }
  };

  // Filter rewards by category & search
  const filteredRewards = useMemo(() => {
    return rewards.filter((r) => {
      const matchCategory = activeCategory === 'all' || r.category === activeCategory;
      if (!matchCategory) return false;

      if (rewardSearchQuery.trim()) {
        const q = rewardSearchQuery.toLowerCase();
        return (
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          (r.partnerName && r.partnerName.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [rewards, activeCategory, rewardSearchQuery]);

  // Derived categorized transactions
  const earningsTransactions = useMemo(() => {
    return transactions.filter((tx) => tx.type === 'EARN' || tx.points > 0);
  }, [transactions]);

  const redemptionsTransactions = useMemo(() => {
    return transactions.filter((tx) => tx.type === 'SPEND' || tx.points < 0);
  }, [transactions]);

  // Displayed transactions for ledger tab
  const displayedTransactions = useMemo(() => {
    let list: PawPointTransaction[] = [];
    if (ledgerTab === 'all') {
      list = transactions;
    } else if (ledgerTab === 'earnings') {
      list = earningsTransactions;
    } else if (ledgerTab === 'redemptions') {
      list = redemptionsTransactions;
    }

    if (txSearchQuery.trim()) {
      const q = txSearchQuery.toLowerCase();
      return list.filter((tx) => {
        const descMatch = (tx.description || '').toLowerCase().includes(q);
        const sourceMatch = (tx.source || '').toLowerCase().includes(q);
        const codeMatch = (tx.sourceRecordId || '').toLowerCase().includes(q);
        return descMatch || sourceMatch || codeMatch;
      });
    }

    return list;
  }, [transactions, earningsTransactions, redemptionsTransactions, ledgerTab, txSearchQuery]);

  // Summary stats
  const totalEarnedPoints = useMemo(() => {
    return earningsTransactions.reduce((sum, t) => sum + (t.points || 0), 0);
  }, [earningsTransactions]);

  const totalSpentPoints = useMemo(() => {
    return redemptionsTransactions.reduce((sum, t) => sum + Math.abs(t.points || 0), 0);
  }, [redemptionsTransactions]);

  // Earning stream counts
  const earningsBreakdown = useMemo(() => {
    const counts: Record<string, { count: number; points: number; label: string; icon: string }> = {
      CHECK_IN: { count: 0, points: 0, label: 'Daily Streak', icon: '⭐' },
      WALK: { count: 0, points: 0, label: 'Walks & Exercise', icon: '🦮' },
      GROOMING: { count: 0, points: 0, label: 'Grooming', icon: '✂️' },
      HEALTH: { count: 0, points: 0, label: 'Clinical Vitals', icon: '🩺' },
      NUTRITION: { count: 0, points: 0, label: 'Nutrition', icon: '🍖' },
      OTHER: { count: 0, points: 0, label: 'Care Activities', icon: '🪙' },
    };

    earningsTransactions.forEach((tx) => {
      const s = (tx.source || '').toUpperCase();
      const pts = tx.points || 0;
      if (s.includes('CHECK_IN') || s.includes('CHECKIN')) {
        counts.CHECK_IN.count += 1;
        counts.CHECK_IN.points += pts;
      } else if (s.includes('WALK') || s.includes('EXERCISE')) {
        counts.WALK.count += 1;
        counts.WALK.points += pts;
      } else if (s.includes('GROOMING') || s.includes('BATH') || s.includes('NAIL')) {
        counts.GROOMING.count += 1;
        counts.GROOMING.points += pts;
      } else if (s.includes('HEALTH') || s.includes('VET') || s.includes('CLINICAL') || s.includes('MEDICATION')) {
        counts.HEALTH.count += 1;
        counts.HEALTH.points += pts;
      } else if (s.includes('FEED') || s.includes('MEAL') || s.includes('WATER') || s.includes('HYDRATION') || s.includes('ROUTINE')) {
        counts.NUTRITION.count += 1;
        counts.NUTRITION.points += pts;
      } else {
        counts.OTHER.count += 1;
        counts.OTHER.points += pts;
      }
    });

    return Object.values(counts).filter((cat) => cat.count > 0);
  }, [earningsTransactions]);

  const handleCopy = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    showToast(`Copied voucher code ${code}!`, 'success', '📋');
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const handleRedeemClick = (reward: RewardItem) => {
    setSelectedReward(reward);
    setIsConfirmingRedeem(true);
  };

  const confirmRedemption = async () => {
    if (!selectedReward) return;
    const success = await redeemReward(selectedReward);
    if (success) {
      setIsConfirmingRedeem(false);
      handleRefreshTransactions();
      setTimeout(() => {
        const latest = householdData.redeemedRewards?.[0];
        if (latest) {
          setViewingVoucher(latest);
        }
      }, 150);
    }
  };

  const handleSimulateCareBonus = async (activityType: string, points: number, title: string) => {
    if (isTestingEarn) return;
    setIsTestingEarn(true);
    const uniqueId = `bonus_${Date.now()}`;
    await awardPawPoints(activityType, uniqueId, title);
    setIsTestingEarn(false);
  };

  const handleViewTransactionVoucher = (tx: PawPointTransaction) => {
    const codeMatch = tx.description.match(/\((VCH-[A-Z0-9-]+)\)/) || [null, tx.sourceRecordId];
    const extractedCode = codeMatch[1] || tx.sourceRecordId;
    const matchingVoucher = redeemedList.find((v) => v.code === extractedCode || v.rewardId === tx.sourceRecordId);

    if (matchingVoucher) {
      setViewingVoucher(matchingVoucher);
    } else {
      setViewingVoucher({
        id: tx.transactionId,
        rewardId: tx.sourceRecordId || 'voucher',
        title: tx.description.replace(/^Redeemed:\s*/i, '').replace(/\s*\([^)]*\)$/, ''),
        pointsSpent: Math.abs(tx.points),
        redeemedAt: new Date(tx.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
        code: extractedCode.startsWith('VCH-') ? extractedCode : `VCH-${extractedCode.toUpperCase()}`,
      });
    }
  };

  const getSourceDetails = (source: string, type: 'EARN' | 'SPEND') => {
    const s = (source || '').toUpperCase();
    if (type === 'SPEND' || s.includes('REDEMPTION') || s.includes('REWARD')) {
      return { icon: '🎁', label: 'Voucher Redemption', badgeBg: 'bg-rose-50 text-rose-700 border-rose-200/70' };
    }
    if (s.includes('CHECK_IN') || s.includes('CHECKIN')) {
      return { icon: '⭐', label: 'Daily Streak', badgeBg: 'bg-amber-50 text-amber-800 border-amber-200/70' };
    }
    if (s.includes('WALK') || s.includes('EXERCISE')) {
      return { icon: '🦮', label: 'Walk & Activity', badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200/70' };
    }
    if (s.includes('FEEDING') || s.includes('MEAL') || s.includes('WATER') || s.includes('HYDRATION')) {
      return { icon: '🍖', label: 'Feeding & Nutrition', badgeBg: 'bg-blue-50 text-blue-800 border-blue-200/70' };
    }
    if (s.includes('MEDICATION') || s.includes('HEALTH') || s.includes('VET') || s.includes('CLINICAL')) {
      return { icon: '💊', label: 'Clinical Vitals', badgeBg: 'bg-purple-50 text-purple-800 border-purple-200/70' };
    }
    if (s.includes('GROOMING') || s.includes('BATH') || s.includes('NAIL')) {
      return { icon: '✂️', label: 'Grooming & Hygiene', badgeBg: 'bg-pink-50 text-pink-800 border-pink-200/70' };
    }
    if (s.includes('ROUTINE')) {
      return { icon: '📋', label: 'Routine Task', badgeBg: 'bg-indigo-50 text-indigo-800 border-indigo-200/70' };
    }
    return { icon: '🪙', label: 'Care Activity', badgeBg: 'bg-slate-50 text-slate-700 border-slate-200/70' };
  };

  const categoryTabs = [
    { id: 'all', label: 'All Rewards', icon: Sparkles },
    { id: 'clinical', label: 'Clinical & Surgery', icon: Stethoscope },
    { id: 'diagnostic', label: 'Diagnostic DNA', icon: Dna },
    { id: 'therapeutic', label: 'Therapy & Rehab', icon: Heart },
    { id: 'wellness', label: 'Spa & Nutrition', icon: Sparkle },
    { id: 'gear', label: 'Smart Gear', icon: Zap },
  ];

  return (
    <div className="flex flex-col w-full pb-24 space-y-4 animate-in fade-in duration-200 max-w-4xl mx-auto">
      {/* 1. PREMIUM HEADER / HERO SECTION */}
      <div className="surface-textured relative overflow-hidden rounded-3xl bg-slate-900 text-white p-5 sm:p-7 shadow-xl border border-slate-800/80">
        {/* Soft Ambient Radial Accents */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-[var(--primary)]/15 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-500/10 rounded-full blur-2xl pointer-events-none -ml-16 -mb-16" />

        <div className="relative z-10 space-y-5">
          {/* Top Row: Balance Header + Clean Check-in & Streak */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1.5">
              {/* Clean Non-Blinking Status Header */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/60 text-xs font-bold text-amber-300 uppercase tracking-widest">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                <span>PAW Points Balance</span>
              </div>

              {/* Large, High-Contrast Animated Points Display */}
              <div className="flex items-baseline gap-2.5 pt-1">
                <AnimatedPointsCounter
                  value={currentPoints}
                  showIcon={false}
                  showIncreaseBadge={true}
                  size="hero"
                />
                <span className="px-2.5 py-0.5 rounded-lg bg-amber-400/15 border border-amber-400/25 text-xs font-mono font-bold text-amber-300 uppercase tracking-wider">
                  PAW PTS
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 font-medium">
                Syncs with your verified Firestore veterinary passport
              </p>
            </div>

            {/* Check-In & Streak Controls */}
            <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
              <button
                type="button"
                onClick={performDailyCheckIn}
                disabled={isCheckedInToday}
                className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition active:scale-95 shadow-sm min-h-[42px] ${
                  isCheckedInToday
                    ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30 cursor-default'
                    : 'bg-[var(--primary)] text-white hover:brightness-110 shadow-orange-500/20 cursor-pointer'
                }`}
              >
                {isCheckedInToday ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Checked In (+15)</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-200 shrink-0" />
                    <span>Check In (+15)</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-800/90 border border-slate-700/70 min-h-[42px]">
                <Flame className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
                <span className="text-xs sm:text-sm font-mono font-bold text-amber-200">{currentStreak}d Streak</span>
              </div>
            </div>
          </div>

          {/* Metrics Overview Strip */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex flex-col justify-between">
              <span className="text-slate-400 text-xs font-medium uppercase tracking-wider block">
                Companion
              </span>
              <span className="font-bold text-slate-100 text-xs sm:text-sm mt-1 truncate flex items-center gap-1">
                <span>{activePet.name}</span>
                <span className="text-amber-400 font-mono font-bold text-xs">• Lvl {petLevel}</span>
              </span>
            </div>

            <div
              onClick={() => {
                setViewMode('point-history');
                setLedgerTab('all');
              }}
              className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 hover:bg-slate-800/80 transition flex flex-col justify-between cursor-pointer"
              title="Click to view full transaction ledger"
            >
              <span className="text-slate-400 text-xs font-medium uppercase tracking-wider block">
                Activity Flow
              </span>
              <span className="font-mono font-bold text-xs sm:text-sm mt-1 flex items-center gap-1">
                <span className="text-emerald-400">+{totalEarnedPoints.toLocaleString()}</span>
                <span className="text-slate-500">/</span>
                <span className="text-rose-400">-{totalSpentPoints.toLocaleString()}</span>
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex flex-col justify-between">
              <span className="text-slate-400 text-xs font-medium uppercase tracking-wider block">
                Redeemed Value
              </span>
              <span className="font-mono font-bold text-emerald-400 text-xs sm:text-sm mt-1 truncate">
                {redeemedList.length > 0
                  ? `${redeemedList.length} Voucher${redeemedList.length > 1 ? 's' : ''} (${totalSpentPoints.toLocaleString()} pts)`
                  : '0 Redeemed'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 1.5 UNLOCKED CARE ACHIEVEMENTS & VECTOR ICON BADGES */}
      <div className="surface-textured bg-[var(--card-bg)] rounded-3xl p-4 sm:p-5 border border-[var(--card-border)] shadow-2xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[var(--primary)]" />
            <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text)]">
              Unlocked Care Achievements
            </h3>
          </div>
          <span className="text-xs font-bold text-[var(--primary)] uppercase tracking-wider px-2.5 py-1 rounded-full bg-[var(--primary)]/15 shrink-0">
            Badges
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {/* Achievement 1: Feeding / Nutrition */}
          {(() => {
            const isUnlocked = isCheckedInToday || (activePet.mealsToday ?? 0) > 0 || (activePet.dailyGramsFed ?? 0) > 0;
            return (
              <div className={`p-3 rounded-2xl border flex flex-col items-center text-center transition ${
                isUnlocked
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 opacity-60'
              }`}>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-1.5 shadow-2xs relative ${
                  isUnlocked ? 'bg-amber-500 text-white ring-2 ring-amber-400/40' : 'bg-slate-300 dark:bg-slate-700 text-slate-500'
                }`}>
                  <Bone className="w-6 h-6" />
                  <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center border border-white text-[9px] font-bold ${
                    isUnlocked ? 'bg-emerald-500 text-white' : 'bg-slate-500 text-white'
                  }`}>
                    {isUnlocked ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : <Lock className="w-2.5 h-2.5" />}
                  </div>
                </div>
                <span className="text-xs font-bold truncate w-full">Nutrition Sentinel</span>
                <span className="text-[10px] font-medium text-[var(--text-muted)] mt-0.5">{isUnlocked ? 'Unlocked' : 'Locked'}</span>
              </div>
            );
          })()}

          {/* Achievement 2: Bonding / Streaks */}
          {(() => {
            const isUnlocked = currentStreak >= 1;
            return (
              <div className={`p-3 rounded-2xl border flex flex-col items-center text-center transition ${
                isUnlocked
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-900 dark:text-rose-200'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 opacity-60'
              }`}>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-1.5 shadow-2xs relative ${
                  isUnlocked ? 'bg-rose-500 text-white ring-2 ring-rose-400/40' : 'bg-slate-300 dark:bg-slate-700 text-slate-500'
                }`}>
                  <Heart className="w-6 h-6 fill-white/20" />
                  <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center border border-white text-[9px] font-bold ${
                    isUnlocked ? 'bg-emerald-500 text-white' : 'bg-slate-500 text-white'
                  }`}>
                    {isUnlocked ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : <Lock className="w-2.5 h-2.5" />}
                  </div>
                </div>
                <span className="text-xs font-bold truncate w-full">Bonding Devotion</span>
                <span className="text-[10px] font-medium text-[var(--text-muted)] mt-0.5">{isUnlocked ? 'Unlocked' : 'Locked'}</span>
              </div>
            );
          })()}

          {/* Achievement 3: Health Guardian */}
          {(() => {
            const isUnlocked = petLevel >= 2;
            return (
              <div className={`p-3 rounded-2xl border flex flex-col items-center text-center transition ${
                isUnlocked
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 opacity-60'
              }`}>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-1.5 shadow-2xs relative ${
                  isUnlocked ? 'bg-emerald-500 text-white ring-2 ring-emerald-400/40' : 'bg-slate-300 dark:bg-slate-700 text-slate-500'
                }`}>
                  <Shield className="w-6 h-6" />
                  <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center border border-white text-[9px] font-bold ${
                    isUnlocked ? 'bg-emerald-500 text-white' : 'bg-slate-500 text-white'
                  }`}>
                    {isUnlocked ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : <Lock className="w-2.5 h-2.5" />}
                  </div>
                </div>
                <span className="text-xs font-bold truncate w-full">Clinical Shield</span>
                <span className="text-[10px] font-medium text-[var(--text-muted)] mt-0.5">{isUnlocked ? 'Unlocked' : 'Locked'}</span>
              </div>
            );
          })()}

          {/* Achievement 4: Trail Explorer */}
          {(() => {
            const isUnlocked = petLevel >= 3 || currentPoints >= 500;
            return (
              <div className={`p-3 rounded-2xl border flex flex-col items-center text-center transition ${
                isUnlocked
                  ? 'bg-purple-500/10 border-purple-500/30 text-purple-900 dark:text-purple-200'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 opacity-60'
              }`}>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-1.5 shadow-2xs relative ${
                  isUnlocked ? 'bg-purple-500 text-white ring-2 ring-purple-400/40' : 'bg-slate-300 dark:bg-slate-700 text-slate-500'
                }`}>
                  <Footprints className="w-6 h-6" />
                  <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center border border-white text-[9px] font-bold ${
                    isUnlocked ? 'bg-emerald-500 text-white' : 'bg-slate-500 text-white'
                  }`}>
                    {isUnlocked ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : <Lock className="w-2.5 h-2.5" />}
                  </div>
                </div>
                <span className="text-xs font-bold truncate w-full">Trail Explorer</span>
                <span className="text-[10px] font-medium text-[var(--text-muted)] mt-0.5">{isUnlocked ? 'Unlocked' : 'Locked'}</span>
              </div>
            );
          })()}

          {/* Achievement 5: Perk Collector */}
          {(() => {
            const isUnlocked = redeemedList.length > 0 || currentPoints >= 1000;
            return (
              <div className={`p-3 rounded-2xl border flex flex-col items-center text-center transition col-span-2 sm:col-span-1 ${
                isUnlocked
                  ? 'bg-sky-500/10 border-sky-500/30 text-sky-900 dark:text-sky-200'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 opacity-60'
              }`}>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-1.5 shadow-2xs relative ${
                  isUnlocked ? 'bg-sky-500 text-white ring-2 ring-sky-400/40' : 'bg-slate-300 dark:bg-slate-700 text-slate-500'
                }`}>
                  <Sparkles className="w-6 h-6" />
                  <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center border border-white text-[9px] font-bold ${
                    isUnlocked ? 'bg-emerald-500 text-white' : 'bg-slate-500 text-white'
                  }`}>
                    {isUnlocked ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : <Lock className="w-2.5 h-2.5" />}
                  </div>
                </div>
                <span className="text-xs font-bold truncate w-full">Perk Collector</span>
                <span className="text-[10px] font-medium text-[var(--text-muted)] mt-0.5">{isUnlocked ? 'Unlocked' : 'Locked'}</span>
              </div>
            );
          })()}
        </div>
      </div>

      {/* 2. MAIN SEGMENTED NAVIGATION SWITCHER */}
      <div className="surface-textured p-1.5 bg-[var(--card-bg)] rounded-2xl border border-[var(--card-border)] shadow-2xs flex items-center relative">
        <button
          type="button"
          onClick={() => setViewMode('catalog')}
          className={`relative flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1.5 cursor-pointer z-10 min-h-[42px] ${
            viewMode === 'catalog' ? 'text-[var(--text)] font-extrabold' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          {viewMode === 'catalog' && (
            <motion.div
              layoutId="mainNavIndicator"
              className="absolute inset-0 bg-[var(--background-alt)] rounded-xl shadow-2xs border border-[var(--card-border)]"
              transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            />
          )}
          <span className="relative z-10 flex items-center gap-1.5">
            <Gift className="w-4 h-4 text-[var(--primary)]" />
            <span>Perks</span>
            <span className="px-1.5 py-0.2 rounded-full bg-[var(--primary)]/15 text-xs font-mono text-[var(--primary)]">
              {rewards.length}
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => setViewMode('my-vouchers')}
          className={`relative flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1.5 cursor-pointer z-10 min-h-[42px] ${
            viewMode === 'my-vouchers' ? 'text-[var(--text)] font-extrabold' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          {viewMode === 'my-vouchers' && (
            <motion.div
              layoutId="mainNavIndicator"
              className="absolute inset-0 bg-[var(--background-alt)] rounded-xl shadow-2xs border border-[var(--card-border)]"
              transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            />
          )}
          <span className="relative z-10 flex items-center gap-1.5">
            <Ticket className="w-4 h-4 text-amber-500" />
            <span>Vouchers</span>
            {redeemedList.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-xs font-mono text-amber-600 dark:text-amber-300 font-bold">
                {redeemedList.length}
              </span>
            )}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setViewMode('point-history')}
          className={`relative flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1.5 cursor-pointer z-10 min-h-[42px] ${
            viewMode === 'point-history' ? 'text-[var(--text)] font-extrabold' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          {viewMode === 'point-history' && (
            <motion.div
              layoutId="mainNavIndicator"
              className="absolute inset-0 bg-[var(--background-alt)] rounded-xl shadow-2xs border border-[var(--card-border)]"
              transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            />
          )}
          <span className="relative z-10 flex items-center gap-1.5">
            <History className="w-4 h-4 text-[var(--text-muted)]" />
            <span>Ledger</span>
            <span className="px-1.5 py-0.2 rounded-full bg-[var(--card-border)] text-xs font-mono text-[var(--text)]">
              {transactions.length}
            </span>
          </span>
        </button>
      </div>

      {/* 3. PERKS CATALOG VIEW */}
      {viewMode === 'catalog' && (
        <div className="space-y-4">
          {/* Search & Category Filter */}
          <div className="space-y-3">
            {/* Search Input */}
            <div className="relative w-full">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={rewardSearchQuery}
                onChange={(e) => setRewardSearchQuery(e.target.value)}
                placeholder="Search clinical perks, dental care, DNA tests..."
                className="w-full pl-10 pr-10 py-3 text-sm rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition shadow-2xs min-h-[46px]"
              />
              {rewardSearchQuery && (
                <button
                  type="button"
                  onClick={() => setRewardSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)] p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Smooth Category Filter Chips */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {categoryTabs.map((cat) => {
                const Icon = cat.icon;
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id as CategoryFilter)}
                    className={`relative px-3.5 py-2.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 min-h-[40px] ${
                      isActive
                        ? 'text-white'
                        : 'bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--text-muted)] hover:text-[var(--text)] shadow-2xs'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeCategoryPill"
                        className="absolute inset-0 bg-[var(--primary)] rounded-full shadow-xs"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-amber-200' : 'text-[var(--text-muted)]'}`} />
                      <span>{cat.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reward Cards Grid / List */}
          {filteredRewards.length === 0 ? (
            <div className="surface-textured p-10 text-center bg-[var(--card-bg)] rounded-3xl border border-[var(--card-border)] shadow-2xs space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center text-2xl">
                🔍
              </div>
              <h4 className="font-display font-bold text-base text-[var(--text)]">
                No matching veterinary perks found
              </h4>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-xs mx-auto">
                Try clearing your search or switching to another category tab.
              </p>
              <button
                type="button"
                onClick={() => {
                  setRewardSearchQuery('');
                  setActiveCategory('all');
                }}
                className="px-4 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs sm:text-sm font-bold shadow-xs hover:opacity-90 transition cursor-pointer min-h-[40px]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRewards.map((reward) => {
                const reqLevel = reward.requiredLevel || 1;
                const hasLevel = petLevel >= reqLevel;
                const canAfford = currentPoints >= reward.pointsCost;
                const isLocked = !hasLevel;
                const pointsProgress = Math.min(100, Math.round((currentPoints / reward.pointsCost) * 100));
                const pointsNeeded = Math.max(0, reward.pointsCost - currentPoints);

                return (
                  <motion.div
                    key={reward.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`surface-textured group bg-[var(--card-bg)] rounded-3xl p-4 sm:p-5 border transition-all duration-200 shadow-2xs space-y-3.5 ${
                      isLocked
                        ? 'border-[var(--card-border)] opacity-80'
                        : canAfford
                        ? 'border-[var(--card-border)] hover:border-amber-400/80 hover:shadow-md'
                        : 'border-[var(--card-border)] hover:shadow-xs'
                    }`}
                  >
                    {/* Card Header & Thumbnail */}
                    <div className="flex items-start gap-3.5">
                      {/* Thumbnail Container */}
                      <div className="relative w-20 h-20 rounded-2xl overflow-hidden shrink-0 border border-[var(--card-border)] bg-[var(--background-alt)]">
                        {reward.image ? (
                          <BlurImage
                            src={reward.image}
                            alt={reward.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-3xl">
                            {reward.icon}
                          </div>
                        )}

                        {isLocked && (
                          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[1px] flex items-center justify-center text-white">
                            <Lock className="w-5 h-5 text-amber-300" />
                          </div>
                        )}
                      </div>

                      {/* Main Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1.5 flex-wrap">
                          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/25 text-amber-600 dark:text-amber-300">
                            {reward.retailValue || 'Exclusive Perk'}
                          </span>

                          {isLocked ? (
                            <span className="text-xs font-bold text-[var(--text-muted)] bg-[var(--background-alt)] px-2.5 py-0.5 rounded-md flex items-center gap-1">
                              <Lock className="w-3 h-3" />
                              <span>Requires Lvl {reqLevel}</span>
                            </span>
                          ) : canAfford ? (
                            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-500/25 px-2.5 py-0.5 rounded-md flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                              <span>Ready to Redeem</span>
                            </span>
                          ) : (
                            <span className="text-xs font-mono font-semibold text-[var(--text-muted)] bg-[var(--background-alt)] px-2.5 py-0.5 rounded-md">
                              {pointsProgress}% Unlocked
                            </span>
                          )}
                        </div>

                        <h4
                          onClick={() => setSelectedReward(reward)}
                          className="font-display font-bold text-base sm:text-lg text-[var(--text)] mt-1.5 cursor-pointer hover:text-[var(--primary)] transition line-clamp-1"
                        >
                          {reward.title}
                        </h4>

                        <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5 line-clamp-2 leading-relaxed">
                          {reward.description}
                        </p>

                        {reward.partnerName && (
                          <div className="flex items-center gap-1 text-xs text-[var(--text-muted)] mt-1.5">
                            <Building2 className="w-3.5 h-3.5" />
                            <span>Partner: <strong className="text-[var(--text)]">{reward.partnerName}</strong></span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Progress Bar for Locked / Affordable States */}
                    {!canAfford && !isLocked && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)]">
                          <span>Progress to unlock</span>
                          <span className="font-mono text-[var(--text)]">
                            {pointsNeeded.toLocaleString()} pts to go ({pointsProgress}%)
                          </span>
                        </div>
                        <div className="w-full h-2 bg-[var(--background-alt)] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[var(--primary)] rounded-full transition-all duration-500"
                            style={{ width: `${pointsProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Bottom Action Footer */}
                    <div className="pt-3 border-t border-[var(--card-border)] flex items-center justify-between gap-2">
                      <div>
                        <span className="text-xs text-[var(--text-muted)] block font-medium uppercase tracking-wider">
                          Voucher Cost
                        </span>
                        <span className="text-base sm:text-lg font-extrabold text-[var(--text)] flex items-center gap-1.5 font-mono">
                          <span>{reward.pointsCost.toLocaleString()}</span>
                          <span className="text-xs text-[var(--primary)] font-bold">PAW PTS</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedReward(reward)}
                          className="p-2.5 rounded-xl text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--background-alt)] transition cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
                          title="View clinical terms & conditions"
                        >
                          <Info className="w-4 h-4" />
                        </button>

                        {isLocked ? (
                          <button
                            type="button"
                            disabled
                            className="px-4 py-2.5 rounded-2xl bg-[var(--background-alt)] text-[var(--text-muted)] text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-not-allowed min-h-[42px]"
                          >
                            <Lock className="w-4 h-4" />
                            <span>Requires Lvl {reqLevel}</span>
                          </button>
                        ) : canAfford ? (
                          <button
                            type="button"
                            onClick={() => handleRedeemClick(reward)}
                            className="px-4 py-2.5 rounded-2xl bg-[var(--primary)] hover:brightness-110 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-sm shadow-orange-500/20 active:scale-95 transition cursor-pointer min-h-[42px]"
                          >
                            <Gift className="w-4 h-4" />
                            <span>Redeem</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              showToast(
                                `You need ${pointsNeeded.toLocaleString()} more Paw Points for this perk. Keep caring for ${activePet.name} ✨`,
                                'info',
                                '🔒'
                              );
                            }}
                            className="px-4 py-2.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] text-[var(--text)] text-xs sm:text-sm font-mono font-bold flex items-center gap-1 transition cursor-pointer min-h-[42px]"
                          >
                            <span>{pointsNeeded.toLocaleString()} pts left</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 4. MY VOUCHERS VIEW */}
      {viewMode === 'my-vouchers' && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-sm text-[var(--text-muted)] uppercase tracking-wider">
              Active Redeemed Vouchers ({redeemedList.length})
            </h3>
            <button
              type="button"
              onClick={() => setViewMode('catalog')}
              className="text-xs sm:text-sm text-[var(--primary)] font-bold hover:underline cursor-pointer flex items-center gap-1"
            >
              <span>Explore More</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {redeemedList.length === 0 ? (
            <div className="surface-textured p-10 text-center bg-[var(--card-bg)] rounded-3xl border border-[var(--card-border)] shadow-2xs space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center text-2xl">
                🎫
              </div>
              <h4 className="font-display font-bold text-base text-[var(--text)]">
                No Active Vouchers Yet
              </h4>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-xs mx-auto">
                Complete daily care rituals, log walks, and maintain check-in streaks to redeem clinical &amp; spa rewards.
              </p>
              <button
                type="button"
                onClick={() => setViewMode('catalog')}
                className="px-4 py-2.5 rounded-2xl bg-[var(--primary)] text-white text-xs sm:text-sm font-bold shadow-sm hover:brightness-110 transition cursor-pointer min-h-[42px]"
              >
                Browse Perks Catalog
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {redeemedList.map((voucher) => (
                <div
                  key={voucher.id}
                  className="surface-textured p-4 sm:p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-2xs space-y-3.5 hover:border-amber-400/60 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/25 text-emerald-500 text-xs font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Verified</span>
                        </span>
                        <span className="text-xs text-[var(--text-muted)] font-semibold">
                          Redeemed {voucher.redeemedAt}
                        </span>
                      </div>
                      <h4 className="font-display font-bold text-base sm:text-lg text-[var(--text)]">
                        {voucher.title}
                      </h4>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono font-bold text-xs sm:text-sm text-[var(--text)] bg-[var(--background-alt)] px-3 py-1.5 rounded-xl border border-[var(--card-border)]">
                        {voucher.code}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--card-border)] flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm text-[var(--text-muted)]">
                      Cost: <strong className="font-mono text-[var(--text)]">{voucher.pointsSpent.toLocaleString()} PAW PTS</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setViewingVoucher(voucher)}
                      className="px-4 py-2 rounded-xl bg-[var(--primary)] hover:opacity-90 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 transition active:scale-95 cursor-pointer min-h-[40px]"
                    >
                      <Ticket className="w-4 h-4" />
                      <span>Show Barcode</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 5. POINT ACTIVITY LEDGER VIEW (All, Earnings, Redemptions) */}
      {viewMode === 'point-history' && (
        <div className="space-y-4">
          <div className="surface-textured p-4 sm:p-5 bg-[var(--card-bg)] rounded-3xl border border-[var(--card-border)] shadow-2xs space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center font-black shrink-0">
                  <Coins className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text)]">
                    Activity &amp; Points Ledger
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Categorized transactions with Firestore sync
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRefreshTransactions}
                disabled={isLoadingTxs}
                className="px-3.5 py-2 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-xs sm:text-sm font-bold text-[var(--text)] flex items-center gap-1.5 transition cursor-pointer min-h-[38px] shrink-0"
              >
                {isLoadingTxs ? (
                  <div className="skeleton-shimmer w-4 h-4 rounded-md" />
                ) : (
                  <RefreshCw className="w-4 h-4 text-[var(--primary)]" />
                )}
                <span>{isLoadingTxs ? 'Syncing...' : 'Sync'}</span>
              </button>
            </div>

            {/* Interactive Categorization Tabs (All, Earnings, Redemptions) */}
            <div className="p-1.5 bg-[var(--background-alt)] border border-[var(--card-border)] rounded-2xl flex items-center relative">
              <button
                type="button"
                onClick={() => setLedgerTab('all')}
                className={`relative flex-1 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1.5 cursor-pointer z-10 min-h-[40px] ${
                  ledgerTab === 'all' ? 'text-[var(--text)] font-extrabold' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {ledgerTab === 'all' && (
                  <motion.div
                    layoutId="ledgerTabIndicator"
                    className="absolute inset-0 bg-[var(--card-bg)] rounded-xl shadow-2xs border border-[var(--card-border)]"
                    transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5" />
                  <span>All ({transactions.length})</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setLedgerTab('earnings')}
                className={`relative flex-1 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1 cursor-pointer z-10 min-h-[40px] ${
                  ledgerTab === 'earnings' ? 'text-emerald-500 font-extrabold' : 'text-[var(--text-muted)] hover:text-emerald-500'
                }`}
              >
                {ledgerTab === 'earnings' && (
                  <motion.div
                    layoutId="ledgerTabIndicator"
                    className="absolute inset-0 bg-[var(--card-bg)] rounded-xl shadow-2xs border border-emerald-500/30"
                    transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1">
                  <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500 stroke-[2.5]" />
                  <span>+{totalEarnedPoints.toLocaleString()}</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setLedgerTab('redemptions')}
                className={`relative flex-1 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1 cursor-pointer z-10 min-h-[40px] ${
                  ledgerTab === 'redemptions' ? 'text-rose-500 font-extrabold' : 'text-[var(--text-muted)] hover:text-rose-500'
                }`}
              >
                {ledgerTab === 'redemptions' && (
                  <motion.div
                    layoutId="ledgerTabIndicator"
                    className="absolute inset-0 bg-[var(--card-bg)] rounded-xl shadow-2xs border border-rose-500/30"
                    transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1">
                  <ArrowDownLeft className="w-3.5 h-3.5 text-rose-500 stroke-[2.5]" />
                  <span>-{totalSpentPoints.toLocaleString()}</span>
                </span>
              </button>
            </div>

            {/* Tab-Specific Insights Banner */}
            <AnimatePresence mode="wait">
              {ledgerTab === 'earnings' && (
                <motion.div
                  key="earnings-banner"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-500 block">
                        Total Points Earned
                      </span>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-2xl font-extrabold text-emerald-500 font-mono">
                          +{totalEarnedPoints.toLocaleString()} pts
                        </span>
                        <span className="text-xs text-[var(--text-muted)] font-semibold">
                          from {earningsTransactions.length} activities
                        </span>
                      </div>
                    </div>
                  </div>

                  {earningsBreakdown.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {earningsBreakdown.map((item, idx) => (
                        <div
                          key={idx}
                          className="px-2.5 py-1 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] text-xs font-bold text-[var(--text)] flex items-center gap-1.5 shadow-2xs"
                        >
                          <span>{item.icon}</span>
                          <span>{item.label}:</span>
                          <span className="text-emerald-500 font-mono font-bold">+{item.points}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Quick Simulation Buttons */}
                  <div className="pt-2 border-t border-emerald-500/20 space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                      Quick Care Points Log:
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        disabled={isTestingEarn}
                        onClick={() => handleSimulateCareBonus('WALK', 30, `Logged 30m brisk walk with ${activePet.name}`)}
                        className="p-2.5 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--text)] text-xs font-bold flex items-center justify-center gap-1 shadow-2xs transition cursor-pointer active:scale-95 min-h-[40px]"
                      >
                        <span>🦮 +30 Walk</span>
                      </button>
                      <button
                        type="button"
                        disabled={isTestingEarn}
                        onClick={() => handleSimulateCareBonus('GROOMING', 25, `Paw & coat grooming for ${activePet.name}`)}
                        className="p-2.5 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--text)] text-xs font-bold flex items-center justify-center gap-1 shadow-2xs transition cursor-pointer active:scale-95 min-h-[40px]"
                      >
                        <span>✂️ +25 Groom</span>
                      </button>
                      <button
                        type="button"
                        disabled={isTestingEarn}
                        onClick={() => handleSimulateCareBonus('HEALTH_CHECK', 40, `Clinical vitals check for ${activePet.name}`)}
                        className="p-2.5 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--text)] text-xs font-bold flex items-center justify-center gap-1 shadow-2xs transition cursor-pointer active:scale-95 min-h-[40px]"
                      >
                        <span>🩺 +40 Health</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {ledgerTab === 'redemptions' && (
                <motion.div
                  key="redemptions-banner"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/25 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-rose-500 block">
                        Total Points Redeemed
                      </span>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-2xl font-extrabold text-rose-500 font-mono">
                          -{totalSpentPoints.toLocaleString()} pts
                        </span>
                        <span className="text-xs text-[var(--text-muted)] font-semibold">
                          for {redemptionsTransactions.length} vouchers
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-rose-500/20 flex items-center justify-between gap-2">
                    <span className="text-xs text-[var(--text-muted)]">
                      Want to redeem more perks?
                    </span>
                    <button
                      type="button"
                      onClick={() => setViewMode('catalog')}
                      className="px-3.5 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-bold hover:brightness-110 shadow-2xs transition flex items-center gap-1 cursor-pointer min-h-[38px]"
                    >
                      <span>Explore Catalog</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              )}

              {ledgerTab === 'all' && (
                <motion.div
                  key="all-banner"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="p-4 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[var(--text)]">
                    <span className="flex items-center gap-1.5">
                      <BarChart3 className="w-4 h-4 text-[var(--primary)]" />
                      <span>Ledger Distribution</span>
                    </span>
                    <span className="text-xs font-mono text-[var(--text-muted)]">
                      {transactions.length} Records
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="h-2.5 w-full bg-[var(--card-border)] rounded-full overflow-hidden flex">
                      <div
                        className="bg-emerald-500 h-full transition-all"
                        style={{
                          width: `${
                            totalEarnedPoints + totalSpentPoints > 0
                              ? Math.round((totalEarnedPoints / (totalEarnedPoints + totalSpentPoints)) * 100)
                              : 100
                          }%`,
                        }}
                      />
                      <div
                        className="bg-rose-500 h-full transition-all"
                        style={{
                          width: `${
                            totalEarnedPoints + totalSpentPoints > 0
                              ? Math.round((totalSpentPoints / (totalEarnedPoints + totalSpentPoints)) * 100)
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs font-mono font-bold text-[var(--text-muted)]">
                      <span className="text-emerald-500">+{totalEarnedPoints.toLocaleString()} Earned</span>
                      <span className="text-rose-500">-{totalSpentPoints.toLocaleString()} Redeemed</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Search Input */}
            <div className="relative w-full">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={txSearchQuery}
                onChange={(e) => setTxSearchQuery(e.target.value)}
                placeholder="Search transactions by title, code, or source..."
                className="w-full pl-10 pr-10 py-3 text-sm rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] transition min-h-[44px]"
              />
              {txSearchQuery && (
                <button
                  type="button"
                  onClick={() => setTxSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)] p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Transaction Items */}
          <div className="space-y-2.5">
            {isLoadingTxs ? (
              <div className="space-y-2.5" aria-label="Loading transactions">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="surface-textured p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="skeleton-shimmer w-11 h-11 rounded-2xl shrink-0" />
                      <div className="space-y-1.5 flex-1">
                        <div className="skeleton-shimmer h-4 w-40 rounded-md" />
                        <div className="skeleton-shimmer h-3 w-28 rounded" />
                      </div>
                    </div>
                    <div className="skeleton-shimmer h-5 w-16 rounded-lg shrink-0" />
                  </div>
                ))}
              </div>
            ) : displayedTransactions.length === 0 ? (
              <div className="surface-textured p-10 text-center bg-[var(--card-bg)] rounded-3xl border border-[var(--card-border)] space-y-3 shadow-2xs">
                <div
                  className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center text-2xl ${
                    ledgerTab === 'earnings'
                      ? 'bg-emerald-500/15 text-emerald-500'
                      : ledgerTab === 'redemptions'
                      ? 'bg-rose-500/15 text-rose-500'
                      : 'bg-amber-500/15 text-amber-500'
                  }`}
                >
                  {ledgerTab === 'earnings' ? '📈' : ledgerTab === 'redemptions' ? '🎫' : '🪙'}
                </div>

                <h4 className="font-display font-bold text-base text-[var(--text)]">
                  {txSearchQuery
                    ? 'No matching transactions'
                    : ledgerTab === 'earnings'
                    ? 'No earnings recorded yet'
                    : ledgerTab === 'redemptions'
                    ? 'No redemptions yet'
                    : 'No transactions recorded'}
                </h4>

                <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-xs mx-auto">
                  {txSearchQuery
                    ? 'Try clearing the search box to see all entries.'
                    : 'Log pet care routines or check in daily to record verified point transactions.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {displayedTransactions.map((tx) => {
                  const isEarn = tx.type === 'EARN' || tx.points > 0;
                  const sourceDetails = getSourceDetails(tx.source, isEarn ? 'EARN' : 'SPEND');
                  const dateObj = new Date(tx.createdAt || Date.now());
                  const formattedDate = dateObj.toLocaleDateString([], {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  });
                  const formattedTime = dateObj.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  return (
                    <div
                      key={tx.transactionId}
                      className="surface-textured p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] transition shadow-2xs flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-11 h-11 rounded-2xl flex items-center justify-center text-lg font-bold shrink-0 border ${
                            isEarn
                              ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/25'
                              : 'bg-rose-500/15 text-rose-500 border-rose-500/25'
                          }`}
                        >
                          {sourceDetails.icon}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${sourceDetails.badgeBg}`}
                            >
                              {sourceDetails.label}
                            </span>
                            <span className="text-xs font-mono text-[var(--text-muted)] font-medium">
                              {formattedDate} • {formattedTime}
                            </span>
                          </div>

                          <h4 className="text-sm font-bold text-[var(--text)] mt-1 truncate">
                            {tx.description || `${tx.source} Activity`}
                          </h4>

                          <div className="text-xs text-[var(--text-muted)] mt-0.5 flex items-center gap-2 flex-wrap">
                            <span className="font-mono">
                              ID: {tx.transactionId.slice(-8)}
                            </span>
                            {!isEarn && (
                              <button
                                type="button"
                                onClick={() => handleViewTransactionVoucher(tx)}
                                className="text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer flex items-center gap-1"
                              >
                                <Ticket className="w-3.5 h-3.5" />
                                <span>Show Barcode</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`text-sm sm:text-base font-extrabold block font-mono ${
                            isEarn ? 'text-emerald-500' : 'text-rose-500'
                          }`}
                        >
                          {isEarn ? `+${tx.points}` : tx.points} pts
                        </span>
                        <span className="text-xs font-mono text-[var(--text-muted)] block font-medium mt-0.5">
                          Bal: {(tx.balanceAfter ?? currentPoints).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. REDEMPTION CONFIRMATION MODAL */}
      {isConfirmingRedeem && selectedReward && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="surface-textured bg-[var(--card-bg)] rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-[var(--card-border)] animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-[var(--primary)]/15 text-[var(--primary)] flex items-center justify-center text-2xl mx-auto">
              🎁
            </div>

            <div className="text-center space-y-1">
              <h3 className="font-display font-bold text-lg text-[var(--text)]">
                Confirm Voucher Redemption
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                You are redeeming <strong className="text-[var(--text)]">"{selectedReward.title}"</strong>.
              </p>
            </div>

            <div className="p-3.5 bg-[var(--background-alt)] rounded-2xl border border-[var(--card-border)] text-xs sm:text-sm space-y-2 text-[var(--text-muted)]">
              <div className="flex justify-between">
                <span>Voucher Cost:</span>
                <strong className="font-mono text-[var(--text)]">{selectedReward.pointsCost.toLocaleString()} PAW PTS</strong>
              </div>
              <div className="flex justify-between">
                <span>Current Balance:</span>
                <span className="font-mono text-[var(--text)]">{currentPoints.toLocaleString()} pts</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-[var(--card-border)] font-bold text-[var(--primary)]">
                <span>Remaining Balance:</span>
                <span className="font-mono">{(currentPoints - selectedReward.pointsCost).toLocaleString()} pts</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setIsConfirmingRedeem(false)}
                className="py-3 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-[var(--text)] text-xs sm:text-sm font-bold transition cursor-pointer min-h-[44px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmRedemption}
                className="py-3 rounded-xl bg-[var(--primary)] hover:brightness-110 text-white text-xs sm:text-sm font-bold transition shadow-sm active:scale-95 cursor-pointer min-h-[44px]"
              >
                Confirm &amp; Unlock
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. VOUCHER & BARCODE PRESENTATION MODAL */}
      {viewingVoucher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="surface-textured bg-[var(--card-bg)] rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-[var(--card-border)] animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2.5 border-b border-[var(--card-border)]">
              <div className="flex items-center gap-1.5 text-emerald-500 text-xs sm:text-sm font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Verified Clinical Voucher</span>
              </div>
              <button
                type="button"
                onClick={() => setViewingVoucher(null)}
                className="p-2 rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--background-alt)] transition cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-center space-y-1">
              <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text)]">
                {viewingVoucher.title}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Present this barcode or code at clinic reception
              </p>
            </div>

            {/* Crisp Simulated Barcode (kept light paper surface for scanner contrast) */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 flex flex-col items-center justify-center space-y-2">
              <div className="flex items-center justify-center gap-[2.5px] h-12 w-48 overflow-hidden">
                {[4, 2, 5, 1, 3, 5, 2, 6, 3, 2, 5, 1, 4, 3, 6, 2, 4, 1, 5, 2, 6, 3, 2, 4, 5, 1, 3, 6, 2].map(
                  (h, i) => (
                    <div
                      key={i}
                      className="bg-slate-900 rounded-[0.5px]"
                      style={{
                        width: `${(h % 3) + 1.5}px`,
                        height: '100%',
                      }}
                    />
                  )
                )}
              </div>
              <span className="font-mono font-extrabold text-sm text-slate-900 tracking-wider">
                {viewingVoucher.code}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)] px-1">
              <span>Redeemed: {viewingVoucher.redeemedAt}</span>
              <span>Cost: {viewingVoucher.pointsSpent.toLocaleString()} pts</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => handleCopy(viewingVoucher.code)}
                className="py-3 rounded-xl bg-[var(--primary)] hover:opacity-90 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer min-h-[44px]"
              >
                {copiedCode === viewingVoucher.code ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-200" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setViewingVoucher(null)}
                className="py-3 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-[var(--text)] text-xs sm:text-sm font-bold transition cursor-pointer min-h-[44px]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
