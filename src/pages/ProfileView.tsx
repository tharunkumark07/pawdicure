import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  User,
  Camera,
  Award,
  Flame,
  Gift,
  Heart,
  ShieldCheck,
  Mail,
  Phone,
  Edit3,
  Check,
  X,
  Plus,
  ChevronRight,
  Cloud,
  LogOut,
  Sparkles,
  Download,
  Moon,
  Sun,
  Palette,
  Clock,
  Dog,
  Cat,
  Share2,
  Compass,
} from 'lucide-react';
import { UserProfilePhotoModal } from '../components/UserProfilePhotoModal';
import { LogoutConfirmModal } from '../components/LogoutConfirmModal';
import { Pet } from '../types';
import { safeStorage } from '../lib/safeStorage';

export function ProfileView() {
  const {
    currentUser,
    userProfile,
    householdData,
    activePet,
    setActivePetId,
    setIsAddPetOpen,
    updateUserProfile,
    forceCloudSync,
    exportData,
    logoutUserWithFirebase,
    resendVerificationEmail,
    reloadUserProfile,
    showToast,
    navigate,
    currentTheme,
    setCurrentTheme,
    restartTutorial,
  } = useApp();

  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [isCheckingVerification, setIsCheckingVerification] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Auto theme state
  const [isAutoTheme, setIsAutoTheme] = useState(() => !safeStorage.getItem('pawdicure_app_theme'));

  const availableThemes = [
    {
      id: 'sunset',
      name: 'Sunset Warm',
      description: 'Coral & Sand',
      icon: Sparkles,
      colorSwatch: '#ff6b4a',
      colorBg: 'bg-[#ff6b4a]',
    },
    {
      id: 'forest',
      name: 'Forest Fresh',
      description: 'Emerald & Mint',
      icon: Sun,
      colorSwatch: '#059669',
      colorBg: 'bg-[#059669]',
    },
    {
      id: 'royal',
      name: 'Royal Ocean',
      description: 'Sapphire & Blue',
      icon: Sun,
      colorSwatch: '#2563eb',
      colorBg: 'bg-[#2563eb]',
    },
    {
      id: 'purple',
      name: 'Lavender Dream',
      description: 'Violet & Purple',
      icon: Sparkles,
      colorSwatch: '#7c3aed',
      colorBg: 'bg-[#7c3aed]',
    },
    {
      id: 'dark',
      name: 'Midnight Dark',
      description: 'Slate & Indigo',
      icon: Moon,
      colorSwatch: '#818cf8',
      colorBg: 'bg-[#818cf8]',
    },
    {
      id: 'glossy-black',
      name: 'Glossy Onyx',
      description: 'High Contrast Black',
      icon: Moon,
      colorSwatch: '#09090b',
      colorBg: 'bg-[#09090b]',
    },
    {
      id: 'light',
      name: 'Crisp Light',
      description: 'Bright Amber',
      icon: Sun,
      colorSwatch: '#f97316',
      colorBg: 'bg-[#f97316]',
    },
  ];

  const handleSelectTheme = (themeId: string, themeName: string) => {
    safeStorage.setItem('pawdicure_app_theme', themeId);
    setIsAutoTheme(false);
    setCurrentTheme(themeId);
    showToast(`App theme set to ${themeName}! 🎨`, 'success', '✨');
  };

  const handleToggleAutoTheme = (enable: boolean) => {
    if (enable) {
      safeStorage.removeItem('pawdicure_app_theme');
      setIsAutoTheme(true);
      const hour = new Date().getHours();
      let autoId = 'sunset';
      if (hour >= 5 && hour < 12) autoId = 'forest';
      else if (hour >= 12 && hour < 18) autoId = 'royal';
      setCurrentTheme(autoId);
      showToast('Auto Time-of-Day theme enabled! 🌅', 'info', '🕒');
    } else {
      safeStorage.setItem('pawdicure_app_theme', currentTheme);
      setIsAutoTheme(false);
      showToast('Theme locked to manual selection.', 'info', '🎨');
    }
  };

  // Countdown timer for email resend cooldown
  React.useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleResendVerification = async () => {
    if (resendCooldown > 0) return;
    const res = await resendVerificationEmail();
    if (res.success) {
      setResendCooldown(60);
    }
  };

  const handleCheckVerification = async () => {
    setIsCheckingVerification(true);
    try {
      await reloadUserProfile();
      if (currentUser?.emailVerified) {
        showToast('Email verified successfully! 🎉', 'success', '✅');
      } else {
        showToast('Email is not verified yet. Please check your inbox and click the verification link.', 'info', '✉️');
      }
    } finally {
      setIsCheckingVerification(false);
    }
  };

  // Editable Profile Form State
  const [displayName, setDisplayName] = useState(
    userProfile?.displayName || userProfile?.name || currentUser?.displayName || 'Pet Parent'
  );
  const [preferredName, setPreferredName] = useState(
    userProfile?.preferredName || userProfile?.displayName?.split(' ')[0] || 'Pet Parent'
  );
  const [email, setEmail] = useState(
    userProfile?.email || currentUser?.email || ''
  );
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [bio, setBio] = useState(
    (userProfile as any)?.bio || "Dedicated pet lover & Milo's chief scratch provider! 🐾"
  );

  const petList: Pet[] = Array.isArray(householdData.pets)
    ? householdData.pets
    : Object.values(householdData.pets || {});

  const currentPhoto =
    userProfile?.photoURL ||
    userProfile?.avatar ||
    currentUser?.photoURL ||
    '';

  const handleSaveProfileInfo = async () => {
    try {
      await updateUserProfile({
        name: displayName.trim() || 'Pet Parent',
        displayName: displayName.trim() || 'Pet Parent',
        preferredName: preferredName.trim() || displayName.trim() || 'Pet Parent',
        email: email.trim(),
        phone: phone.trim(),
        ...({ bio: bio.trim() } as any),
      });
      setIsEditingInfo(false);
      showToast('Profile information saved! ✨', 'success', '👤');
    } catch (err: any) {
      showToast(err.message || 'Failed to save changes.', 'error');
    }
  };

  const handleManualSync = async () => {
    setIsSyncingCloud(true);
    try {
      await forceCloudSync();
      showToast('Cloud database synchronized! ☁️', 'success', '🔄');
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const handleShareProfile = () => {
    if (navigator.share) {
      navigator.share({
        title: `${displayName}'s PAWdiCURE Profile`,
        text: `Check out ${activePet.name}'s care streak on PAWdiCURE! 🐾`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.href);
      showToast('Profile link copied to clipboard! 📋', 'success');
    }
  };

  return (
    <div className="flex flex-col w-full pb-28 space-y-4 animate-in fade-in duration-200">
      {/* Profile Photo Modal */}
      <UserProfilePhotoModal
        isOpen={isPhotoModalOpen}
        onClose={() => setIsPhotoModalOpen(false)}
      />

      {/* Logout Modal */}
      <LogoutConfirmModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
      />

      {/* 1. Hero Profile Header Card */}
      <div className="relative overflow-hidden rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-md p-5 sm:p-6">
        {/* Background Ambient Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--primary)]/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-amber-500/10 rounded-full blur-2xl pointer-events-none -ml-10 -mb-10" />

        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">
          {/* Avatar with Interactive Edit Overlay */}
          <div className="relative group shrink-0">
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden ring-4 ring-[var(--primary)]/20 shadow-lg bg-[var(--primary)]/10 flex items-center justify-center">
              {currentPhoto ? (
                <img
                  src={currentPhoto}
                  alt={displayName}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-full h-full bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] font-heading font-black text-3xl select-none">
                  {(preferredName || displayName || 'P').charAt(0).toUpperCase()}
                </div>
              )}
              <button
                type="button"
                onClick={() => setIsPhotoModalOpen(true)}
                className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[10px] font-bold cursor-pointer"
                title="Change profile picture"
              >
                <Camera className="w-5 h-5 mb-0.5" />
                <span>Change</span>
              </button>
            </div>

            {/* Quick Change Badge Button */}
            <button
              type="button"
              onClick={() => setIsPhotoModalOpen(true)}
              className="absolute bottom-0 right-0 p-2 rounded-full bg-[var(--primary)] text-white shadow-md border-2 border-white hover:scale-110 active:scale-95 transition-transform cursor-pointer"
              title="Change Profile Picture"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* User Info & Identity */}
          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="font-heading font-black text-xl sm:text-2xl text-[var(--text)] tracking-tight">
                {preferredName || displayName}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[10px] font-extrabold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                <span>Verified Parent</span>
              </span>
            </div>

            <p className="text-xs text-[var(--text-muted)] font-medium">
              {email || 'Guest Companion Caregiver'}
            </p>

            <p className="text-xs text-[var(--text)] italic pt-0.5 max-w-md">
              "{bio}"
            </p>

            {/* Action Chips */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsPhotoModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-[var(--primary)]/10 hover:bg-[var(--primary)]/20 border border-[var(--primary)]/20 text-[var(--primary)] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Change Photo</span>
              </button>

              <button
                type="button"
                onClick={() => setIsEditingInfo(!isEditingInfo)}
                className="px-3 py-1.5 rounded-xl bg-[var(--card-bg)] hover:bg-[var(--primary)]/5 border border-[var(--card-border)] text-[var(--text)] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Edit3 className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>{isEditingInfo ? 'Close Editor' : 'Edit Profile'}</span>
              </button>

              <button
                type="button"
                onClick={handleShareProfile}
                className="px-3 py-1.5 rounded-xl bg-[var(--card-bg)] hover:bg-[var(--primary)]/5 border border-[var(--card-border)] text-[var(--text-muted)] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                title="Share Profile"
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Stats Banner */}
        <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-[var(--card-border)]">
          <button
            type="button"
            onClick={() => navigate('/rewards')}
            className="p-2.5 rounded-2xl bg-[var(--primary)]/5 hover:bg-[var(--primary)]/10 border border-[var(--primary)]/15 transition flex flex-col items-center justify-center text-center cursor-pointer group"
          >
            <div className="flex items-center gap-1 text-[var(--primary)] font-black text-base sm:text-lg">
              <Gift className="w-4 h-4" />
              <span>{householdData.pawPoints || 0}</span>
            </div>
            <span className="text-[10px] font-bold text-[var(--text-muted)] group-hover:text-[var(--primary)] mt-0.5">
              Paw Points →
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/home')}
            className="p-2.5 rounded-2xl bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/15 transition flex flex-col items-center justify-center text-center cursor-pointer group"
          >
            <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-black text-base sm:text-lg">
              <Flame className="w-4 h-4 fill-amber-500/30" />
              <span>{activePet.streakDays ?? householdData.streakDays ?? 5}d</span>
            </div>
            <span className="text-[10px] font-bold text-[var(--text-muted)] group-hover:text-amber-600 mt-0.5">
              Care Streak
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/badges')}
            className="p-2.5 rounded-2xl bg-purple-500/5 hover:bg-purple-500/10 border border-purple-500/15 transition flex flex-col items-center justify-center text-center cursor-pointer group"
          >
            <div className="flex items-center gap-1 text-purple-600 dark:text-purple-400 font-black text-base sm:text-lg">
              <Award className="w-4 h-4" />
              <span>{(householdData.trophies || []).filter((t) => t.unlocked).length || 8}</span>
            </div>
            <span className="text-[10px] font-bold text-[var(--text-muted)] group-hover:text-purple-600 mt-0.5">
              Badges Won →
            </span>
          </button>
        </div>
      </div>

      {/* 2. Inline Profile Editor (Toggled on "Edit Profile") */}
      {isEditingInfo && (
        <div className="rounded-3xl bg-[var(--card-bg)] border border-[var(--primary)]/30 p-5 shadow-lg space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--card-border)]">
            <div className="flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-[var(--primary)]" />
              <h3 className="font-heading font-bold text-sm text-[var(--text)]">
                Edit Caregiver Profile
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setIsEditingInfo(false)}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[var(--text)] mb-1">
                Full Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Sarah Miller"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[var(--background)] border border-[var(--card-border)] text-xs text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text)] mb-1">
                Preferred Call Name
              </label>
              <input
                type="text"
                value={preferredName}
                onChange={(e) => setPreferredName(e.target.value)}
                placeholder="e.g. Sarah"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[var(--background)] border border-[var(--card-border)] text-xs text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text)] mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[var(--background)] border border-[var(--card-border)] text-xs text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text)] mb-1">
                Phone Number (Emergency)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(555) 019-2831"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[var(--background)] border border-[var(--card-border)] text-xs text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[var(--text)] mb-1">
                Care Motto / Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={2}
                placeholder="Share your pet care motto..."
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[var(--background)] border border-[var(--card-border)] text-xs text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsEditingInfo(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[var(--text-muted)] hover:bg-[var(--card-border)]/50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveProfileInfo}
              className="px-5 py-2 rounded-xl bg-[var(--primary)] hover:opacity-90 text-white text-xs font-bold shadow-md transition flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      )}

      {/* 3. My Companions Roster */}
      <div className="rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] p-5 shadow-xs space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-2xl bg-orange-500/10 text-[var(--primary)] flex items-center justify-center">
              <Dog className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-heading font-black text-sm text-[var(--text)]">
                Household Companions
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                {petList.length} registered {petList.length === 1 ? 'pet' : 'pets'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsAddPetOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold hover:opacity-90 transition flex items-center gap-1 cursor-pointer shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Pet</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {petList.map((pet) => {
            const isActive = pet.id === activePet.id;
            return (
              <div
                key={pet.id}
                onClick={() => {
                  setActivePetId(pet.id);
                  showToast(`Switched active companion to ${pet.name}! 🐾`, 'info');
                }}
                className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                  isActive
                    ? 'bg-[var(--primary)]/10 border-[var(--primary)]/40 shadow-xs'
                    : 'bg-[var(--background)] border-[var(--card-border)] hover:border-[var(--primary)]/30'
                }`}
              >
                <img
                  src={pet.avatarUrl}
                  alt={pet.name}
                  className="w-12 h-12 rounded-xl object-cover ring-2 ring-[var(--primary)]/20 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-heading font-bold text-xs text-[var(--text)] truncate">
                      {pet.name}
                    </span>
                    {isActive ? (
                      <span className="text-[9px] font-extrabold text-[var(--primary)] bg-[var(--primary)]/15 px-2 py-0.5 rounded-full">
                        Active
                      </span>
                    ) : (
                      <span className="text-[9px] text-[var(--text-muted)] hover:text-[var(--primary)]">
                        Tap to select
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-[var(--text-muted)] truncate">
                    {pet.breed} • {pet.age}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. App Preferences & Appearance */}
      <div className="rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8.5 h-8.5 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
              <Palette className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-heading font-black text-sm text-[var(--text)]">
                App Appearance & Theme
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                Customize visual theme and ambient palette
              </p>
            </div>
          </div>

          <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/20 capitalize">
            {availableThemes.find((t) => t.id === currentTheme)?.name || currentTheme}
          </span>
        </div>

        {/* Auto Time-of-Day Toggle */}
        <div className="p-3.5 rounded-2xl bg-[var(--background)] border border-[var(--card-border)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-[var(--primary)]" />
            <div>
              <span className="block text-xs font-bold text-[var(--text)]">
                Auto Time-of-Day Theme
              </span>
              <span className="block text-[10px] text-[var(--text-muted)]">
                {isAutoTheme ? 'Active: Changes theme at Morning, Afternoon & Evening' : 'Manual mode: Theme locked to your selection'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleToggleAutoTheme(!isAutoTheme)}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
              isAutoTheme ? 'bg-[var(--primary)]' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                isAutoTheme ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Theme Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
          {availableThemes.map((theme) => {
            const isSelected = currentTheme === theme.id;
            const Icon = theme.icon;

            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => handleSelectTheme(theme.id, theme.name)}
                className={`p-3 rounded-2xl border text-left transition relative flex flex-col justify-between gap-2 cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--primary)]/10 border-[var(--primary)] ring-2 ring-[var(--primary)]/20 shadow-xs'
                    : 'bg-[var(--background)] border-[var(--card-border)] hover:border-[var(--primary)]/30'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/60 shadow-2xs inline-block"
                      style={{ backgroundColor: theme.colorSwatch }}
                    />
                    <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-[var(--primary)]' : 'text-[var(--text-muted)]'}`} />
                  </div>
                  {isSelected && (
                    <div className="w-4 h-4 rounded-full bg-[var(--primary)] text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                  )}
                </div>

                <div>
                  <span className={`block text-xs font-bold ${isSelected ? 'text-[var(--primary)]' : 'text-[var(--text)]'}`}>
                    {theme.name}
                  </span>
                  <span className="block text-[9px] text-[var(--text-muted)] truncate">
                    {theme.description}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Email Verification Status Card (for registered accounts) */}
      {currentUser && !currentUser.isAnonymous && (
        <div className={`rounded-3xl border p-5 shadow-xs space-y-3.5 ${
          currentUser.emailVerified
            ? 'bg-emerald-500/5 border-emerald-500/20'
            : 'bg-amber-500/5 border-amber-500/25'
        }`}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                currentUser.emailVerified
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
              }`}>
                {currentUser.emailVerified ? (
                  <ShieldCheck className="w-5 h-5" />
                ) : (
                  <Mail className="w-5 h-5" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-heading font-black text-sm text-[var(--text)]">
                    {currentUser.emailVerified ? 'Email Verified' : 'Email Not Verified'}
                  </h3>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    currentUser.emailVerified
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                  }`}>
                    {currentUser.emailVerified ? 'Secure' : 'Action Required'}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {currentUser.email || 'Your account email'}
                </p>
                {!currentUser.emailVerified && (
                  <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-1 font-medium">
                    Please verify your email address to ensure seamless account recovery and security.
                  </p>
                )}
              </div>
            </div>
          </div>

          {!currentUser.emailVerified && (
            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-amber-500/15">
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={resendCooldown > 0}
                className="px-3.5 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-bold shadow-xs hover:opacity-95 transition disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>
                  {resendCooldown > 0
                    ? `Resend available in ${resendCooldown}s`
                    : 'Resend Verification Email'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCheckVerification}
                disabled={isCheckingVerification}
                className="px-3.5 py-2 rounded-xl bg-[var(--card-bg)] hover:bg-[var(--primary)]/5 border border-[var(--card-border)] text-xs font-bold text-[var(--text)] transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Check className={`w-3.5 h-3.5 ${isCheckingVerification ? 'animate-spin' : ''}`} />
                <span>{isCheckingVerification ? 'Checking...' : 'Check Verification Status'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* 5. Cloud Sync & Data Backup */}
      <div className="rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] p-5 shadow-xs space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <Cloud className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-heading font-black text-sm text-[var(--text)]">
                Cloud Sync & Data
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                {currentUser?.isAnonymous
                  ? 'Guest Sandbox Mode'
                  : `Signed in as ${currentUser?.email || 'Authenticated User'}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleManualSync}
            disabled={isSyncingCloud}
            className="px-3 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/20 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Cloud className={`w-3.5 h-3.5 ${isSyncingCloud ? 'animate-spin' : ''}`} />
            <span>{isSyncingCloud ? 'Syncing...' : 'Sync Now'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={exportData}
            className="px-3.5 py-2 rounded-2xl bg-[var(--background)] hover:bg-[var(--card-border)]/40 border border-[var(--card-border)] text-xs font-bold text-[var(--text)] transition flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Download Data Backup (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/settings')}
            className="px-3.5 py-2 rounded-2xl bg-[var(--background)] hover:bg-[var(--card-border)]/40 border border-[var(--card-border)] text-xs font-bold text-[var(--text)] transition flex items-center gap-2 cursor-pointer"
          >
            <span>More Settings →</span>
          </button>
        </div>
      </div>

      {/* 5.5 Interactive Tour Trigger */}
      <div className="rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] p-5 shadow-xs flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center font-bold shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading font-black text-sm text-[var(--text)]">Interactive Guided App Tour</h3>
            <p className="text-xs text-[var(--text-muted)]">Replay the step-by-step feature spotlight and tutorial anytime</p>
          </div>
        </div>

        <button
          type="button"
          onClick={restartTutorial}
          className="px-4 py-2 rounded-2xl bg-[var(--primary)] text-white text-xs font-extrabold hover:bg-[var(--primary-hover)] transition shadow-xs cursor-pointer active:scale-95 shrink-0"
        >
          Start Tour 🚀
        </button>
      </div>

      {/* 6. Sign Out Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => setShowLogoutModal(true)}
          className="w-full py-3.5 px-4 rounded-3xl bg-rose-500/10 hover:bg-rose-500/15 border border-rose-500/25 text-rose-600 dark:text-rose-400 font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out of PAWdiCURE</span>
        </button>
      </div>

      {/* Logout Confirmation Modal */}
      <LogoutConfirmModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
      />
    </div>
  );
}
