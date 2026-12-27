import { motion } from 'motion/react';
import { useMotionPreference } from '../../hooks/useMotionPreference';

interface DevotionalArtworkProps {
  className?: string;
  compact?: boolean;
  priority?: boolean;
}

/**
 * Respectful devotional artwork of Goddess Sita and Lord Rama
 * framed within an antique-gold temple arch (Prabhavali) with soft sanctum glow.
 */
export function DevotionalArtwork({
  className = '',
  compact = false,
  priority = false,
}: DevotionalArtworkProps) {
  const { prefersReducedMotion } = useMotionPreference();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className={`relative select-none mx-auto ${className}`}
    >
      {/* Subtle warm sanctum halo behind the arch */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 rounded-t-full rounded-b-3xl bg-[radial-gradient(circle_at_50%_40%,rgba(213,138,36,0.32),transparent_72%)] blur-md"
      />

      {/* Outer Temple Arch Frame */}
      <div className="relative rounded-t-[999px] rounded-b-2xl p-1.5 sm:p-2 bg-gradient-to-b from-[#E6C77E] via-[#C5A15B] to-[#9C7835] shadow-[0_16px_36px_rgba(58,17,28,0.32)]">
        {/* Inner Maroon & Gold Trim */}
        <div className="rounded-t-[999px] rounded-b-xl overflow-hidden bg-[#541C2A] ring-1 ring-[#FFF4DF]/60">
          <img
            src="/assets/sita-rama-devotional.jpg"
            alt="Devotional artwork of Goddess Sita and Lord Rama"
            width={335}
            height={597}
            decoding="async"
            fetchPriority={priority ? 'high' : 'auto'}
            className={`w-full h-auto block object-cover object-top ${
              compact ? 'aspect-[3/4]' : 'aspect-[335/500]'
            }`}
          />
        </div>
      </div>
    </motion.div>
  );
}
