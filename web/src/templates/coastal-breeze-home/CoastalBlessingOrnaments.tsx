export function BlessingCrossCrest({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-full border-2 border-[#B38332]/55 bg-gradient-to-br from-[#FFFFFF] via-[#EAF6F6] to-[#D5ECEC] shadow-sm ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" className="w-6 h-6 text-[#0F4C54]" fill="none">
        <path d="M18 8 V28 M11.5 14.5 H24.5" stroke="#0F4C54" strokeWidth="2.1" strokeLinecap="round" />
        <path
          d="M11 25 C8 22 7.5 17 10 13 M25 25 C28 22 28.5 17 26 13"
          stroke="#B38332"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="18" cy="14.5" r="2.2" fill="#B38332" fillOpacity="0.3" />
      </svg>
    </div>
  );
}

export function OliveGarlandDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 my-4 ${className}`} aria-hidden="true">
      <span className="h-px w-16 bg-gradient-to-r from-transparent via-[#B38332]/65 to-[#0F4C54]/45" />
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="text-[#0F4C54]">
        <path d="M12 4 V20 M7.5 9.5 H16.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M5 17 C7 19 9.5 19.5 12 19.5 M19 17 C17 19 14.5 19.5 12 19.5" stroke="#B38332" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <span className="h-px w-16 bg-gradient-to-l from-transparent via-[#B38332]/65 to-[#0F4C54]/45" />
    </div>
  );
}

