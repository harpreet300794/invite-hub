export function CrownWaxCrest({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-full border-2 border-[#C59B43]/60 bg-gradient-to-br from-[#FBF8F1] via-[#EBF2FA] to-[#DCE7F5] shadow-md ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" className="w-6 h-6 text-[#1E3A5F]" fill="none">
        <path
          d="M7 24L5.5 11.5L13 17L18 9L23 17L30.5 11.5L29 24H7Z"
          fill="#C59B43"
          fillOpacity="0.22"
          stroke="#1E3A5F"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <rect x="7.5" y="25.5" width="21" height="2.4" rx="1.2" fill="#C59B43" />
        <circle cx="18" cy="7.5" r="1.4" fill="#C59B43" />
        <circle cx="5.5" cy="10" r="1.1" fill="#C59B43" />
        <circle cx="30.5" cy="10" r="1.1" fill="#C59B43" />
      </svg>
    </div>
  );
}

export function PorcelainFoilDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 my-4 ${className}`} aria-hidden="true">
      <span className="h-px w-16 bg-gradient-to-r from-transparent via-[#C59B43]/70 to-[#C59B43]" />
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-[#C59B43]">
        <path
          d="M4 17L3 8L9 12L12 5L15 12L21 8L20 17H4Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
          fill="currentColor"
          fillOpacity="0.2"
        />
      </svg>
      <span className="h-px w-16 bg-gradient-to-l from-transparent via-[#C59B43]/70 to-[#C59B43]" />
    </div>
  );
}

