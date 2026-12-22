export function BohoRainbowDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 my-4 ${className}`} aria-hidden="true">
      <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#B85D43]/70" />
      <svg width="28" height="18" viewBox="0 0 28 18" fill="none">
        <path d="M2 16a12 12 0 0124 0" stroke="#B85D43" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M5.5 16a8.5 8.5 0 0117 0" stroke="#E49F73" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M9 16a5 5 0 0110 0" stroke="#65836B" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#B85D43]/70" />
    </div>
  );
}

