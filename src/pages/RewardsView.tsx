import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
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
import { motion, AnimatePresence } from 'framer-motion';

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
  const currentPoints = userProfile?.pawPoints !== undefined ? userProfile.pawPoints : (householdData.pawPoints ?? 4820);
  const currentStreak = householdData.careStreakDays ?? householdData.streakDays ?? 12;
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
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-5 sm:p-7 shadow-xl border border-slate-800/80">
        {/* Soft Ambient Radial Accents */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-[var(--primary)]/15 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-500/10 rounded-full blur-2xl pointer-events-none -ml-16 -mb-16" />

        <div className="relative z-10 space-y-5">
          {/* Top Row: Balance Header + Clean Check-in & Streak */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1">
              {/* Clean Non-Blinking Status Header */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-800/80 border border-slate-700/60 text-[10px] font-bold text-amber-300 uppercase tracking-widest">
                <Coins className="w-3 h-3 text-amber-400" />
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
                <span className="px-2 py-0.5 rounded-lg bg-amber-400/10 border border-amber-400/20 text-[11px] font-black text-amber-300 uppercase tracking-wider">
                  PAW PTS
                </span>
              </div>

              <p className="text-xs text-slate-400 font-medium">
                Syncs with your verified Firestore veterinary passport
              </p>
            </div>

            {/* Check-In & Streak Controls */}
            <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
              <button
                type="button"
                onClick={performDailyCheckIn}
                disabled={isCheckedInToday}
                className={`px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 transition active:scale-95 shadow-sm ${
                  isCheckedInToday
                    ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30 cursor-default'
                    : 'bg-[var(--primary)] text-white hover:brightness-110 shadow-orange-500/20 cursor-pointer'
                }`}
              >
                {isCheckedInToday ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Checked In Today (+15)</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-200 shrink-0" />
                    <span>Check In (+15 Pts)</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-800/90 border border-slate-700/70">
                <Flame className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
                <span className="text-xs font-black text-amber-200">{currentStreak}d Streak</span>
              </div>
            </div>
          </div>

          {/* Metrics Overview Strip */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div className="p-3 rounded-2xl bg-slate-800/50 border border-slate-700/50 flex flex-col justify-between">
              <span className="text-slate-400 text-[10px] font-medium uppercase tracking-wider block">
                Companion
              </span>
              <span className="font-bold text-slate-100 text-xs sm:text-sm mt-0.5 truncate flex items-center gap-1">
                <span>{activePet.name}</span>
                <span className="text-amber-400 font-black text-[11px]">• Lvl {petLevel}</span>
              </span>
            </div>

            <div
              onClick={() => {
                setViewMode('point-history');
                setLedgerTab('all');
              }}
              className="p-3 rounded-2xl bg-slate-800/50 border border-slate-700/50 hover:bg-slate-800/80 transition flex flex-col justify-between cursor-pointer"
              title="Click to view full transaction ledger"
            >
              <span className="text-slate-400 text-[10px] font-medium uppercase tracking-wider block">
                Activity Flow
              </span>
              <span className="font-bold text-xs sm:text-sm mt-0.5 flex items-center gap-1.5">
                <span className="text-emerald-400 font-semibold">+{totalEarnedPoints.toLocaleString()}</span>
                <span className="text-slate-500">/</span>
                <span className="text-rose-400 font-semibold">-{totalSpentPoints.toLocaleString()}</span>
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-800/50 border border-slate-700/50 flex flex-col justify-between">
              <span className="text-slate-400 text-[10px] font-medium uppercase tracking-wider block">
                Voucher Value
              </span>
              <span className="font-bold text-emerald-400 text-xs sm:text-sm mt-0.5 truncate">
                $280+ Unlocked
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 1.5 UNLOCKED CARE ACHIEVEMENTS & VECTOR ICON BADGES */}
      <div className="bg-[var(--card-bg)] rounded-3xl p-4 sm:p-5 border border-[var(--card-border)] shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-[var(--primary)]" />
            <h3 className="font-heading font-black text-sm text-[var(--text)]">
              Unlocked Care Achievements
            </h3>
          </div>
          <span className="text-[10px] font-bold text-[var(--primary)] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--primary)]/10">
            Dynamic Vector Icons
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {/* Achievement 1: Feeding / Nutrition */}
          {(() => {
            const isUnlocked = isCheckedInToday || petLevel >= 1;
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
      <div className="p-1 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center relative">
        <button
          type="button"
          onClick={() => setViewMode('catalog')}
          className={`relative flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer z-10 ${
            viewMode === 'catalog' ? 'text-slate-900 font-black' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {viewMode === 'catalog' && (
            <motion.div
              layoutId="mainNavIndicator"
              className="absolute inset-0 bg-slate-100 rounded-xl shadow-2xs border border-slate-200/60"
              transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            />
          )}
          <span className="relative z-10 flex items-center gap-1.5">
            <Gift className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span>Perks Catalog</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-200/70 text-[10px] text-slate-700">
              {rewards.length}
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => setViewMode('my-vouchers')}
          className={`relative flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer z-10 ${
            viewMode === 'my-vouchers' ? 'text-slate-900 font-black' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {viewMode === 'my-vouchers' && (
            <motion.div
              layoutId="mainNavIndicator"
              className="absolute inset-0 bg-slate-100 rounded-xl shadow-2xs border border-slate-200/60"
              transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            />
          )}
          <span className="relative z-10 flex items-center gap-1.5">
            <Ticket className="w-3.5 h-3.5 text-amber-600" />
            <span>My Vouchers</span>
            {redeemedList.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-100 text-[10px] text-amber-900 font-black">
                {redeemedList.length}
              </span>
            )}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setViewMode('point-history')}
          className={`relative flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer z-10 ${
            viewMode === 'point-history' ? 'text-slate-900 font-black' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {viewMode === 'point-history' && (
            <motion.div
              layoutId="mainNavIndicator"
              className="absolute inset-0 bg-slate-100 rounded-xl shadow-2xs border border-slate-200/60"
              transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            />
          )}
          <span className="relative z-10 flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-slate-700" />
            <span>Ledger</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-200/70 text-[10px] text-slate-700">
              {transactions.length}
            </span>
          </span>
        </button>
      </div>

      {/* 3. PERKS CATALOG VIEW */}
      {viewMode === 'catalog' && (
        <div className="space-y-4">
          {/* Search & Category Filter */}
          <div className="space-y-2.5">
            {/* Search Input */}
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={rewardSearchQuery}
                onChange={(e) => setRewardSearchQuery(e.target.value)}
                placeholder="Search clinical perks, dental care, DNA tests, vaccines..."
                className="w-full pl-9 pr-9 py-2.5 text-xs rounded-2xl bg-white border border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition shadow-2xs"
              />
              {rewardSearchQuery && (
                <button
                  type="button"
                  onClick={() => setRewardSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Smooth Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {categoryTabs.map((cat) => {
                const Icon = cat.icon;
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id as CategoryFilter)}
                    className={`relative px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'text-white'
                        : 'bg-white border border-slate-200/90 text-slate-600 hover:bg-slate-50 hover:text-slate-900 shadow-2xs'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeCategoryPill"
                        className="absolute inset-0 bg-slate-900 rounded-full shadow-xs"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-300' : 'text-slate-500'}`} />
                      <span>{cat.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reward Cards Grid / List */}
          {filteredRewards.length === 0 ? (
            <div className="p-10 text-center bg-white rounded-3xl border border-slate-200/90 shadow-2xs space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-2xl">
                🔍
              </div>
              <h4 className="font-heading font-bold text-sm text-slate-900">
                No matching veterinary perks found
              </h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Try clearing your search or switching to another category tab.
              </p>
              <button
                type="button"
                onClick={() => {
                  setRewardSearchQuery('');
                  setActiveCategory('all');
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-xs hover:bg-black transition cursor-pointer"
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

                // Check if user already holds this voucher
                const alreadyRedeemed = redeemedList.find((r) => r.rewardId === reward.id);

                return (
                  <motion.div
                    key={reward.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`group bg-white rounded-3xl p-4 sm:p-5 border transition-all duration-200 shadow-2xs space-y-3.5 ${
                      isLocked
                        ? 'border-slate-200/70 bg-slate-50/50'
                        : canAfford
                        ? 'border-slate-200/90 hover:border-amber-400/80 hover:shadow-md'
                        : 'border-slate-200/90 hover:border-slate-300 hover:shadow-xs'
                    }`}
                  >
                    {/* Card Header & Thumbnail */}
                    <div className="flex items-start gap-3.5">
                      {/* Thumbnail Container */}
                      <div className="relative w-20 h-20 rounded-2xl overflow-hidden shrink-0 border border-slate-200/80 bg-slate-100">
                        {reward.image ? (
                          <img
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
                          <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200/80 text-amber-800">
                            {reward.retailValue || 'Exclusive Perk'}
                          </span>

                          {isLocked ? (
                            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                              <Lock className="w-3 h-3 text-slate-400" />
                              <span>Requires Lvl {reqLevel}</span>
                            </span>
                          ) : canAfford ? (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-md flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Ready to Redeem</span>
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                              {pointsProgress}% Unlocked
                            </span>
                          )}
                        </div>

                        <h4
                          onClick={() => setSelectedReward(reward)}
                          className="font-heading font-bold text-sm sm:text-base text-slate-900 mt-1 cursor-pointer hover:text-[var(--primary)] transition line-clamp-1"
                        >
                          {reward.title}
                        </h4>

                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">
                          {reward.description}
                        </p>

                        {reward.partnerName && (
                          <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1">
                            <Building2 className="w-3 h-3" />
                            <span>Partner: <strong>{reward.partnerName}</strong></span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Progress Bar for Locked / Affordable States */}
                    {!canAfford && !isLocked && (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                          <span>Progress to unlock</span>
                          <span className="text-slate-700">
                            {pointsNeeded.toLocaleString()} pts to go ({pointsProgress}%)
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[var(--primary)] rounded-full transition-all duration-500"
                            style={{ width: `${pointsProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Bottom Action Footer */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-medium uppercase tracking-wider">
                          Voucher Cost
                        </span>
                        <span className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-1 font-heading">
                          <span>{reward.pointsCost.toLocaleString()}</span>
                          <span className="text-[11px] text-[var(--primary)] font-bold">PAW PTS</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedReward(reward)}
                          className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                          title="View clinical terms & conditions"
                        >
                          <Info className="w-4 h-4" />
                        </button>

                        {isLocked ? (
                          <button
                            type="button"
                            disabled
                            className="px-4 py-2 rounded-2xl bg-slate-100 text-slate-400 text-xs font-bold flex items-center gap-1.5 cursor-not-allowed"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            <span>Requires Lvl {reqLevel}</span>
                          </button>
                        ) : canAfford ? (
                          <button
                            type="button"
                            onClick={() => handleRedeemClick(reward)}
                            className="px-4 py-2 rounded-2xl bg-[var(--primary)] hover:brightness-110 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm shadow-orange-500/20 active:scale-95 transition cursor-pointer"
                          >
                            <Gift className="w-3.5 h-3.5" />
                            <span>Redeem Voucher</span>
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
                            className="px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                          >
                            <span>{pointsNeeded.toLocaleString()} pts to go</span>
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
            <h3 className="font-heading font-bold text-xs text-slate-500 uppercase tracking-wider">
              Active Redeemed Vouchers ({redeemedList.length})
            </h3>
            <button
              type="button"
              onClick={() => setViewMode('catalog')}
              className="text-xs text-[var(--primary)] font-bold hover:underline cursor-pointer flex items-center gap-1"
            >
              <span>Explore More Perks</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {redeemedList.length === 0 ? (
            <div className="p-10 text-center bg-white rounded-3xl border border-slate-200/90 shadow-2xs space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-2xl">
                🎫
              </div>
              <h4 className="font-heading font-bold text-sm text-slate-900">
                No Active Vouchers Yet
              </h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Complete daily care rituals, log walks, and maintain check-in streaks to redeem dental scaling, DNA profiling, and spa treatments.
              </p>
              <button
                type="button"
                onClick={() => setViewMode('catalog')}
                className="px-4 py-2 rounded-2xl bg-[var(--primary)] text-white text-xs font-bold shadow-sm hover:brightness-110 transition cursor-pointer"
              >
                Browse Perks Catalog
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {redeemedList.map((voucher) => (
                <div
                  key={voucher.id}
                  className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/90 shadow-2xs space-y-3.5 hover:border-amber-300 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[10px] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Verified Voucher</span>
                        </span>
                        <span className="text-[10px] text-slate-400 font-semibold">
                          Redeemed {voucher.redeemedAt}
                        </span>
                      </div>
                      <h4 className="font-heading font-bold text-sm sm:text-base text-slate-900">
                        {voucher.title}
                      </h4>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono font-bold text-xs sm:text-sm text-slate-800 bg-slate-100 px-3 py-1 rounded-xl border border-slate-200">
                        {voucher.code}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500">
                      Cost: <strong className="text-slate-800">{voucher.pointsSpent.toLocaleString()} PAW PTS</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setViewingVoucher(voucher)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
                    >
                      <Ticket className="w-3.5 h-3.5 text-amber-300" />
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
          <div className="p-4 sm:p-5 bg-white rounded-3xl border border-slate-200/90 shadow-2xs space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-black">
                  <Coins className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-heading font-black text-sm sm:text-base text-slate-900">
                    Activity &amp; Points Ledger
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Categorized transactions with real-time Firestore persistence
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRefreshTransactions}
                disabled={isLoadingTxs}
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-xs font-bold text-white flex items-center gap-1.5 transition cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-amber-300 ${isLoadingTxs ? 'animate-spin' : ''}`} />
                <span>{isLoadingTxs ? 'Syncing...' : 'Sync'}</span>
              </button>
            </div>

            {/* Interactive Categorization Tabs (All, Earnings, Redemptions) */}
            <div className="p-1 bg-slate-100 rounded-2xl flex items-center relative">
              <button
                type="button"
                onClick={() => setLedgerTab('all')}
                className={`relative flex-1 py-2 px-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer z-10 ${
                  ledgerTab === 'all' ? 'text-slate-900 font-black' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {ledgerTab === 'all' && (
                  <motion.div
                    layoutId="ledgerTabIndicator"
                    className="absolute inset-0 bg-white rounded-xl shadow-2xs border border-slate-200/60"
                    transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-slate-500" />
                  <span>All ({transactions.length})</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setLedgerTab('earnings')}
                className={`relative flex-1 py-2 px-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer z-10 ${
                  ledgerTab === 'earnings' ? 'text-emerald-900 font-black' : 'text-slate-600 hover:text-emerald-700'
                }`}
              >
                {ledgerTab === 'earnings' && (
                  <motion.div
                    layoutId="ledgerTabIndicator"
                    className="absolute inset-0 bg-white rounded-xl shadow-2xs border border-emerald-200/60"
                    transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5]" />
                  <span>Earnings (+{totalEarnedPoints.toLocaleString()})</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setLedgerTab('redemptions')}
                className={`relative flex-1 py-2 px-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer z-10 ${
                  ledgerTab === 'redemptions' ? 'text-rose-900 font-black' : 'text-slate-600 hover:text-rose-700'
                }`}
              >
                {ledgerTab === 'redemptions' && (
                  <motion.div
                    layoutId="ledgerTabIndicator"
                    className="absolute inset-0 bg-white rounded-xl shadow-2xs border border-rose-200/60"
                    transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <ArrowDownLeft className="w-3.5 h-3.5 text-rose-600 stroke-[2.5]" />
                  <span>Redemptions (-{totalSpentPoints.toLocaleString()})</span>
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
                  className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/70 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 block">
                        Total Points Earned
                      </span>
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span className="text-2xl font-extrabold text-emerald-800 font-heading">
                          +{totalEarnedPoints.toLocaleString()} pts
                        </span>
                        <span className="text-xs text-emerald-700 font-semibold">
                          from {earningsTransactions.length} activities
                        </span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                      ⚡ Active Growth
                    </span>
                  </div>

                  {earningsBreakdown.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {earningsBreakdown.map((item, idx) => (
                        <div
                          key={idx}
                          className="px-2.5 py-1 rounded-xl bg-white border border-emerald-200/70 text-[11px] font-bold text-slate-800 flex items-center gap-1 shadow-2xs"
                        >
                          <span>{item.icon}</span>
                          <span>{item.label}:</span>
                          <span className="text-emerald-700 font-black">+{item.points}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Quick Simulation Buttons */}
                  <div className="pt-2 border-t border-emerald-200/50 space-y-1.5">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                      Quick Care Points Simulator (Real-Time Counter):
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        disabled={isTestingEarn}
                        onClick={() => handleSimulateCareBonus('WALK', 30, `Logged 30m brisk walk with ${activePet.name}`)}
                        className="p-2 rounded-xl bg-white border border-emerald-200 hover:border-emerald-400 text-slate-800 text-[11px] font-bold flex items-center justify-center gap-1 shadow-2xs hover:bg-emerald-50 transition cursor-pointer active:scale-95"
                      >
                        <span>🦮 +30 Walk</span>
                      </button>
                      <button
                        type="button"
                        disabled={isTestingEarn}
                        onClick={() => handleSimulateCareBonus('GROOMING', 25, `Paw & coat grooming for ${activePet.name}`)}
                        className="p-2 rounded-xl bg-white border border-pink-200 hover:border-pink-400 text-slate-800 text-[11px] font-bold flex items-center justify-center gap-1 shadow-2xs hover:bg-pink-50 transition cursor-pointer active:scale-95"
                      >
                        <span>✂️ +25 Groom</span>
                      </button>
                      <button
                        type="button"
                        disabled={isTestingEarn}
                        onClick={() => handleSimulateCareBonus('HEALTH_CHECK', 40, `Clinical vitals check for ${activePet.name}`)}
                        className="p-2 rounded-xl bg-white border border-amber-200 hover:border-amber-400 text-slate-800 text-[11px] font-bold flex items-center justify-center gap-1 shadow-2xs hover:bg-amber-50 transition cursor-pointer active:scale-95"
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
                  className="p-4 rounded-2xl bg-rose-50/60 border border-rose-200/70 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-rose-800 block">
                        Total Points Redeemed
                      </span>
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span className="text-2xl font-extrabold text-rose-800 font-heading">
                          -{totalSpentPoints.toLocaleString()} pts
                        </span>
                        <span className="text-xs text-rose-700 font-semibold">
                          for {redemptionsTransactions.length} vouchers
                        </span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 text-[10px] font-black">
                      🎫 Perks Claimed
                    </span>
                  </div>

                  <div className="pt-2 border-t border-rose-200/50 flex items-center justify-between">
                    <span className="text-[11px] text-slate-600">
                      Want to redeem more clinical perks?
                    </span>
                    <button
                      type="button"
                      onClick={() => setViewMode('catalog')}
                      className="px-3 py-1.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold hover:brightness-110 shadow-2xs transition flex items-center gap-1 cursor-pointer"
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
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <BarChart3 className="w-4 h-4 text-[var(--primary)]" />
                      <span>Ledger Balance Distribution</span>
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {transactions.length} Records
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden flex">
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
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                      <span className="text-emerald-700">+{totalEarnedPoints.toLocaleString()} Earned</span>
                      <span className="text-rose-700">-{totalSpentPoints.toLocaleString()} Redeemed</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Search Input */}
            <div className="relative w-full">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={txSearchQuery}
                onChange={(e) => setTxSearchQuery(e.target.value)}
                placeholder="Search transactions by title, code, or source..."
                className="w-full pl-8 pr-8 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:bg-white transition"
              />
              {txSearchQuery && (
                <button
                  type="button"
                  onClick={() => setTxSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Transaction Items */}
          <div className="space-y-2.5">
            {displayedTransactions.length === 0 ? (
              <div className="p-10 text-center bg-white rounded-3xl border border-slate-200/90 space-y-3 shadow-2xs">
                <div
                  className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center text-2xl ${
                    ledgerTab === 'earnings'
                      ? 'bg-emerald-50 text-emerald-600'
                      : ledgerTab === 'redemptions'
                      ? 'bg-rose-50 text-rose-600'
                      : 'bg-amber-50 text-amber-600'
                  }`}
                >
                  {ledgerTab === 'earnings' ? '📈' : ledgerTab === 'redemptions' ? '🎫' : '🪙'}
                </div>

                <h4 className="font-heading font-bold text-sm text-slate-900">
                  {txSearchQuery
                    ? 'No matching transactions'
                    : ledgerTab === 'earnings'
                    ? 'No earnings recorded yet'
                    : ledgerTab === 'redemptions'
                    ? 'No redemptions yet'
                    : 'No transactions recorded'}
                </h4>

                <p className="text-xs text-slate-500 max-w-xs mx-auto">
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
                      className={`p-3.5 sm:p-4 rounded-3xl bg-white border transition shadow-2xs flex items-center justify-between gap-3 ${
                        isEarn
                          ? 'border-slate-200/90 hover:border-emerald-300'
                          : 'border-slate-200/90 hover:border-rose-300'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg font-bold shrink-0 border ${
                            isEarn
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                              : 'bg-rose-50 text-rose-700 border-rose-200/70'
                          }`}
                        >
                          {sourceDetails.icon}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${sourceDetails.badgeBg}`}
                            >
                              {sourceDetails.label}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium">
                              {formattedDate} • {formattedTime}
                            </span>
                          </div>

                          <h4 className="text-xs font-bold text-slate-900 mt-1 truncate">
                            {tx.description || `${tx.source} Activity`}
                          </h4>

                          <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono text-slate-400">
                              ID: {tx.transactionId.slice(-8)}
                            </span>
                            {!isEarn && (
                              <button
                                type="button"
                                onClick={() => handleViewTransactionVoucher(tx)}
                                className="text-[10px] font-bold text-[var(--primary)] hover:underline ml-1 cursor-pointer flex items-center gap-0.5"
                              >
                                <Ticket className="w-3 h-3" />
                                <span>Show Barcode</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`text-sm sm:text-base font-black block font-heading ${
                            isEarn ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {isEarn ? `+${tx.points}` : tx.points} pts
                        </span>
                        <span className="text-[10px] text-slate-400 block font-medium mt-0.5">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-orange-100 text-[var(--primary)] flex items-center justify-center text-xl mx-auto">
              🎁
            </div>

            <div className="text-center space-y-1">
              <h3 className="font-heading font-black text-base text-slate-900">
                Confirm Voucher Redemption
              </h3>
              <p className="text-xs text-slate-600">
                You are redeeming <strong>"{selectedReward.title}"</strong>.
              </p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 text-xs space-y-2 text-slate-600">
              <div className="flex justify-between">
                <span>Voucher Cost:</span>
                <strong className="text-slate-900">{selectedReward.pointsCost.toLocaleString()} PAW PTS</strong>
              </div>
              <div className="flex justify-between">
                <span>Current Balance:</span>
                <span className="text-slate-900">{currentPoints.toLocaleString()} pts</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-slate-200/70 font-bold text-[var(--primary)]">
                <span>Remaining Balance:</span>
                <span>{(currentPoints - selectedReward.pointsCost).toLocaleString()} pts</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsConfirmingRedeem(false)}
                className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmRedemption}
                className="py-2.5 rounded-xl bg-[var(--primary)] hover:brightness-110 text-white text-xs font-bold transition shadow-sm active:scale-95 cursor-pointer"
              >
                Confirm &amp; Unlock
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. VOUCHER & BARCODE PRESENTATION MODAL */}
      {viewingVoucher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-1.5 text-emerald-700 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Verified Clinical Voucher</span>
              </div>
              <button
                type="button"
                onClick={() => setViewingVoucher(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-center space-y-1">
              <h3 className="font-heading font-bold text-sm text-slate-900">
                {viewingVoucher.title}
              </h3>
              <p className="text-[11px] text-slate-500">
                Present this barcode or alphanumeric voucher at clinic reception
              </p>
            </div>

            {/* Crisp Simulated Barcode */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col items-center justify-center space-y-2">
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
              <span className="font-mono font-extrabold text-sm text-slate-800 tracking-wider">
                {viewingVoucher.code}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <span>Redeemed: {viewingVoucher.redeemedAt}</span>
              <span>Cost: {viewingVoucher.pointsSpent.toLocaleString()} pts</span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleCopy(viewingVoucher.code)}
                className="py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer"
              >
                {copiedCode === viewingVoucher.code ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setViewingVoucher(null)}
                className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition cursor-pointer"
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
