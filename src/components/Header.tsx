import { useState, useRef, useEffect } from 'react';
import { PawLogo } from './PawLogo';
import { Pet } from '../types';
import {
  Flame,
  Settings,
  User,
  ChevronDown,
  Plus,
  Check,
  PawPrint,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BlurImage } from './ui/BlurImage';

interface HeaderProps {
  pets?: Record<string, Pet>;
  activePet?: Pet;
  streakDays: number;
  isSyncing: boolean;
  isOnline: boolean;
  userPhoto?: string;
  userName?: string;
  onSelectPet?: (petId: string) => void;
  onOpenAddPet?: () => void;
  onOpenEmergency?: () => void;
  onOpenSyncModal?: () => void;
  onOpenNotifications?: () => void;
  onOpenProfile?: () => void;
  onOpenSettings?: () => void;
  onOpenPetQuery?: () => void;
  onOpenBuddy?: () => void;
  isTutorialActive?: boolean;
}

const getSpeciesEmoji = (species?: string) => {
  if (!species) return '🐾';
  const s = species.toLowerCase();
  if (s.includes('cat')) return '🐱';
  if (s.includes('dog')) return '🐶';
  if (s.includes('rabbit') || s.includes('bunny')) return '🐰';
  if (s.includes('bird') || s.includes('parrot')) return '🦜';
  if (s.includes('hamster') || s.includes('guinea')) return '🐹';
  if (s.includes('fish')) return '🐠';
  return '🐾';
};

export function Header({
  pets = {},
  activePet,
  streakDays,
  userPhoto,
  userName = 'Pet Parent',
  onSelectPet,
  onOpenAddPet,
  onOpenProfile,
  onOpenSettings,
  onOpenPetQuery,
  onOpenBuddy,
  isTutorialActive = false,
}: HeaderProps) {
  const [isPetDropdownOpen, setIsPetDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const petList = Object.values(pets || {}).filter(
    (p): p is Pet => Boolean(p && p.id && p.id !== 'empty')
  );

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsPetDropdownOpen(false);
      }
    }
    if (isPetDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isPetDropdownOpen]);

  // Close on Escape
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setIsPetDropdownOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const hasMultiplePets = petList.length > 1;

  return (
    <header
      className={`sticky top-0 z-40 w-full bg-[var(--background)]/90 backdrop-blur-md border-b border-[var(--card-border)] shadow-[0_1px_8px_rgba(var(--primary-rgb),0.04)] transition-all duration-300 ${
        isTutorialActive ? 'opacity-35 brightness-75 pointer-events-none' : ''
      }`}
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      <div className="h-16 px-3 sm:px-4 w-full max-w-md md:max-w-2xl lg:max-w-4xl mx-auto flex items-center justify-between gap-2 relative">
        {/* Left: Brand name & Logo */}
        <div className="flex items-center space-x-2 min-w-0">
          <div className="cursor-pointer flex items-center shrink-0">
            <PawLogo className="w-10 h-10 sm:w-11 sm:h-11 text-[var(--primary)]" />
          </div>
          <span className="hidden xs:inline font-display font-bold text-base sm:text-lg tracking-tight text-[var(--primary)] shrink-0">
            PAWdiCURE
          </span>
        </div>

        {/* Center: Pet Switcher Pill Dropdown */}
        {activePet && activePet.id !== 'empty' && (
          <div className="relative" ref={dropdownRef}>
            <button
              id="header-pet-switcher-btn"
              type="button"
              onClick={() => setIsPetDropdownOpen((prev) => !prev)}
              className="flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-full bg-[var(--primary)]/10 hover:bg-[var(--primary)]/20 border border-[var(--primary)]/30 text-[var(--text)] transition-all cursor-pointer shadow-2xs group max-w-[155px] sm:max-w-[200px]"
              title="Switch pet companion"
              aria-expanded={isPetDropdownOpen}
            >
              <span className="text-base sm:text-lg leading-none shrink-0 group-hover:scale-110 transition-transform">
                {getSpeciesEmoji(activePet.species)}
              </span>
              <span className="font-heading font-semibold text-sm text-[var(--primary)] truncate">
                {activePet.name}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[var(--primary)] shrink-0 transition-transform duration-200 ${
                  isPetDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {isPetDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-64 sm:w-72 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl shadow-xl p-2 z-50 overflow-hidden"
                >
                  <div className="flex items-center justify-between px-2.5 py-1.5 border-b border-[var(--card-border)] mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <PawPrint className="w-3.5 h-3.5 text-[var(--primary)]" />
                      <span className="font-heading font-semibold text-xs text-[var(--text-muted)]">
                        Switch Pet Companion
                      </span>
                    </div>
                    <span className="pet-badge tabular-nums px-2 py-0.5 rounded-full bg-[var(--primary)]/10 text-[var(--primary)]">
                      {petList.length} {petList.length === 1 ? 'Pet' : 'Pets'}
                    </span>
                  </div>

                  {/* List of Pets */}
                  <div className="space-y-1 max-h-56 overflow-y-auto no-scrollbar">
                    {petList.map((p) => {
                      const isSelected = p.id === activePet.id;
                      return (
                        <button
                          key={`switch-pet-header-${p.id}`}
                          type="button"
                          onClick={() => {
                            if (onSelectPet) onSelectPet(p.id);
                            setIsPetDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between p-2 rounded-xl transition text-left cursor-pointer group ${
                            isSelected
                              ? 'bg-[var(--primary)] text-white shadow-xs font-bold'
                              : 'hover:bg-[var(--primary)]/10 text-[var(--text)]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-base shrink-0 ${
                                isSelected
                                  ? 'bg-white/20'
                                  : 'bg-[var(--primary)]/10'
                              }`}
                            >
                              {getSpeciesEmoji(p.species)}
                            </div>
                            <div className="min-w-0 truncate">
                              <div className="font-heading font-semibold text-sm truncate">
                                {p.name}
                              </div>
                              <div
                                className={`font-sans text-xs truncate ${
                                  isSelected
                                    ? 'text-white/85'
                                    : 'text-[var(--text-muted)]'
                                }`}
                              >
                                {p.species || 'Pet'} · {p.breed || 'Companion'}
                              </div>
                            </div>
                          </div>

                          {isSelected ? (
                            <div className="w-5 h-5 rounded-full bg-white/25 flex items-center justify-center shrink-0">
                              <Check className="w-3 h-3 text-white stroke-[3]" />
                            </div>
                          ) : (
                            <span className="font-heading font-semibold text-xs text-[var(--primary)] opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                              Switch
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Add New Pet Button */}
                  <div className="pt-1.5 mt-1.5 border-t border-[var(--card-border)]">
                    <button
                      type="button"
                      onClick={() => {
                        setIsPetDropdownOpen(false);
                        if (onOpenAddPet) onOpenAddPet();
                      }}
                      className="w-full flex items-center justify-center gap-1.5 p-2 rounded-xl bg-[var(--primary)]/10 hover:bg-[var(--primary)]/20 text-[var(--primary)] font-heading font-semibold text-xs sm:text-sm transition cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add New Companion</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Right: Streak, User Avatar & Settings */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Buddy AI Assistant Launcher button */}
          {onOpenBuddy && (
            <button
              id="header-buddy-ai-btn"
              type="button"
              onClick={onOpenBuddy}
              className="flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-full bg-[var(--primary)]/10 hover:bg-[var(--primary)]/20 border border-[var(--primary)]/30 text-[var(--primary)] font-heading text-xs sm:text-sm font-semibold transition cursor-pointer"
              title="Open Buddy AI Assistant"
            >
              <PawPrint className="w-4 h-4" fill="currentColor" />
              <span>Buddy</span>
            </button>
          )}

          {/* Pet Knowledge & Query Center button */}
          {onOpenPetQuery && (
            <button
              id="header-pet-query-btn"
              type="button"
              onClick={onOpenPetQuery}
              className="hidden sm:flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-full bg-[var(--primary)]/10 hover:bg-[var(--primary)]/20 border border-[var(--primary)]/25 text-[var(--primary)] font-heading text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-2xs hover:scale-[1.02] active:scale-[0.98]"
              title="Open Pet Knowledge & Clinical Query Hub"
            >
              <span>🐾 Pet Info</span>
            </button>
          )}

          {/* Streak badge */}
          <div
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[var(--primary)]/10 border border-[var(--primary)]/20 text-[var(--primary)] text-xs sm:text-sm font-heading font-semibold tabular-nums shadow-[0_2px_8px_-2px_rgba(var(--primary-rgb),0.1)]"
            title="Active daily care streak"
          >
            <Flame className="w-4 h-4 text-[var(--primary)] fill-[var(--primary)]/50" />
            <span>{streakDays}d</span>
          </div>

          {/* Profile Avatar Tab Shortcut */}
          <button
            id="header-profile-btn"
            type="button"
            onClick={onOpenProfile}
            className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-2xl overflow-hidden ring-2 ring-[var(--primary)]/30 hover:ring-[var(--primary)] transition-all cursor-pointer shadow-2xs group flex items-center justify-center bg-[var(--primary)]/10"
            title={`View Profile (${userName})`}
          >
            {userPhoto ? (
              <BlurImage
                src={userPhoto}
                alt={userName}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            ) : (
              <User className="w-4.5 h-4.5 text-[var(--primary)]" />
            )}
          </button>

          {/* Settings button */}
          <button
            id="header-settings-btn"
            type="button"
            onClick={onOpenSettings}
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-2xl bg-[var(--primary)]/10 hover:bg-[var(--primary)]/20 border border-[var(--primary)]/20 text-[var(--primary)] transition-all cursor-pointer shadow-2xs"
            title="App Settings & Guide"
          >
            <Settings className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
