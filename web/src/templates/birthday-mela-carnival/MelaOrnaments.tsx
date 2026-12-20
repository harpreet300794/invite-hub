const BUNTING_COLORS = ['#BD5948', '#D79E43', '#658C7C', '#E8B86D', '#BD5948', '#658C7C', '#D79E43', '#BD5948'];

export function CarnivalBuntingGarland({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 96"
      fill="none"
      preserveAspectRatio="none"
      className={`w-full h-16 sm:h-24 pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M-10 12 Q200 66 400 22 Q600 66 810 12"
        stroke="#A36D3F"
        strokeWidth="2.5"
        opacity="0.72"
      />
      {BUNTING_COLORS.map((fill, idx) => {
        const x = 45 + idx * 96;
        const dropY = idx % 4 === 1 || idx % 4 === 2 ? 36 : 26;
        return (
          <polygon
            key={x}
            points={`${x},${dropY} ${x + 54},${dropY + 6} ${x + 24},${dropY + 50}`}
            fill={fill}
            opacity="0.88"
          />
        );
      })}
    </svg>
  );
}

export function MelaMascotBadges() {
  const badges = [
    { emoji: '🐘', bg: '#CFE5DA', label: 'Haathi Raja', tilt: '-rotate-3' },
    { emoji: '🦁', bg: '#F6D99C', label: 'Little Cub', tilt: 'scale-110' },
    { emoji: '🐒', bg: '#F3CBB4', label: 'Bandar Buddy', tilt: 'rotate-3' },
  ];
  return (
    <div className="flex items-end justify-center gap-3 sm:gap-5 my-4" aria-hidden="true">
      {badges.map((b, i) => (
        <div
          key={b.label}
          className={`flex flex-col items-center gap-1.5 ${b.tilt} mela-bob`}
          style={{ animationDelay: `${i * 0.35}s` }}
        >
          <div
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-[48%_48%_42%_42%] flex items-center justify-center text-3xl sm:text-4xl shadow-md border-2 border-white/80"
            style={{ backgroundColor: b.bg }}
          >
            {b.emoji}
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#8F6B50]">
            {b.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export function MelaFloralOrnament({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 text-[#D5A04B] text-lg ${className}`} aria-hidden="true">
      <span>✦</span>
      <span>❀</span>
      <span>✦</span>
    </div>
  );
}

