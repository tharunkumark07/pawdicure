import React, { useRef, useState, useEffect } from 'react';
import {
  Image as ImageIcon,
  ChevronRight,
  ChevronLeft,
  Calendar,
  Sparkles,
  Camera,
  MapPin,
} from 'lucide-react';
import { BondMemory } from '../types';
import { triggerHaptic } from '../lib/haptics';
import { BlurImage } from './ui/BlurImage';

interface GalleryWidgetProps {
  memories: BondMemory[];
  petName: string;
  petSpecies?: string;
  onOpenMemoryView: () => void;
  className?: string;
}

export function GalleryWidget({
  memories,
  petName,
  petSpecies = 'Dog',
  onOpenMemoryView,
  className = '',
}: GalleryWidgetProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  // Prepare the latest 3 memories with safe fallback so the carousel always shows 3 rich cards
  const fallbackMemories: BondMemory[] = [
    {
      id: `fallback-mem-1`,
      petId: 'active',
      title: `${petName}'s Golden Afternoon Walk`,
      date: 'Today',
      xp: 120,
      location: 'Sunny Meadows Trail',
      desc: `High spirits and tail wags exploring the open greenery.`,
      tags: ['Outdoor', 'Trail', 'Happy'],
      imageUrl: petSpecies.toLowerCase() === 'cat'
        ? 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=600&q=80'
        : 'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=600&q=80',
      createdAt: Date.now() - 3600000 * 24,
    },
    {
      id: `fallback-mem-2`,
      petId: 'active',
      title: `${petName}'s Cozy Snuggle & Rest`,
      date: 'Yesterday',
      xp: 90,
      location: 'Fleece Pet Blanket',
      desc: `Deep relaxed slumber after an active training session.`,
      tags: ['Nap', 'Cozy', 'Wellness'],
      imageUrl: petSpecies.toLowerCase() === 'cat'
        ? 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=600&q=80'
        : 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80',
      createdAt: Date.now() - 3600000 * 48,
    },
    {
      id: `fallback-mem-3`,
      petId: 'active',
      title: `${petName}'s Healthy Wellness Milestone`,
      date: 'This Week',
      xp: 150,
      location: 'Care Clinic Checkup',
      desc: `Vitals verified in pristine range with top-tier nutrition scores.`,
      tags: ['Health', 'Milestone', 'Care'],
      imageUrl: petSpecies.toLowerCase() === 'cat'
        ? 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=600&q=80'
        : 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=600&q=80',
      createdAt: Date.now() - 3600000 * 72,
    },
  ];

  // Take latest memories, pad if fewer than 3
  const effectiveMemories: BondMemory[] = React.useMemo(() => {
    const list = [...memories];
    if (list.length >= 3) {
      return list.slice(0, 3);
    }
    const needed = 3 - list.length;
    const fillers = fallbackMemories
      .filter((fm) => !list.some((m) => m.id === fm.id))
      .slice(0, needed);
    return [...list, ...fillers];
  }, [memories, petName, petSpecies]);

  // Check scroll position for controls and dot updates
  const updateScrollState = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 10);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 10);

    const cardWidth = 220; // approximate width + gap
    const idx = Math.min(
      effectiveMemories.length - 1,
      Math.max(0, Math.round(el.scrollLeft / cardWidth))
    );
    setActiveIndex(idx);
  };

  useEffect(() => {
    updateScrollState();
    const el = scrollContainerRef.current;
    if (el) {
      el.addEventListener('scroll', updateScrollState, { passive: true });
      window.addEventListener('resize', updateScrollState);
      return () => {
        el.removeEventListener('scroll', updateScrollState);
        window.removeEventListener('resize', updateScrollState);
      };
    }
  }, [effectiveMemories.length]);

  const handleScroll = (direction: 'left' | 'right') => {
    triggerHaptic('light');
    const el = scrollContainerRef.current;
    if (!el) return;
    const scrollAmount = direction === 'left' ? -220 : 220;
    el.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  const handleCardClick = (mem: BondMemory) => {
    triggerHaptic('light');
    onOpenMemoryView();
  };

  return (
    <section
      aria-label="Pet Gallery Widget"
      className={`bg-[var(--card-bg)] surface-textured border border-[var(--card-border)] rounded-3xl p-4.5 sm:p-5 shadow-2xs space-y-4 transition-all ${className}`}
    >
      {/* Widget Header */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center shrink-0">
            <ImageIcon className="w-4.5 h-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-display font-bold text-[var(--text)] tracking-tight">
                Gallery Widget
              </h2>
              <span className="text-xs font-bold text-[var(--primary)]">
                · Latest 3
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] font-medium">
              Cherished milestones &amp; memories of {petName}
            </p>
          </div>
        </div>

        {/* Action Link to Full MemoryView */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Scroll arrow buttons for desktop/touch aid */}
          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleScroll('left')}
              disabled={!canScrollLeft}
              aria-label="Scroll left in gallery"
              className="p-2 rounded-lg border border-[var(--card-border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--background-alt)] disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleScroll('right')}
              disabled={!canScrollRight}
              aria-label="Scroll right in gallery"
              className="p-2 rounded-lg border border-[var(--card-border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--background-alt)] disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onOpenMemoryView();
            }}
            className="text-xs sm:text-sm font-bold text-[var(--primary)] hover:underline flex items-center gap-1 pl-1 min-h-[40px] cursor-pointer"
          >
            <span>Open MemoryView</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Small Card Carousel */}
      <div
        ref={scrollContainerRef}
        className="flex gap-3.5 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory px-0.5 py-1 -mx-1"
      >
        {effectiveMemories.map((mem, idx) => (
          <div
            key={mem.id || idx}
            onClick={() => handleCardClick(mem)}
            className="w-[235px] sm:w-[255px] shrink-0 snap-start rounded-2xl bg-[var(--background)] border border-[var(--card-border)] hover:border-[var(--primary)]/40 hover:shadow-md transition-all cursor-pointer overflow-hidden flex flex-col group select-none"
          >
            {/* Card Image Thumbnail */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-[var(--primary)]/15 via-[var(--background-alt)] to-[var(--primary)]/5 flex items-center justify-center">
              {mem.imageUrl ? (
                <BlurImage
                  src={mem.imageUrl}
                  alt={mem.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <Camera className="w-8 h-8 text-[var(--primary)]/50" />
              )}

              {/* Gradient Scrim for Contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />

              {/* Date Badge */}
              <div className="absolute top-2.5 left-2.5 flex items-center gap-1">
                <span className="px-2.5 py-1 rounded-md bg-black/65 backdrop-blur-md text-white text-xs font-semibold flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>{mem.date || 'Recent'}</span>
                </span>
              </div>

              {/* Memory Index */}
              <div className="absolute top-2.5 right-2.5">
                <span className="w-6 h-6 rounded-full bg-white/90 text-slate-900 text-xs font-mono font-bold flex items-center justify-center shadow-xs">
                  {idx + 1}
                </span>
              </div>
            </div>

            {/* Card Details */}
            <div className="p-3.5 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-sm sm:text-base font-display font-bold text-[var(--text)] line-clamp-1 group-hover:text-[var(--primary)] transition-colors">
                  {mem.title}
                </h3>
                {mem.desc && (
                  <p className="text-xs text-[var(--text-muted)] line-clamp-2 mt-1 leading-snug">
                    {mem.desc}
                  </p>
                )}
              </div>

              {/* Card Footer Call to Action */}
              <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-[var(--card-border)]/70 text-xs">
                <span className="text-[var(--text-muted)] font-medium truncate max-w-[130px] flex items-center gap-1">
                  {mem.location ? (
                    <>
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{mem.location}</span>
                    </>
                  ) : (
                    <span className="font-mono">+{mem.xp || 50} XP</span>
                  )}
                </span>
                <span className="text-[var(--primary)] font-bold flex items-center gap-0.5 shrink-0 group-hover:translate-x-0.5 transition-transform">
                  <span>View</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Carousel Dot Indicators */}
      <div className="flex items-center justify-between px-1 pt-0.5">
        <div className="flex items-center gap-2">
          {effectiveMemories.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                triggerHaptic('light');
                const el = scrollContainerRef.current;
                if (el) {
                  el.scrollTo({ left: i * 240, behavior: 'smooth' });
                }
              }}
              aria-label={`Go to memory card ${i + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                activeIndex === i
                  ? 'w-6 bg-[var(--primary)]'
                  : 'w-2 bg-[var(--card-border)] hover:bg-[var(--text-muted)]'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            onOpenMemoryView();
          }}
          className="text-xs sm:text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors flex items-center gap-1.5 min-h-[36px] cursor-pointer"
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Full Memory Log</span>
        </button>
      </div>
    </section>
  );
}
