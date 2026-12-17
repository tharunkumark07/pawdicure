import React, { useState, useEffect, useRef } from 'react';

export interface BlurImageProps {
  src?: string;
  alt?: string;
  className?: string;
  referrerPolicy?: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'sync' | 'async' | 'auto';
  draggable?: boolean;
  style?: Record<string, unknown>;
  title?: string;
  id?: string;
  width?: number | string;
  height?: number | string;
  onLoad?: (e: any) => void;
  onError?: (e: any) => void;
  onClick?: (e: any) => void;
  [key: string]: any;
}

export function BlurImage({
  src,
  alt = '',
  className = '',
  onLoad,
  onError,
  ...rest
}: BlurImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    setIsRevealed(false);

    const img = imgRef.current;
    if (!img || !src) return;

    let raf1 = 0;
    let raf2 = 0;

    if (img.complete && img.naturalWidth > 0) {
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setIsRevealed(true);
        });
      });
    }

    return () => {
      if (raf1) cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [src]);

  const handleLoad = (e: any) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsRevealed(true);
      });
    });
    onLoad?.(e);
  };

  const handleError = (e: any) => {
    setIsRevealed(true);
    onError?.(e);
  };

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      onLoad={handleLoad}
      onError={handleError}
      className={`blur-image-base ${isRevealed ? 'blur-image-loaded' : 'blur-image-loading'} ${className}`}
      {...rest}
    />
  );
}
