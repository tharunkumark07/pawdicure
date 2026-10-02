import React, { useState } from 'react';
import { Camera, Plus, PawPrint } from 'lucide-react';
import { isValidImageUrl } from '../../lib/formatters';

interface PetAvatarProps {
  src?: string | null;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'hero' | number;
  className?: string;
  onAddImage?: () => void;
  showAddOverlay?: boolean;
  species?: string;
  shape?: 'circle' | 'rounded';
}

export function PetAvatar({
  src,
  alt = 'Pet Avatar',
  name,
  size = 'md',
  className = '',
  onAddImage,
  showAddOverlay = true,
  shape = 'circle',
}: PetAvatarProps) {
  const [imageError, setImageError] = useState(false);

  const hasValidSrc = isValidImageUrl(src) && !imageError;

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
    <div
      className={`relative inline-flex flex-col items-center justify-center shrink-0 ${sizeClasses} ${roundedClass} bg-[var(--primary-light)] border border-[var(--primary-border)] overflow-hidden transition-all duration-200 ${
        onAddImage && !hasValidSrc ? 'cursor-pointer hover:border-[var(--primary)]' : ''
      } ${className}`}
      onClick={() => {
        if (!hasValidSrc && onAddImage) {
          onAddImage();
        }
      }}
    >
      {hasValidSrc ? (
        <img
          src={src!}
          alt={alt || name || 'Pet'}
          className="w-full h-full object-cover transition-transform duration-200"
          onError={() => setImageError(true)}
        />
      ) : (
        <div className="flex flex-col items-center justify-center text-center p-2 text-[var(--primary)] w-full h-full bg-gradient-to-b from-[var(--primary-light)]/50 to-[var(--primary-light)]/90 select-none">
          {onAddImage ? (
            <Camera className={`${iconSize} mb-1 opacity-80`} />
          ) : (
            <PawPrint className={`${iconSize} mb-1 opacity-80`} />
          )}

          <span className={`font-semibold leading-tight text-slate-600 dark:text-slate-300 ${isHeroSize ? 'text-xs' : 'text-[9px]'}`}>
            Please add pet image
          </span>

          {onAddImage && showAddOverlay && isHeroSize && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAddImage();
              }}
              className="mt-2 px-3 py-1 rounded-full bg-[var(--primary)] text-white font-bold text-[10px] shadow-sm flex items-center gap-1 active:scale-95 transition"
            >
              <Plus className="w-3 h-3" />
              <span>Add Pet Image</span>
            </button>
          )}
        </div>
      )}

      {/* Floating Add Badge if image exists and edit is available */}
      {hasValidSrc && onAddImage && showAddOverlay && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAddImage();
          }}
          className="absolute bottom-1 right-1 p-1.5 rounded-full bg-[var(--primary)] text-white shadow-md hover:scale-105 active:scale-95 transition z-10"
          aria-label="Change Pet Image"
        >
          <Camera className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
