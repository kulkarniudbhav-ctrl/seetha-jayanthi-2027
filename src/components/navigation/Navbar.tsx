import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X, Pause, Play, Globe } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import { BrassDiya } from '../decorations/FestivalOrnaments';

export function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const { prefersReducedMotion, petalsPaused, togglePetals } = useMotionPreference();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-[#FFF4DF]/95 backdrop-blur-sm border-b border-[#C5A15B]/35">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#541C2A] hover:opacity-90 transition-opacity min-h-[44px]"
          onClick={() => setMobileOpen(false)}
        >
          <BrassDiya className="w-8 h-8 shrink-0" />
          <div className="leading-tight">
            <span className="font-festival font-bold text-lg sm:text-xl tracking-tight block">
              {t.brand.name}
            </span>
            <span className="text-[11px] font-medium text-[#493326]/75 hidden sm:block">
              {t.brand.eventDate}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
          <Link
            to="/"
            className={`text-sm font-medium transition-colors py-2 ${
              isActive('/') ? 'text-[#541C2A] underline underline-offset-8 decoration-[#D58A24] decoration-2' : 'text-[#493326] hover:text-[#541C2A]'
            }`}
          >
            {t.nav.home}
          </Link>
          <a
            href="/#about"
            className="text-sm font-medium text-[#493326] hover:text-[#541C2A] transition-colors py-2"
          >
            {t.nav.about}
          </a>
          <Link
            to="/create"
            className="inline-flex items-center justify-center rounded-full bg-[#541C2A] text-[#FFF4DF] px-4 py-2 text-sm font-semibold hover:bg-[#3A111C] transition-colors shadow-sm"
          >
            {t.nav.create}
          </Link>
          <Link
            to="/admin"
            className={`text-sm font-medium transition-colors py-2 ${
              isActive('/admin') ? 'text-[#541C2A] underline underline-offset-8 decoration-[#D58A24] decoration-2' : 'text-[#493326]/80 hover:text-[#541C2A]'
            }`}
          >
            {t.nav.admin}
          </Link>
        </nav>

        {/* Right Controls: Language Switcher + Motion Toggle + Mobile Menu */}
        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <div
            className="inline-flex items-center rounded-full border border-[#C5A15B]/60 bg-[#FFFDF8] p-0.5"
            role="group"
            aria-label={t.nav.languageLabel}
          >
            <Globe className="w-3.5 h-3.5 text-[#541C2A] ml-2 mr-1 hidden sm:block" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              className={`px-2.5 py-1.5 rounded-full text-xs font-semibold transition-colors min-h-[34px] ${
                language === 'en'
                  ? 'bg-[#541C2A] text-[#FFF4DF]'
                  : 'text-[#493326] hover:bg-[#C5A15B]/15'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('kn')}
              aria-pressed={language === 'kn'}
              className={`px-2.5 py-1.5 rounded-full text-xs font-semibold transition-colors min-h-[34px] ${
                language === 'kn'
                  ? 'bg-[#541C2A] text-[#FFF4DF]'
                  : 'text-[#493326] hover:bg-[#C5A15B]/15'
              }`}
            >
              ಕನ್ನಡ
            </button>
          </div>

          {/* Pause/Play Petals Control (WCAG 2.2.2) */}
          {!prefersReducedMotion && (
            <button
              type="button"
              onClick={togglePetals}
              aria-label={petalsPaused ? t.nav.playMotion : t.nav.pauseMotion}
              title={petalsPaused ? t.nav.playMotion : t.nav.pauseMotion}
              className="p-2 rounded-full border border-[#C5A15B]/50 text-[#493326] hover:bg-[#C5A15B]/15 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              {petalsPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="md:hidden p-2 rounded-lg border border-[#C5A15B]/50 text-[#541C2A] min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="md:hidden border-t border-[#C5A15B]/30 bg-[#FFF4DF] overflow-hidden"
          >
            <div className="px-4 py-4 flex flex-col gap-2">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-3 rounded-lg text-base font-medium text-[#493326] hover:bg-[#C5A15B]/15"
              >
                {t.nav.home}
              </Link>
              <a
                href="/#about"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-3 rounded-lg text-base font-medium text-[#493326] hover:bg-[#C5A15B]/15"
              >
                {t.nav.about}
              </a>
              <Link
                to="/create"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-3 rounded-full bg-[#541C2A] text-[#FFF4DF] text-base font-semibold text-center"
              >
                {t.nav.create}
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-3 rounded-lg text-base font-medium text-[#493326]/80 hover:bg-[#C5A15B]/15"
              >
                {t.nav.admin}
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
