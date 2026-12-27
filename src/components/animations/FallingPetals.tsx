import { motion } from 'motion/react';
import { LOTUS_PETAL_PARTICLES, type LotusPetalParticle } from '../../animations/particles';
import { useAnimationContext } from './AnimationProvider';

function PetalSvg({ petal }: { petal: LotusPetalParticle }) {
  const width = petal.size;
  const height = Math.round(petal.size * 1.35);

  if (petal.variant === 'pointed') {
    return (
      <svg width={width} height={height} viewBox="0 0 24 32" fill="none">
        <path
          d="M12 1C17 8 22 16 19 24C17 29 14 31 12 31C10 31 7 29 5 24C2 16 7 8 12 1Z"
          fill={petal.color}
        />
        <path d="M12 4C13.5 12 13.5 22 12 29" stroke={petal.accentColor} strokeWidth="0.9" strokeOpacity="0.55" />
      </svg>
    );
  }

  if (petal.variant === 'curled') {
    return (
      <svg width={width} height={height} viewBox="0 0 24 32" fill="none">
        <path
          d="M14 2C19 8 21 17 17 25C14 30 9 31 6 27C3 22 5 12 14 2Z"
          fill={petal.color}
        />
        <path d="M13 6C11 14 9 20 8 26" stroke={petal.accentColor} strokeWidth="0.9" strokeOpacity="0.5" />
      </svg>
    );
  }

  return (
    <svg width={width} height={height} viewBox="0 0 24 32" fill="none">
      <path
        d="M12 2C18 6 22 14 20 22C18 28 15 30 12 30C9 30 6 28 4 22C2 14 6 6 12 2Z"
        fill={petal.color}
      />
      <path d="M12 5V28" stroke={petal.accentColor} strokeWidth="0.8" strokeOpacity="0.45" />
    </svg>
  );
}

export function FallingPetals({ density = 'normal' }: { density?: 'normal' | 'light' }) {
  const { shouldAnimateContinuous, isMobile } = useAnimationContext();

  if (!shouldAnimateContinuous) {
    return null;
  }

  // Desktop: 30 petals; Mobile: 14 petals; light mode: 14 desktop / 8 mobile
  const count = density === 'light' ? (isMobile ? 8 : 14) : isMobile ? 14 : 30;
  const particles = LOTUS_PETAL_PARTICLES.slice(0, count);

  return (
    <div
      className="fixed inset-0 overflow-hidden z-10"
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
      data-testid="falling-petals-layer"
    >
      {particles.map((petal) => (
        <motion.div
          key={petal.id}
          initial={{
            y: '-10vh',
            x: 0,
            rotate: petal.rotateStart,
            scale: petal.scale,
            opacity: 0,
          }}
          animate={{
            y: ['-10vh', '25vh', '65vh', '108vh'],
            x: [0, petal.swayX, petal.driftX - petal.swayX * 0.6, petal.driftX],
            rotate: [
              petal.rotateStart,
              petal.rotateStart + (petal.rotateEnd - petal.rotateStart) * 0.35,
              petal.rotateStart + (petal.rotateEnd - petal.rotateStart) * 0.7,
              petal.rotateEnd,
            ],
            opacity: [0, petal.opacity, petal.opacity * 0.92, 0],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: 'easeInOut',
            times: [0, 0.25, 0.75, 1],
          }}
          style={{
            position: 'absolute',
            top: 0,
            left: `${petal.leftPercent}%`,
            willChange: 'transform, opacity',
          }}
        >
          <PetalSvg petal={petal} />
        </motion.div>
      ))}
    </div>
  );
}
