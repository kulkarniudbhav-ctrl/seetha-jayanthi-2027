import type { GreetingTheme, Language } from '../src/types/greeting';

export interface SeethaJayanthiVideoProps {
  senderName: string;
  photoSrc: string;
  language: Language;
  theme: GreetingTheme;
  greetingMessage: string;
  shareUrl?: string;
  includeMusic?: boolean;
  musicVolume?: number;
}

export const VIDEO_FPS = 30;
export const VIDEO_DURATION_SECONDS = 26;
export const VIDEO_DURATION_FRAMES = VIDEO_FPS * VIDEO_DURATION_SECONDS; // 780 frames

export const VIDEO_THEME_PALETTES: Record<
  GreetingTheme,
  {
    bgStart: string;
    bgEnd: string;
    surface: string;
    textPrimary: string;
    textSecondary: string;
    accent: string;
    gold: string;
    border: string;
  }
> = {
  'royal-temple': {
    bgStart: '#541C2A',
    bgEnd: '#2E0D16',
    surface: 'rgba(58, 17, 28, 0.78)',
    textPrimary: '#FFF4DF',
    textSecondary: '#F5E4C8',
    accent: '#D58A24',
    gold: '#C5A15B',
    border: 'rgba(197, 161, 91, 0.75)',
  },
  'lotus-garden': {
    bgStart: '#FFF4DF',
    bgEnd: '#F5E2C3',
    surface: 'rgba(255, 253, 248, 0.88)',
    textPrimary: '#493326',
    textSecondary: '#541C2A',
    accent: '#D58A24',
    gold: '#C5A15B',
    border: 'rgba(213, 138, 36, 0.65)',
  },
  'golden-celebration': {
    bgStart: '#7B3F12',
    bgEnd: '#493326',
    surface: 'rgba(73, 51, 38, 0.72)',
    textPrimary: '#FFF4DF',
    textSecondary: '#F7DFB5',
    accent: '#F3C56B',
    gold: '#D58A24',
    border: 'rgba(243, 197, 107, 0.75)',
  },
};
