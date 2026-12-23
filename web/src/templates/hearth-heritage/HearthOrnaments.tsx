export function HinduKalashCrest({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-full border-2 border-[#C98A18]/65 bg-gradient-to-br from-[#FFF9EE] via-[#F7E5BF] to-[#EDD098] shadow-sm ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" className="w-6 h-6 text-[#7D1E17]" fill="none">
        <path
          d="M12 19 C10.5 22 10.5 26 13 28 H23 C25.5 26 25.5 22 24 19 Z"
          fill="#C98A18"
          fillOpacity="0.28"
          stroke="#7D1E17"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M13 19 H23 L21.5 16 H14.5 Z" stroke="#7D1E17" strokeWidth="1.5" fill="#C98A18" fillOpacity="0.18" />
        <ellipse cx="18" cy="13.5" rx="3" ry="3.6" fill="#8C4A27" fillOpacity="0.85" />
        <path d="M14 15.5 L9.5 11.5 M22 15.5 L26.5 11.5 M18 10 V7" stroke="#2D6A4F" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function MarigoldToranDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 my-4 ${className}`} aria-hidden="true">
      <span className="h-px w-16 bg-gradient-to-r from-transparent via-[#C98A18]/70 to-[#7D1E17]/60" />
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="text-[#C98A18]">
        <circle cx="12" cy="12" r="4" fill="#EA580C" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.5" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="12"
            y1="3.5"
            x2="12"
            y2="6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            transform={`rotate(${deg} 12 12)`}
          />
        ))}
      </svg>
      <span className="h-px w-16 bg-gradient-to-l from-transparent via-[#C98A18]/70 to-[#7D1E17]/60" />
    </div>
  );
}

