import React, { useState, useEffect } from 'react';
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
import { WelcomeAnimation } from './components/WelcomeAnimation';
import { BuddyIntro } from './components/BuddyIntro';
import { PAWdiCURELoading } from './components/PAWdiCURELoading';
import { safeStorage, safeSessionStorage } from './lib/safeStorage';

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

import { AffinityPillar } from './types';
import { SplashAndAuth } from './components/SplashAndAuth';
import {
  Search,
  X,
  ArrowRight,
  Activity,
  Calendar,
  Sparkles,
  MapPin,
  Users,
  Compass,
  Award,
} from 'lucide-react';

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

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<
    Array<{ title: string; sub: string; route: string }>
  >([]);

  // Modals state
  const [isQuickCareOpen, setIsQuickCareOpen] = useState(false);
  const [isAddMemoryOpen, setIsAddMemoryOpen] = useState(false);
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [isCloudSyncOpen, setIsCloudSyncOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [inspectedPillar, setInspectedPillar] = useState<AffinityPillar | null>(null);

  useEffect(() => {
    // Re-orchestrate flow: After AUTH, decide next stage
    if (launchStage === 'AUTH' && isAuthenticated) {
      const isCompleted = onboardingCompleted || safeStorage.getItem('pawdicure_onboarding_completed') === 'true' || currentUser?.isAnonymous;
      if (!isCompleted) {
        setLaunchStage('ONBOARDING_PET');
      } else if (isVisible) {
        setLaunchStage('TUTORIAL');
      } else {
        const hasSeenBuddy = safeStorage.getItem('hasSeenBuddyWelcome');
        if (!hasSeenBuddy) {
          setLaunchStage('BUDDY_INTRO');
        } else {
          setLaunchStage('APP');
        }
      }
    }
    
    // Auto-transition to APP if tutorial is skipped or finished, or TUTORIAL if visible
    if (launchStage === 'TUTORIAL' && !isVisible) {
      setLaunchStage('APP');
    } else if (launchStage === 'APP' && isVisible) {
      setLaunchStage('TUTORIAL');
    }
  }, [launchStage, isAuthenticated, onboardingCompleted, isVisible, currentUser]);

  // Listen for global restart tutorial events
  useEffect(() => {
    const handleRestart = () => {
      restartGuide();
      setLaunchStage('TUTORIAL');
    };
    window.addEventListener('pawdicure_restart_tutorial', handleRestart);
    return () => window.removeEventListener('pawdicure_restart_tutorial', handleRestart);
  }, [restartGuide]);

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

  // Centralized Route Guard: Ensures users are routed to /auth, /onboarding, or /home correctly
  useEffect(() => {
    if (authLoading) return;

    const isCompleted = onboardingCompleted || safeStorage.getItem('pawdicure_onboarding_completed') === 'true' || currentUser?.isAnonymous;

    if (!isAuthenticated || !currentUser) {
      if (currentRoute !== '/auth') {
        navigate('/auth', { replace: true });
      }
    } else if (!isCompleted) {
      if (currentRoute !== '/onboarding') {
        navigate('/onboarding', { replace: true });
      }
    } else if (isAuthenticated && isCompleted) {
      if (currentRoute === '/auth' || currentRoute === '/onboarding') {
        navigate('/home', { replace: true });
      }
    }
  }, [isAuthenticated, onboardingCompleted, authLoading, currentRoute, currentUser]);

  // Smooth route transition without artificial skeleton delay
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
    switch (tab) {
      case 'home':
        navigate('/home');
        break;
      case 'feed':
        navigate('/feed');
        break;
      case 'biometry':
        navigate('/biometry');
        break;
      case 'health':
        navigate('/health');
        break;
      case 'bond':
        navigate('/relationship');
        break;
      case 'rewards':
        navigate('/rewards');
        break;
    }
  };

  // Search handler matching records and catalog
  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    const q = query.toLowerCase().trim();
    if (!q) {
      setSearchResults([]);
      return;
    }

    const matches: Array<{ title: string; sub: string; route: string }> = [];

    // Search in vaccine history
    (householdData.vaccinationHistory || []).forEach((v) => {
      if (v.name.toLowerCase().includes(q) || v.status.toLowerCase().includes(q)) {
        matches.push({
          title: v.name,
          sub: `Vaccine • ${v.status}`,
          route: '/health',
        });
      }
    });

    // Search in medications
    (householdData.medications || []).forEach((m) => {
      if (m.name.toLowerCase().includes(q) || m.dose.toLowerCase().includes(q)) {
        matches.push({
          title: m.name,
          sub: `Medication • ${m.dose}`,
          route: '/health',
        });
      }
    });

    // Search in reminders
    (householdData.reminders || []).forEach((r) => {
      if (r.title.toLowerCase().includes(q)) {
        matches.push({
          title: r.title,
          sub: `Reminder • ${r.time} ${r.repeat}`,
          route: '/reminders',
        });
      }
    });

    // Search in memories
    (householdData.memories || []).forEach((m) => {
      if (m.title.toLowerCase().includes(q) || m.desc.toLowerCase().includes(q)) {
        matches.push({
          title: m.title,
          sub: `Memory • ${m.date}`,
          route: '/memories',
        });
      }
    });

    // Search in store products
    if (
      q.includes('food') ||
      q.includes('salmon') ||
      q.includes('kibble') ||
      q.includes('bed') ||
      q.includes('leash') ||
      q.includes('treat') ||
      q.includes('toy')
    ) {
      matches.push({
        title: 'Pet Nutrition & Care Essentials',
        sub: 'PAWdiCURE Veterinary Store',
        route: '/store',
      });
    }

    // Search places
    if (q.includes('park') || q.includes('clinic') || q.includes('vet') || q.includes('cafe')) {
      matches.push({
        title: 'Pet-Friendly Parks & Vets',
        sub: 'Explore Local Map Directory',
        route: '/explore',
      });
    }

    setSearchResults(matches);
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
      return (
        <SplashAndAuth
          onComplete={() => {
            setShowSplashAndAuth(false);
            navigate('/home');
          }}
        />
      );
    }

    // Default: HomeView
    return (
      <HomeView
        pet={activePet}
        tasks={(householdData.routineTasks || []).filter((t) => !t.petId || t.petId === activePet.id)}
        streakDays={activePet.streakDays ?? householdData.streakDays ?? 5}
        lastCheckInDate={activePet.lastCheckInDate ?? householdData.lastCheckInDate}
        onDailyCheckIn={performDailyCheckIn}
        onNavigate={(route) => {
          if (['home', 'feed', 'health', 'bond', 'rewards', 'badges'].includes(route)) {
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

  if (authLoading) {
    return <PAWdiCURELoading fullscreen={true} route={currentRoute} />;
  }

  const showAppChrome = isAuthenticated && onboardingCompleted && !showSplashAndAuth && currentRoute !== '/auth' && currentRoute !== '/onboarding';

  return (
    <motion.div
      animate={{ 
        backgroundColor: 'var(--background)',
        color: 'var(--text)'
      }}
      transition={{ duration: 1.5, ease: "easeInOut" }}
      className="min-h-screen flex flex-col items-center justify-start"
    >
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

      {launchStage === 'ENTRY' && <WelcomeAnimation onComplete={() => setLaunchStage('AUTH')} />}
      {launchStage === 'AUTH' && (
        <SplashAndAuth onComplete={() => {
          if (!onboardingCompleted && !currentUser?.isAnonymous) {
            setLaunchStage('ONBOARDING_PET');
          } else {
            const hasSeenBuddy = safeStorage.getItem('hasSeenBuddyWelcome');
            if (!hasSeenBuddy) {
              setLaunchStage('BUDDY_INTRO');
            } else {
              setLaunchStage('APP');
            }
          }
        }} />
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

      {(launchStage === 'APP' || launchStage === 'TUTORIAL') && (
        <div
          id="app-mobile-shell"
          className="w-full max-w-md md:max-w-2xl lg:max-w-4xl min-h-screen bg-transparent flex flex-col relative shadow-2xl border-x border-[var(--card-border)] overflow-hidden"
          style={{ paddingBottom: showAppChrome ? 'calc(96px + env(safe-area-inset-bottom, 0px))' : '0px' }}
        >
          {/* Dynamic Route-Specific Background with Interactive Pets & Ambient Light */}
          <DynamicPetBackground route={currentRoute} />

          {/* Global Top Header */}
          {showAppChrome && (
            <div className="relative z-50">
              <Header
                pets={householdData.pets}
                activePet={activePet}
                streakDays={activePet.streakDays ?? householdData.streakDays ?? 5}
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

          {/* Global Interactive Search Bar */}
          {showAppChrome && (
            <div className="relative z-20 px-3 sm:px-4 pt-2 pb-1">
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--primary)] absolute left-3.5 top-3" />
                <input
                  id="global-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder={`Search ${activePet.name}'s vaccines, meds, places, store...`}
                  className="w-full pl-10 pr-9 py-2.5 bg-[var(--card-bg)] backdrop-blur-xs rounded-2xl border border-[var(--card-border)] text-xs font-medium text-[var(--text)] placeholder:text-[var(--text-muted)] opacity-80 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 shadow-2xs transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSearchResults([]);
                    }}
                    className="absolute right-3 top-3 text-[var(--text-muted)] hover:text-[var(--text)]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Live Search Results Drawer */}
              {searchResults.length > 0 && (
                <div className="mt-2 p-2 bg-[var(--card-bg)] rounded-2xl shadow-xl border border-[var(--card-border)] text-xs z-40 animate-in fade-in">
                  {searchResults.map((res, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        navigate(res.route);
                        setSearchQuery('');
                        setSearchResults([]);
                      }}
                      className="w-full p-2 rounded-xl hover:bg-[var(--primary)]/5 text-left flex items-center justify-between border-b border-[var(--primary)]/5 last:border-none transition"
                    >
                      <div>
                        <div className="font-bold text-[var(--text)]">{res.title}</div>
                        <div className="text-[10px] text-[var(--text-muted)] opacity-70">{res.sub}</div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--primary)]" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Main Content Area with Fast & Smooth GPU-Accelerated Route Transitions */}
          <main className="relative z-10 flex-1 px-3 sm:px-4 pt-6 pb-4 flex flex-col items-center justify-start w-full min-h-[520px]">
            <div className="w-full flex flex-col items-stretch">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentRoute}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                  className="w-full"
                >
                  {renderCurrentView()}
                </motion.div>
              </AnimatePresence>
            </div>
          </main>

          {/* Persistent Bottom Navigation */}
          {showAppChrome && (
            <Navigation
              currentTab={getActiveTab()}
              onSelectTab={handleSelectTab}
              onOpenQuickCare={() => setIsQuickCareOpen(true)}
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
        </div>
      )}
    </motion.div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
