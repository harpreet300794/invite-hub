export function PenthouseKeyCrest({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-xl border border-[#F2C97D]/45 bg-[#131C2E] shadow-md ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" className="w-6 h-6 text-[#F2C97D]" fill="none">
        <circle cx="13" cy="18" r="5" stroke="currentColor" strokeWidth="1.8" fill="currentColor" fillOpacity="0.16" />
        <path d="M18 18 H29 M25 18 V22 M29 18 V23" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function ArchitecturalGridDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 my-4 ${className}`} aria-hidden="true">
      <span className="h-px w-16 bg-gradient-to-r from-transparent via-[#38BDF8]/50 to-[#F2C97D]" />
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-[#F2C97D]">
        <polygon points="12,3 21,12 12,21 3,12" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.15" />
      </svg>
      <span className="h-px w-16 bg-gradient-to-l from-transparent via-[#38BDF8]/50 to-[#F2C97D]" />
    </div>
  );
}

