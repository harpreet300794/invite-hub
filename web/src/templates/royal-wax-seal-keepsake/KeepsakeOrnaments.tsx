export function WaxSealMedallion({
  initial = 'T',
  className = 'w-14 h-14',
}: {
  initial?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full shadow-lg border-2 border-[#E6C987] bg-gradient-to-br from-[#A62D43] via-[#8E2438] to-[#56111F] text-[#FCF2DF] select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
        fill="none"
      >
        <circle cx="32" cy="32" r="26" stroke="#F3DC96" strokeWidth="1" strokeDasharray="2 2" />
        <circle cx="32" cy="32" r="21" stroke="#F3DC96" strokeWidth="0.7" />
      </svg>
      <span className="font-serif font-bold text-xl tracking-wider relative z-10">
        {initial}
      </span>
    </div>
  );
}

export function DeckleFoilDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 my-4 ${className}`} aria-hidden="true">
      <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#C69749]" />
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-[#C69749]">
        <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" fill="currentColor" opacity="0.85" />
      </svg>
      <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#C69749]" />
    </div>
  );
}

