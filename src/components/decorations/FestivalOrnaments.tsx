export function BrassDiya({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="24" r="18" fill="#D58A24" fillOpacity="0.22" className="diya-glow" />
      <path
        d="M32 10C36.5 18 41 22 41 28C41 33 37 37 32 37C27 37 23 33 23 28C23 22 27.5 18 32 10Z"
        fill="#D58A24"
      />
      <path
        d="M32 18C34.5 22.5 36.5 24.8 36.5 28.2C36.5 30.8 34.5 33 32 33C29.5 33 27.5 30.8 27.5 28.2C27.5 24.8 29.5 22.5 32 18Z"
        fill="#FFF4DF"
      />
      <path d="M12 39H52L46 49H18L12 39Z" fill="#C5A15B" />
      <rect x="22" y="49" width="20" height="4" rx="2" fill="#9C7835" />
    </svg>
  );
}

export function LotusMotif({ className = 'w-12 h-8', color = '#D58A24' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 96 54" fill="none" className={className} aria-hidden="true">
      <path d="M48 6C54 18 56 30 48 42C40 30 42 18 48 6Z" fill={color} />
      <path d="M48 42C36 34 30 22 32 12C40 16 45 28 48 42Z" fill={color} fillOpacity="0.8" />
      <path d="M48 42C60 34 66 22 64 12C56 16 51 28 48 42Z" fill={color} fillOpacity="0.8" />
      <path d="M48 42C30 39 20 30 18 22C28 22 39 30 48 42Z" fill="#C5A15B" fillOpacity="0.85" />
      <path d="M48 42C66 39 76 30 78 22C68 22 57 30 48 42Z" fill="#C5A15B" fillOpacity="0.85" />
      <path d="M14 46H82" stroke="#C5A15B" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function TempleArchDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 my-2 ${className}`} aria-hidden="true">
      <div className="h-px flex-1 max-w-28 bg-gradient-to-r from-transparent to-[#C5A15B]" />
      <LotusMotif className="w-10 h-6" color="#D58A24" />
      <div className="h-px flex-1 max-w-28 bg-gradient-to-l from-transparent to-[#C5A15B]" />
    </div>
  );
}

export function FloralMandala({ className = 'w-64 h-64' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" fill="none" className={`${className} mandala-spin`} aria-hidden="true">
      <circle cx="100" cy="100" r="92" stroke="#C5A15B" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="4 6" />
      <circle cx="100" cy="100" r="70" stroke="#D58A24" strokeOpacity="0.28" strokeWidth="1.2" />
      <circle cx="100" cy="100" r="44" stroke="#C5A15B" strokeOpacity="0.4" strokeWidth="1" />
      {Array.from({ length: 16 }).map((_, i) => {
        const angle = (i * 22.5 * Math.PI) / 180;
        const cx = 100 + Math.cos(angle) * 62;
        const cy = 100 + Math.sin(angle) * 62;
        return <circle key={i} cx={cx} cy={cy} r="5" fill="#C5A15B" fillOpacity="0.22" />;
      })}
    </svg>
  );
}
