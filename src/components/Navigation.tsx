import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Home, Utensils, Activity, Heart, Gift, PawPrint, Cpu } from 'lucide-react';
import { motion } from 'motion/react';
import { triggerHaptic } from '../lib/haptics';
import { TapButton } from './ui/TapButton';

export type NavTab = 'home' | 'feed' | 'biometry' | 'health' | 'bond' | 'rewards';

interface NavigationProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenQuickCare: () => void;
  activeTheme?: NavTab | 'home';
}

export function Navigation({
  currentTab,
  onSelectTab,
  onOpenQuickCare,
  activeTheme = 'home',
}: NavigationProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const top = window.scrollY || document.documentElement.scrollTop || 0;
      setIsScrolled(top > 20);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Hide floating dock gracefully on mobile when virtual keyboard is open
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const vv = window.visualViewport;
    const checkViewport = () => {
      if (!vv) return;
      const heightRatio = vv.height / window.innerHeight;
      setIsKeyboardOpen(heightRatio < 0.76);
    };

    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) &&
        window.matchMedia('(pointer: coarse)').matches
      ) {
        setIsKeyboardOpen(true);
      }
    };

    const handleFocusOut = () => {
      setTimeout(() => {
        const active = document.activeElement as HTMLElement | null;
        if (
          !active ||
          (active.tagName !== 'INPUT' && active.tagName !== 'TEXTAREA' && !active.isContentEditable)
        ) {
          setIsKeyboardOpen(false);
        }
      }, 120);
    };

    vv?.addEventListener('resize', checkViewport);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);

    return () => {
      vv?.removeEventListener('resize', checkViewport);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  const getThemeStyles = (theme?: NavTab | 'home') => {
    switch (theme) {
      case 'feed':
        return {
          border: 'border-orange-500/40 ring-1 ring-orange-500/20',
          careBg: 'bg-orange-500 ring-4 ring-orange-500/25 shadow-[0_10px_24px_rgba(249,115,22,0.4),0_4px_10px_rgba(249,115,22,0.2)]',
          indicator: 'bg-orange-500/18 border border-orange-500/40 shadow-[0_6px_20px_rgba(249,115,22,0.3)]',
          textActive: 'text-orange-600 dark:text-orange-400 font-bold',
        };
      case 'biometry':
        return {
          border: 'border-sky-500/40 ring-1 ring-sky-500/20',
          careBg: 'bg-sky-500 ring-4 ring-sky-500/25 shadow-[0_10px_24px_rgba(2,132,199,0.4),0_4px_10px_rgba(2,132,199,0.2)]',
          indicator: 'bg-sky-500/18 border border-sky-500/40 shadow-[0_6px_20px_rgba(2,132,199,0.3)]',
          textActive: 'text-sky-600 dark:text-sky-400 font-bold',
        };
      case 'health':
        return {
          border: 'border-emerald-500/40 ring-1 ring-emerald-500/20',
          careBg: 'bg-emerald-500 ring-4 ring-emerald-500/25 shadow-[0_10px_24px_rgba(5,150,105,0.4),0_4px_10px_rgba(5,150,105,0.2)]',
          indicator: 'bg-emerald-500/18 border border-emerald-500/40 shadow-[0_6px_20px_rgba(5,150,105,0.3)]',
          textActive: 'text-emerald-600 dark:text-emerald-400 font-bold',
        };
      case 'bond':
        return {
          border: 'border-rose-500/40 ring-1 ring-rose-500/20',
          careBg: 'bg-rose-500 ring-4 ring-rose-500/25 shadow-[0_10px_24px_rgba(244,63,94,0.4),0_4px_10px_rgba(244,63,94,0.2)]',
          indicator: 'bg-rose-500/18 border border-rose-500/40 shadow-[0_6px_20px_rgba(244,63,94,0.3)]',
          textActive: 'text-rose-600 dark:text-rose-400 font-bold',
        };
      case 'rewards':
        return {
          border: 'border-purple-500/40 ring-1 ring-purple-500/20',
          careBg: 'bg-purple-500 ring-4 ring-purple-500/25 shadow-[0_10px_24px_rgba(124,58,237,0.4),0_4px_10px_rgba(124,58,237,0.2)]',
          indicator: 'bg-purple-500/18 border border-purple-500/40 shadow-[0_6px_20px_rgba(124,58,237,0.3)]',
          textActive: 'text-purple-600 dark:text-purple-400 font-bold',
        };
      default:
        return {
          border: 'border-[var(--primary)]/25',
          careBg: 'bg-[var(--primary)] ring-4 ring-[var(--primary)]/15 shadow-[0_10px_24px_rgba(var(--primary-rgb),0.4),0_4px_10px_rgba(var(--primary-rgb),0.2)]',
          indicator: 'bg-[var(--primary)]/15 border border-[var(--primary)]/35 shadow-[0_6px_20px_rgba(var(--primary-rgb),0.2)]',
          textActive: 'text-[var(--primary)] font-bold',
        };
    }
  };

  const themeStyles = getThemeStyles(activeTheme);

  const tabs = [
    { id: 'home' as const, label: 'Home', mobileLabel: 'Home', icon: Home },
    { id: 'feed' as const, label: 'Feed', mobileLabel: 'Feed', icon: Utensils },
    { id: 'biometry' as const, label: 'Biometry', mobileLabel: 'Bio', icon: Cpu },
    { id: 'care' as const, label: 'Care', mobileLabel: 'Care', icon: null }, // Central Action
    { id: 'health' as const, label: 'Stats', mobileLabel: 'Stats', icon: Activity },
    { id: 'bond' as const, label: 'Relationship', mobileLabel: 'Bond', icon: Heart },
    { id: 'rewards' as const, label: 'Rewards', mobileLabel: 'Perks', icon: Gift },
  ];

  const navContent = (
    <div
      className="fixed inset-x-0 z-40 flex justify-center pointer-events-none px-2 sm:px-4"
      style={{ bottom: 'max(10px, calc(10px + env(safe-area-inset-bottom, 0px)))' }}
    >
      <motion.nav
        id="bottom-nav-bar"
        aria-label="Primary Navigation"
        initial={{ y: 24, opacity: 0 }}
        animate={{
          y: isKeyboardOpen ? 120 : isScrolled ? -2 : 0,
          opacity: isKeyboardOpen ? 0 : 1,
        }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className={`relative w-full max-w-md md:max-w-lg bg-[var(--card-bg)]/94 surface-textured backdrop-blur-2xl backdrop-saturate-200 border rounded-[26px] sm:rounded-[28px] h-[70px] sm:h-[78px] flex items-center px-1 sm:px-2 py-1 transition-shadow duration-300 touch-manipulation ${
          isKeyboardOpen ? 'pointer-events-none' : 'pointer-events-auto'
        } ${themeStyles.border} ${
          isScrolled
            ? 'shadow-[0_20px_48px_rgba(0,0,0,0.22)]'
            : 'shadow-[0_14px_36px_rgba(0,0,0,0.14)]'
        }`}
      >
        <div className="relative w-full h-full grid grid-cols-7 items-center justify-items-center">
          {tabs.map((tab) => {
            if (tab.id === 'care') {
              return (
                <div
                  key="center-care-action"
                  className="relative flex flex-col items-center justify-center w-full h-full min-w-0"
                >
                  {/* Elevated Central Paw Button */}
                  <TapButton
                    id="nav-tab-care"
                    scale={0.92}
                    onClick={() => {
                      triggerHaptic('medium');
                      onOpenQuickCare();
                    }}
                    aria-label="Open Care"
                    className={`absolute -top-5.5 sm:-top-7 w-12 h-12 sm:w-14 sm:h-14 rounded-full ${themeStyles.careBg} text-white flex items-center justify-center border-2 sm:border-3 border-white z-10 cursor-pointer active:scale-95 transition-transform touch-manipulation`}
                  >
                    <PawPrint
                      className="w-5.5 h-5.5 sm:w-7 sm:h-7 text-white"
                      fill="currentColor"
                    />
                  </TapButton>
                  
                  <div className="h-5 sm:h-6" />
                  <span className="text-[11px] sm:text-xs font-heading font-semibold text-[var(--text-muted)] tracking-normal mt-1.5 sm:mt-2 pointer-events-none select-none truncate max-w-full">
                    {tab.label}
                  </span>
                </div>
              );
            }

            const isActive = currentTab === tab.id;
            const Icon = tab.icon!;

            return (
              <TapButton
                id={`nav-tab-${tab.id}`}
                key={tab.id}
                scale={0.92}
                onClick={() => {
                  triggerHaptic('light');
                  onSelectTab(tab.id as NavTab);
                }}
                className="flex flex-col items-center justify-center w-full h-full min-w-0 min-h-[44px] py-1 px-0.5 relative select-none cursor-pointer group touch-manipulation"
              >
                {/* Unified iOS Glass Indicator with Shared layoutId */}
                {isActive && (
                  <motion.div
                    layoutId="unified-nav-indicator"
                    transition={{
                      type: 'spring',
                      stiffness: 350,
                      damping: 28,
                      mass: 0.7,
                    }}
                    className={`absolute inset-0.5 rounded-2xl ${themeStyles.indicator} backdrop-blur-xl backdrop-saturate-200 -z-10 pointer-events-none`}
                  />
                )}

                {/* Icon Container */}
                <div
                  className={`p-0.5 sm:p-1 flex items-center justify-center rounded-xl transition-colors duration-200 ${
                    isActive
                      ? themeStyles.textActive
                      : 'text-[var(--text-muted)] group-hover:text-[var(--text)]'
                  }`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] sm:w-5.5 sm:h-5.5 transition-transform duration-200 ${
                      isActive ? 'stroke-[2.5px] scale-105' : 'stroke-[1.9px]'
                    }`}
                  />
                </div>

                {/* Responsive Text label */}
                <span
                  className={`text-[10px] sm:text-xs whitespace-nowrap mt-0.5 leading-none tracking-tight transition-all duration-200 max-w-full truncate ${
                    isActive
                      ? themeStyles.textActive
                      : 'text-[var(--text-muted)] font-semibold group-hover:text-[var(--text)]'
                  }`}
                >
                  <span className="sm:hidden">{tab.mobileLabel}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </span>
              </TapButton>
            );
          })}
        </div>
      </motion.nav>
    </div>
  );

  if (typeof document === 'undefined') {
    return navContent;
  }

  return createPortal(navContent, document.body);
}
