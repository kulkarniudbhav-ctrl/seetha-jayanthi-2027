import { Link, useLocation } from 'react-router-dom';
import { Pause, Play, Globe } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import { BrassDiya } from '../decorations/FestivalOrnaments';

export function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const { prefersReducedMotion, petalsPaused, togglePetals } = useMotionPreference();
  const location = useLocation();

  return (
    <header className="sticky top-0 z-40 bg-[#FFF4DF]/95 backdrop-blur-sm border-b border-[#C5A15B]/35">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#541C2A] hover:opacity-90 transition-opacity min-h-[44px]"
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

        {/* Right Controls: Simple Language Switcher + Pause Petals + Subtle Admin */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div
            className="inline-flex items-center rounded-full border-2 border-[#C5A15B]/70 bg-[#FFFDF8] p-0.5"
            role="group"
            aria-label={t.nav.languageLabel}
          >
            <Globe className="w-4 h-4 text-[#541C2A] ml-2 mr-1 hidden sm:block" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-colors min-h-[36px] ${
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
              className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-colors min-h-[36px] ${
                language === 'kn'
                  ? 'bg-[#541C2A] text-[#FFF4DF]'
                  : 'text-[#493326] hover:bg-[#C5A15B]/15'
              }`}
            >
              ಕನ್ನಡ
            </button>
          </div>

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

          <Link
            to="/admin"
            className={`text-xs font-medium px-2 py-1 rounded ${
              location.pathname === '/admin'
                ? 'text-[#541C2A] font-bold underline'
                : 'text-[#493326]/70 hover:text-[#541C2A]'
            }`}
          >
            {t.nav.admin}
          </Link>
        </div>
      </div>
    </header>
  );
}
