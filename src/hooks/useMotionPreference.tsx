import type { ReactNode } from 'react';
import { AnimationProvider, useAnimationContext } from '../components/animations/AnimationProvider';

export function MotionPreferenceProvider({ children }: { children: ReactNode }) {
  return <AnimationProvider>{children}</AnimationProvider>;
}

export function useMotionPreference() {
  const { prefersReducedMotion, userPaused, toggleAnimations } = useAnimationContext();
  return {
    prefersReducedMotion,
    petalsPaused: prefersReducedMotion || userPaused,
    togglePetals: toggleAnimations,
  };
}
