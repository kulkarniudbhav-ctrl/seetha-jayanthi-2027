export interface LotusPetalParticle {
  id: string;
  leftPercent: number;
  size: number;
  duration: number;
  delay: number;
  driftX: number;
  swayX: number;
  rotateStart: number;
  rotateEnd: number;
  scale: number;
  opacity: number;
  color: string;
  accentColor: string;
  variant: 'rounded' | 'pointed' | 'curled';
}

const PETAL_PALETTE = [
  { color: '#F6B8C6', accentColor: '#E58AA1' }, // Soft lotus pink
  { color: '#FFF4DF', accentColor: '#F3D9B1' }, // Pale warm ivory
  { color: '#F4B66A', accentColor: '#D58A24' }, // Soft saffron
  { color: '#F9CED8', accentColor: '#EC9AB0' }, // Blush rose
];

/**
 * Deterministic, stable particle set (30 petals for desktop, 14 on mobile)
 * so particles never regenerate randomly across React re-renders.
 */
export const LOTUS_PETAL_PARTICLES: LotusPetalParticle[] = [
  { id: 'lp-01', leftPercent: 3, size: 18, duration: 11.5, delay: 0.0, driftX: 42, swayX: 24, rotateStart: -15, rotateEnd: 210, scale: 0.95, opacity: 0.72, ...PETAL_PALETTE[0], variant: 'rounded' },
  { id: 'lp-02', leftPercent: 7, size: 13, duration: 13.8, delay: 1.9, driftX: -36, swayX: -18, rotateStart: 25, rotateEnd: -195, scale: 0.85, opacity: 0.68, ...PETAL_PALETTE[1], variant: 'pointed' },
  { id: 'lp-03', leftPercent: 11, size: 22, duration: 10.2, delay: 3.4, driftX: 54, swayX: 28, rotateStart: 10, rotateEnd: 265, scale: 1.05, opacity: 0.64, ...PETAL_PALETTE[2], variant: 'curled' },
  { id: 'lp-04', leftPercent: 15, size: 15, duration: 14.6, delay: 0.7, driftX: -28, swayX: 22, rotateStart: -30, rotateEnd: -240, scale: 0.9, opacity: 0.75, ...PETAL_PALETTE[3], variant: 'rounded' },
  { id: 'lp-05', leftPercent: 19, size: 26, duration: 12.4, delay: 4.8, driftX: 38, swayX: -26, rotateStart: 40, rotateEnd: 310, scale: 1.0, opacity: 0.62, ...PETAL_PALETTE[0], variant: 'pointed' },
  { id: 'lp-06', leftPercent: 23, size: 12, duration: 15.4, delay: 2.3, driftX: -46, swayX: 16, rotateStart: 0, rotateEnd: -220, scale: 0.8, opacity: 0.7, ...PETAL_PALETTE[1], variant: 'curled' },
  { id: 'lp-07', leftPercent: 27, size: 20, duration: 9.6, delay: 5.5, driftX: 32, swayX: -22, rotateStart: 18, rotateEnd: 245, scale: 1.0, opacity: 0.66, ...PETAL_PALETTE[2], variant: 'rounded' },
  { id: 'lp-08', leftPercent: 31, size: 16, duration: 13.1, delay: 1.1, driftX: -40, swayX: 25, rotateStart: -20, rotateEnd: -260, scale: 0.92, opacity: 0.74, ...PETAL_PALETTE[3], variant: 'pointed' },
  { id: 'lp-09', leftPercent: 35, size: 28, duration: 14.9, delay: 6.1, driftX: 48, swayX: -30, rotateStart: 30, rotateEnd: 290, scale: 1.08, opacity: 0.58, ...PETAL_PALETTE[0], variant: 'curled' },
  { id: 'lp-10', leftPercent: 39, size: 14, duration: 11.0, delay: 3.9, driftX: -30, swayX: 19, rotateStart: -12, rotateEnd: -185, scale: 0.88, opacity: 0.72, ...PETAL_PALETTE[1], variant: 'rounded' },
  { id: 'lp-11', leftPercent: 43, size: 21, duration: 12.8, delay: 0.4, driftX: 34, swayX: -20, rotateStart: 22, rotateEnd: 230, scale: 0.96, opacity: 0.68, ...PETAL_PALETTE[2], variant: 'pointed' },
  { id: 'lp-12', leftPercent: 47, size: 11, duration: 15.8, delay: 4.2, driftX: -42, swayX: 15, rotateStart: -35, rotateEnd: -275, scale: 0.78, opacity: 0.7, ...PETAL_PALETTE[3], variant: 'curled' },
  { id: 'lp-13', leftPercent: 51, size: 24, duration: 10.7, delay: 2.7, driftX: 44, swayX: 26, rotateStart: 12, rotateEnd: 255, scale: 1.02, opacity: 0.65, ...PETAL_PALETTE[0], variant: 'rounded' },
  { id: 'lp-14', leftPercent: 55, size: 17, duration: 13.5, delay: 5.9, driftX: -34, swayX: -22, rotateStart: -18, rotateEnd: -210, scale: 0.9, opacity: 0.74, ...PETAL_PALETTE[1], variant: 'pointed' },
  { id: 'lp-15', leftPercent: 59, size: 19, duration: 11.9, delay: 1.5, driftX: 28, swayX: 18, rotateStart: 8, rotateEnd: 240, scale: 0.94, opacity: 0.67, ...PETAL_PALETTE[2], variant: 'curled' },
  { id: 'lp-16', leftPercent: 63, size: 14, duration: 14.2, delay: 3.1, driftX: -38, swayX: -16, rotateStart: -24, rotateEnd: -230, scale: 0.86, opacity: 0.71, ...PETAL_PALETTE[3], variant: 'rounded' },
  { id: 'lp-17', leftPercent: 67, size: 15, duration: 12.1, delay: 7.2, driftX: 36, swayX: 21, rotateStart: 16, rotateEnd: 215, scale: 0.9, opacity: 0.69, ...PETAL_PALETTE[1], variant: 'pointed' },
  { id: 'lp-18', leftPercent: 71, size: 23, duration: 10.4, delay: 6.8, driftX: -32, swayX: -24, rotateStart: -10, rotateEnd: -250, scale: 1.0, opacity: 0.64, ...PETAL_PALETTE[0], variant: 'rounded' },
  { id: 'lp-19', leftPercent: 75, size: 16, duration: 11.2, delay: 0.9, driftX: 40, swayX: 20, rotateStart: 14, rotateEnd: 235, scale: 0.92, opacity: 0.73, ...PETAL_PALETTE[2], variant: 'pointed' },
  { id: 'lp-20', leftPercent: 79, size: 25, duration: 13.4, delay: 4.6, driftX: -44, swayX: -26, rotateStart: -22, rotateEnd: -265, scale: 1.04, opacity: 0.61, ...PETAL_PALETTE[3], variant: 'curled' },
  { id: 'lp-21', leftPercent: 83, size: 14, duration: 10.8, delay: 2.1, driftX: 30, swayX: 18, rotateStart: 6, rotateEnd: 190, scale: 0.88, opacity: 0.72, ...PETAL_PALETTE[0], variant: 'rounded' },
  { id: 'lp-22', leftPercent: 87, size: 19, duration: 14.1, delay: 5.3, driftX: -35, swayX: 22, rotateStart: -16, rotateEnd: -225, scale: 0.96, opacity: 0.68, ...PETAL_PALETTE[1], variant: 'pointed' },
  { id: 'lp-23', leftPercent: 91, size: 21, duration: 12.0, delay: 1.3, driftX: 38, swayX: -19, rotateStart: 20, rotateEnd: 250, scale: 0.98, opacity: 0.66, ...PETAL_PALETTE[2], variant: 'curled' },
  { id: 'lp-24', leftPercent: 95, size: 13, duration: 15.0, delay: 3.7, driftX: -28, swayX: 15, rotateStart: -28, rotateEnd: -205, scale: 0.84, opacity: 0.74, ...PETAL_PALETTE[3], variant: 'rounded' },
  { id: 'lp-25', leftPercent: 9, size: 20, duration: 11.7, delay: 6.4, driftX: 46, swayX: 25, rotateStart: 12, rotateEnd: 270, scale: 0.97, opacity: 0.65, ...PETAL_PALETTE[0], variant: 'curled' },
  { id: 'lp-26', leftPercent: 25, size: 17, duration: 12.9, delay: 7.8, driftX: -38, swayX: -21, rotateStart: -14, rotateEnd: -235, scale: 0.91, opacity: 0.71, ...PETAL_PALETTE[2], variant: 'rounded' },
  { id: 'lp-27', leftPercent: 41, size: 15, duration: 10.1, delay: 2.9, driftX: 33, swayX: 17, rotateStart: 24, rotateEnd: 220, scale: 0.89, opacity: 0.7, ...PETAL_PALETTE[1], variant: 'pointed' },
  { id: 'lp-28', leftPercent: 57, size: 22, duration: 13.9, delay: 0.2, driftX: -41, swayX: -24, rotateStart: -19, rotateEnd: -255, scale: 1.0, opacity: 0.63, ...PETAL_PALETTE[3], variant: 'curled' },
  { id: 'lp-29', leftPercent: 73, size: 16, duration: 11.4, delay: 4.9, driftX: 35, swayX: 23, rotateStart: 9, rotateEnd: 205, scale: 0.93, opacity: 0.72, ...PETAL_PALETTE[0], variant: 'pointed' },
  { id: 'lp-30', leftPercent: 89, size: 18, duration: 12.6, delay: 6.9, driftX: -31, swayX: -18, rotateStart: -22, rotateEnd: -240, scale: 0.95, opacity: 0.69, ...PETAL_PALETTE[2], variant: 'rounded' },
];
