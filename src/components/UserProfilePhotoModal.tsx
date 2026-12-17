import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  Camera,
  Upload,
  X,
  Sparkles,
  Check,
  Image as ImageIcon,
  Link,
  User,
  RotateCcw,
} from 'lucide-react';
import { processImageFile, PRESET_USER_AVATARS } from '../lib/imageUtils';
import { BlurImage } from './ui/BlurImage';

interface UserProfilePhotoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPhotoUpdated?: (photoUrl: string) => void;
}

export function UserProfilePhotoModal({
  isOpen,
  onClose,
  onPhotoUpdated,
}: UserProfilePhotoModalProps) {
  const { userProfile, currentUser, updateUserProfile, showToast } = useApp();

  const currentPhoto =
    userProfile?.photoURL ||
    userProfile?.avatar ||
    currentUser?.photoURL ||
    '';

  const [previewUrl, setPreviewUrl] = useState<string>(currentPhoto);
  const [activeTab, setActiveTab] = useState<'presets' | 'upload' | 'url'>('presets');
  const [customUrl, setCustomUrl] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = async (file: File) => {
    setErrorMsg('');
    setIsProcessing(true);
    try {
      const dataUrl = await processImageFile(file, 600, 0.88);
      setPreviewUrl(dataUrl);
    } catch (err: any) {
      setErrorMsg(err.message || 'Could not process this image file.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleApplyCustomUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrl.trim()) return;
    setPreviewUrl(customUrl.trim());
    setErrorMsg('');
  };

  const handleSavePhoto = async () => {
    if (!previewUrl) return;

    try {
      await updateUserProfile({
        photoURL: previewUrl,
        avatar: previewUrl,
      });

      if (onPhotoUpdated) {
        onPhotoUpdated(previewUrl);
      }

      showToast('Profile photo updated successfully! 📸✨', 'success', '👤');
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save profile picture.');
    }
  };

  const handleResetToGoogle = async () => {
    if (currentUser?.photoURL) {
      setPreviewUrl(currentUser.photoURL);
      await updateUserProfile({
        photoURL: currentUser.photoURL,
        avatar: currentUser.photoURL,
      });
      showToast('Reset to original account photo', 'info', '🔄');
      onClose();
    } else {
      const defaultAvatar = PRESET_USER_AVATARS[0].url;
      setPreviewUrl(defaultAvatar);
      await updateUserProfile({
        photoURL: defaultAvatar,
        avatar: defaultAvatar,
      });
      showToast('Reset to default profile photo', 'info', '🔄');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-100 z-10 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-orange-100 flex items-center justify-center text-[#ff6b4a]">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading font-black text-base text-slate-900">
                Change Profile Picture
              </h3>
              <p className="text-[11px] text-slate-500">
                Personalize your pet parent avatar
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Avatar Preview */}
        <div className="py-4 flex flex-col items-center justify-center border-b border-slate-100">
          <div className="relative">
            <BlurImage
              src={previewUrl}
              alt="Avatar Preview"
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover ring-4 ring-[#ff6b4a]/20 shadow-md transition-all"
              onError={() => {
                setPreviewUrl('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80');
              }}
            />
            <div className="absolute bottom-0 right-0 p-1.5 rounded-full bg-[#ff6b4a] text-white shadow-md border-2 border-white">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
          </div>
          <span className="text-xs font-bold text-slate-700 mt-2">
            {userProfile?.preferredName || userProfile?.displayName || currentUser?.displayName || 'Pet Parent'}
          </span>
          <span className="text-[10px] text-slate-400">Preview above</span>
        </div>

        {/* Tab Navigation */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-2xl mt-4 mb-4">
          <button
            type="button"
            onClick={() => setActiveTab('presets')}
            className={`py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'presets'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#ff6b4a]" />
            <span>Presets</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'upload'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Upload className="w-3.5 h-3.5 text-blue-500" />
            <span>Upload</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('url')}
            className={`py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'url'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Link className="w-3.5 h-3.5 text-emerald-500" />
            <span>Image URL</span>
          </button>
        </div>

        {errorMsg && (
          <div className="mb-3 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {errorMsg}
          </div>
        )}

        {/* Tab 1: Presets */}
        {activeTab === 'presets' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-500 font-medium">
              Pick a pet parent avatar or duo companion:
            </p>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5 max-h-60 overflow-y-auto p-1">
              {PRESET_USER_AVATARS.map((avatar) => {
                const isSelected = previewUrl === avatar.url;
                return (
                  <button
                    key={avatar.id}
                    type="button"
                    onClick={() => {
                      setPreviewUrl(avatar.url);
                      setErrorMsg('');
                    }}
                    className={`group relative rounded-2xl overflow-hidden aspect-square border-2 transition cursor-pointer ${
                      isSelected
                        ? 'border-[#ff6b4a] ring-2 ring-[#ff6b4a]/20 scale-95 shadow-md'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                    title={avatar.name}
                  >
                    <BlurImage
                      src={avatar.url}
                      alt={avatar.name}
                      className="w-full h-full object-cover transition duration-200 group-hover:scale-105"
                    />
                    {isSelected && (
                      <div className="absolute inset-0 bg-[#ff6b4a]/25 flex items-center justify-center">
                        <div className="w-5 h-5 rounded-full bg-[#ff6b4a] text-white flex items-center justify-center">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Upload */}
        {activeTab === 'upload' && (
          <div className="space-y-4">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileChange(e.target.files[0]);
                }
              }}
            />

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-3xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition ${
                isDragging
                  ? 'border-[#ff6b4a] bg-orange-50/50'
                  : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-orange-100 text-[#ff6b4a] flex items-center justify-center mb-2 shadow-2xs">
                <Upload className="w-6 h-6" />
              </div>
              <h4 className="font-heading font-bold text-sm text-slate-800">
                {isProcessing ? 'Optimizing photo...' : 'Click to upload or drag photo'}
              </h4>
              <p className="text-[11px] text-slate-500 mt-1 max-w-xs">
                PNG, JPG, HEIC, or WebP. Auto-scaled for smooth mobile performance.
              </p>
            </div>
          </div>
        )}

        {/* Tab 3: URL */}
        {activeTab === 'url' && (
          <form onSubmit={handleApplyCustomUrl} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Direct Image Web Link
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="flex-1 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#ff6b4a]/20"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-2xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition cursor-pointer"
                >
                  Apply
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Bottom Actions */}
        <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleResetToGoogle}
            className="px-3 py-2.5 rounded-2xl text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSavePhoto}
              disabled={isProcessing}
              className="px-6 py-2.5 rounded-2xl bg-[#ff6b4a] hover:bg-[#e05638] text-white text-xs font-bold shadow-md hover:shadow-lg transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>Save Photo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
