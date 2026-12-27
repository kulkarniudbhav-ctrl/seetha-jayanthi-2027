import { useEffect, useRef } from 'react';
import { motion, useAnimationControls, useInView } from 'motion/react';
import { useAnimationContext } from './AnimationProvider';

interface BloomingLotusProps {
  className?: string;
  size?: number;
  delay?: number;
  /** When true, plays immediately on mount (e.g. Hero); otherwise triggers on scroll into view */
  immediate?: boolean;
}

/**
 * Multi-stage unfolding lotus constructed from independent SVG petal layers:
 * 1. Closed bud
 * 2. Outer petals spread open
 * 3. Middle petals unfold
 * 4. Inner petals reveal
 * 5. Golden stamen center illuminates
 * 6. Gentle resting float
 */
export function BloomingLotus({
  className = '',
  size = 132,
  delay = 0.15,
  immediate = false,
}: BloomingLotusProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const { prefersReducedMotion, shouldAnimateContinuous } = useAnimationContext();

  const outerControls = useAnimationControls();
  const middleControls = useAnimationControls();
  const innerControls = useAnimationControls();
  const centerControls = useAnimationControls();

  const shouldTrigger = immediate || inView;

  useEffect(() => {
    if (!shouldTrigger) return;

    if (prefersReducedMotion) {
      outerControls.set('open');
      middleControls.set('open');
      innerControls.set('open');
      centerControls.set('open');
      return;
    }

    let cancelled = false;
    async function runBloomSequence() {
      await outerControls.start('open', { delay });
      if (cancelled) return;
      await middleControls.start('open');
      if (cancelled) return;
      await innerControls.start('open');
      if (cancelled) return;
      await centerControls.start('open');
    }
    runBloomSequence();

    return () => {
      cancelled = true;
    };
  }, [shouldTrigger, prefersReducedMotion, delay, outerControls, middleControls, innerControls, centerControls]);

  const outerPetals = [
    { angle: -56, scale: 0.96, color: '#D9728C' },
    { angle: -30, scale: 1, color: '#E3849C' },
    { angle: 30, scale: 1, color: '#E3849C' },
    { angle: 56, scale: 0.96, color: '#D9728C' },
  ];

  const middlePetals = [
    { angle: -36, scale: 0.95, color: '#F2A3B7' },
    { angle: -15, scale: 1, color: '#F7B7C7' },
    { angle: 15, scale: 1, color: '#F7B7C7' },
    { angle: 36, scale: 0.95, color: '#F2A3B7' },
  ];

  const innerPetals = [
    { angle: -14, color: '#FCE0E7' },
    { angle: 0, color: '#FFF4DF' },
    { angle: 14, color: '#FCE0E7' },
  ];

  return (
    <div
      ref={ref}
      className={`inline-flex items-center justify-center select-none ${className}`}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <motion.div
        animate={
          shouldAnimateContinuous
            ? { y: [0, -5, 0], rotate: [0, 0.8, -0.8, 0] }
            : { y: 0, rotate: 0 }
        }
        transition={{
          duration: 5.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <svg
          width={size}
          height={Math.round(size * 0.78)}
          viewBox="0 0 180 140"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Base Lotus Pad / Calyx */}
          <ellipse cx="90" cy="122" rx="64" ry="10" fill="#2F5D3A" fillOpacity="0.35" />
          <path d="M58 116 Q90 108 122 116 Q90 124 58 116 Z" fill="#C5A15B" fillOpacity="0.7" />

          {/* Stage 1 & 2: Outer Petals */}
          <motion.g
            initial={prefersReducedMotion ? 'open' : 'bud'}
            animate={outerControls}
          >
            {outerPetals.map((p, idx) => (
              <motion.path
                key={`outer-${idx}`}
                d="M90 112 C74 88 74 54 90 30 C106 54 106 88 90 112 Z"
                fill={p.color}
                stroke="#FFF4DF"
                strokeOpacity="0.4"
                strokeWidth="1"
                style={{ transformOrigin: '90px 112px' }}
                variants={{
                  bud: { rotate: p.angle * 0.14, scale: 0.45, opacity: 0.65 },
                  open: {
                    rotate: p.angle,
                    scale: p.scale,
                    opacity: 0.94,
                    transition: { type: 'spring', stiffness: 130, damping: 16, delay: idx * 0.05 },
                  },
                }}
              />
            ))}
          </motion.g>

          {/* Stage 3: Middle Petals */}
          <motion.g
            initial={prefersReducedMotion ? 'open' : 'bud'}
            animate={middleControls}
          >
            {middlePetals.map((p, idx) => (
              <motion.path
                key={`mid-${idx}`}
                d="M90 112 C77 86 78 52 90 26 C102 52 103 86 90 112 Z"
                fill={p.color}
                stroke="#FFF4DF"
                strokeOpacity="0.55"
                strokeWidth="1"
                style={{ transformOrigin: '90px 112px' }}
                variants={{
                  bud: { rotate: p.angle * 0.1, scale: 0.42, opacity: 0 },
                  open: {
                    rotate: p.angle,
                    scale: p.scale,
                    opacity: 0.96,
                    transition: { type: 'spring', stiffness: 145, damping: 17, delay: idx * 0.05 },
                  },
                }}
              />
            ))}
          </motion.g>

          {/* Stage 4: Inner Petals */}
          <motion.g
            initial={prefersReducedMotion ? 'open' : 'bud'}
            animate={innerControls}
          >
            {innerPetals.map((p, idx) => (
              <motion.path
                key={`inner-${idx}`}
                d="M90 112 C80 84 82 50 90 24 C98 50 100 84 90 112 Z"
                fill={p.color}
                stroke="#C5A15B"
                strokeOpacity="0.35"
                strokeWidth="1"
                style={{ transformOrigin: '90px 112px' }}
                variants={{
                  bud: { rotate: 0, scale: 0.4, opacity: 0 },
                  open: {
                    rotate: p.angle,
                    scale: 1,
                    opacity: 1,
                    transition: { type: 'spring', stiffness: 160, damping: 18, delay: idx * 0.06 },
                  },
                }}
              />
            ))}
          </motion.g>

          {/* Stage 5: Golden Center & Stamens */}
          <motion.g
            initial={prefersReducedMotion ? 'open' : 'bud'}
            animate={centerControls}
            style={{ transformOrigin: '90px 84px' }}
            variants={{
              bud: { scale: 0.2, opacity: 0 },
              open: {
                scale: 1,
                opacity: 1,
                transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
              },
            }}
          >
            <motion.circle cx="90" cy="84" r="10" fill="#D58A24" />
            <motion.circle cx="90" cy="84" r="5" fill="#FFF4DF" />
            {[-12, -6, 0, 6, 12].map((dx, i) => (
              <motion.circle
                key={`stamen-${i}`}
                cx={90 + dx}
                cy={71 + Math.abs(dx) * 0.25}
                r="2.2"
                fill="#F5C76A"
              />
            ))}
          </motion.g>
        </svg>
      </motion.div>
    </div>
  );
}
