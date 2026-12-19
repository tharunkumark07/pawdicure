import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { safeStorage } from '../lib/safeStorage';
import {
  Settings as SettingsIcon,
  User,
  Bell,
  Cloud,
  Moon,
  Shield,
  HelpCircle,
  RotateCcw,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  Trash2,
  LogOut,
  LogIn,
  Plus,
  UserCheck,
  Mail,
  Lock,
  ShieldCheck,
  Palette,
  CloudRain,
  Sunrise,
  Sun,
  Sunset,
  Archive,
  Download,
} from 'lucide-react';
import { DeletePetModal } from '../components/DeletePetModal';
import { LogoutConfirmModal } from '../components/LogoutConfirmModal';
import { Pet } from '../types';
import { useAtmosphere } from '../hooks/useAtmosphere';
import { atmosphereService, AtmosphereMode } from '../lib/atmosphereService';
import { BlurImage } from '../components/ui/BlurImage';

export function SettingsView() {
  const {
    householdData,
    userProfile,
    currentUser,
    isAuthenticated,
    updateHouseholdSettings,
    forceCloudSync,
    showToast,
    navigate,
    currentTheme,
    setCurrentTheme,
    loginUserWithFirebase,
    signupUserWithFirebase,
    logoutUserWithFirebase,
    setIsAddPetOpen,
    setLaunchStage,
  } = useApp();

  const { mode, isRaining, isAuto, setMode, toggleRain } = useAtmosphere();

  const handleSelectTheme = (themeId: string) => {
    setCurrentTheme(themeId);
    if (['morning', 'afternoon', 'sunset', 'night'].includes(themeId)) {
      setMode(themeId as AtmosphereMode);
    }
    showToast(`Switched theme to ${themeId}!`, 'success');
  };

  const handleToggleAutoSync = () => {
    if (isAuto) {
      setMode((currentTheme as AtmosphereMode) || 'night');
    } else {
      setMode('auto');
    }
  };

  const [showAuthInline, setShowAuthInline] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);

  const handleLogout = async () => {
    if (logoutUserWithFirebase) {
      await logoutUserWithFirebase();
      setShowAuthInline(false);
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

  const rawSettings = householdData.settings || {};
  const settings = {
    weightUnit: rawSettings.weightUnit || 'kg',
    volumeUnit: rawSettings.volumeUnit || 'ml',
    feedingReminders: rawSettings.feedingReminders !== false,
    medicationReminders: rawSettings.medicationReminders !== false,
    activityReminders: rawSettings.activityReminders !== false,
    cloudBackup: rawSettings.cloudBackup !== false,
    notifyFeeding: rawSettings.notifyFeeding !== false,
    notifyMeds: rawSettings.notifyMeds !== false,
    notifyVaccinations: rawSettings.notifyVaccinations !== false,
    notifyVet: rawSettings.notifyVet !== false,
    notifyAchievements: rawSettings.notifyAchievements !== false,
    quietHoursEnabled: !!rawSettings.quietHoursEnabled,
    quietHoursStart: rawSettings.quietHoursStart || '22:00',
    quietHoursEnd: rawSettings.quietHoursEnd || '07:00',
  };

  const [confirmReset, setConfirmReset] = useState(false);
  const [petToDelete, setPetToDelete] = useState<Pet | null>(null);

  const petList: Pet[] = Array.isArray(householdData.pets)
    ? householdData.pets
    : Object.values(householdData.pets || {});

  const toggleSetting = (key: keyof typeof settings) => {
    const updated = {
      ...settings,
      [key]: !settings[key],
    };
    updateHouseholdSettings(updated);
    showToast('Preference updated', 'info');
  };

  const updateTimeSetting = (key: 'quietHoursStart' | 'quietHoursEnd', val: string) => {
    const updated = {
      ...settings,
      [key]: val,
    };
    updateHouseholdSettings(updated);
  };

  const handleManualSync = async () => {
    const synced = await forceCloudSync();
    if (synced) {
      showToast('Cloud database synchronized! ☁️', 'success', '🔄');
    } else {
      showToast('Saved locally — cloud sync pending.', 'info', '💾');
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

  const handleResetData = () => {
    safeStorage.clear();
    showToast('Resetting application state...', 'info');
    setTimeout(() => {
      window.location.reload();
    }, 800);
  };

  const [avatarFailed, setAvatarFailed] = useState(false);

  return (
    <div className="flex flex-col w-full pb-14 space-y-4 animate-in fade-in duration-200">
      {/* Header */}
      <div className="surface-textured bg-[var(--card-bg)] p-4 sm:p-5 rounded-3xl border border-[var(--card-border)] shadow-xs flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--text)]">
            Household Settings
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
            Themes, cloud persistence, pet profile management &amp; alerts
          </p>
        </div>

        <div className="w-11 h-11 rounded-2xl bg-[var(--primary)]/12 text-[var(--primary)] flex items-center justify-center font-bold shrink-0">
          <SettingsIcon className="w-5 h-5" />
        </div>
      </div>

      {/* User Profile Card with Avatar & Change Photo Shortcut */}
      <div className="surface-textured bg-[var(--card-bg)] p-4 sm:p-5 rounded-3xl border border-[var(--card-border)] shadow-xs flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative shrink-0">
            {(userProfile?.photoURL || userProfile?.avatar || currentUser?.photoURL) && !avatarFailed ? (
              <BlurImage
                src={userProfile?.photoURL || userProfile?.avatar || currentUser?.photoURL || ''}
                alt={userProfile?.displayName || 'User Avatar'}
                referrerPolicy="no-referrer"
                className="w-13 h-13 rounded-2xl object-cover ring-2 ring-[var(--primary)]/25 shadow-2xs"
                onError={() => setAvatarFailed(true)}
              />
            ) : (
              <div className="w-13 h-13 rounded-2xl bg-[var(--primary)]/15 text-[var(--primary)] ring-2 ring-[var(--primary)]/25 flex items-center justify-center shadow-2xs">
                <User className="w-6 h-6" />
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-[var(--primary)] text-white shadow-xs">
              <Sparkles className="w-3 h-3" />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display font-bold text-base sm:text-lg text-[var(--text)] truncate">
              {userProfile?.preferredName || userProfile?.displayName || currentUser?.displayName || 'Pet Parent'}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] truncate">
              {userProfile?.email || currentUser?.email || 'Caregiver Account'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="px-4 py-2.5 min-h-[40px] rounded-2xl bg-[var(--primary)] text-white text-xs sm:text-sm font-bold hover:opacity-90 transition flex items-center gap-1.5 cursor-pointer shadow-2xs shrink-0"
        >
          <User className="w-4 h-4" />
          <span>Profile &amp; Photo</span>
        </button>
      </div>

      {/* Pet Management Section */}
      <div className="surface-textured bg-[var(--card-bg)] p-4 sm:p-5 rounded-3xl border border-[var(--card-border)] shadow-xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-500/15 text-orange-500 flex items-center justify-center shrink-0">
              <Plus className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-[var(--text)]">Pet Management</h2>
              <p className="text-xs text-[var(--text-muted)]">Add or remove companions</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setLaunchStage('TUTORIAL');
                showToast('Starting the tutorial guide... 🐾', 'info', '💡');
              }}
              className="px-3.5 py-2 min-h-[40px] rounded-xl bg-[var(--background-alt)] hover:bg-[var(--card-border)]/40 border border-[var(--card-border)] text-[var(--text)] text-xs sm:text-sm font-bold transition active:scale-95 flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[var(--primary)]" />
              <span>Tutorial</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAddPetOpen(true)}
              className="px-4 py-2 min-h-[40px] rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs sm:text-sm font-bold transition shadow-sm active:scale-95 cursor-pointer"
            >
              Add New Pet
            </button>
          </div>
        </div>
      </div>

      {/* PROMINENT DELETE PET PROFILE SECTION */}
      <div className="surface-textured bg-[var(--card-bg)] p-4 sm:p-5 rounded-3xl border border-red-500/35 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/15 text-red-500 flex items-center justify-center font-bold shrink-0">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-[var(--text)] flex items-center gap-2 flex-wrap">
                <span>Delete Pet Profile</span>
                <span className="text-xs font-bold text-red-600 dark:text-red-400 bg-red-500/12 border border-red-500/25 px-2 py-0.5 rounded-full">
                  Permanent Erase
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
                Permanently delete a pet and erase all associated medical, feeding, and care data
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          {petList.length === 0 ? (
            <p className="text-xs sm:text-sm text-[var(--text-muted)] italic py-2">No pets currently in your household.</p>
          ) : (
            petList.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2 p-3.5 rounded-2xl bg-red-500/8 border border-red-500/20 hover:bg-red-500/12 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <BlurImage
                    src={p.avatarUrl}
                    alt={p.name}
                    className="w-11 h-11 rounded-2xl object-cover ring-2 ring-red-500/30 shadow-2xs shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm sm:text-base text-[var(--text)] truncate">
                      {p.name}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] truncate">
                      {p.breed} · {p.species} · <span className="font-mono">Lv.{p.level}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPetToDelete(p)}
                  className="px-3.5 py-2 min-h-[40px] rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold transition shadow-xs flex items-center gap-1.5 active:scale-95 shrink-0 cursor-pointer"
                  title={`Delete ${p.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete</span>
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Cloud Sync Status */}
      <div className="surface-textured bg-[var(--card-bg)] p-4 sm:p-5 rounded-3xl border border-[var(--primary)]/25 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-[var(--primary)]/12 border border-[var(--primary)]/25 text-[var(--primary)] flex items-center justify-center shadow-2xs shrink-0">
            <Cloud className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-bold text-sm sm:text-base text-[var(--text)]">
              Firebase Cloud Sync
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Status:{' '}
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {householdData.syncStatus === 'synced' ? 'Active & Up to Date' : 'Local Persistence Active'}
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleManualSync}
          className="px-4 py-2 min-h-[40px] rounded-xl bg-[var(--background-alt)] hover:bg-[var(--card-border)]/40 border border-[var(--card-border)] text-[var(--text)] text-xs sm:text-sm font-bold transition shadow-2xs shrink-0 cursor-pointer"
        >
          Sync Now
        </button>
      </div>

      {/* Download Project Source (.zip) */}
      <div className="surface-textured bg-[var(--card-bg)] p-4 sm:p-5 rounded-3xl border border-[var(--card-border)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-2xs shrink-0">
            <Archive className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-bold text-sm sm:text-base text-[var(--text)]">
              Project Source Code (.zip)
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Download the complete PAWdiCURE codebase archive
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadProjectZip}
          disabled={isDownloadingZip}
          className="px-4 py-2 min-h-[40px] rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs sm:text-sm font-bold transition shadow-xs shrink-0 cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
        >
          <Download className="w-4 h-4" />
          <span>{isDownloadingZip ? 'Packaging...' : 'Download ZIP'}</span>
        </button>
      </div>

      {/* Theme Picker - Change Dynamically */}
      <div className="surface-textured bg-[var(--card-bg)] p-4 sm:p-5 rounded-3xl border border-[var(--card-border)] shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <Palette className="w-5 h-5 text-[var(--primary)] shrink-0" />
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text)]">
                Dynamic Appearance &amp; Themes
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                Choose ambient scenery, OLED pitch-black night mode, or auto-clock sync
              </p>
            </div>
          </div>

          {/* Rain Atmosphere Toggle Pill */}
          <button
            type="button"
            onClick={() => toggleRain()}
            className={`flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer active:scale-95 shadow-2xs ${
              isRaining
                ? 'bg-sky-500 text-white shadow-xs ring-1 ring-sky-300'
                : 'bg-[var(--background-alt)] text-[var(--text)] border border-[var(--card-border)] hover:border-sky-400'
            }`}
            title="Toggle animated rain streaks & ripples across themes"
          >
            <CloudRain className="w-4 h-4 shrink-0" />
            <span>{isRaining ? 'Rain: Active 🌧️' : 'Rain Effect: Off'}</span>
          </button>
        </div>

        {/* Auto Clock & Weather Sync Banner */}
        <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] shadow-2xs">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-base font-bold shrink-0 ${
              isAuto ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-[var(--card-bg)] text-[var(--text-muted)] border border-[var(--card-border)]'
            }`}>
              🕒
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-[var(--text)] flex items-center gap-2 flex-wrap">
                <span>Auto-Sync with Clock &amp; Weather</span>
                {isAuto && (
                  <span className="text-xs font-extrabold uppercase px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    Live
                  </span>
                )}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5 leading-snug">
                Syncs with sunrise, midday sun, sunset twilight, and OLED night automatically
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleAutoSync}
            className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer active:scale-95 shadow-2xs shrink-0 ${
              isAuto
                ? 'bg-emerald-600 text-white'
                : 'bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--text)] hover:border-[var(--primary)]/40'
            }`}
          >
            {isAuto ? 'Enabled' : 'Enable'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { id: 'night', label: 'OLED Night Scenery', icon: '🌙', color: 'bg-black text-white shadow-xs border border-white/25', isOled: true, subtitle: 'Pitch black #000000, moon & stars' },
            { id: 'morning', label: 'Morning Sunshine', icon: '🌅', color: 'bg-amber-500 text-white', subtitle: 'Dawn light & birds' },
            { id: 'afternoon', label: 'Afternoon Sun', icon: '☀️', color: 'bg-sky-500 text-white', subtitle: 'Bright sun & clouds' },
            { id: 'sunset', label: 'Evening Sunset', icon: '🌇', color: 'bg-[#f43f5e] text-white', subtitle: 'Coral horizon dusk' },
            { id: 'forest', label: 'Forest Green', icon: '🌲', color: 'bg-[#059669] text-white', subtitle: 'Natural greens' },
            { id: 'royal', label: 'Royal Blue', icon: '👑', color: 'bg-[#2563eb] text-white', subtitle: 'Sapphire companion' },
            { id: 'purple', label: 'Purple Dream', icon: '🔮', color: 'bg-[#7c3aed] text-white', subtitle: 'Violet elegance' },
            { id: 'glossy-black', label: 'Glossy Black', icon: '✨', color: 'bg-[#09090b] text-white shadow-xs border border-white/20', subtitle: 'Sleek dark finish' },
          ].map((theme) => (
            <button
              key={theme.id}
              onClick={() => handleSelectTheme(theme.id)}
              className={`p-3.5 rounded-2xl border flex flex-col items-center text-center gap-2 transition-all active:scale-95 cursor-pointer ${
                currentTheme === theme.id
                  ? 'border-[var(--primary)] bg-[var(--primary)]/10 ring-2 ring-[var(--primary)]/25'
                  : 'border-[var(--card-border)] hover:border-[var(--primary)]/40 bg-[var(--background-alt)]'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl ${theme.color} flex items-center justify-center text-lg shadow-sm relative`}>
                {theme.icon}
                {theme.isOled && (
                  <span className="font-mono absolute -top-1.5 -right-2 text-[10px] font-black px-1.5 py-0.2 rounded bg-indigo-500 text-white">
                    OLED
                  </span>
                )}
              </div>
              <span className={`text-xs sm:text-sm font-bold leading-snug ${currentTheme === theme.id ? 'text-[var(--primary)]' : 'text-[var(--text)]'}`}>
                {theme.label}
              </span>
              <span className="text-xs text-[var(--text-muted)] leading-tight">
                {theme.subtitle}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="surface-textured bg-[var(--card-bg)] p-4 sm:p-5 rounded-3xl border border-[var(--card-border)] shadow-xs space-y-3">
        <div className="flex items-center gap-2.5">
          <Bell className="w-5 h-5 text-[var(--primary)]" />
          <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text)]">
            Smart Alerts &amp; Notifications
          </h3>
        </div>

        <div className="space-y-3 pt-1 text-xs sm:text-sm">
          {/* Feeding */}
          <div className="flex items-center justify-between gap-3 py-2 border-b border-[var(--card-border)]">
            <div>
              <div className="font-bold text-[var(--text)]">Feeding Alerts</div>
              <div className="text-xs text-[var(--text-muted)]">
                Reminders for morning/evening portions and overdue watchdog warnings
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.notifyFeeding}
              onChange={() => toggleSetting('notifyFeeding')}
              className="w-5 h-5 text-[var(--primary)] accent-[var(--primary)] rounded cursor-pointer shrink-0"
            />
          </div>

          {/* Meds */}
          <div className="flex items-center justify-between gap-3 py-2 border-b border-[var(--card-border)]">
            <div>
              <div className="font-bold text-[var(--text)]">Medication Reminders</div>
              <div className="text-xs text-[var(--text-muted)]">
                High-priority supplement dosages &amp; therapeutic schedules
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.notifyMeds}
              onChange={() => toggleSetting('notifyMeds')}
              className="w-5 h-5 text-[var(--primary)] accent-[var(--primary)] rounded cursor-pointer shrink-0"
            />
          </div>

          {/* Vaccinations */}
          <div className="flex items-center justify-between gap-3 py-2 border-b border-[var(--card-border)]">
            <div>
              <div className="font-bold text-[var(--text)]">Vaccination Triggers</div>
              <div className="text-xs text-[var(--text-muted)]">
                Core booster schedules and veterinary immunization alerts
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.notifyVaccinations}
              onChange={() => toggleSetting('notifyVaccinations')}
              className="w-5 h-5 text-[var(--primary)] accent-[var(--primary)] rounded cursor-pointer shrink-0"
            />
          </div>

          {/* Vet */}
          <div className="flex items-center justify-between gap-3 py-2 border-b border-[var(--card-border)]">
            <div>
              <div className="font-bold text-[var(--text)]">Vet &amp; Clinical Visits</div>
              <div className="text-xs text-[var(--text-muted)]">
                Appointment confirmations and clinical checkups
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.notifyVet}
              onChange={() => toggleSetting('notifyVet')}
              className="w-5 h-5 text-[var(--primary)] accent-[var(--primary)] rounded cursor-pointer shrink-0"
            />
          </div>

          {/* Achievements */}
          <div className="flex items-center justify-between gap-3 py-2 border-b border-[var(--card-border)]">
            <div>
              <div className="font-bold text-[var(--text)]">Achievements &amp; Milestones</div>
              <div className="text-xs text-[var(--text-muted)]">
                Instant alerts on level-ups, badge unlocks, and family streaks
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.notifyAchievements}
              onChange={() => toggleSetting('notifyAchievements')}
              className="w-5 h-5 text-[var(--primary)] accent-[var(--primary)] rounded cursor-pointer shrink-0"
            />
          </div>

          {/* Routine/Activity Reminders */}
          <div className="flex items-center justify-between gap-3 py-2 border-b border-[var(--card-border)]">
            <div>
              <div className="font-bold text-[var(--text)]">Daily Activity Summary</div>
              <div className="text-xs text-[var(--text-muted)]">
                Evening recap of steps, hydration &amp; care score
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.activityReminders}
              onChange={() => toggleSetting('activityReminders')}
              className="w-5 h-5 text-[var(--primary)] accent-[var(--primary)] rounded cursor-pointer shrink-0"
            />
          </div>
        </div>

        {/* Quiet Hours Sub-Section */}
        <div className="border-t border-[var(--card-border)] pt-3 mt-3 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Moon className="w-5 h-5 text-indigo-500 shrink-0" />
              <div>
                <div className="font-bold text-[var(--text)] text-xs sm:text-sm">Quiet Hours (Mute Alerts)</div>
                <div className="text-xs text-[var(--text-muted)]">
                  Do not send push notifications during specified sleep windows
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.quietHoursEnabled}
              onChange={() => toggleSetting('quietHoursEnabled')}
              className="w-5 h-5 text-[var(--primary)] accent-[var(--primary)] rounded cursor-pointer shrink-0"
            />
          </div>

          {settings.quietHoursEnabled && (
            <div className="grid grid-cols-2 gap-3 pt-1 text-xs sm:text-sm">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[var(--text-muted)] uppercase">Mute From</label>
                <input
                  type="time"
                  value={settings.quietHoursStart}
                  onChange={(e) => updateTimeSetting('quietHoursStart', e.target.value)}
                  className="w-full font-mono bg-[var(--background-alt)] border border-[var(--card-border)] rounded-xl px-3 py-2 min-h-[42px] text-sm text-[var(--text)] outline-none focus:border-[var(--primary)]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-[var(--text-muted)] uppercase">Mute Until</label>
                <input
                  type="time"
                  value={settings.quietHoursEnd}
                  onChange={(e) => updateTimeSetting('quietHoursEnd', e.target.value)}
                  className="w-full font-mono bg-[var(--background-alt)] border border-[var(--card-border)] rounded-xl px-3 py-2 min-h-[42px] text-sm text-[var(--text)] outline-none focus:border-[var(--primary)]"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Measurement Units */}
      <div className="surface-textured bg-[var(--card-bg)] p-4 sm:p-5 rounded-3xl border border-[var(--card-border)] shadow-xs space-y-3">
        <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text)]">
          Units of Measurement
        </h3>

        <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
          <div className="p-3.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-1">
            <span className="text-xs font-bold text-[var(--text-muted)] uppercase">
              Weight Metric
            </span>
            <div className="font-bold text-[var(--text)]">Kilograms (kg)</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-1">
            <span className="text-xs font-bold text-[var(--text-muted)] uppercase">
              Liquid Volume
            </span>
            <div className="font-bold text-[var(--text)]">Milliliters (ml)</div>
          </div>
        </div>
      </div>

      {/* Account & Authentication Tile (Log Out / Log In) */}
      <div className="surface-textured bg-[var(--card-bg)] p-4 sm:p-5 rounded-3xl border border-[var(--card-border)] shadow-xs space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[var(--primary)]/12 text-[var(--primary)] flex items-center justify-center font-bold shadow-2xs shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-base text-[var(--text)] flex items-center gap-2 flex-wrap">
                <span>Account &amp; Session</span>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase ${
                  (currentUser?.email || householdData.userProfile?.email) && !currentUser?.isAnonymous
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25'
                }`}>
                  {(currentUser?.email || householdData.userProfile?.email) && !currentUser?.isAnonymous ? 'Logged In' : 'Guest Mode'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5 truncate max-w-[220px] sm:max-w-[320px]">
                {currentUser?.email || householdData.userProfile?.email || 'Guest Caregiver Session (Unlinked)'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => setShowLogoutModal(true)}
                className="px-3.5 py-2 min-h-[40px] rounded-xl bg-red-500/12 hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/25 text-xs sm:text-sm font-bold transition flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                await logoutUserWithFirebase();
              }}
              className="px-3.5 py-2 min-h-[40px] rounded-xl bg-[var(--primary)]/12 hover:bg-[var(--primary)]/20 text-[var(--primary)] border border-[var(--primary)]/25 text-xs sm:text-sm font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In / Sign Up Page</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAuthInline(!showAuthInline)}
              className="px-3.5 py-2 min-h-[40px] rounded-xl bg-[var(--background-alt)] hover:border-[var(--primary)]/40 text-[var(--text)] border border-[var(--card-border)] text-xs sm:text-sm font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95"
            >
              <span>{showAuthInline ? 'Close' : 'Quick Switch'}</span>
            </button>
          </div>
        </div>

        {/* Inline Login / Sign-up form when expanded */}
        {showAuthInline && (
          <form onSubmit={handleAuthSubmit} className="pt-3 border-t border-[var(--card-border)] space-y-3 animate-in fade-in duration-200">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs sm:text-sm font-extrabold text-[var(--text)] uppercase tracking-wide">
                {authMode === 'signin' ? 'Sign In to Existing Account' : 'Create New Cloud Account'}
              </span>
              <div className="flex items-center gap-1 bg-[var(--background-alt)] border border-[var(--card-border)] p-1 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setAuthMode('signin')}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${authMode === 'signin' ? 'bg-[var(--card-bg)] text-[var(--text)] shadow-2xs' : 'text-[var(--text-muted)]'}`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${authMode === 'signup' ? 'bg-[var(--card-bg)] text-[var(--text)] shadow-2xs' : 'text-[var(--text-muted)]'}`}
                >
                  Sign Up
                </button>
              </div>
            </div>

            {authMode === 'signup' && (
              <div>
                <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Sarah Miller"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[var(--card-border)] bg-[var(--background-alt)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  placeholder="sarah@example.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 min-h-[44px] rounded-xl border border-[var(--card-border)] bg-[var(--background-alt)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-muted)] mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  placeholder="Min 6 characters"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 min-h-[44px] rounded-xl border border-[var(--card-border)] bg-[var(--background-alt)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isAuthSubmitting}
              className="w-full py-3 min-h-[46px] px-4 rounded-xl bg-[var(--primary)] text-white text-sm font-bold transition hover:brightness-105 shadow-xs flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            >
              {isAuthSubmitting ? (
                <span>Authenticating with Cloud...</span>
              ) : authMode === 'signin' ? (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Sign In &amp; Restore Session</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Create Account &amp; Sync Household</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>

      {/* System Reset Section */}
      <div className="surface-textured bg-[var(--card-bg)] p-4 sm:p-5 rounded-3xl border border-red-500/25 shadow-xs flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h3 className="font-display font-bold text-sm sm:text-base text-red-600 dark:text-red-400">
            System Reset
          </h3>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            Restore sample data and reset all counters
          </p>
        </div>

        {confirmReset ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetData}
              className="px-3.5 py-2 min-h-[40px] rounded-xl bg-red-600 text-white text-xs sm:text-sm font-bold shadow-2xs hover:bg-red-700 transition cursor-pointer"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3.5 py-2 min-h-[40px] rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-[var(--text)] text-xs sm:text-sm font-bold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="px-3.5 py-2 min-h-[40px] rounded-xl bg-red-500/12 hover:bg-red-500/20 text-red-600 dark:text-red-400 text-xs sm:text-sm font-bold border border-red-500/25 transition cursor-pointer"
          >
            Reset to Defaults
          </button>
        )}
      </div>

      {/* App Info Footer */}
      <div className="text-center py-3 text-[var(--text-muted)] text-xs space-y-0.5">
        <p className="font-display font-bold text-[var(--text)] text-sm">PAWdiCURE Companion Suite v2.4.0</p>
        <p>Built with clinical precision, React 19 &amp; Tailwind CSS</p>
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
      />
    </div>
  );
}
