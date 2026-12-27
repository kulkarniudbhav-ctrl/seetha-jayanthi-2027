import { useLanguage } from '../../hooks/useLanguage';
import { LotusMotif } from '../decorations/FestivalOrnaments';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#541C2A] text-[#FFF4DF] border-t border-[#C5A15B]/40 mt-auto pb-[env(safe-area-inset-bottom)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 text-center space-y-3">
        <div className="flex justify-center">
          <LotusMotif className="w-12 h-7" color="#D58A24" />
        </div>
        <p className="font-festival text-xl font-semibold text-[#C5A15B]">{t.footer.tagline}</p>
        <p className="text-xs sm:text-sm text-[#FFF4DF]/80 max-w-xl mx-auto">{t.footer.privacyNote}</p>
        <p className="text-xs text-[#FFF4DF]/60 pt-2">{t.footer.copyright}</p>
      </div>
    </footer>
  );
}
