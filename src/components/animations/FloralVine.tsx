import { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { useAnimationContext } from './AnimationProvider';
import { TWEEN_VINE } from '../../animations/transitions';

interface FloralVineProps {
  className?: string;
  flip?: boolean;
}

/**
 * Traditional Indian floral vine border that draws itself onto the page
 * using SVG pathLength, followed by progressive leaves, buds, and opening blossoms.
 */
export function FloralVine({ className = '', flip = false }: FloralVineProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const { prefersReducedMotion } = useAnimationContext();

  const active = prefersReducedMotion || isInView;

  const leaves = [
    { d: 'M72 34 C66 20 76 14 84 24 C86 30 78 36 72 34 Z', delay: 0.35 },
    { d: 'M126 30 C134 42 124 50 116 42 C114 36 120 30 126 30 Z', delay: 0.52 },
    { d: 'M192 26 C188 12 198 8 206 18 C206 24 198 28 192 26 Z', delay: 0.72 },
    { d: 'M258 34 C266 46 254 52 246 44 C244 38 250 34 258 34 Z', delay: 0.9 },
    { d: 'M324 28 C318 14 330 10 338 20 C338 26 330 30 324 28 Z', delay: 1.08 },
  ];

  const buds = [
    { cx: 102, cy: 20, delay: 0.45 },
    { cx: 224, cy: 40, delay: 0.82 },
    { cx: 348, cy: 36, delay: 1.15 },
  ];

  const blossoms = [
    { cx: 158, cy: 28, delay: 0.65 },
    { cx: 288, cy: 26, delay: 1.0 },
  ];

  return (
    <div
      ref={ref}
      className={`w-full max-w-md mx-auto select-none ${className}`}
      style={{ pointerEvents: 'none', transform: flip ? 'scaleX(-1)' : undefined }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 400 58" fill="none" className="w-full h-auto">
        {/* Main flourishing stem */}
        <motion.path
          d="M12 30 C52 12, 92 46, 134 28 C176 10, 214 48, 256 28 C298 10, 338 44, 388 28"
          stroke="#C5A15B"
          strokeWidth="2"
          strokeLinecap="round"
          initial={prefersReducedMotion ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0.3 }}
          animate={active ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0.3 }}
          transition={TWEEN_VINE}
        />

        {/* Secondary ornamental curl */}
        <motion.path
          d="M44 22 C66 42, 100 10, 148 34"
          stroke="#D58A24"
          strokeOpacity="0.55"
          strokeWidth="1.2"
          strokeLinecap="round"
          initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
          animate={active ? { pathLength: 1 } : { pathLength: 0 }}
          transition={{ duration: 1.2, delay: 0.25, ease: 'easeOut' }}
        />

        {/* Progressive leaves */}
        {leaves.map((leaf, i) => (
          <motion.path
            key={`leaf-${i}`}
            d={leaf.d}
            fill="#6B7F47"
            fillOpacity="0.72"
            initial={prefersReducedMotion ? { scale: 1, opacity: 0.72 } : { scale: 0, opacity: 0 }}
            animate={active ? { scale: 1, opacity: 0.72 } : { scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 240, damping: 18, delay: leaf.delay }}
          />
        ))}

        {/* Small floral buds */}
        {buds.map((bud, i) => (
          <motion.circle
            key={`bud-${i}`}
            cx={bud.cx}
            cy={bud.cy}
            r="3.2"
            fill="#F6B8C6"
            stroke="#D58A24"
            strokeWidth="0.9"
            initial={prefersReducedMotion ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
            animate={active ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18, delay: bud.delay }}
          />
        ))}

        {/* Opening blossoms along the vine */}
        {blossoms.map((b, i) => (
          <motion.g
            key={`blossom-${i}`}
            style={{ transformOrigin: `${b.cx}px ${b.cy}px` }}
            initial={prefersReducedMotion ? { scale: 1, opacity: 1, rotate: 0 } : { scale: 0, opacity: 0, rotate: -35 }}
            animate={active ? { scale: 1, opacity: 1, rotate: 0 } : { scale: 0, opacity: 0, rotate: -35 }}
            transition={{ type: 'spring', stiffness: 210, damping: 16, delay: b.delay }}
          >
            {[0, 60, 120, 180, 240, 300].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const px = b.cx + Math.cos(rad) * 6.5;
              const py = b.cy + Math.sin(rad) * 6.5;
              return <circle key={deg} cx={px} cy={py} r="3.8" fill="#F6B8C6" />;
            })}
            <circle cx={b.cx} cy={b.cy} r="3.2" fill="#D58A24" />
          </motion.g>
        ))}
      </svg>
    </div>
  );
}
