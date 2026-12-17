import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Camera,
  Plus,
  Heart,
  Trash2,
  Calendar,
  Sparkles,
  Smile,
  X,
  Share2,
  Image as ImageIcon,
} from 'lucide-react';
import { BondMemory } from '../types';
import { triggerHaptic } from '../lib/haptics';
import { MobileBottomSheet } from '../components/ui/MobileBottomSheet';
import { TapButton } from '../components/ui/TapButton';
import { EmptyState } from '../components/ui/EmptyState';
import { BlurImage } from '../components/ui/BlurImage';

export function MemoriesView() {
  const {
    activePet,
    householdData,
    addMemory,
    deleteMemory,
    likeMemory,
    showToast,
  } = useApp();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [caption, setCaption] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [imageUrl, setImageUrl] = useState(
    'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=80'
  );
  const [mood, setMood] = useState('Happy & Playful 🎾');

  const memories = (householdData.memories || []).filter(
    (m) => m.petId === activePet.id
  );

  const handleShare = async (mem: any) => {
    triggerHaptic('light');
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${activePet.name}'s Memory`,
          text: mem.caption || mem.desc,
          url: window.location.href,
        });
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          console.error('Error sharing:', error);
          showToast('Failed to share memory.', 'error');
        }
      }
    } else {
      showToast('Sharing is not supported on this device.', 'error');
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim()) {
      showToast('Please add a memory caption!', 'error');
      return;
    }

    addMemory({
      petId: activePet.id,
      imageUrl,
      caption: caption.trim(),
      date,
      mood,
      likes: 1,
    });

    setCaption('');
    setIsAddOpen(false);
  };

  const sampleImages = [
    'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80',
  ];

  return (
    <div className="flex flex-col w-full pb-14 space-y-4 animate-in fade-in duration-200">
      {/* Header */}
      <div className="surface-textured bg-[var(--card-bg)] rounded-3xl p-4 sm:p-5 border border-[var(--card-border)] flex items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--primary)]/15 text-xs font-bold text-[var(--primary)] shadow-2xs mb-1.5">
            <Camera className="w-3.5 h-3.5" />
            <span>Companion Journal</span>
          </span>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[var(--text)]">
            {activePet.name}'s Memories
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
            Cherish moments, daily milestones &amp; growth photos
          </p>
        </div>

        <TapButton
          onClick={() => setIsAddOpen(true)}
          className="px-4 py-2.5 rounded-2xl bg-[var(--primary)] text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-md transition shrink-0 min-h-[42px]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Moment</span>
        </TapButton>
      </div>

      {/* Grid of Memories or Empty State */}
      {memories.length === 0 ? (
        <EmptyState
          icon={Camera}
          title="No memories added yet"
          description={`Capture and cherish special moments, photo milestones, and growth memories for ${activePet.name}.`}
          actionLabel="Add First Moment"
          onAction={() => setIsAddOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {memories.map((mem) => (
          <div
            key={mem.id}
            className="surface-textured bg-[var(--card-bg)] rounded-3xl border border-[var(--card-border)] overflow-hidden shadow-xs hover:shadow-md transition flex flex-col group"
          >
            <div className="relative aspect-4/3 w-full bg-[var(--background-alt)] overflow-hidden">
              <BlurImage
                src={mem.imageUrl}
                alt={mem.caption}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
              <div className="absolute top-3 left-3 bg-black/65 backdrop-blur-md px-3 py-1 rounded-xl text-white text-xs font-mono font-bold flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>{mem.date}</span>
              </div>
              <button
                type="button"
                onClick={() => deleteMemory(mem.id)}
                className="absolute top-3 right-3 p-2 rounded-xl bg-black/55 hover:bg-red-600 text-white transition sm:opacity-0 sm:group-hover:opacity-100 opacity-100 min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
                title="Delete memory"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <span className="text-xs font-bold text-[var(--text)] bg-[var(--background-alt)] border border-[var(--card-border)] px-2.5 py-1 rounded-md inline-block mb-1.5">
                  {mem.mood}
                </span>
                <p className="text-sm text-[var(--text)] font-semibold leading-relaxed">
                  {mem.caption}
                </p>
              </div>

              <div className="pt-2.5 border-t border-[var(--card-border)] flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-[var(--text-muted)] truncate pr-2">
                  {activePet.name} • {activePet.breed}
                </span>

                <div className="flex items-center gap-2 shrink-0">
                  <TapButton
                    onClick={() => handleShare(mem)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-[var(--text)] text-xs font-bold transition min-h-[38px]"
                    title="Share memory"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Share</span>
                  </TapButton>
                  <TapButton
                    onClick={() => likeMemory(mem.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/25 text-rose-500 text-xs font-mono font-bold transition min-h-[38px]"
                  >
                    <Heart className="w-3.5 h-3.5 fill-rose-500" />
                    <span>{mem.likes}</span>
                  </TapButton>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      )}

      {/* Add Memory Modal */}
      <MobileBottomSheet
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        fullHeight={true}
        title={
          <div className="flex items-center gap-2">
            <h3 className="font-display font-bold text-lg text-[var(--text)]">
              Log New Memory
            </h3>
          </div>
        }
      >
        <form onSubmit={handleCreate} className="mt-2 space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-bold text-[var(--text)] mb-1.5">
                  Photo Preview / Select Preset
                </label>
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                  {sampleImages.map((url, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setImageUrl(url)}
                      className={`w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition cursor-pointer ${
                        imageUrl === url
                          ? 'border-[var(--primary)] ring-2 ring-[var(--primary)]/20 scale-105'
                          : 'border-[var(--card-border)] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <BlurImage src={url} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-[var(--text)] mb-1.5">
                  Caption / Story *
                </label>
                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="e.g. Milo conquered the big boulder trail at Redwood Grove!"
                  rows={3}
                  className="w-full px-3.5 py-3 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] resize-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-[var(--text)] mb-1.5">
                    Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold text-[var(--text)] mb-1.5">
                    Mood / Tag
                  </label>
                  <input
                    type="text"
                    value={mood}
                    onChange={(e) => setMood(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] min-h-[44px]"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="flex-1 py-3 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-[var(--text)] text-sm font-bold transition min-h-[44px] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-[var(--primary)] hover:opacity-90 text-white text-sm font-bold shadow-md shadow-[var(--primary)]/20 transition min-h-[44px] cursor-pointer"
                >
                  Save to Journal (+35 XP)
                </button>
              </div>
            </form>
      </MobileBottomSheet>
    </div>
  );
}
