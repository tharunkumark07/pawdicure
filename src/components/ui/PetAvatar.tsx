import React, { useState } from 'react';
import { Camera, Plus, PawPrint, Heart } from 'lucide-react';
import { isValidImageUrl } from '../../lib/formatters';
import { BlurImage } from './BlurImage';
import { motion, AnimatePresence } from 'motion/react';
import { getCoatColorHex, getEarShapeForBreed } from '../../lib/petBreeds';

interface PetAvatarProps {
  src?: string | null;
  alt?: string;
  name?: string;
  species?: string;
  breed?: string;
  color?: string;
  mood?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'hero' | number;
  className?: string;
  onAddImage?: () => void;
  showAddOverlay?: boolean;
  shape?: 'circle' | 'rounded';
}

export function PetAvatar({
  src,
  alt = 'Pet Avatar',
  name,
  species = 'Dog',
  breed = 'Mixed Breed',
  color = 'Cream/Golden',
  mood = 'Playful',
  size = 'md',
  className = '',
  onAddImage,
  showAddOverlay = true,
  shape = 'circle',
}: PetAvatarProps) {
  const [imageError, setImageError] = useState(false);
  const [isTapped, setIsTapped] = useState(false);
  const [burstParticles, setBurstParticles] = useState<{ id: number; x: number; y: number }[]>([]);

  const hasValidSrc = isValidImageUrl(src) && !imageError;
  const coatHex = getCoatColorHex(color);
  const earShape = getEarShapeForBreed(breed, species);

  const handleTap = (e: React.MouseEvent) => {
    setIsTapped(true);
    setTimeout(() => setIsTapped(false), 400);

    // Spawn particle burst of hearts & paws
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const newParticles = Array.from({ length: 5 }).map((_, i) => ({
      id: Date.now() + i,
      x: x + (Math.random() - 0.5) * 40,
      y: y + (Math.random() - 0.5) * 40,
    }));
    setBurstParticles((prev) => [...prev, ...newParticles]);
    setTimeout(() => {
      setBurstParticles((prev) => prev.filter((p) => !newParticles.some((np) => np.id === p.id)));
    }, 900);
  };

  // Resolve dimensions
  let sizeClasses = 'w-12 h-12 text-xs';
  let iconSize = 'w-5 h-5';
  let isHeroSize = false;

  if (typeof size === 'string') {
    switch (size) {
      case 'xs':
        sizeClasses = 'w-7 h-7 text-[9px]';
        iconSize = 'w-3 h-3';
        break;
      case 'sm':
        sizeClasses = 'w-9 h-9 text-[10px]';
        iconSize = 'w-4 h-4';
        break;
      case 'md':
        sizeClasses = 'w-12 h-12 text-xs';
        iconSize = 'w-5 h-5';
        break;
      case 'lg':
        sizeClasses = 'w-16 h-16 text-xs';
        iconSize = 'w-6 h-6';
        break;
      case 'xl':
        sizeClasses = 'w-24 h-24 text-sm';
        iconSize = 'w-8 h-8';
        break;
      case '2xl':
        sizeClasses = 'w-32 h-32 text-sm';
        iconSize = 'w-10 h-10';
        break;
      case 'hero':
        sizeClasses = 'w-40 h-40 sm:w-48 sm:h-48 text-sm';
        iconSize = 'w-12 h-12';
        isHeroSize = true;
        break;
    }
  }

  const roundedClass = shape === 'circle' ? 'rounded-full' : 'rounded-3xl';

  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.94 }}
      animate={{ y: [0, -3, 0] }}
      transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
      onClick={handleTap}
      className={`relative inline-flex flex-col items-center justify-center shrink-0 ${sizeClasses} ${roundedClass} bg-gradient-to-br from-[var(--primary-light)] to-[var(--primary)]/20 border-2 border-[var(--primary-border)] overflow-visible shadow-md transition-all duration-300 ${
        onAddImage && !hasValidSrc ? 'cursor-pointer hover:border-[var(--primary)]' : 'cursor-pointer'
      } ${className}`}
    >
      {/* Animated Mood Ring Outer Glow */}
      <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-amber-400 via-[var(--primary)] to-pink-500 opacity-40 blur-sm pointer-events-none animate-pulse" />

      <div className={`relative w-full h-full ${roundedClass} overflow-hidden bg-[var(--card-bg)] z-10`}>
        {hasValidSrc ? (
          <BlurImage
            src={src!}
            alt={alt || name || 'Pet'}
            className="w-full h-full object-cover transition-transform duration-300"
            onError={() => setImageError(true)}
          />
        ) : (
          /* Stylized Vector Portrait Tailored to Species & Fur Coat Color */
          <div
            className="flex flex-col items-center justify-center text-center w-full h-full relative select-none"
            style={{ backgroundColor: coatHex + '25' }}
          >
            {/* SVG Stylized Animal Portrait */}
            <svg viewBox="0 0 64 64" className="w-3/4 h-3/4 drop-shadow-sm" aria-hidden="true">
              {/* Ears */}
              {earShape === 'pointy' ? (
                <>
                  <polygon points="14,24 8,6 24,16" fill={coatHex} />
                  <polygon points="50,24 56,6 40,16" fill={coatHex} />
                </>
              ) : earShape === 'floppy' ? (
                <>
                  <ellipse cx="14" cy="22" rx="7" ry="12" fill={coatHex} transform="rotate(-15 14 22)" />
                  <ellipse cx="50" cy="22" rx="7" ry="12" fill={coatHex} transform="rotate(15 50 22)" />
                </>
              ) : (
                <>
                  <circle cx="16" cy="18" r="8" fill={coatHex} />
                  <circle cx="48" cy="18" r="8" fill={coatHex} />
                </>
              )}

              {/* Head / Face Base */}
              <circle cx="32" cy="36" r="20" fill={coatHex} />

              {/* Eyes */}
              <circle cx="24" cy="32" r="3" fill="#1f2937" />
              <circle cx="40" cy="32" r="3" fill="#1f2937" />
              <circle cx="23" cy="31" r="1" fill="#fff" />
              <circle cx="39" cy="31" r="1" fill="#fff" />

              {/* Cute Snout & Nose */}
              <ellipse cx="32" cy="40" rx="6" ry="4" fill="#ffffffcc" />
              <polygon points="30,38 34,38 32,41" fill="#1f2937" />

              {/* Smile */}
              <path d="M 28 43 Q 32 46, 36 43" fill="none" stroke="#1f2937" strokeWidth="2" strokeLinecap="round" />
            </svg>

            {onAddImage && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddImage();
                }}
                className="absolute inset-0 bg-slate-900/40 opacity-0 hover:opacity-100 transition flex flex-col items-center justify-center text-white text-[10px] font-bold"
              >
                <Camera className="w-5 h-5 mb-0.5" />
                <span>Add Photo</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Floating Mood / Status Badge */}
      {mood && isHeroSize && (
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[var(--card-bg)] border border-[var(--primary-border)] shadow-md text-[var(--text)] font-heading text-[11px] font-semibold whitespace-nowrap z-20 flex items-center gap-1"
        >
          <span>🐾</span>
          <span>{mood}</span>
        </motion.div>
      )}

      {/* Particle Burst Elements on Tap */}
      <AnimatePresence>
        {burstParticles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ scale: 0.5, opacity: 1, x: 0, y: 0 }}
            animate={{ scale: 1.4, opacity: 0, x: (Math.random() - 0.5) * 60, y: -40 - Math.random() * 30 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute top-1/2 left-1/2 text-[var(--primary)] pointer-events-none z-30"
          >
            {Math.random() > 0.5 ? '💖' : '🐾'}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Floating Add Camera Badge if image exists */}
      {hasValidSrc && onAddImage && showAddOverlay && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAddImage();
          }}
          className="absolute bottom-1 right-1 p-1.5 rounded-full bg-[var(--primary)] text-white shadow-md hover:scale-105 active:scale-95 transition z-20"
          aria-label="Change Pet Image"
        >
          <Camera className="w-3.5 h-3.5" />
        </button>
      )}
    </motion.div>
  );
}
