import { motion } from 'motion/react';
import type { GreetingTheme, Language } from '../../types/greeting';
import { GREETING_THEMES } from '../../utils/themes';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import { DevotionalArtwork } from '../decorations/DevotionalArtwork';
import { BrassDiya, LotusMotif } from '../decorations/FestivalOrnaments';
import { en } from '../../translations/en';
import { kn } from '../../translations/kn';

interface GreetingCardViewProps {
  senderName: string;
  photoUrl: string;
  theme: GreetingTheme;
  greetingMessage: string;
  language: Language;
  photoPositionY?: number;
  compact?: boolean;
}

/**
 * Shared, interchangeable themed greeting component used in both:
 * 1. Live Preview in the Greeting Creation Studio
 * 2. Personalised Greeting Webpage (/g/:token)
 */
export function GreetingCardView({
  senderName,
  photoUrl,
  theme,
  greetingMessage,
  language,
  photoPositionY = 50,
  compact = false,
}: GreetingCardViewProps) {
  const { prefersReducedMotion } = useMotionPreference();
  const style = GREETING_THEMES[theme] ?? GREETING_THEMES['royal-temple'];
  const dict = language === 'kn' ? kn : en;

  return (
    <motion.article
      layout={!prefersReducedMotion}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className={`relative rounded-3xl overflow-hidden border-2 ${style.borderColor} ${style.cardBg} ${style.textPrimary} shadow-2xl`}
    >
      {/* Inner Ornamental Frame */}
      <div className="m-2.5 sm:m-4 rounded-2xl border border-[#C5A15B]/40 p-5 sm:p-8 relative overflow-hidden">
        {/* Top Header */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="flex items-center gap-3">
            <BrassDiya className="w-7 h-7 sm:w-8 sm:h-8" />
            <span
              className={`inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold tracking-wide ${style.badgeBg} ${style.badgeText}`}
            >
              {dict.greetingPage.festivalLabel}
            </span>
            <BrassDiya className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>

          <h2 className={`font-festival font-bold ${compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'} ${style.accentText} mt-1`}>
            {dict.brand.name}
          </h2>
        </div>

        {/* Devotional Artwork + Sender Photograph */}
        <div className={`mt-5 sm:mt-6 grid ${compact ? 'grid-cols-1 gap-5' : 'grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8'} items-center`}>
          {/* Respectful Devotional Artwork */}
          <div className="flex justify-center">
            <DevotionalArtwork className={compact ? 'w-40 sm:w-48' : 'w-48 sm:w-60'} compact={compact} />
          </div>

          {/* Sender's Actual Photograph & Message */}
          <div className="flex flex-col items-center text-center space-y-4 sm:space-y-5">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="relative"
            >
              {/* Ornamental Gold Ring */}
              <div
                className="w-36 h-36 sm:w-44 sm:h-44 rounded-full p-1.5 bg-gradient-to-br from-[#E6C77E] via-[#C5A15B] to-[#D58A24] shadow-xl"
              >
                <div className="w-full h-full rounded-full overflow-hidden bg-[#493326]/20 ring-2 ring-[#FFF4DF]/70">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={senderName ? `${senderName}` : 'Sender portrait'}
                      className="w-full h-full object-cover"
                      style={{ objectPosition: `50% ${photoPositionY}%` }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs opacity-70 px-4">
                      Portrait Preview
                    </div>
                  )}
                </div>
              </div>
              <div className="flex justify-center -mt-3 relative z-10">
                <LotusMotif className="w-11 h-6" color="#D58A24" />
              </div>
            </motion.div>

            {/* Message Box */}
            <div className={`w-full rounded-2xl p-4 sm:p-5 border ${style.borderColor} ${style.surfaceBg}`}>
              <p className={`text-xs uppercase tracking-widest font-semibold ${style.accentText} mb-2`}>
                {dict.greetingPage.sentBy}
              </p>
              <p className={`text-base sm:text-lg leading-relaxed ${style.textPrimary} whitespace-pre-line`}>
                “{greetingMessage || dict.create.messageStep.presets[0].text}”
              </p>
              <div className="mt-4 pt-3 border-t border-[#C5A15B]/30">
                <p className={`text-xs ${style.textSecondary}`}>{dict.greetingPage.blessingsFrom}</p>
                <p className={`font-festival text-2xl sm:text-3xl font-bold ${style.accentText} mt-0.5`}>
                  {senderName || '—'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
