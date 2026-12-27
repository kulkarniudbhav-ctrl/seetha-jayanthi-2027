import { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { useAnimationContext } from './AnimationProvider';

interface FlowerBloomProps {
  size?: number;
  delay?: number;
  className?: string;
}

/**
 * Progressive 8-petal flower that blooms petal-by-petal as it enters the viewport.
 */
export function FlowerBloom({ size = 44, delay = 0, className = '' }: FlowerBloomProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const { prefersReducedMotion } = useAnimationContext();
  const active = prefersReducedMotion || isInView;

  return (
    <div
      ref={ref}
      className={`inline-flex items-center justify-center select-none ${className}`}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        {Array.from({ length: 8 }).map((_, idx) => {
          const angle = idx * 45;
          return (
            <motion.ellipse
              key={angle}
              cx="32"
              cy="17"
              rx="6"
              ry="12"
              fill={idx % 2 === 0 ? '#F6B8C6' : '#FFF4DF'}
              stroke="#C5A15B"
              strokeWidth="0.8"
              style={{ transformOrigin: '32px 32px', rotate: angle }}
              initial={prefersReducedMotion ? { scale: 1, opacity: 0.95 } : { scale: 0, opacity: 0 }}
              animate={active ? { scale: 1, opacity: 0.95 } : { scale: 0, opacity: 0 }}
              transition={{
                type: 'spring',
                stiffness: 220,
                damping: 18,
                delay: delay + idx * 0.045,
              }}
            />
          );
        })}
        <motion.circle
          cx="32"
          cy="32"
          r="7"
          fill="#D58A24"
          initial={prefersReducedMotion ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
          animate={active ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
          transition={{ duration: 0.35, delay: delay + 0.32 }}
        />
      </svg>
    </div>
  );
}
