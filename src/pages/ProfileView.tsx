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
  LogIn,
  Sparkles,
  Download,
  Palette,
  Dog,
  Cat,
  Share2,
  Compass,
} from 'lucide-react';
import { UserProfilePhotoModal } from '../components/UserProfilePhotoModal';
import { LogoutConfirmModal } from '../components/LogoutConfirmModal';
import { Pet } from '../types';
import { BlurImage } from '../components/ui/BlurImage';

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
    restartTutorial,
  } = useApp();

  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [isCheckingVerification, setIsCheckingVerification] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const availableThemes = [
    { id: 'morning', name: 'Morning Sunshine' },
    { id: 'afternoon', name: 'Afternoon Sun' },
    { id: 'sunset', name: 'Evening Sunset' },
    { id: 'night', name: 'Night Scenery (OLED)' },
    { id: 'forest', name: 'Forest Fresh' },
    { id: 'royal', name: 'Royal Ocean' },
    { id: 'purple', name: 'Lavender Dream' },
    { id: 'glossy-black', name: 'Glossy Onyx' },
    { id: 'light', name: 'Crisp Light' },
  ];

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
      const synced = await forceCloudSync();
      if (synced) {
        showToast('Cloud database synchronized! ☁️', 'success', '🔄');
      } else {
        showToast('Saved locally — cloud sync pending.', 'info', '💾');
      }
    } catch (err: any) {
      showToast(err?.message || 'Cloud sync failed. Please try again.', 'error');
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
      <div className="surface-textured relative overflow-hidden rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-md p-5 sm:p-6">
        {/* Background Ambient Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--primary)]/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-amber-500/10 rounded-full blur-2xl pointer-events-none -ml-10 -mb-10" />

        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-left">
          {/* Avatar with Interactive Edit Overlay */}
          <div className="relative group shrink-0">
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden ring-4 ring-[var(--primary)]/20 shadow-lg bg-[var(--primary)]/10 flex items-center justify-center">
              {currentPhoto ? (
                <BlurImage
                  src={currentPhoto}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-full h-full bg-[var(--primary)]/15 flex items-center justify-center text-[var(--primary)] font-display font-bold text-3xl select-none">
                  {(preferredName || displayName || 'P').charAt(0).toUpperCase()}
                </div>
              )}
              <button
                type="button"
                onClick={() => setIsPhotoModalOpen(true)}
                className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-xs font-bold cursor-pointer"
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
              className="absolute bottom-0 right-0 p-2 rounded-full bg-[var(--primary)] text-white shadow-md border-2 border-[var(--card-bg)] hover:scale-110 active:scale-95 transition-transform cursor-pointer"
              title="Change Profile Picture"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>

          {/* User Info & Identity */}
          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--text)] tracking-tight">
                {preferredName || displayName}
              </h1>
              <span className="px-3 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 text-xs font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Parent</span>
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[var(--text-muted)] font-medium">
              {email || 'Guest Companion Caregiver'}
            </p>

            <p className="text-xs sm:text-sm text-[var(--text)] italic pt-0.5 max-w-md">
              "{bio}"
            </p>

            {/* Action Chips */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsPhotoModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-[var(--primary)]/15 hover:bg-[var(--primary)]/25 border border-[var(--primary)]/25 text-[var(--primary)] text-xs sm:text-sm font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs min-h-[40px]"
              >
                <Camera className="w-4 h-4" />
                <span>Change Photo</span>
              </button>

              <button
                type="button"
                onClick={() => setIsEditingInfo(!isEditingInfo)}
                className="px-3.5 py-2 rounded-xl bg-[var(--background-alt)] hover:bg-[var(--primary)]/10 border border-[var(--card-border)] text-[var(--text)] text-xs sm:text-sm font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs min-h-[40px]"
              >
                <Edit3 className="w-4 h-4 text-[var(--text-muted)]" />
                <span>{isEditingInfo ? 'Close Editor' : 'Edit Profile'}</span>
              </button>

              <button
                type="button"
                onClick={handleShareProfile}
                className="px-3.5 py-2 rounded-xl bg-[var(--background-alt)] hover:bg-[var(--primary)]/10 border border-[var(--card-border)] text-[var(--text-muted)] text-xs sm:text-sm font-bold transition flex items-center gap-1.5 cursor-pointer min-h-[40px]"
                title="Share Profile"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Stats Banner */}
        <div className="grid grid-cols-3 gap-2.5 mt-5 pt-4 border-t border-[var(--card-border)]">
          <button
            type="button"
            onClick={() => navigate('/rewards')}
            className="p-3 rounded-2xl bg-[var(--primary)]/10 hover:bg-[var(--primary)]/15 border border-[var(--primary)]/20 transition flex flex-col items-center justify-center text-center cursor-pointer group min-h-[68px]"
          >
            <div className="flex items-center gap-1 text-[var(--primary)] font-mono font-bold text-lg sm:text-xl">
              <Gift className="w-4 h-4" />
              <span>{householdData.pawPoints || 0}</span>
            </div>
            <span className="text-xs font-bold text-[var(--text-muted)] group-hover:text-[var(--primary)] mt-0.5">
              Paw Points →
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/home')}
            className="p-3 rounded-2xl bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/20 transition flex flex-col items-center justify-center text-center cursor-pointer group min-h-[68px]"
          >
            <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-mono font-bold text-lg sm:text-xl">
              <Flame className="w-4 h-4 fill-amber-500/30" />
              <span>{activePet.streakDays ?? householdData.streakDays ?? 0}d</span>
            </div>
            <span className="text-xs font-bold text-[var(--text-muted)] group-hover:text-amber-600 mt-0.5">
              Care Streak
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/badges')}
            className="p-3 rounded-2xl bg-purple-500/10 hover:bg-purple-500/15 border border-purple-500/20 transition flex flex-col items-center justify-center text-center cursor-pointer group min-h-[68px]"
          >
            <div className="flex items-center gap-1 text-purple-600 dark:text-purple-400 font-mono font-bold text-lg sm:text-xl">
              <Award className="w-4 h-4" />
              <span>{(householdData.trophies || []).filter((t) => t.unlocked).length}</span>
            </div>
            <span className="text-xs font-bold text-[var(--text-muted)] group-hover:text-purple-600 mt-0.5">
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
      <div className="surface-textured rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] p-5 shadow-xs space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-orange-500/15 text-[var(--primary)] flex items-center justify-center shrink-0">
              <Dog className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg text-[var(--text)]">
                Household Companions
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                {petList.length} registered {petList.length === 1 ? 'pet' : 'pets'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsAddPetOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[var(--primary)] text-white text-xs sm:text-sm font-bold hover:opacity-90 transition flex items-center gap-1.5 cursor-pointer shadow-2xs min-h-[40px] shrink-0"
          >
            <Plus className="w-4 h-4" />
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
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 min-h-[68px] ${
                  isActive
                    ? 'bg-[var(--primary)]/15 border-[var(--primary)]/40 shadow-xs'
                    : 'bg-[var(--background-alt)] border-[var(--card-border)] hover:border-[var(--primary)]/30'
                }`}
              >
                <BlurImage
                  src={pet.avatarUrl}
                  alt={pet.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-xl object-cover ring-2 ring-[var(--primary)]/20 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm sm:text-base text-[var(--text)] truncate">
                      {pet.name}
                    </span>
                    {isActive ? (
                      <span className="text-xs font-bold text-[var(--primary)] bg-[var(--primary)]/15 px-2.5 py-0.5 rounded-full shrink-0">
                        Active
                      </span>
                    ) : (
                      <span className="text-xs text-[var(--text-muted)] hover:text-[var(--primary)] shrink-0">
                        Select
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                    {pet.breed} • {pet.age}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. App Preferences & Appearance (Managed in Settings) */}
      <div className="surface-textured rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] p-5 shadow-xs flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[var(--primary)]/15 text-[var(--primary)] flex items-center justify-center shrink-0">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base sm:text-lg text-[var(--text)]">
              App Theme &amp; Display
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              Current: <strong className="text-[var(--text)]">{availableThemes.find((t) => t.id === currentTheme)?.name || currentTheme}</strong>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/settings')}
          className="px-4 py-2.5 rounded-2xl bg-[var(--primary)] text-white text-xs sm:text-sm font-bold hover:opacity-90 transition shadow-xs cursor-pointer active:scale-95 shrink-0 min-h-[42px] flex items-center gap-1.5"
        >
          <span>Change Theme in Settings</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Email Verification Status Card (for registered accounts) */}
      {currentUser && !currentUser.isAnonymous && (
        <div className={`surface-textured rounded-3xl border p-5 shadow-xs space-y-3.5 ${
          currentUser.emailVerified
            ? 'bg-emerald-500/5 border-emerald-500/20'
            : 'bg-amber-500/5 border-amber-500/25'
        }`}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                currentUser.emailVerified
                  ? 'bg-emerald-500/15 text-emerald-500'
                  : 'bg-amber-500/15 text-amber-500'
              }`}>
                {currentUser.emailVerified ? (
                  <ShieldCheck className="w-5 h-5" />
                ) : (
                  <Mail className="w-5 h-5" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-display font-bold text-base text-[var(--text)]">
                    {currentUser.emailVerified ? 'Email Verified' : 'Email Not Verified'}
                  </h3>
                  <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                    currentUser.emailVerified
                      ? 'bg-emerald-500/15 text-emerald-500'
                      : 'bg-amber-500/15 text-amber-500'
                  }`}>
                    {currentUser.emailVerified ? 'Secure' : 'Action Required'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
                  {currentUser.email || 'Your account email'}
                </p>
                {!currentUser.emailVerified && (
                  <p className="text-xs text-amber-500 mt-1 font-medium">
                    Please verify your email address to ensure seamless account recovery and security.
                  </p>
                )}
              </div>
            </div>
          </div>

          {!currentUser.emailVerified && (
            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-amber-500/15">
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={resendCooldown > 0}
                className="px-4 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs sm:text-sm font-bold shadow-xs hover:opacity-95 transition disabled:opacity-50 flex items-center gap-1.5 cursor-pointer min-h-[42px]"
              >
                <Mail className="w-4 h-4" />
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
                className="px-4 py-2.5 rounded-xl bg-[var(--card-bg)] hover:bg-[var(--primary)]/5 border border-[var(--card-border)] text-xs sm:text-sm font-bold text-[var(--text)] transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 min-h-[42px]"
              >
                {isCheckingVerification ? (
                  <div className="skeleton-shimmer w-4 h-4 rounded-md" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>{isCheckingVerification ? 'Checking...' : 'Check Verification Status'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* 5. Cloud Sync & Data Backup */}
      <div className="surface-textured rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg text-[var(--text)]">
                Cloud Sync &amp; Data
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-muted)]">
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
            className="px-4 py-2 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 text-blue-500 border border-blue-500/25 text-xs sm:text-sm font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 min-h-[42px] shrink-0"
          >
            {isSyncingCloud ? (
              <div className="skeleton-shimmer w-4 h-4 rounded-md" />
            ) : (
              <Cloud className="w-4 h-4" />
            )}
            <span>{isSyncingCloud ? 'Syncing...' : 'Sync Now'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={exportData}
            className="px-4 py-2.5 rounded-2xl bg-[var(--background-alt)] hover:bg-[var(--card-border)]/40 border border-[var(--card-border)] text-xs sm:text-sm font-bold text-[var(--text)] transition flex items-center gap-2 cursor-pointer min-h-[42px]"
          >
            <Download className="w-4 h-4 text-[var(--text-muted)]" />
            <span>Download Data Backup (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/settings')}
            className="px-4 py-2.5 rounded-2xl bg-[var(--background-alt)] hover:bg-[var(--card-border)]/40 border border-[var(--card-border)] text-xs sm:text-sm font-bold text-[var(--text)] transition flex items-center gap-2 cursor-pointer min-h-[42px]"
          >
            <span>More Settings →</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              await logoutUserWithFirebase();
            }}
            className="px-4 py-2.5 rounded-2xl bg-[var(--primary)]/12 hover:bg-[var(--primary)]/20 border border-[var(--primary)]/25 text-xs sm:text-sm font-bold text-[var(--primary)] transition flex items-center gap-2 cursor-pointer min-h-[42px]"
          >
            <LogIn className="w-4 h-4" />
            <span>{currentUser?.isAnonymous ? 'Sign In / Create Account' : 'Switch Account (Login Page)'}</span>
          </button>
        </div>
      </div>

      {/* 5.5 Interactive Tour Trigger */}
      <div className="surface-textured rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] p-5 shadow-xs flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[var(--primary)]/15 text-[var(--primary)] flex items-center justify-center font-bold shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text)]">Interactive Guided App Tour</h3>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">Replay the step-by-step feature spotlight and tutorial anytime</p>
          </div>
        </div>

        <button
          type="button"
          onClick={restartTutorial}
          className="px-4 py-2.5 rounded-2xl bg-[var(--primary)] text-white text-xs sm:text-sm font-extrabold hover:bg-[var(--primary-hover)] transition shadow-xs cursor-pointer active:scale-95 shrink-0 min-h-[42px]"
        >
          Start Tour
        </button>
      </div>

      {/* 6. Sign Out / Go to Login Page */}
      <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={async () => {
            await logoutUserWithFirebase();
          }}
          className="w-full py-3.5 px-4 rounded-3xl bg-[var(--primary)]/10 hover:bg-[var(--primary)]/20 border border-[var(--primary)]/25 text-[var(--primary)] font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer shadow-2xs min-h-[48px]"
        >
          <LogIn className="w-4 h-4" />
          <span>Go to Login / Sign Up Page</span>
        </button>

        <button
          type="button"
          onClick={() => setShowLogoutModal(true)}
          className="w-full py-3.5 px-4 rounded-3xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-500 font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer shadow-2xs min-h-[48px]"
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
