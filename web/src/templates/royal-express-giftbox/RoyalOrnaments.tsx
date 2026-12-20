export function MarigoldToranDivider({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 36"
      fill="none"
      className={`w-full max-w-xs mx-auto ${className}`}
      aria-hidden="true"
    >
      <path
        d="M12 8 Q60 28 110 10 Q180 30 250 10 Q300 28 348 8"
        stroke="var(--occ-accent)"
        strokeWidth="1.6"
        strokeDasharray="3 3"
        opacity="0.7"
      />
      {[36, 62, 88, 145, 180, 215, 272, 298, 324].map((cx, i) => (
        <g key={cx}>
          <circle
            cx={cx}
            cy={i % 3 === 1 ? 20 : 14}
            r={i === 4 ? 6.5 : 4.5}
            fill={i % 2 === 0 ? '#E89624' : '#C8A15A'}
          />
          <circle
            cx={cx}
            cy={i % 3 === 1 ? 20 : 14}
            r={1.8}
            fill="#FAF5EB"
            opacity="0.85"
          />
        </g>
      ))}
    </svg>
  );
}

export function RoyalCrownCrest({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 34L11 16L19 24L24 12L29 24L37 16L40 34H8Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <rect x="8" y="34" width="32" height="5" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="24" cy="10" r="2.2" fill="currentColor" />
      <circle cx="11" cy="14" r="1.8" fill="currentColor" />
      <circle cx="37" cy="14" r="1.8" fill="currentColor" />
    </svg>
  );
}

export function JaaliCornerFiligree({
  position = 'tl',
}: {
  position?: 'tl' | 'tr' | 'bl' | 'br';
}) {
  const rotate =
    position === 'tr'
      ? 'rotate(90deg)'
      : position === 'br'
      ? 'rotate(180deg)'
      : position === 'bl'
      ? 'rotate(270deg)'
      : 'none';
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className="w-8 h-8 text-[var(--occ-accent)] opacity-55 pointer-events-none"
      style={{ transform: rotate }}
      aria-hidden="true"
    >
      <path d="M4 36V12C4 7.58 7.58 4 12 4H36" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 28V14C10 11.79 11.79 10 14 10H28" stroke="currentColor" strokeWidth="1" opacity="0.7" />
      <circle cx="10" cy="10" r="2.2" fill="currentColor" />
    </svg>
  );
}

