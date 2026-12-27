import { useRef, type ReactNode } from 'react';
import { motion, useInView } from 'motion/react';
import { useAnimationContext } from './AnimationProvider';
import { TWEEN_SILK } from '../../animations/transitions';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  yOffset = 20,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.15 });
  const { prefersReducedMotion } = useAnimationContext();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: yOffset }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: yOffset }}
      transition={{ ...TWEEN_SILK, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
