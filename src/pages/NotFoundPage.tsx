import { Link } from 'react-router-dom';
import { Home, Sparkles } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { BrassDiya } from '../components/decorations/FestivalOrnaments';

export function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <main className="py-16 px-4 sm:px-6 max-w-2xl mx-auto text-center">
      <div className="rounded-3xl bg-[#FFFDF8] border border-[#C5A15B]/60 p-8 sm:p-12 shadow-lg space-y-5">
        <div className="flex justify-center">
          <BrassDiya className="w-12 h-12" />
        </div>
        <h1 className="font-festival text-3xl sm:text-4xl font-bold text-[#541C2A]">
          {t.greetingPage.notFoundTitle}
        </h1>
        <p className="text-base text-[#493326]/85">{t.greetingPage.notFoundBody}</p>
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
      </div>
    </main>
  );
}
