import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, animate, AnimatePresence } from 'framer-motion';
import { Sparkles, TrendingUp } from 'lucide-react';
import { safeNumber } from '../lib/formatters';

interface AnimatedPointsCounterProps {
  value: number;
  className?: string;
  showIcon?: boolean;
  showIncreaseBadge?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'hero';
}

export function AnimatedPointsCounter({
  value: rawValue,
  className = '',
  showIcon = false,
  showIncreaseBadge = true,
  size = 'hero',
}: AnimatedPointsCounterProps) {
  const value = safeNumber(rawValue, 0);
  const prevValueRef = useRef<number>(value);
  const isFirstRender = useRef(true);
  const [isIncreasing, setIsIncreasing] = useState(false);
  const [pointDiff, setPointDiff] = useState<number>(0);

  // Motion value for numerical counting interpolation
  const count = useMotionValue(value);
  const springCount = useSpring(count, {
    damping: 28,
    stiffness: 140,
  });

  const [displayValue, setDisplayValue] = useState<string>(Math.round(value).toLocaleString());

  useEffect(() => {
    const unsubscribe = springCount.on('change', (latest) => {
      const safeLatest = safeNumber(latest, 0);
      setDisplayValue(Math.round(safeLatest).toLocaleString());
    });
    return () => unsubscribe();
  }, [springCount]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      prevValueRef.current = value;
      count.set(value);
      return;
    }

    const prev = prevValueRef.current;
    const diff = value - prev;

    if (diff > 0) {
      setIsIncreasing(true);
      setPointDiff(diff);

      animate(count, value, {
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1],
      });

      const timer = setTimeout(() => {
        setIsIncreasing(false);
      }, 1000);

      prevValueRef.current = value;
      return () => clearTimeout(timer);
    } else if (diff < 0) {
      animate(count, value, {
        duration: 0.45,
        ease: 'easeOut',
      });
      prevValueRef.current = value;
    } else {
      count.set(value);
    }
  }, [value, count]);

  const sizeStyles = {
    sm: 'text-sm font-bold',
    md: 'text-lg font-bold',
    lg: 'text-2xl font-extrabold',
    hero: 'text-3xl sm:text-4xl font-extrabold tracking-tight',
  };

  return (
    <div className={`relative inline-flex items-center gap-2 ${className}`}>
      {showIcon && (
        <motion.div
          animate={
            isIncreasing
              ? { scale: [1, 1.2, 1], rotate: [0, -10, 10, 0] }
              : { scale: 1, rotate: 0 }
          }
          transition={{ duration: 0.5 }}
          className="text-amber-400 shrink-0"
        >
          <Sparkles className="w-5 h-5 fill-amber-400" />
        </motion.div>
      )}

      {/* Main Counter Display */}
      <motion.span
        animate={
          isIncreasing
            ? {
                scale: [1, 1.06, 1],
                color: ['#ffffff', '#fde68a', '#ffffff'],
              }
            : {
                scale: 1,
                color: '#ffffff',
              }
        }
        transition={{
          duration: 0.6,
          ease: [0.16, 1, 0.3, 1],
        }}
        className={`font-heading ${sizeStyles[size]} select-none tabular-nums will-change-transform inline-block`}
      >
        {displayValue}
      </motion.span>

      {/* Floating "+XX" increase pill */}
      <AnimatePresence>
        {isIncreasing && showIncreaseBadge && (
          <motion.span
            initial={{ opacity: 0, y: 4, scale: 0.8 }}
            animate={{ opacity: 1, y: -12, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="absolute -top-1.5 right-0 translate-x-full px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-black shadow-md flex items-center gap-0.5 pointer-events-none z-20 border border-emerald-400/30"
          >
            <TrendingUp className="w-2.5 h-2.5 stroke-[3]" />
            <span>+{pointDiff}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
