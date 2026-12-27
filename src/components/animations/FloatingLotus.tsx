import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useAnimationContext } from './AnimationProvider';
import { WaterRipple } from './WaterRipple';
import { SPRING_INTERACTIVE } from '../../animations/transitions';

interface FloatingLotusProps {
  className?: string;
  size?: number;
  floatDelay?: number;
  label?: string;
}

const BURST_PETALS = [
  { angle: -65, x: -34, y: -26, color: '#F6B8C6' },
  { angle: -25, x: -16, y: -42, color: '#FFF4DF' },
  { angle: 22, x: 18, y: -40, color: '#F4B66A' },
  { angle: 62, x: 36, y: -24, color: '#F6B8C6' },
];

export function FloatingLotus({
  className = '',
  size = 84,
  floatDelay = 0,
  label = 'Interactive floating lotus',
}: FloatingLotusProps) {
  const [burstCount, setBurstCount] = useState(0);
  const { shouldAnimateContinuous, prefersReducedMotion } = useAnimationContext();

  const triggerRipple = () => {
    setBurstCount((c) => c + 1);
  };

  return (
    <div className={`inline-flex flex-col items-center select-none ${className}`}>
      <motion.button
        type="button"
        onClick={triggerRipple}
        aria-label={label}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.07, y: -3 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
        transition={SPRING_INTERACTIVE}
        className="relative p-2 rounded-full focus-visible:outline-2 focus-visible:outline-[#D58A24] cursor-pointer bg-transparent border-0"
      >
        {/* Tap-triggered petal burst */}
        <AnimatePresence>
          {!prefersReducedMotion &&
            burstCount > 0 &&
            BURST_PETALS.map((bp, idx) => (
              <motion.svg
                key={`burst-${burstCount}-${idx}`}
                width="14"
                height="18"
                viewBox="0 0 20 26"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 -ml-2 -mt-2"
                initial={{ x: 0, y: 0, scale: 0.4, opacity: 0.95, rotate: 0 }}
                animate={{
                  x: bp.x,
                  y: bp.y,
                  scale: 1,
                  opacity: 0,
                  rotate: bp.angle,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.75, ease: 'easeOut' }}
              >
                <path
                  d="M10 1C15 7 18 13 16 19C14.5 23.5 11.5 25 10 25C8.5 25 5.5 23.5 4 19C2 13 5 7 10 1Z"
                  fill={bp.color}
                />
              </motion.svg>
            ))}
        </AnimatePresence>

        {/* Gently bobbing pond lotus */}
        <motion.div
          animate={
            shouldAnimateContinuous
              ? { y: [0, -6, 0], rotate: [-1.4, 1.4, -1.4] }
              : { y: 0, rotate: 0 }
          }
          transition={{
            duration: 4.4,
            delay: floatDelay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <svg width={size} height={Math.round(size * 0.72)} viewBox="0 0 120 86" fill="none">
            {/* Lotus Leaf Pad */}
            <ellipse cx="60" cy="72" rx="44" ry="8" fill="#2F5D3A" fillOpacity="0.45" />
            {/* Outer Petals */}
            <path d="M60 66 C34 58 20 44 18 32 C32 34 48 46 60 66 Z" fill="#E3849C" />
            <path d="M60 66 C86 58 100 44 102 32 C88 34 72 46 60 66 Z" fill="#E3849C" />
            {/* Middle Petals */}
            <path d="M60 66 C42 52 34 32 38 18 C48 26 56 44 60 66 Z" fill="#F6B8C6" />
            <path d="M60 66 C78 52 86 32 82 18 C72 26 64 44 60 66 Z" fill="#F6B8C6" />
            {/* Center Petal */}
            <path d="M60 10 C68 28 70 48 60 66 C50 48 52 28 60 10 Z" fill="#FFF4DF" />
            <circle cx="60" cy="48" r="5" fill="#D58A24" />
          </svg>
        </motion.div>
      </motion.button>

      <WaterRipple burstKey={burstCount} />
    </div>
  );
}
