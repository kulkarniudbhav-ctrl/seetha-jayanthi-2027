import { AnimatePresence, motion } from 'motion/react';
import { useAnimationContext } from './AnimationProvider';

interface WaterRippleProps {
  burstKey?: number;
  color?: string;
}

export function WaterRipple({ burstKey = 0, color = '#C5A15B' }: WaterRippleProps) {
  const { shouldAnimateContinuous, prefersReducedMotion } = useAnimationContext();

  return (
    <div
      className="relative flex items-center justify-center w-36 h-10 -mt-3"
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    >
      {/* Ambient subtle pond ripples */}
      {shouldAnimateContinuous &&
        [0, 1.8].map((delay) => (
          <motion.span
            key={`ambient-${delay}`}
            initial={{ scale: 0.45, opacity: 0.45 }}
            animate={{ scale: 1.35, opacity: 0 }}
            transition={{
              duration: 3.6,
              delay,
              repeat: Infinity,
              ease: 'easeOut',
            }}
            className="absolute inset-x-4 inset-y-1 rounded-full border"
            style={{ borderColor: color }}
          />
        ))}

      {/* Tap-triggered expanding ripple rings */}
      <AnimatePresence>
        {!prefersReducedMotion && burstKey > 0 && (
          <motion.span
            key={`burst-ring-1-${burstKey}`}
            initial={{ scale: 0.35, opacity: 0.85 }}
            animate={{ scale: 1.85, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="absolute inset-x-2 inset-y-0 rounded-full border-2"
            style={{ borderColor: '#D58A24' }}
          />
        )}
        {!prefersReducedMotion && burstKey > 0 && (
          <motion.span
            key={`burst-ring-2-${burstKey}`}
            initial={{ scale: 0.25, opacity: 0.7 }}
            animate={{ scale: 1.5, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, delay: 0.12, ease: 'easeOut' }}
            className="absolute inset-x-4 inset-y-1 rounded-full border"
            style={{ borderColor: color }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
