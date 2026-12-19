import React, { useState, useEffect } from 'react';
import { Settings, Play, Cloud, Bell, ShieldAlert, User, X, Sparkles, Palette, Check, PlusCircle, Vibrate, Trash2, AlertTriangle, Award, LogOut, LogIn, UserCheck, Mail, Lock, ShieldCheck, CloudRain, Sunrise, Sun, Sunset, Moon, Database, Server, RefreshCw, Download, Archive } from 'lucide-react';


import { Pet } from '../types';
import { useApp } from '../context/AppContext';
import { MobileBottomSheet } from './ui/MobileBottomSheet';
import { DeletePetModal } from './DeletePetModal';
import { LogoutConfirmModal } from './LogoutConfirmModal';
import { safeStorage } from '../lib/safeStorage';
import { authFetch } from '../lib/firebase';
import { useAtmosphere } from '../hooks/useAtmosphere';
import { atmosphereService, AtmosphereMode } from '../lib/atmosphereService';
import { BlurImage } from './ui/BlurImage';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRestartGuide: () => void;
  onOpenSync: () => void;
  onOpenEmergency: () => void;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
  onOpenBadges: () => void;
  characterId: string;
  currentTheme: string;
  onSelectTheme: (themeId: string) => void;
  isPushEnabled: boolean;
  pushPermissionStatus: string;
  onEnablePush: () => Promise<void>;
  onTestPush: () => Promise<void>;
  pets: Record<string, Pet>;
  activePet: Pet;
  onSelectPet: (petId: string) => void;
  onOpenAddPet: () => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  onRestartGuide,
  onOpenSync,
  onOpenEmergency,
  onOpenNotifications,
  onOpenProfile,
  onOpenBadges,
  characterId,
  currentTheme,
  onSelectTheme,
  isPushEnabled,
  pushPermissionStatus,
  onEnablePush,
  onTestPush,
  pets,
  activePet,
  onSelectPet,
  onOpenAddPet,
}: SettingsModalProps) {
  const {
    deletePet,
    householdData,
    currentUser,
    isAuthenticated,
    loginUserWithFirebase,
    loginUserWithGoogle,
    signupUserWithFirebase,
    logoutUserWithFirebase,
    showToast,
  } = useApp();
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [petToDelete, setPetToDelete] = useState<Pet | null>(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isSqlSyncing, setIsSqlSyncing] = useState(false);

  const handleManualSqlSync = async () => {
    setIsSqlSyncing(true);
    try {
      const syncRes = await authFetch('/api/sql/records', {
        method: 'POST',
        body: JSON.stringify({
          petName: activePet?.name || 'Companion',
          recordType: 'household_snapshot',
          date: new Date().toISOString().slice(0, 10),
          data: {
            petId: activePet?.id,
            weight: activePet?.weight,
            careScore: activePet?.careScore,
            streakDays: householdData?.streakDays,
            pawPoints: householdData?.pawPoints,
          },
        }),
      });
      if (!syncRes.ok) {
        const errBody = await syncRes.json().catch(() => ({}));
        throw new Error(errBody.error || 'Unable to sync records right now.');
      }
      showToast('Account records synced successfully!', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Sign in required to sync records.', 'error');
    } finally {
      setIsSqlSyncing(false);
    }
  };

  const [isExportingSnapshot, setIsExportingSnapshot] = useState(false);

  const handleExportSqlSnapshot = async () => {
    setIsExportingSnapshot(true);
    try {
      const res = await authFetch('/api/sql/records');
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || 'Failed to fetch saved records.');
      }
      const data = await res.json();
      const payload = {
        exportedAt: new Date().toISOString(),
        records: data.records || [],
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pawdicure_records_snapshot_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showToast('Backup snapshot exported successfully!', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Unable to export backup snapshot.', 'error');
    } finally {
      setIsExportingSnapshot(false);
    }
  };

  const [isDownloadingZip, setIsDownloadingZip] = useState(false);

  const handleDownloadProjectZip = async () => {
    setIsDownloadingZip(true);
    try {
      const res = await fetch('/api/download-project');
      if (!res.ok) throw new Error('Failed to generate project zip.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'PAWdiCURE_Project.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Project ZIP downloaded!', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Unable to download project zip.', 'error');
    } finally {
      setIsDownloadingZip(false);
    }
  };

  const [showAuthInline, setShowAuthInline] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);

  useEffect(() => {
    const saved = safeStorage.getItem('pawdicure_haptics_enabled');
    if (saved === 'false') setHapticsEnabled(false);
  }, []);

  const handleLogout = async () => {
    if (logoutUserWithFirebase) {
      await logoutUserWithFirebase();
      setShowAuthInline(false);
    }
  };

  const handleGoogleAuth = async () => {
    setIsAuthSubmitting(true);
    try {
      const res = await loginUserWithGoogle();
      if (res.success) {
        setShowAuthInline(false);
      }
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword) return;
    if (authPassword.length < 6) {
      showToast('Password must be at least 6 characters.', 'warning');
      return;
    }
    setIsAuthSubmitting(true);
    try {
      if (authMode === 'signin') {
        const res = await loginUserWithFirebase(authEmail, authPassword);
        if (res.success) {
          setShowAuthInline(false);
          setAuthEmail('');
          setAuthPassword('');
        }
      } else {
        const res = await signupUserWithFirebase(authEmail, authPassword, authName || 'Companion Caregiver');
        if (res.success) {
          setShowAuthInline(false);
          setAuthEmail('');
          setAuthPassword('');
          setAuthName('');
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const toggleHaptics = () => {
    const nextState = !hapticsEnabled;
    setHapticsEnabled(nextState);
    safeStorage.setItem('pawdicure_haptics_enabled', String(nextState));
    if (nextState && typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
      window.navigator.vibrate(25); // Test vibration when turning on
    }
  };

  const { mode, isRaining, isAuto, setMode, toggleRain } = useAtmosphere();

  if (!isOpen) return null;

  const themes = [
    { id: 'night', name: 'OLED Night Scenery 🌙', subtitle: 'Pitch black #000000, moon & stars', color: '#818cf8', isOled: true },
    { id: 'morning', name: 'Morning Sunshine 🌅', subtitle: 'Golden dawn light & flying birds', color: '#f59e0b' },
    { id: 'afternoon', name: 'Afternoon Sun ☀️', subtitle: 'Radiant sun & cumulus clouds', color: '#0284c7' },
    { id: 'sunset', name: 'Evening Sunset 🌇', subtitle: 'Warm coral dusk & twilight', color: '#f43f5e' },
    { id: 'forest', name: 'Forest Green 🌲', subtitle: 'Lush natural organic greens', color: '#059669' },
    { id: 'royal', name: 'Royal Blue 👑', subtitle: 'Regal sapphire companion theme', color: '#2563eb' },
    { id: 'purple', name: 'Purple Dream 🔮', subtitle: 'Whimsical violet elegance', color: '#7c3aed' },
    { id: 'glossy-black', name: 'Glossy Black ✨', subtitle: 'Modern sleek monochrome', color: '#09090b' },
  ];

  const handleChooseTheme = (themeId: string) => {
    onSelectTheme(themeId);
    if (['morning', 'afternoon', 'sunset', 'night'].includes(themeId)) {
      setMode(themeId as AtmosphereMode);
    }
  };

  const handleToggleAutoSync = () => {
    if (isAuto) {
      // Switch from auto to current active theme
      setMode((currentTheme as AtmosphereMode) || 'night');
    } else {
      setMode('auto');
    }
  };

  return (
    <MobileBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      fullHeight={true}
      title={
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-[var(--primary)]/12 text-[var(--primary)] flex items-center justify-center shadow-xs">
            <Settings className="w-4 h-4" />
          </div>
          <div>
            <span className="font-display font-bold text-lg text-[var(--text)] block">
              App Settings &amp; Guide
            </span>
            <span className="text-xs text-[var(--text-muted)] block">
              Manage themes, sync, emergency &amp; tour guides
            </span>
          </div>
        </div>
      }
    >
      <>
        <div className="mt-2 space-y-5">
          {/* App Theme & Atmospheric Scenery Section */}
          <div className="surface-textured p-4 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-3.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2.5">
                <Palette className="w-4 h-4 text-[var(--primary)] shrink-0" />
                <div>
                  <span className="font-display text-sm sm:text-base font-bold text-[var(--text)] block">App Theme &amp; Atmosphere</span>
                  <span className="text-xs text-[var(--text-muted)] block">Select scenery or enable automatic clock sync</span>
                </div>
              </div>

              {/* Rain Effect Toggle Pill */}
              <button
                type="button"
                onClick={() => toggleRain()}
                className={`flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-bold transition cursor-pointer active:scale-95 shadow-2xs ${
                  isRaining
                    ? 'bg-sky-500 text-white shadow-xs ring-1 ring-sky-300'
                    : 'bg-[var(--card-bg)] text-[var(--text)] border border-[var(--card-border)] hover:border-sky-400'
                }`}
                title="Toggle animated rain streaks & splash ripples across themes"
              >
                <CloudRain className="w-4 h-4 shrink-0" />
                <span>{isRaining ? 'Rain: Active 🌧️' : 'Rain Effect: Off'}</span>
              </button>
            </div>

            {/* Auto Clock & Weather Sync Banner */}
            <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-2xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-base font-bold shrink-0 ${
                  isAuto ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-[var(--background-alt)] text-[var(--text-muted)]'
                }`}>
                  🕒
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-[var(--text)] flex items-center gap-1.5 flex-wrap">
                    <span>Auto-Sync with Clock</span>
                    {isAuto && (
                      <span className="text-xs font-extrabold uppercase px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] leading-snug">
                    Transitions morning (5am), afternoon (12pm), sunset (5pm), and night (9pm)
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleToggleAutoSync}
                className={`px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-bold transition cursor-pointer active:scale-95 shadow-2xs shrink-0 ${
                  isAuto
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[var(--background-alt)] border border-[var(--card-border)] text-[var(--text)] hover:border-[var(--primary)]/40'
                }`}
              >
                {isAuto ? 'Enabled' : 'Enable'}
              </button>
            </div>

            {/* Theme Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {themes.map((t, idx) => {
                const isSelected = currentTheme === t.id;
                return (
                  <button
                    key={`${t.id}-${idx}`}
                    type="button"
                    onClick={() => handleChooseTheme(t.id)}
                    className={`flex items-start justify-between p-3.5 rounded-xl border transition text-left cursor-pointer ${
                      isSelected
                        ? 'border-[var(--primary)] bg-[var(--primary)]/10 shadow-xs ring-1 ring-[var(--primary)]/25'
                        : 'border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--primary)]/40'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div
                        className="w-4 h-4 mt-1 rounded-full shadow-2xs shrink-0 border border-black/15 dark:border-white/30"
                        style={{ backgroundColor: t.color }}
                      />
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-xs sm:text-sm ${isSelected ? 'font-extrabold text-[var(--primary)]' : 'font-bold text-[var(--text)]'}`}>
                            {t.name}
                          </span>
                          {t.isOled && (
                            <span className="font-mono text-[10px] uppercase font-extrabold px-1.5 py-0.5 rounded-md bg-black text-white border border-white/25 shadow-2xs">
                              OLED
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-[var(--text-muted)] block leading-tight mt-0.5">
                          {t.subtitle}
                        </span>
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pet Switching Section */}
          <div className="surface-textured p-4 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)]">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-base">🐾</span>
                <span className="font-display text-sm font-bold text-[var(--text)]">Switch Active Pet Companion</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAddPet();
                }}
                className="text-xs font-bold text-[var(--primary)] hover:underline flex items-center gap-1 cursor-pointer py-1"
              >
                <PlusCircle className="w-4 h-4" /> Add Pet
              </button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto no-scrollbar">
              {Object.values(pets).filter((p) => p && p.id && p.id !== 'empty').map((p, idx) => {
                const isActive = p.id === activePet.id;
                const emoji =
                  p.species?.toLowerCase().includes('cat') ? '🐱' :
                  p.species?.toLowerCase().includes('dog') ? '🐶' :
                  p.species?.toLowerCase().includes('rabbit') || p.species?.toLowerCase().includes('bunny') ? '🐰' :
                  p.species?.toLowerCase().includes('bird') ? '🦜' : '🐾';

                return (
                  <div
                    key={`pet-switch-${p.id || idx}`}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl transition ${
                      isActive
                        ? 'bg-[var(--primary)]/12 border border-[var(--primary)] text-[var(--text)] font-bold shadow-2xs'
                        : 'bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--text)] hover:border-[var(--primary)]/35 font-medium'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectPet(p.id)}
                      className="flex-1 flex items-center gap-2.5 truncate text-left cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-full bg-[var(--primary)]/12 flex items-center justify-center text-sm shrink-0 border border-[var(--primary)]/20 overflow-hidden">
                        {p.avatarUrl ? (
                          <BlurImage
                            src={p.avatarUrl}
                            alt={p.name}
                            className="w-full h-full rounded-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <span>{emoji}</span>
                        )}
                      </div>
                      <div className="truncate">
                        <div className="text-sm font-bold text-[var(--text)] truncate flex items-center gap-1.5">
                          <span>{p.name}</span>
                          <span className="text-xs font-semibold text-[var(--text-muted)]">
                            · {p.species || 'Pet'}
                          </span>
                        </div>
                        <div className="text-xs text-[var(--text-muted)] truncate">{p.breed || 'Companion'}</div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isActive ? (
                        <span className="text-xs bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Active
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectPet(p.id)}
                          className="text-xs font-bold text-[var(--primary)] hover:underline px-2.5 py-1.5 rounded-md bg-[var(--primary)]/10 cursor-pointer"
                        >
                          Switch
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPetToDelete(p);
                        }}
                        className="p-2 rounded-lg text-red-500 hover:text-red-600 hover:bg-red-500/10 transition cursor-pointer"
                        title={`Permanently Remove ${p.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dedicated Permanently Remove Pet Section in SettingsModal */}
          <div className="p-4 rounded-2xl bg-red-500/8 border border-red-500/25 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span className="text-xs sm:text-sm font-bold font-display uppercase tracking-wide">Danger Zone: Delete Pet</span>
              </div>
              <span className="text-xs font-bold text-red-600 dark:text-red-400 bg-red-500/15 px-2.5 py-0.5 rounded-full">
                Permanent
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Permanently erase {activePet?.name || 'active pet'} from Firestore database and local storage.
            </p>
            {activePet && (
              <button
                type="button"
                onClick={() => setPetToDelete(activePet)}
                className="w-full py-2.5 min-h-[42px] px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold transition shadow-xs flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <Trash2 className="w-4 h-4" />
                <span>Permanently Remove {activePet.name}</span>
              </button>
            )}
          </div>

          {/* 1. Interactive Guide Tour (Guide Me) */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onRestartGuide();
            }}
            className="w-full p-4 rounded-2xl bg-[var(--primary)] text-white hover:brightness-105 flex items-center justify-between shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-xl">
                {characterId === 'dog' ? '🐶' : '🐱'}
              </div>
              <div className="text-left">
                <div className="text-sm font-extrabold flex items-center gap-1.5">
                  <span>Interactive Guide Tour</span>
                  <Sparkles className="w-4 h-4 text-amber-200 fill-amber-200" />
                </div>
                <div className="text-xs text-white/85">
                  Restart step-by-step app walkthrough
                </div>
              </div>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-white/20 text-xs font-bold flex items-center gap-1 group-hover:bg-white/30 transition">
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Start</span>
            </div>
          </button>

          {/* 2. Cloud Sync */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSync();
            }}
            className="w-full p-4 rounded-2xl bg-[var(--background-alt)] hover:border-[var(--primary)]/40 border border-[var(--card-border)] flex items-center justify-between transition cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Cloud className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-[var(--text)]">Cloud Sync &amp; Backup</div>
                <div className="text-xs text-[var(--text-muted)]">Firebase Firestore multi-device sync</div>
              </div>
            </div>
            <span className="text-xs sm:text-sm font-bold text-[var(--primary)]">Manage</span>
          </button>

          {/* 2.5 Account Record Backup & Sync */}
          <div className="p-4 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Database className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="text-sm font-bold text-[var(--text)]">
                    Pet Records Archive Sync
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">Save a verified care snapshot to your account archive</div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleManualSqlSync}
                disabled={isSqlSyncing}
                className="px-3.5 py-2 min-h-[38px] rounded-xl bg-[var(--primary)] hover:brightness-105 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-xs"
              >
                {isSqlSyncing ? (
                  <div className="skeleton-shimmer w-3.5 h-3.5 rounded-sm bg-white/30" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                <span>{isSqlSyncing ? 'Syncing...' : 'Sync Archive'}</span>
              </button>
            </div>
          </div>

          {/* 2.6 Account Backup Export */}
          <div className="p-4 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                  <Archive className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="text-sm font-bold text-[var(--text)]">Records Backup Export</div>
                  <div className="text-xs text-[var(--text-muted)]">Download a JSON backup of your synced pet records</div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleExportSqlSnapshot}
                disabled={isExportingSnapshot}
                className="px-3.5 py-2 min-h-[38px] rounded-xl bg-[var(--card-bg)] hover:border-[var(--primary)]/40 border border-[var(--card-border)] text-[var(--text)] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-2xs"
              >
                {isExportingSnapshot ? (
                  <div className="skeleton-shimmer w-3.5 h-3.5 rounded-sm" />
                ) : (
                  <Download className="w-3.5 h-3.5 text-[var(--primary)]" />
                )}
                <span>{isExportingSnapshot ? 'Exporting...' : 'Export Backup (.json)'}</span>
              </button>
            </div>
          </div>

          {/* 2.7 Download Project Source Code (.zip) */}
          <div className="p-4 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Archive className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="text-sm font-bold text-[var(--text)]">Project Source Code</div>
                  <div className="text-xs text-[var(--text-muted)]">Download the complete PAWdiCURE codebase as a ZIP archive</div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownloadProjectZip}
                disabled={isDownloadingZip}
                className="px-3.5 py-2 min-h-[38px] rounded-xl bg-[var(--primary)] hover:brightness-105 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-xs"
              >
                {isDownloadingZip ? (
                  <div className="skeleton-shimmer w-3.5 h-3.5 rounded-sm bg-white/30" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                <span>{isDownloadingZip ? 'Packaging...' : 'Download ZIP'}</span>
              </button>
            </div>
          </div>



          {/* 3. Emergency SOS Pass */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenEmergency();
            }}
            className="w-full p-4 rounded-2xl bg-[var(--background-alt)] hover:border-red-500/40 border border-[var(--card-border)] flex items-center justify-between transition cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/15 text-red-500 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-[var(--text)]">Emergency Medical Pass (SOS)</div>
                <div className="text-xs text-[var(--text-muted)]">Quick access vet contacts &amp; microchip info</div>
              </div>
            </div>
            <span className="text-xs sm:text-sm font-bold text-red-500">View</span>
          </button>

          {/* 4. Notifications & Reminders */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenNotifications();
            }}
            className="w-full p-4 rounded-2xl bg-[var(--background-alt)] hover:border-[var(--primary)]/40 border border-[var(--card-border)] flex items-center justify-between transition cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-[var(--text)]">Notifications &amp; Alerts</div>
                <div className="text-xs text-[var(--text-muted)]">Feeding reminders &amp; health updates</div>
              </div>
            </div>
            <span className="text-xs sm:text-sm font-bold text-[var(--primary)]">Check</span>
          </button>

          {/* 4b. Haptic Feedback Toggle */}
          <button
            type="button"
            onClick={toggleHaptics}
            className="w-full p-4 rounded-2xl bg-[var(--background-alt)] hover:border-[var(--primary)]/40 border border-[var(--card-border)] flex items-center justify-between transition cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center shrink-0">
                <Vibrate className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-[var(--text)]">Haptic Feedback</div>
                <div className="text-xs text-[var(--text-muted)]">Tactile vibrations on button press</div>
              </div>
            </div>
            <div
              className={`w-11 h-6 rounded-full transition-colors flex items-center p-1 shrink-0 ${
                hapticsEnabled ? 'bg-[var(--primary)]' : 'bg-[var(--card-border)]'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                  hapticsEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </div>
          </button>

          {/* 5. Household & Pet Profile */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenProfile();
            }}
            className="w-full p-4 rounded-2xl bg-[var(--background-alt)] hover:border-[var(--primary)]/40 border border-[var(--card-border)] flex items-center justify-between transition cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/12 text-[var(--primary)] flex items-center justify-center shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-[var(--text)]">Household &amp; Pet Profile</div>
                <div className="text-xs text-[var(--text-muted)]">Caretaker details &amp; companion switcher</div>
              </div>
            </div>
            <span className="text-xs sm:text-sm font-bold text-[var(--primary)]">Open</span>
          </button>

          {/* 6. Push Notifications Section */}
          <div className="p-4 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)]">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[var(--primary)]" />
                <span className="text-sm font-bold text-[var(--text)]">Push Notifications</span>
              </div>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${isPushEnabled ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'}`}>
                {isPushEnabled ? 'Enabled' : pushPermissionStatus === 'denied' ? 'Blocked' : 'Disabled'}
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] mb-3">
              Receive OS-level reminders for feeding schedules and care tasks.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onEnablePush}
                disabled={isPushEnabled}
                className={`flex-1 py-2.5 min-h-[42px] rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  isPushEnabled
                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 cursor-default'
                    : 'bg-[var(--primary)] text-white hover:brightness-105 shadow-xs'
                }`}
              >
                {isPushEnabled ? 'Push Notifications Active' : 'Enable Push Notifications'}
              </button>
              {isPushEnabled && (
                <button
                  type="button"
                  onClick={onTestPush}
                  className="px-3.5 py-2.5 min-h-[42px] rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--text)] text-xs sm:text-sm font-bold hover:border-[var(--primary)]/40 transition shadow-2xs cursor-pointer"
                  title="Test Push"
                >
                  Test
                </button>
              )}
            </div>
          </div>

          {/* 7. Companion Badges & Medals Tile */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenBadges();
            }}
            className="w-full p-4 rounded-2xl bg-[var(--background-alt)] hover:border-amber-500/40 border border-[var(--card-border)] flex items-center justify-between transition cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-[var(--text)]">Companion Medals &amp; Badges</div>
                <div className="text-xs text-[var(--text-muted)]">View unlockable achievements &amp; milestone rewards</div>
              </div>
            </div>
            <span className="text-xs sm:text-sm font-bold text-[var(--primary)]">View</span>
          </button>

          {/* 8. Account & Authentication Tile (Log Out / Log In) */}
          <div className="p-4 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/12 text-[var(--primary)] flex items-center justify-center shrink-0">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div className="text-left min-w-0">
                  <div className="text-sm font-bold text-[var(--text)] flex items-center gap-2 flex-wrap">
                    <span>Account &amp; Session</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-bold uppercase ${
                      (currentUser?.email || householdData.userProfile?.email) && !currentUser?.isAnonymous
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25'
                    }`}>
                      {(currentUser?.email || householdData.userProfile?.email) && !currentUser?.isAnonymous ? 'Logged In' : 'Guest Mode'}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--text-muted)] truncate max-w-[190px] sm:max-w-[260px]">
                    {currentUser?.email || householdData.userProfile?.email || 'Guest Caregiver Session'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {isAuthenticated && (
                  <button
                    type="button"
                    onClick={() => setShowLogoutModal(true)}
                    className="px-3 py-2 min-h-[38px] rounded-xl bg-red-500/12 hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/25 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    onClose();
                    await logoutUserWithFirebase();
                  }}
                  className="px-3 py-2 min-h-[38px] rounded-xl bg-[var(--primary)]/12 hover:bg-[var(--primary)]/20 text-[var(--primary)] border border-[var(--primary)]/25 text-xs font-bold transition flex items-center gap-1 cursor-pointer shadow-2xs"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In / Sign Up Page</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowAuthInline(!showAuthInline)}
                  className="px-3 py-2 min-h-[38px] rounded-xl bg-[var(--card-bg)] hover:border-[var(--primary)]/40 text-[var(--text)] border border-[var(--card-border)] text-xs font-bold transition flex items-center gap-1 cursor-pointer shadow-2xs"
                >
                  <span>{showAuthInline ? 'Close' : 'Quick Switch'}</span>
                </button>
              </div>
            </div>

            {/* Inline Login / Sign-up form when expanded */}
            {showAuthInline && (
              <form onSubmit={handleAuthSubmit} className="pt-3 border-t border-[var(--card-border)] space-y-2.5 animate-in fade-in duration-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--text)] uppercase tracking-wide">
                    {authMode === 'signin' ? 'Sign In to Account' : 'Create New Account'}
                  </span>
                  <div className="flex items-center gap-1 bg-[var(--card-bg)] border border-[var(--card-border)] p-1 rounded-lg text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setAuthMode('signin')}
                      className={`px-2.5 py-1 rounded-md transition cursor-pointer ${authMode === 'signin' ? 'bg-[var(--primary)] text-white shadow-2xs' : 'text-[var(--text-muted)]'}`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthMode('signup')}
                      className={`px-2.5 py-1 rounded-md transition cursor-pointer ${authMode === 'signup' ? 'bg-[var(--primary)] text-white shadow-2xs' : 'text-[var(--text-muted)]'}`}
                    >
                      Sign Up
                    </button>
                  </div>
                </div>

                {authMode === 'signup' && (
                  <input
                    type="text"
                    placeholder="Full Name (e.g. Sarah Miller)"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] text-sm text-[var(--text)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                  />
                )}

                <div className="relative">
                  <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3" />
                  <input
                    type="email"
                    placeholder="Email address"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 min-h-[42px] rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] text-sm text-[var(--text)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                  />
                </div>

                <div className="relative">
                  <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3" />
                  <input
                    type="password"
                    placeholder="Password (min 6 characters)"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 min-h-[42px] rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] text-sm text-[var(--text)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isAuthSubmitting}
                  className="w-full py-2.5 min-h-[44px] px-3 rounded-xl bg-[var(--primary)] text-white text-sm font-bold transition hover:brightness-105 shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isAuthSubmitting ? (
                    <span>Authenticating...</span>
                  ) : authMode === 'signin' ? (
                    <>
                      <LogIn className="w-4 h-4" />
                      <span>Log In Again</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Create &amp; Link Account</span>
                    </>
                  )}
                </button>

                <div className="pt-2 border-t border-[var(--card-border)]">
                  <button
                    type="button"
                    onClick={handleGoogleAuth}
                    disabled={isAuthSubmitting}
                    className="w-full py-2.5 min-h-[42px] px-3 rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--primary)]/40 text-[var(--text)] font-bold text-xs sm:text-sm shadow-2xs transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                    <span>Sign in with Google</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        <div className="mt-5 pt-3 border-t border-[var(--card-border)] flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>PAWdiCURE v2.4 Pro</span>
          <span className="font-semibold text-[var(--text)]">Secure Cloud Environment</span>
        </div>

        {petToDelete && (
          <DeletePetModal
            isOpen={!!petToDelete}
            onClose={() => setPetToDelete(null)}
            pet={petToDelete}
          />
        )}

        <LogoutConfirmModal
          isOpen={showLogoutModal}
          onClose={() => setShowLogoutModal(false)}
          onAfterLogout={onClose}
        />
      </>
    </MobileBottomSheet>
  );
}

