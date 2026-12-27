import type { Transition } from 'motion/react';

export const SPRING_GENTLE: Transition = {
  type: 'spring',
  stiffness: 180,
  damping: 22,
  mass: 0.9,
};

export const SPRING_INTERACTIVE: Transition = {
  type: 'spring',
  stiffness: 350,
  damping: 20,
};

export const TWEEN_SILK: Transition = {
  type: 'tween',
  duration: 0.7,
  ease: [0.22, 1, 0.36, 1],
};

export const TWEEN_BLOOM: Transition = {
  type: 'tween',
  duration: 0.9,
  ease: [0.16, 1, 0.3, 1],
};

export const TWEEN_VINE: Transition = {
  type: 'tween',
  duration: 1.4,
  ease: [0.25, 0.1, 0.25, 1],
};
