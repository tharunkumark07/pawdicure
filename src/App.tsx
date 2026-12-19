import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Navigation, NavTab } from './components/Navigation';
import { RadialQuickCare } from './components/RadialQuickCare';
import { AddMemoryModal } from './components/AddMemoryModal';
import { EmergencyModal } from './components/EmergencyModal';
import { CloudSyncModal } from './components/CloudSyncModal';
import { AddPetModal } from './components/AddPetModal';
import { PillarDetailModal } from './components/PillarDetailModal';
import { ProfileModal } from './components/ProfileModal';
import { NotificationsModal } from './components/NotificationsModal';
import { SettingsModal } from './components/SettingsModal';
import { DynamicPetBackground } from './components/DynamicPetBackground';
import { PushNotificationBanner } from './components/PushNotificationBanner';
import { PetGuide } from './components/pet-guide/PetGuide';
import { usePetGuide } from './hooks/usePetGuide';
import { BuddyIntro } from './components/BuddyIntro';
import { PAWdiCURELoading } from './components/PAWdiCURELoading';
import { MainContentSkeleton } from './components/MainContentSkeleton';
import { safeStorage, safeSessionStorage } from './lib/safeStorage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AddPetPromptState } from './components/AddPetPromptState';

// Views
import { HomeView } from './views/HomeView';
import { FeedView } from './views/FeedView';
import { BondView } from './views/BondView';
import { BiometryView } from './views/BiometryView';

// Dedicated Full Functional Pages
import { HealthView } from './pages/HealthView';
import { NearbyCareView } from './pages/NearbyCareView';
import { RemindersView } from './pages/RemindersView';
import { EmergencyView } from './pages/EmergencyView';
import { AIAssistantView } from './pages/AIAssistantView';
import { ExploreView } from './pages/ExploreView';
import { FamilyCareView } from './pages/FamilyCareView';
import { StatsView } from './pages/StatsView';
import { RelationshipRoadmapView } from './pages/RelationshipRoadmapView';
import { RelationshipLevelsView } from './pages/RelationshipLevelsView';
import { MemoriesView } from './pages/MemoriesView';
import { RewardsView } from './pages/RewardsView';
import { StoreView } from './pages/StoreView';
import { ProductDetailsView } from './pages/ProductDetailsView';
import { CartView } from './pages/CartView';
import { WishlistView } from './pages/WishlistView';
import { PetProfileView } from './pages/PetProfileView';
import { NotificationsView } from './pages/NotificationsView';
import { SettingsView } from './pages/SettingsView';
import { ProfileView } from './pages/ProfileView';
import { OnboardingView } from './pages/OnboardingView';
import { BadgesView } from './pages/BadgesView';
import { VaccinePassportView } from './pages/VaccinePassportView';
import { RoutinesView } from './pages/RoutinesView';
import { PetQueryModal } from './components/PetQueryModal';
import { BuddyAIAssistant } from './components/BuddyAIAssistant';
import { realtimeAudio } from './lib/realtimeAudio';

import { AffinityPillar } from './types';
import { SplashAndAuth } from './components/SplashAndAuth';
import {
  X,
  Activity,
  Award,
  Utensils,
  Cpu,
  Heart,
  Gift,
  Home,
} from 'lucide-react';



const tabThemeConfig: Record<NavTab | 'home', { name: string; icon: any; gradient: string; iconColor: string; primary: string; rgb: string }> = {
  home: { name: 'Home', icon: Home, gradient: 'from-amber-500 via-orange-600 to-amber-700', iconColor: 'text-amber-600', primary: '#f59e0b', rgb: '245, 158, 11' },
  feed: { name: 'Feeding & Nutrition', icon: Utensils, gradient: 'from-amber-500 via-orange-600 to-amber-700', iconColor: 'text-orange-600', primary: '#f97316', rgb: '249, 115, 22' },
  biometry: { name: 'Biometry & Vitals', icon: Cpu, gradient: 'from-sky-500 via-blue-600 to-indigo-700', iconColor: 'text-blue-600', primary: '#0284c7', rgb: '2, 132, 199' },
  health: { name: 'Health & Stats', icon: Activity, gradient: 'from-emerald-500 via-teal-600 to-green-700', iconColor: 'text-emerald-600', primary: '#059669', rgb: '5, 150, 105' },
  bond: { name: 'Relationship & Bond', icon: Heart, gradient: 'from-rose-500 via-pink-600 to-rose-700', iconColor: 'text-rose-600', primary: '#f43f5e', rgb: '244, 63, 94' },
  rewards: { name: 'Rewards & Perks', icon: Gift, gradient: 'from-purple-500 via-violet-600 to-indigo-800', iconColor: 'text-violet-600', primary: '#7c3aed', rgb: '124, 58, 237' },
};

function AppContent() {
  const {
    householdData,
    userProfile,
    activePet,
    currentRoute,
    routeParams,
    navigate,
    isSyncing,
    isOnline,
    toasts,
    showToast,
    removeToast,
    triggerConfetti,
    setActivePetId,
    addPet,
    feedPet,
    refreshWater,
    orderFoodRefill,
    toggleTask,
    boostPillar,
    addXp,
    addMemory,
    toggleMedication,
    performDailyCheckIn,
    isPushEnabled,
    pushPermissionStatus,
    registerPushNotifications,
    triggerTestPushNotification,
    currentTheme,
    setCurrentTheme,
    isAuthenticated,
    authLoading,
    currentUser,
    onboardingCompleted,
    launchStage,
    setLaunchStage,
    isAddPetOpen,
    setIsAddPetOpen,
  } = useApp();

  const {
    isVisible,
    currentStep,
    totalSteps,
    step,
    handleNext,
    handleBack,
    handleSkip,
    restartGuide,
    characterId,
    setCharacterId,
  } = usePetGuide();

  // Pet Query & Buddy Assistant state
  const [petQueryInitial, setPetQueryInitial] = useState('');
  const [isPetQueryOpen, setIsPetQueryOpen] = useState(false);
  const [isBuddyOpen, setIsBuddyOpen] = useState(false);

  // Modals state
  const [isQuickCareOpen, setIsQuickCareOpen] = useState(false);
  const [isAddMemoryOpen, setIsAddMemoryOpen] = useState(false);
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [isCloudSyncOpen, setIsCloudSyncOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [inspectedPillar, setInspectedPillar] = useState<AffinityPillar | null>(null);
  const [transitioningTab, setTransitioningTab] = useState<NavTab | null>(null);
  const [activeTabTheme, setActiveTabTheme] = useState<NavTab | 'home'>('home');
  const [isTabSkeletonLoading, setIsTabSkeletonLoading] = useState(false);

  const tabNavTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tabCurtainTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tabSkeletonTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTabSwitchTriggeredRef = useRef(false);
  const prevAppRouteRef = useRef<string>(currentRoute);

  useEffect(() => {
    const hasRecoveredPets = Object.keys(householdData.pets || {}).length > 0;
    const isCompleted =
      onboardingCompleted ||
      hasRecoveredPets ||
      safeStorage.getItem('pawdicure_onboarding_completed') === 'true' ||
      !!currentUser?.isAnonymous;

    // Re-orchestrate flow: After AUTH or ENTRY, decide next stage
    if ((launchStage === 'AUTH' || launchStage === 'ENTRY') && isAuthenticated) {
      if (!isCompleted) {
        setLaunchStage('ONBOARDING_PET');
      } else if (isVisible) {
        setLaunchStage('TUTORIAL');
      } else {
        const hasSeenBuddy = safeStorage.getItem('hasSeenBuddyWelcome');
        if (!hasSeenBuddy && !hasRecoveredPets) {
          setLaunchStage('BUDDY_INTRO');
        } else {
          setLaunchStage('APP');
        }
      }
      return;
    }

    // Safety guard: if recovery confirms existing pets/completed onboarding while on ONBOARDING_PET, continue directly to APP
    if (launchStage === 'ONBOARDING_PET' && isAuthenticated && isCompleted) {
      setLaunchStage('APP');
      if (currentRoute === '/onboarding' || currentRoute === '/onboarding/pet' || currentRoute === '/auth') {
        navigate('/home', { replace: true });
      }
    }

    // Auto-transition to APP if tutorial is skipped or finished, or TUTORIAL if visible
    if (launchStage === 'TUTORIAL' && !isVisible) {
      setLaunchStage('APP');
    } else if (launchStage === 'APP' && isVisible) {
      setLaunchStage('TUTORIAL');
    }
  }, [launchStage, isAuthenticated, onboardingCompleted, householdData.pets, isVisible, currentUser]);

  // Fail-safe: ensure authenticated users never stay locked in AUTH or ENTRY
  useEffect(() => {
    if (isAuthenticated && (launchStage === 'AUTH' || launchStage === 'ENTRY')) {
      const fallbackTimer = setTimeout(() => {
        setLaunchStage('APP');
      }, 700);
      return () => clearTimeout(fallbackTimer);
    }
  }, [isAuthenticated, launchStage, setLaunchStage]);

  // Listen for global restart tutorial events
  useEffect(() => {
    const handleRestart = () => {
      restartGuide();
      setLaunchStage('TUTORIAL');
    };
    window.addEventListener('pawdicure_restart_tutorial', handleRestart);
    return () => window.removeEventListener('pawdicure_restart_tutorial', handleRestart);
  }, [restartGuide]);

  // Listen for open settings / pet query events
  useEffect(() => {
    const handleOpenSettings = () => setIsSettingsOpen(true);
    const handleOpenPetQuery = (e: Event) => {
      const customEvent = e as CustomEvent<{ query?: string }>;
      setPetQueryInitial(customEvent.detail?.query || '');
      setIsPetQueryOpen(true);
    };
    window.addEventListener('pawdicure-open-settings', handleOpenSettings);
    window.addEventListener('pawdicure-open-pet-query', handleOpenPetQuery);
    return () => {
      window.removeEventListener('pawdicure-open-settings', handleOpenSettings);
      window.removeEventListener('pawdicure-open-pet-query', handleOpenPetQuery);
    };
  }, []);

  // One-time login / entrance animation state
  const [showSplashAndAuth, setShowSplashAndAuth] = useState<boolean>(false);

  // Synchronize authentication view display with auth state & route
  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated || currentRoute === '/auth') {
        setShowSplashAndAuth(true);
      } else {
        setShowSplashAndAuth(false);
      }
    }
  }, [isAuthenticated, authLoading, currentRoute]);

  // Centralized Route Guard & Logout Cleanup: Ensures modals close and users redirect to /auth cleanly
  useEffect(() => {
    if (authLoading) return;

    const isCompleted =
      onboardingCompleted ||
      Object.keys(householdData.pets || {}).length > 0 ||
      safeStorage.getItem('pawdicure_onboarding_completed') === 'true' ||
      !!currentUser?.isAnonymous;

    if (!isAuthenticated || !currentUser) {
      setIsSettingsOpen(false);
      setIsProfileOpen(false);
      setIsCloudSyncOpen(false);
      setIsQuickCareOpen(false);
      setIsAddMemoryOpen(false);
      setIsEmergencyOpen(false);
      setIsPetQueryOpen(false);
      setIsBuddyOpen(false);
      setIsAddPetOpen(false);
      setTransitioningTab(null);
      setActiveTabTheme('home');

      if (launchStage !== 'ENTRY' && launchStage !== 'AUTH') {
        setLaunchStage('AUTH');
      }
      if (currentRoute !== '/auth') {
        navigate('/auth', { replace: true });
      }
    } else if (!isCompleted && launchStage !== 'ENTRY') {
      if (currentRoute !== '/onboarding' && currentRoute !== '/onboarding/pet') {
        navigate('/onboarding', { replace: true });
      }
    } else if (isAuthenticated && isCompleted) {
      if (currentRoute === '/auth' || currentRoute === '/onboarding' || currentRoute === '/onboarding/pet') {
        navigate('/home', { replace: true });
      }
    }
  }, [isAuthenticated, onboardingCompleted, householdData.pets, authLoading, currentRoute, currentUser, launchStage]);

  useEffect(() => {
    return () => {
      if (tabNavTimerRef.current) clearTimeout(tabNavTimerRef.current);
      if (tabCurtainTimerRef.current) clearTimeout(tabCurtainTimerRef.current);
      if (tabSkeletonTimerRef.current) clearTimeout(tabSkeletonTimerRef.current);
    };
  }, []);

  // Show a 1-second skeleton loader when navigating between pages inside the app
  useEffect(() => {
    const prevRoute = prevAppRouteRef.current;
    prevAppRouteRef.current = currentRoute;

    if (prevRoute === currentRoute) return;
    if (isTabSwitchTriggeredRef.current) {
      isTabSwitchTriggeredRef.current = false;
      return;
    }

    const isInsideApp =
      isAuthenticated &&
      onboardingCompleted &&
      !showSplashAndAuth &&
      launchStage === 'APP' &&
      currentRoute !== '/auth' &&
      currentRoute !== '/onboarding' &&
      prevRoute !== '/auth' &&
      prevRoute !== '/onboarding';

    if (!isInsideApp) return;

    if (tabSkeletonTimerRef.current) clearTimeout(tabSkeletonTimerRef.current);
    setIsTabSkeletonLoading(true);
    tabSkeletonTimerRef.current = setTimeout(() => {
      setIsTabSkeletonLoading(false);
      tabSkeletonTimerRef.current = null;
    }, 1000);
  }, [currentRoute, isAuthenticated, onboardingCompleted, showSplashAndAuth, launchStage]);

  const getActiveTab = (): NavTab => {
    if (currentRoute === '/feed') return 'feed';
    if (currentRoute === '/biometry' || currentRoute === '/health/biometry') return 'biometry';
    if (
      currentRoute.startsWith('/health') ||
      currentRoute === '/stats' ||
      currentRoute === '/reminders' ||
      currentRoute === '/ai-assistant'
    )
      return 'health';
    if (
      currentRoute.startsWith('/relationship') ||
      currentRoute === '/bond' ||
      currentRoute === '/memories' ||
      currentRoute === '/family'
    )
      return 'bond';
    if (
      currentRoute.startsWith('/rewards') ||
      currentRoute.startsWith('/store')
    )
      return 'rewards';
    return 'home';
  };

  const handleSelectTab = (tab: NavTab) => {
    const targetRouteMap: Record<NavTab, string> = {
      home: '/home',
      feed: '/feed',
      biometry: '/biometry',
      health: '/health',
      bond: '/relationship',
      rewards: '/rewards',
    };

    const targetRoute = targetRouteMap[tab] || '/home';
    if (currentRoute === targetRoute && !isTabSkeletonLoading) {
      setActiveTabTheme(tab);
      return;
    }

    if (tabNavTimerRef.current) clearTimeout(tabNavTimerRef.current);
    if (tabCurtainTimerRef.current) clearTimeout(tabCurtainTimerRef.current);
    if (tabSkeletonTimerRef.current) clearTimeout(tabSkeletonTimerRef.current);

    if (tab === 'home') {
      setTransitioningTab(null);
      setActiveTabTheme('home');
      isTabSwitchTriggeredRef.current = true;
      setIsTabSkeletonLoading(true);
      navigate('/home');
      tabSkeletonTimerRef.current = setTimeout(() => {
        setIsTabSkeletonLoading(false);
        tabSkeletonTimerRef.current = null;
      }, 1000);
      return;
    }

    setTransitioningTab(tab);
    setActiveTabTheme(tab);
    setIsTabSkeletonLoading(true);

    tabNavTimerRef.current = setTimeout(() => {
      isTabSwitchTriggeredRef.current = true;
      navigate(targetRoute);
      tabNavTimerRef.current = null;
    }, 650);

    tabCurtainTimerRef.current = setTimeout(() => {
      setTransitioningTab(null);
      tabCurtainTimerRef.current = null;
    }, 980);

    // Keep destination skeleton visible for a full 1 second after curtain begins revealing content
    tabSkeletonTimerRef.current = setTimeout(() => {
      setIsTabSkeletonLoading(false);
      tabSkeletonTimerRef.current = null;
    }, 2050);
  };



  // Quick Action trigger from floating dock
  const handleQuickCareAction = (
    action: 'feed' | 'walk' | 'med' | 'memory' | 'play' | 'health' | 'water' | 'reminder' | 'routine'
  ) => {
    setIsQuickCareOpen(false);
    if (action === 'feed') {
      navigate('/feed');
    } else if (action === 'walk') {
      addXp(30, 'Completed 25m energetic walk loop');
      showToast('Walk completed! (+30 XP)', 'success', '🏃');
    } else if (action === 'routine') {
      navigate('/routines');
    } else if (action === 'med') {
      const pendingMed = (householdData.medications || []).find(
        (m) => !m.takenToday
      );
      if (pendingMed) {
        toggleMedication(pendingMed.id);
      } else {
        showToast('All daily medications up to date!', 'info', '💊');
      }
    } else if (action === 'memory') {
      setIsAddMemoryOpen(true);
    } else if (action === 'play') {
      addXp(25, 'Completed 15m agility tug & fetch');
      showToast('Playtime recorded! (+25 XP)', 'success', '🎾');
    } else if (action === 'health') {
      navigate('/health');
    } else if (action === 'reminder') {
      navigate('/reminders');
    }
  };

  const handleSaveMemory = (newMemory: any) => {
    addMemory(newMemory);
    setIsAddMemoryOpen(false);
  };

  // Render view based on route
  const renderCurrentView = () => {
    const hasPets = Object.keys(householdData.pets || {}).length > 0 && activePet.id !== 'empty';

    if (!hasPets && !['/auth', '/onboarding', '/onboarding/pet', '/settings', '/profile'].includes(currentRoute)) {
      return <AddPetPromptState onOpenAddPet={() => setIsAddPetOpen(true)} />;
    }

    if (currentRoute === '/feed') {
      return (
        <FeedView
          pet={activePet}
          onFeedMeal={(g, t) => feedPet(g, t)}
          onRefreshWater={refreshWater}
          onOrderFoodRefill={orderFoodRefill}
        />
      );
    }

    if (currentRoute === '/stats') {
      return <StatsView />;
    }

    if (currentRoute === '/health/clinics') {
      return <NearbyCareView />;
    }

    if (currentRoute === '/health/passport') {
      return <VaccinePassportView />;
    }

    if (currentRoute === '/health/biometry' || currentRoute === '/biometry') {
      return <BiometryView pet={activePet} onShowToast={(msg, icon) => showToast(msg, 'success', icon)} />;
    }

    if (currentRoute.startsWith('/health')) {
      return <HealthView />;
    }

    if (currentRoute === '/reminders') {
      return <RemindersView />;
    }

    if (currentRoute === '/emergency') {
      return <EmergencyView />;
    }

    if (currentRoute === '/ai-assistant') {
      return <AIAssistantView />;
    }

    if (currentRoute === '/explore') {
      return <ExploreView />;
    }

    if (currentRoute === '/family') {
      return <FamilyCareView />;
    }

    if (currentRoute === '/relationship' || currentRoute === '/bond') {
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => navigate('/relationship')}
              className="px-3 py-1.5 rounded-xl bg-[var(--text)] text-white text-xs font-bold shrink-0"
            >
              Bond Hub
            </button>
            <button
              type="button"
              onClick={() => navigate('/relationship/roadmap')}
              className="px-3 py-1.5 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--text)] text-xs font-bold hover:bg-[var(--primary)]/5 shrink-0"
            >
              Roadmap 🗺️
            </button>
            <button
              type="button"
              onClick={() => navigate('/badges')}
              className="px-3 py-1.5 rounded-xl bg-[var(--primary)]/10 border border-[var(--primary)]/30 text-[var(--primary)] text-xs font-bold hover:bg-[var(--primary)]/20 shrink-0 flex items-center gap-1"
            >
              <Award className="w-3.5 h-3.5" />
              <span>Digital Badges 🏅</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/relationship/levels')}
              className="px-3 py-1.5 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--text)] text-xs font-bold hover:bg-[var(--primary)]/5 shrink-0"
            >
              All Tiers 🏆
            </button>
            <button
              type="button"
              onClick={() => navigate('/memories')}
              className="px-3 py-1.5 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--text)] text-xs font-bold hover:bg-[var(--primary)]/5 shrink-0"
            >
              Pet Journal 📖
            </button>
          </div>

          <BondView
            pet={activePet}
            memories={(householdData.memories || []).filter((m) => !m.petId || m.petId === activePet.id)}
            onOpenAddMemory={() => setIsAddMemoryOpen(true)}
            onInspectPillar={(pillarId) => {
              const found = (activePet.affinityPillars || []).find(
                (p) => p.id === pillarId
              );
              if (found) setInspectedPillar(found);
            }}
          />
        </div>
      );
    }

    if (currentRoute === '/relationship/roadmap') {
      return <RelationshipRoadmapView />;
    }

    if (currentRoute === '/relationship/levels') {
      return <RelationshipLevelsView />;
    }

    if (currentRoute === '/memories') {
      return <MemoriesView />;
    }

    if (currentRoute === '/rewards') {
      return <RewardsView />;
    }

    if (currentRoute === '/store') {
      return <StoreView />;
    }

    if (currentRoute.startsWith('/store/product/')) {
      const productId = currentRoute.replace('/store/product/', '');
      return <ProductDetailsView productId={productId} />;
    }

    if (currentRoute === '/store/cart') {
      return <CartView />;
    }

    if (currentRoute === '/store/wishlist') {
      return <WishlistView />;
    }

    if (currentRoute === '/pet-profile' || currentRoute.startsWith('/pets/')) {
      const routePetId = currentRoute.startsWith('/pets/') ? currentRoute.replace('/pets/', '') : null;
      return <PetProfileView routePetId={routePetId} />;
    }

    if (currentRoute === '/notifications') {
      return <NotificationsView />;
    }

    if (currentRoute === '/badges') {
      return <BadgesView />;
    }

    if (currentRoute === '/routines' || currentRoute.startsWith('/routine')) {
      return <RoutinesView />;
    }

    if (currentRoute === '/settings') {
      return <SettingsView />;
    }

    if (currentRoute === '/profile' || currentRoute === '/user-profile') {
      return <ProfileView />;
    }

    if (currentRoute === '/onboarding') {
      return <OnboardingView initialStep={1} />;
    }

    if (currentRoute === '/onboarding/pet') {
      return <OnboardingView initialStep={2} />;
    }

    if (currentRoute === '/auth') {
      return null;
    }

    // Default: HomeView
    return (
      <HomeView
        pet={activePet}
        tasks={(householdData.routineTasks || []).filter((t) => !t.petId || t.petId === activePet.id)}
        streakDays={activePet.streakDays ?? householdData.streakDays ?? 0}
        lastCheckInDate={activePet.lastCheckInDate ?? householdData.lastCheckInDate}
        onDailyCheckIn={performDailyCheckIn}
        onNavigate={(route) => {
          if (['home', 'feed', 'biometry', 'health', 'bond', 'rewards'].includes(route)) {
            handleSelectTab(route as NavTab);
          } else {
            navigate(route.startsWith('/') ? route : '/' + route);
          }
        }}
        onToggleTask={(tId) => toggleTask(tId)}
        onLogExercise={() => {
          triggerConfetti();
          addXp(30, 'Completed 20m agility loop');
          showToast('Activity logged! (+30 XP) 🏃✨', 'success', '🎉');
        }}
        memories={(householdData.memories || []).filter((m) => !m.petId || m.petId === activePet.id)}
      />
    );
  };

  if (
    (authLoading && launchStage !== 'ENTRY') ||
    (isAuthenticated && (launchStage === 'AUTH' || launchStage === 'ENTRY'))
  ) {
    return <PAWdiCURELoading fullscreen={true} route={currentRoute} />;
  }

  const showAppChrome =
    isAuthenticated &&
    onboardingCompleted &&
    !showSplashAndAuth &&
    currentRoute !== '/auth' &&
    currentRoute !== '/onboarding' &&
    currentRoute !== '/onboarding/pet';

  return (
    <div className="min-h-screen flex flex-col items-center justify-start bg-[var(--background)] text-[var(--text)] transition-colors duration-500">
      {/* Global Modals */}
      <AddPetModal
        isOpen={isAddPetOpen}
        onClose={() => setIsAddPetOpen(false)}
        onAddPet={(pet) => {
          addPet(pet);
          setIsAddPetOpen(false);
          showToast(`Welcome ${pet.name} to the family! 🐾`, 'success', '✨');
        }}
      />

      {!isAuthenticated && (
        <SplashAndAuth
          onComplete={(result) => {
            const hasRecoveredPets = Object.keys(householdData.pets || {}).length > 0;
            const isDone =
              result?.onboardingCompleted ??
              (onboardingCompleted ||
                hasRecoveredPets ||
                safeStorage.getItem('pawdicure_onboarding_completed') === 'true' ||
                !!currentUser?.isAnonymous);
            if (!isDone) {
              setLaunchStage('ONBOARDING_PET');
            } else {
              const hasSeenBuddy = safeStorage.getItem('hasSeenBuddyWelcome');
              if (!hasSeenBuddy && !hasRecoveredPets) {
                setLaunchStage('BUDDY_INTRO');
              } else {
                setLaunchStage('APP');
              }
            }
          }}
        />
      )}
      {launchStage === 'TUTORIAL' && isVisible && step && (
        <PetGuide 
          characterId={characterId}
          message={step.message}
          targetId={step.targetId}
          onNext={handleNext}
          onBack={handleBack}
          onSkip={handleSkip}
          currentStep={currentStep}
          totalSteps={totalSteps}
          onToggleCharacter={() => setCharacterId((prev) => (prev === 'dog' ? 'cat' : 'dog'))}
        />
      )}
      {launchStage === 'ONBOARDING_PET' && (
        <OnboardingView initialStep={2} />
      )}
      {launchStage === 'BUDDY_INTRO' && (
        <BuddyIntro
          userName={userProfile?.preferredName || userProfile?.displayName}
          petName={activePet.name !== 'empty' ? activePet.name : undefined}
          onComplete={() => setLaunchStage('TUTORIAL')}
        />
      )}

      {/* Cinematic Tab Transition Overlay with Smooth Slide & Single Breath Logo */}
      <AnimatePresence>
        {transitioningTab && (
          <motion.div
            key="tab-transition-curtain"
            initial={{ x: '100%' }}
            animate={{ x: '0%' }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed inset-0 z-[300] flex flex-col items-center justify-center bg-gradient-to-br ${tabThemeConfig[transitioningTab].gradient} text-white backdrop-blur-2xl will-change-transform shadow-[-20px_0_60px_rgba(0,0,0,0.25)]`}
          >
            <div className="relative flex items-center justify-center">
              {/* Rounded-square themed logo container with smooth motion-blur settle */}
              <motion.div
                initial={{ scale: 0.78, y: 14, opacity: 0, filter: 'blur(12px)' }}
                animate={{ 
                  scale: 1, 
                  y: 0, 
                  opacity: 1, 
                  filter: 'blur(0px)' 
                }}
                exit={{ scale: 1.05, y: -10, opacity: 0, filter: 'blur(8px)' }}
                transition={{ 
                  type: 'spring', 
                  stiffness: 280, 
                  damping: 26, 
                  mass: 0.8 
                }}
                className={`relative w-28 h-28 rounded-3xl bg-white ${tabThemeConfig[transitioningTab].iconColor} flex items-center justify-center shadow-[0_25px_60px_rgba(0,0,0,0.4)] ring-8 ring-white/30 will-change-transform`}
                style={{ color: tabThemeConfig[transitioningTab].primary }}
              >
                <motion.div
                  initial={{ scale: 0.94, y: 0, opacity: 0.85 }}
                  animate={{ scale: [0.96, 1.14, 1], y: [0, -4, 0], opacity: 1 }}
                  transition={{
                    scale: { duration: 0.82, times: [0, 0.45, 1], ease: 'easeInOut', delay: 0.14 },
                    y: { duration: 0.82, times: [0, 0.45, 1], ease: 'easeInOut', delay: 0.14 },
                    opacity: { duration: 0.2 },
                  }}
                >
                  {React.createElement(tabThemeConfig[transitioningTab].icon, { className: "w-14 h-14 stroke-[2.2px]" })}
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isAuthenticated && launchStage !== 'ONBOARDING_PET' && launchStage !== 'BUDDY_INTRO' && (
        <div
          id="app-mobile-shell"
          className="w-full max-w-md md:max-w-2xl lg:max-w-4xl min-h-[100dvh] bg-transparent app-shell-textured flex flex-col relative shadow-2xl border-x border-[var(--card-border)] overflow-x-clip"
          style={{
            paddingBottom: showAppChrome ? 'calc(108px + env(safe-area-inset-bottom, 0px))' : '0px',
            ...(activeTabTheme !== 'home' ? {
              '--primary': tabThemeConfig[activeTabTheme].primary,
              '--primary-rgb': tabThemeConfig[activeTabTheme].rgb,
              backgroundImage: `radial-gradient(120% 120% at 50% 0%, rgba(${tabThemeConfig[activeTabTheme].rgb}, 0.16) 0%, rgba(${tabThemeConfig[activeTabTheme].rgb}, 0.1) 50%, transparent 85%), url("data:image/svg+xml,%3Csvg viewBox=\'0 0 240 240\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'g\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.75\' numOctaves=\'2\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23g)\' opacity=\'0.025\'/%3E%3C/svg%3E")`,
            } : {}),
          }}
        >


          {/* Dynamic Route-Specific Background with Interactive Pets & Ambient Light */}
          <DynamicPetBackground route={currentRoute} />

          {/* Global Top Header */}
          {showAppChrome && (
            <div className="relative z-50">
              <Header
                pets={householdData.pets}
                activePet={activePet}
                streakDays={activePet.streakDays ?? householdData.streakDays ?? 0}
                isSyncing={isSyncing}
                isOnline={isOnline}
                userPhoto={userProfile?.photoURL || userProfile?.avatar || currentUser?.photoURL || ''}
                userName={userProfile?.preferredName || userProfile?.displayName || currentUser?.displayName || 'Pet Parent'}
                onSelectPet={(petId) => setActivePetId(petId)}
                onOpenAddPet={() => setIsAddPetOpen(true)}
                onOpenEmergency={() => navigate('/emergency')}
                onOpenSyncModal={() => setIsCloudSyncOpen(true)}
                onOpenNotifications={() => navigate('/notifications')}
                onOpenProfile={() => navigate('/profile')}
                onOpenSettings={() => setIsSettingsOpen(true)}
                onOpenPetQuery={() => setIsPetQueryOpen(true)}
                onOpenBuddy={() => setIsBuddyOpen(true)}
                isTutorialActive={isVisible}
              />
            </div>
          )}

          {/* Native Push Notification Request & Care Alert Banner */}
          {showAppChrome && (
            <div className="relative z-10">
              <PushNotificationBanner petName={activePet.name} />
            </div>
          )}

          {/* Main Content Area with 1-Second Skeleton Loading & Smooth GPU Route Transitions */}
          <main className="relative z-10 flex-1 px-3 sm:px-4 pt-6 pb-4 flex flex-col items-center justify-start w-full min-h-[520px]">
            <div className="w-full flex flex-col items-stretch">
              <AnimatePresence mode="wait" initial={false}>
                {isTabSkeletonLoading ? (
                  <motion.div
                    key={`skeleton-${currentRoute}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="w-full"
                  >
                    <MainContentSkeleton route={currentRoute} />
                  </motion.div>
                ) : (
                  <motion.div
                    key={currentRoute}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full will-change-transform"
                  >
                    {renderCurrentView()}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </main>

          {/* Persistent Bottom Navigation */}
          {showAppChrome && (
            <Navigation
              currentTab={getActiveTab()}
              onSelectTab={handleSelectTab}
              onOpenQuickCare={() => setIsQuickCareOpen(true)}
              activeTheme={activeTabTheme}
            />
          )}

          {/* Global Toast Stack */}
          <div className="fixed top-18 left-1/2 -translate-x-1/2 z-[200] flex flex-col items-center gap-1.5 pointer-events-none w-full max-w-[92%] sm:max-w-md px-2">
            <AnimatePresence>
              {toasts.map((t) => (
                <motion.div
                  key={t.id}
                  layout
                  initial={{ opacity: 0, y: -20, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -15, scale: 0.94, transition: { duration: 0.16 } }}
                  transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                  className="pointer-events-auto w-full flex justify-center"
                >
                  <div
                    className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-full text-xs font-bold shadow-[0_12px_32px_rgba(var(--primary-rgb),0.18)] border backdrop-blur-xl transition-all ${
                      t.type === 'error'
                        ? 'bg-rose-50/95 text-rose-900 border-rose-200/90 shadow-rose-950/10'
                        : t.type === 'warning'
                        ? 'bg-amber-50/95 text-amber-900 border-amber-200/90 shadow-amber-950/10'
                        : 'bg-[var(--card-bg)] text-[var(--text)] border-[var(--primary)]/30 shadow-[0_10px_30px_rgba(var(--primary-rgb),0.15)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0 ${
                        t.type === 'error'
                          ? 'bg-rose-100 text-rose-600'
                          : t.type === 'warning'
                          ? 'bg-amber-100 text-amber-600'
                          : 'bg-[var(--primary-light)] text-[var(--primary)]'
                      }`}>
                        {t.icon || '🐾'}
                      </div>
                      <span className="truncate max-w-[240px] sm:max-w-[320px] font-heading font-semibold tracking-tight">{t.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeToast(t.id)}
                      className="p-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--primary)]/10 transition shrink-0 active:scale-90 cursor-pointer"
                      aria-label="Dismiss"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Global Modals & Drawers */}
          <RadialQuickCare
            isOpen={isQuickCareOpen}
            onClose={() => setIsQuickCareOpen(false)}
            onAction={handleQuickCareAction}
          />
          
          <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            onRestartGuide={() => restartGuide()}
            onOpenSync={() => setIsCloudSyncOpen(true)}
            onOpenEmergency={() => navigate('/emergency')}
            onOpenNotifications={() => navigate('/notifications')}
            onOpenProfile={() => navigate('/pet-profile')}
            onOpenBadges={() => navigate('/badges')}
            characterId={characterId}
            currentTheme={currentTheme}
            onSelectTheme={(t) => setCurrentTheme(t)}
            isPushEnabled={isPushEnabled}
            pushPermissionStatus={pushPermissionStatus}
            onEnablePush={async () => { await registerPushNotifications(); }}
            onTestPush={async () => { await triggerTestPushNotification(); }}
            pets={householdData.pets}
            activePet={activePet}
            onSelectPet={(pId) => setActivePetId(pId)}
            onOpenAddPet={() => setIsAddPetOpen(true)}
          />
          
          <NotificationsModal
            isOpen={false}
            onClose={() => {}}
            onNavigate={(tab) => handleSelectTab(tab as NavTab)}
          />

          <PetQueryModal
            isOpen={isPetQueryOpen}
            onClose={() => setIsPetQueryOpen(false)}
            activePet={activePet}
            householdData={householdData}
            onNavigate={(route) => navigate(route)}
            initialQuery={petQueryInitial}
          />

          <BuddyAIAssistant
            isOpen={isBuddyOpen}
            onOpen={() => {
              setIsBuddyOpen(true);
            }}
            onClose={() => setIsBuddyOpen(false)}
            pet={activePet}
            onNavigate={(tab) => handleSelectTab(tab as NavTab)}
            currentTab={getActiveTab()}
          />
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <ErrorBoundary>
          <AppContent />
        </ErrorBoundary>
      </AppProvider>
    </ErrorBoundary>
  );
}
