import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Sparkles, ArrowRight, Home } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useAnimationContext } from '../components/animations/AnimationProvider';
import type { PublicGreeting } from '../types/greeting';
import { GreetingCardView } from '../components/greeting/GreetingCardView';
import { SharePanel } from '../components/greeting/SharePanel';
import { VideoGeneratorPanel } from '../components/greeting/VideoGeneratorPanel';
import { BrassDiya } from '../components/decorations/FestivalOrnaments';
import { BloomingLotus } from '../components/animations/BloomingLotus';
import { FloatingLotus } from '../components/animations/FloatingLotus';
import { FloralVine } from '../components/animations/FloralVine';
import { greetingRevealVariants } from '../animations/variants';
import { SPRING_INTERACTIVE } from '../animations/transitions';

export function GreetingPage() {
  const { token } = useParams<{ token: string }>();
  const { t } = useLanguage();
  const { prefersReducedMotion } = useAnimationContext();

  const [greeting, setGreeting] = useState<PublicGreeting | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!token) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setLoading(true);
      setNotFound(false);
      try {
        const res = await fetch(`/api/greetings/${encodeURIComponent(token)}`);
        if (!res.ok) {
          if (active) setNotFound(true);
          return;
        }
        const data = (await res.json()) as PublicGreeting;
        if (active) setGreeting(data);
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [token]);

  if (loading) {
    return (
      <main className="py-20 px-4 text-center max-w-xl mx-auto space-y-4">
        <div className="flex justify-center">
          <BloomingLotus immediate size={100} />
        </div>
        <p className="text-lg font-medium text-[#541C2A]" role="status">
          {t.greetingPage.loading}
        </p>
      </main>
    );
  }

  if (notFound || !greeting) {
    return (
      <main className="py-16 px-4 sm:px-6 max-w-2xl mx-auto text-center">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-[#FFFDF8] border border-[#C5A15B]/60 p-8 sm:p-12 shadow-lg space-y-5"
        >
          <div className="flex justify-center">
            <BrassDiya className="w-12 h-12" />
          </div>
          <h1 className="font-festival text-3xl sm:text-4xl font-bold text-[#541C2A]">
            {t.greetingPage.notFoundTitle}
          </h1>
          <p className="text-base text-[#493326]/85 leading-relaxed">{t.greetingPage.notFoundBody}</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
            <Link
              to="/create"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#541C2A] hover:bg-[#3A111C] text-[#FFF4DF] px-7 py-3.5 text-sm font-bold min-h-[48px]"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>{t.greetingPage.notFoundCta}</span>
            </Link>
            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#541C2A]/35 text-[#541C2A] hover:bg-[#541C2A]/5 px-6 py-3.5 text-sm font-semibold min-h-[48px]"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>{t.greetingPage.backHome}</span>
            </Link>
          </div>
        </motion.div>
      </main>
    );
  }

  const shareUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/g/${greeting.shareToken}` : `/g/${greeting.shareToken}`;
  const createOwnUrl = `/create?ref=${encodeURIComponent(greeting.shareToken)}&from=${encodeURIComponent(
    greeting.senderName
  )}`;

  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={greeting.shareToken}
        variants={prefersReducedMotion ? undefined : greetingRevealVariants}
        initial={prefersReducedMotion ? false : 'hidden'}
        animate="visible"
        className="py-8 sm:py-12 px-4 sm:px-6 max-w-5xl mx-auto w-full space-y-8 sm:space-y-10"
      >
        {/* Interactive Personalised Greeting */}
        <GreetingCardView
          senderName={greeting.senderName}
          photoUrl={greeting.photoUrl}
          theme={greeting.theme}
          greetingMessage={greeting.greetingMessage}
          language={greeting.language}
        />

        {/* Interactive Lotus Garden Accent */}
        <div className="flex items-center justify-center gap-6 sm:gap-10">
          <FloatingLotus size={68} floatDelay={0} />
          <BloomingLotus immediate size={98} delay={0.2} />
          <FloatingLotus size={68} floatDelay={1.1} />
        </div>

        {/* Prominent Referral CTA: Create Your Own Greeting */}
        <motion.section
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="rounded-3xl bg-[#541C2A] text-[#FFF4DF] p-7 sm:p-10 border-2 border-[#C5A15B]/70 text-center space-y-4 shadow-xl"
        >
          <h2 className="font-festival text-2xl sm:text-3xl font-bold text-[#FFF4DF]">
            {t.greetingPage.createOwnCta}
          </h2>
          <p className="text-sm sm:text-base text-[#FFF4DF]/85 max-w-xl mx-auto">
            {t.greetingPage.createOwnSub}
          </p>
          <div className="pt-2">
            <motion.div
              whileHover={prefersReducedMotion ? undefined : { scale: 1.04, y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              transition={SPRING_INTERACTIVE}
              className="inline-block"
            >
              <Link
                to={createOwnUrl}
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#D58A24] hover:bg-[#C0781B] text-[#FFF4DF] px-8 py-4 text-base font-bold shadow-lg transition-colors min-h-[52px]"
              >
                <Sparkles className="w-5 h-5" aria-hidden="true" />
                <span>{t.greetingPage.createOwnCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </motion.div>
          </div>
        </motion.section>

        <FloralVine />

        {/* Share This Greeting + Video Generator */}
        <section className="rounded-3xl bg-[#FFFDF8] border border-[#C5A15B]/55 p-6 sm:p-8 max-w-2xl mx-auto space-y-6">
          <h3 className="font-festival text-2xl font-bold text-[#541C2A] text-center">
            {t.greetingPage.shareThisTitle}
          </h3>
          <SharePanel
            shareToken={greeting.shareToken}
            senderName={greeting.senderName}
            shareUrl={shareUrl}
          />
          <VideoGeneratorPanel
            shareToken={greeting.shareToken}
            senderName={greeting.senderName}
          />
        </section>
      </motion.main>
    </AnimatePresence>
  );
}
