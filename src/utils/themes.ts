import type { GreetingTheme } from '../types/greeting';

export interface ThemeStyleConfig {
  id: GreetingTheme;
  cardBg: string;
  surfaceBg: string;
  textPrimary: string;
  textSecondary: string;
  accentText: string;
  borderColor: string;
  badgeBg: string;
  badgeText: string;
  frameRing: string;
  swatchColors: [string, string, string];
}

export const GREETING_THEMES: Record<GreetingTheme, ThemeStyleConfig> = {
  'royal-temple': {
    id: 'royal-temple',
    cardBg: 'bg-[#541C2A]',
    surfaceBg: 'bg-[#3E131E]/85',
    textPrimary: 'text-[#FFF4DF]',
    textSecondary: 'text-[#FFF4DF]/85',
    accentText: 'text-[#C5A15B]',
    borderColor: 'border-[#C5A15B]/70',
    badgeBg: 'bg-[#C5A15B]/20 border border-[#C5A15B]/50',
    badgeText: 'text-[#FFF4DF]',
    frameRing: 'ring-[#C5A15B]',
    swatchColors: ['#541C2A', '#C5A15B', '#FFF4DF'],
  },
  'lotus-garden': {
    id: 'lotus-garden',
    cardBg: 'bg-[#FFF4DF]',
    surfaceBg: 'bg-[#FFFDF8]',
    textPrimary: 'text-[#493326]',
    textSecondary: 'text-[#493326]/85',
    accentText: 'text-[#541C2A]',
    borderColor: 'border-[#D58A24]/50',
    badgeBg: 'bg-[#541C2A]/10 border border-[#541C2A]/25',
    badgeText: 'text-[#541C2A]',
    frameRing: 'ring-[#D58A24]',
    swatchColors: ['#FFF4DF', '#D58A24', '#541C2A'],
  },
  'golden-celebration': {
    id: 'golden-celebration',
    cardBg: 'bg-gradient-to-b from-[#7B3F12] via-[#541C2A] to-[#493326]',
    surfaceBg: 'bg-[#493326]/65',
    textPrimary: 'text-[#FFF4DF]',
    textSecondary: 'text-[#FFF4DF]/90',
    accentText: 'text-[#F3C56B]',
    borderColor: 'border-[#D58A24]',
    badgeBg: 'bg-[#D58A24]/25 border border-[#F3C56B]/50',
    badgeText: 'text-[#FFF4DF]',
    frameRing: 'ring-[#D58A24]',
    swatchColors: ['#D58A24', '#C5A15B', '#541C2A'],
  },
};
