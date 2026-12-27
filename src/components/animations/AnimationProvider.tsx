import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { MotionConfig, useReducedMotion } from 'motion/react';

interface AnimationContextValue {
  prefersReducedMotion: boolean;
  userPaused: boolean;
  isTabHidden: boolean;
  isMobile: boolean;
  shouldAnimateContinuous: boolean;
  toggleAnimations: () => void;
}

const AnimationContext = createContext<AnimationContextValue | null>(null);

function AnimationProviderInner({ children }: { children: ReactNode }) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [userPaused, setUserPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.visibilityState === 'hidden';
  });
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibility = () => setIsTabHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const toggleAnimations = () => setUserPaused((prev) => !prev);
  const shouldAnimateContinuous = !prefersReducedMotion && !userPaused && !isTabHidden;

  return (
    <AnimationContext.Provider
      value={{
        prefersReducedMotion,
        userPaused,
        isTabHidden,
        isMobile,
        shouldAnimateContinuous,
        toggleAnimations,
      }}
    >
      {children}
    </AnimationContext.Provider>
  );
}

export function AnimationProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <AnimationProviderInner>{children}</AnimationProviderInner>
    </MotionConfig>
  );
}

export function useAnimationContext(): AnimationContextValue {
  const ctx = useContext(AnimationContext);
  if (!ctx) {
    return {
      prefersReducedMotion: false,
      userPaused: false,
      isTabHidden: false,
      isMobile: false,
      shouldAnimateContinuous: true,
      toggleAnimations: () => {},
    };
  }
  return ctx;
}
