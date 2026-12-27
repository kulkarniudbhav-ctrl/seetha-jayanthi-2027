import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Sparkles, ArrowRight, Calendar, Heart, Share2, Camera } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useAnimationContext } from '../components/animations/AnimationProvider';
import { DevotionalArtwork } from '../components/decorations/DevotionalArtwork';
import { BrassDiya, FloralMandala } from '../components/decorations/FestivalOrnaments';
import { BloomingLotus } from '../components/animations/BloomingLotus';
import { FloatingLotus } from '../components/animations/FloatingLotus';
import { FloralVine } from '../components/animations/FloralVine';
import { FlowerBloom } from '../components/animations/FlowerBloom';
import { ScrollReveal } from '../components/animations/ScrollReveal';
import {
  cardGridVariants,
  cardItemVariants,
  heroArtworkVariants,
  heroContainerVariants,
  heroItemVariants,
} from '../animations/variants';
import { SPRING_INTERACTIVE } from '../animations/transitions';

export function HomePage() {
  const { t } = useLanguage();
  const { prefersReducedMotion } = useAnimationContext();

  return (
    <main className="relative overflow-hidden">
      {/* HERO SECTION — Coordinated Entrance Sequence */}
      <motion.section
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="relative bg-[#541C2A] text-[#FFF4DF] overflow-hidden border-b-4 border-[#C5A15B]"
      >
        {/* Subtle Mandala Backdrop */}
        <div className="pointer-events-none absolute -top-24 -right-24 opacity-25">
          <FloralMandala className="w-96 h-96" />
        </div>
        <div className="pointer-events-none absolute -bottom-24 -left-24 opacity-20">
          <FloralMandala className="w-80 h-80" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-16 lg:py-20 relative z-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Hero Text Sequence */}
            <motion.div
              variants={prefersReducedMotion ? undefined : heroContainerVariants}
              initial={prefersReducedMotion ? false : 'hidden'}
              animate="visible"
              className="lg:col-span-7 space-y-5 sm:space-y-6 text-center lg:text-left"
            >
              <motion.div variants={prefersReducedMotion ? undefined : heroItemVariants}>
                <div className="inline-flex items-center gap-2 rounded-full bg-[#C5A15B]/20 border border-[#C5A15B]/60 px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#F5D799]">
                  <Calendar className="w-4 h-4 text-[#D58A24]" aria-hidden="true" />
                  <span>{t.hero.badge}</span>
                </div>
              </motion.div>

              <motion.div variants={prefersReducedMotion ? undefined : heroItemVariants} className="space-y-2">
                <h1 className="font-festival text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#FFF4DF] leading-[1.12]">
                  {t.hero.title}
                </h1>
                <p className="text-lg sm:text-xl font-medium text-[#C5A15B]">{t.hero.kannadaSub}</p>
              </motion.div>

              <motion.p
                variants={prefersReducedMotion ? undefined : heroItemVariants}
                className="text-base sm:text-lg text-[#FFF4DF]/90 max-w-2xl mx-auto lg:mx-0 leading-relaxed"
              >
                {t.hero.subtitle}
              </motion.p>

              {/* Hero CTAs with Motion Spring Gestures */}
              <motion.div
                variants={prefersReducedMotion ? undefined : heroItemVariants}
                className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2"
              >
                <motion.div
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.04, y: -2 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  transition={SPRING_INTERACTIVE}
                  className="w-full sm:w-auto"
                >
                  <Link
                    to="/create"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-[#D58A24] hover:bg-[#C0781B] text-[#FFF4DF] px-7 py-4 text-base font-bold shadow-lg shadow-black/25 transition-colors min-h-[52px]"
                  >
                    <Sparkles className="w-5 h-5" aria-hidden="true" />
                    <span>{t.hero.primaryCta}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </motion.div>

                <motion.a
                  href="#about"
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.03, y: -1 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  transition={SPRING_INTERACTIVE}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#C5A15B]/70 bg-[#3A111C]/50 hover:bg-[#C5A15B]/20 text-[#FFF4DF] px-6 py-3.5 text-sm sm:text-base font-semibold transition-colors min-h-[52px]"
                >
                  <span>{t.hero.secondaryCta}</span>
                </motion.a>
              </motion.div>

              {/* Event Date, Diyas & Unfolding Hero Lotus */}
              <motion.div
                variants={prefersReducedMotion ? undefined : heroItemVariants}
                className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-sm text-[#FFF4DF]/85"
              >
                <BrassDiya className="w-8 h-8" />
                <span className="font-medium tracking-wide">{t.brand.eventDayLabel}</span>
                <BrassDiya className="w-8 h-8" />
                <BloomingLotus immediate size={86} delay={0.25} className="ml-1" />
              </motion.div>
            </motion.div>

            {/* Hero Devotional Artwork */}
            <motion.div
              variants={prefersReducedMotion ? undefined : heroArtworkVariants}
              initial={prefersReducedMotion ? false : 'hidden'}
              animate="visible"
              className="lg:col-span-5 flex justify-center"
            >
              <div className="w-full max-w-[240px] sm:max-w-[300px] lg:max-w-[340px]">
                <DevotionalArtwork priority />
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* ABOUT SEETHA JAYANTHI + INTERACTIVE LOTUS POND */}
      <section id="about" className="py-16 sm:py-20 bg-[#FFF4DF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <ScrollReveal className="max-w-3xl mx-auto text-center space-y-4">
            <div className="flex items-center justify-center gap-2">
              <FlowerBloom size={36} delay={0.1} />
              <p className="text-xs sm:text-sm uppercase tracking-[0.2em] font-bold text-[#D58A24]">
                {t.about.eyebrow}
              </p>
              <FlowerBloom size={36} delay={0.2} />
            </div>
            <h2 className="font-festival text-3xl sm:text-4xl font-bold text-[#541C2A]">
              {t.about.heading}
            </h2>
            <FloralVine />
            <p className="text-base sm:text-lg text-[#493326]/90 leading-relaxed pt-2">{t.about.p1}</p>
            <p className="text-base sm:text-lg text-[#493326]/85 leading-relaxed">{t.about.p2}</p>
          </ScrollReveal>

          {/* Interactive Floating Lotus Pond Row */}
          <div className="mt-8 flex items-center justify-center gap-6 sm:gap-12" aria-label="Interactive lotus garden">
            <FloatingLotus size={72} floatDelay={0} />
            <BloomingLotus size={118} delay={0.1} />
            <FloatingLotus size={72} floatDelay={1.2} />
          </div>

          <motion.div
            variants={prefersReducedMotion ? undefined : cardGridVariants}
            initial={prefersReducedMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {t.about.values.map((val, idx) => (
              <motion.div
                key={val.title}
                variants={prefersReducedMotion ? undefined : cardItemVariants}
                whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                transition={SPRING_INTERACTIVE}
                className="rounded-2xl bg-[#FFFDF8] p-6 ornate-border-gold text-center space-y-3"
              >
                <div className="w-11 h-11 rounded-full bg-[#541C2A]/10 text-[#541C2A] flex items-center justify-center mx-auto">
                  {idx === 0 ? (
                    <Heart className="w-5 h-5" aria-hidden="true" />
                  ) : idx === 1 ? (
                    <Camera className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Share2 className="w-5 h-5" aria-hidden="true" />
                  )}
                </div>
                <h3 className="font-festival text-xl font-bold text-[#541C2A]">{val.title}</h3>
                <p className="text-sm sm:text-base text-[#493326]/85 leading-relaxed">{val.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FESTIVAL BLESSINGS SECTION */}
      <section className="py-16 sm:py-20 bg-[#FDF9F0] border-y border-[#C5A15B]/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <ScrollReveal className="text-center max-w-2xl mx-auto space-y-3">
            <p className="text-xs sm:text-sm uppercase tracking-[0.2em] font-bold text-[#D58A24]">
              {t.blessingsSection.eyebrow}
            </p>
            <h2 className="font-festival text-3xl sm:text-4xl font-bold text-[#541C2A]">
              {t.blessingsSection.heading}
            </h2>
            <p className="text-base text-[#493326]/80">{t.blessingsSection.subtitle}</p>
          </ScrollReveal>

          <motion.div
            variants={prefersReducedMotion ? undefined : cardGridVariants}
            initial={prefersReducedMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {t.blessingsSection.cards.map((card) => (
              <motion.div
                key={card.title}
                variants={prefersReducedMotion ? undefined : cardItemVariants}
                whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                transition={SPRING_INTERACTIVE}
                className="rounded-2xl bg-[#541C2A] text-[#FFF4DF] p-6 border border-[#C5A15B]/60 shadow-md flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-widest font-semibold text-[#C5A15B]">
                      {card.title}
                    </span>
                    <BrassDiya className="w-6 h-6" />
                  </div>
                  <p className="text-sm sm:text-base leading-relaxed text-[#FFF4DF]/90">“{card.text}”</p>
                </div>
                <Link
                  to="/create"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D58A24] hover:text-[#F5D799] transition-colors pt-2"
                >
                  <span>{t.hero.primaryCta}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* HOW IT WORKS + FINAL CTA */}
      <section className="py-16 sm:py-20 bg-[#FFF4DF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <ScrollReveal className="text-center max-w-2xl mx-auto space-y-3">
            <p className="text-xs sm:text-sm uppercase tracking-[0.2em] font-bold text-[#D58A24]">
              {t.howItWorks.eyebrow}
            </p>
            <h2 className="font-festival text-3xl sm:text-4xl font-bold text-[#541C2A]">
              {t.howItWorks.heading}
            </h2>
            <FloralVine flip />
          </ScrollReveal>

          <motion.div
            variants={prefersReducedMotion ? undefined : cardGridVariants}
            initial={prefersReducedMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {t.howItWorks.steps.map((item) => (
              <motion.div
                key={item.step}
                variants={prefersReducedMotion ? undefined : cardItemVariants}
                className="rounded-2xl bg-[#FFFDF8] p-6 border border-[#C5A15B]/45 space-y-3"
              >
                <span className="inline-block font-festival text-3xl font-bold text-[#D58A24]">
                  {item.step}
                </span>
                <h3 className="font-festival text-xl font-bold text-[#541C2A]">{item.title}</h3>
                <p className="text-sm sm:text-base text-[#493326]/85 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>

          {/* Prominent CTA Banner */}
          <ScrollReveal className="mt-14 rounded-3xl bg-[#541C2A] text-[#FFF4DF] p-8 sm:p-12 border-2 border-[#C5A15B]/70 text-center space-y-5 shadow-xl">
            <div className="flex justify-center">
              <BloomingLotus size={96} delay={0.1} />
            </div>
            <h2 className="font-festival text-3xl sm:text-4xl font-bold text-[#FFF4DF]">
              {t.howItWorks.ctaTitle}
            </h2>
            <p className="text-base sm:text-lg text-[#FFF4DF]/85 max-w-xl mx-auto">
              {t.howItWorks.ctaSubtitle}
            </p>
            <div>
              <motion.div
                whileHover={prefersReducedMotion ? undefined : { scale: 1.04, y: -2 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                transition={SPRING_INTERACTIVE}
                className="inline-block"
              >
                <Link
                  to="/create"
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#D58A24] hover:bg-[#C0781B] text-[#FFF4DF] px-8 py-4 text-base font-bold shadow-lg transition-colors min-h-[52px]"
                >
                  <Sparkles className="w-5 h-5" aria-hidden="true" />
                  <span>{t.howItWorks.ctaButton}</span>
                </Link>
              </motion.div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </main>
  );
}
