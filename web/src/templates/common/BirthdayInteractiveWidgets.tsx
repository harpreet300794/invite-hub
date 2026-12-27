import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BIRTHDAY_MAX_DRESS_CODES } from '@invitehub/shared';
import { playCelebrationSfx, type CelebrationSfxKind } from './audio';

export type BirthdayThemeVariant =
  | 'storybook'
  | 'astronaut'
  | 'fairy'
  | 'comic'
  | 'mermaid'
  | 'arcade'
  | 'festival'
  | 'couture'
  | 'heritage'
  | 'golden'
  | 'safari'
  | 'cloud'
  | 'vintage'
  | 'cosmic'
  | 'royal_peacock'
  | 'mela'
  | 'wax_seal';

const CAKE_IMAGE_BY_VARIANT: Record<
  BirthdayThemeVariant,
  {
    src: string;
    plateauTopPct: number;
    plateauWidthPct: number;
    isDarkStudio: boolean;
    candleStyle: 'gold' | 'ivory' | 'neon' | 'pastel';
  }
> = {
  golden: { src: '/images/birthday-cakes/gold-noir-luxury.jpg', plateauTopPct: 30.2, plateauWidthPct: 26, isDarkStudio: true, candleStyle: 'gold' },
  vintage: { src: '/images/birthday-cakes/gold-noir-luxury.jpg', plateauTopPct: 30.2, plateauWidthPct: 26, isDarkStudio: true, candleStyle: 'gold' },
  heritage: { src: '/images/birthday-cakes/gold-noir-luxury.jpg', plateauTopPct: 30.2, plateauWidthPct: 26, isDarkStudio: true, candleStyle: 'gold' },
  fairy: { src: '/images/birthday-cakes/royal-ivory-floral.jpg', plateauTopPct: 31.2, plateauWidthPct: 24, isDarkStudio: false, candleStyle: 'pastel' },
  couture: { src: '/images/birthday-cakes/royal-ivory-floral.jpg', plateauTopPct: 31.2, plateauWidthPct: 24, isDarkStudio: false, candleStyle: 'gold' },
  storybook: { src: '/images/birthday-cakes/royal-ivory-floral.jpg', plateauTopPct: 31.2, plateauWidthPct: 24, isDarkStudio: false, candleStyle: 'pastel' },
  wax_seal: { src: '/images/birthday-cakes/royal-ivory-floral.jpg', plateauTopPct: 31.2, plateauWidthPct: 24, isDarkStudio: false, candleStyle: 'gold' },
  royal_peacock: { src: '/images/birthday-cakes/royal-peacock-cake.jpg', plateauTopPct: 32.0, plateauWidthPct: 24, isDarkStudio: false, candleStyle: 'gold' },
  safari: { src: '/images/birthday-cakes/safari-carnival-cake.jpg', plateauTopPct: 33.0, plateauWidthPct: 23, isDarkStudio: false, candleStyle: 'ivory' },
  cloud: { src: '/images/birthday-cakes/safari-carnival-cake.jpg', plateauTopPct: 33.0, plateauWidthPct: 23, isDarkStudio: false, candleStyle: 'pastel' },
  mela: { src: '/images/birthday-cakes/safari-carnival-cake.jpg', plateauTopPct: 33.0, plateauWidthPct: 23, isDarkStudio: false, candleStyle: 'ivory' },
  arcade: { src: '/images/birthday-cakes/neon-cyber-cake.jpg', plateauTopPct: 33.4, plateauWidthPct: 27, isDarkStudio: true, candleStyle: 'neon' },
  festival: { src: '/images/birthday-cakes/neon-cyber-cake.jpg', plateauTopPct: 33.4, plateauWidthPct: 27, isDarkStudio: true, candleStyle: 'neon' },
  astronaut: { src: '/images/birthday-cakes/cosmic-galaxy-cake.jpg', plateauTopPct: 32.2, plateauWidthPct: 29, isDarkStudio: true, candleStyle: 'gold' },
  cosmic: { src: '/images/birthday-cakes/cosmic-galaxy-cake.jpg', plateauTopPct: 32.2, plateauWidthPct: 29, isDarkStudio: true, candleStyle: 'gold' },
  mermaid: { src: '/images/birthday-cakes/mermaid-lagoon-cake.jpg', plateauTopPct: 30.2, plateauWidthPct: 25, isDarkStudio: false, candleStyle: 'pastel' },
  comic: { src: '/images/birthday-cakes/comic-hero-cake.jpg', plateauTopPct: 34.0, plateauWidthPct: 25, isDarkStudio: false, candleStyle: 'ivory' },
};

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

/* ============================================================================
   1. LIGHTWEIGHT CELEBRATORY FIREWORKS CANVAS
   ============================================================================ */
export function FireworksBurstCanvas({
  active,
  onComplete,
  palette = ['#f5c451', '#ec4899', '#38bdf8', '#a3e635'],
}: {
  active: boolean;
  onComplete?: () => void;
  palette?: string[];
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active || prefersReducedMotion()) {
      if (active && onComplete) {
        const id = window.setTimeout(onComplete, 900);
        return () => window.clearTimeout(id);
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.offsetWidth || 640;
    const height = canvas.offsetHeight || 360;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    interface Spark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      color: string;
      radius: number;
    }

    const sparks: Spark[] = [];
    const bursts = [
      { cx: width * 0.28, cy: height * 0.38 },
      { cx: width * 0.52, cy: height * 0.25 },
      { cx: width * 0.74, cy: height * 0.42 },
    ];

    bursts.forEach((b, bIdx) => {
      for (let i = 0; i < 26; i += 1) {
        const angle = (Math.PI * 2 * i) / 26 + Math.random() * 0.2;
        const speed = 1.6 + Math.random() * 3.8;
        sparks.push({
          x: b.cx,
          y: b.cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          alpha: 1,
          color: palette[(i + bIdx) % palette.length],
          radius: 2 + Math.random() * 2.4,
        });
      }
    });

    let rafId = 0;
    const start = performance.now();

    const frame = (now: number) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, width, height);

      sparks.forEach((sp) => {
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.065;
        sp.vx *= 0.985;
        sp.alpha = Math.max(0, 1 - elapsed / 2100);

        ctx.save();
        ctx.globalAlpha = sp.alpha;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      if (elapsed < 2150) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
        onComplete?.();
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, onComplete, palette]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 w-full h-full z-20"
      aria-hidden="true"
    />
  );
}

/* ============================================================================
   2. REALISTIC 3D INTERACTIVE BIRTHDAY CAKE & CANDLE WISH RITUAL
   ============================================================================ */
export function InteractiveBirthdayCake({
  honoreeName,
  ageLabel,
  candleCount = 5,
  variant = 'golden',
  soundEnabled = false,
  isThumbnail = false,
  customHeading,
  customSubheading,
  onMakeWish,
}: {
  honoreeName: string;
  ageLabel?: string | null;
  candleCount?: number | null;
  variant?: BirthdayThemeVariant;
  soundEnabled?: boolean;
  isThumbnail?: boolean;
  customHeading?: string;
  customSubheading?: string;
  onMakeWish?: () => void;
}) {
  const safeCount = Math.max(1, Math.min(12, Math.round(Number(candleCount) || 5)));
  const [litMask, setLitMask] = useState<boolean[]>(() => Array(safeCount).fill(true));
  const [recentlyExtinguished, setRecentlyExtinguished] = useState<Record<number, boolean>>({});
  const [showFireworks, setShowFireworks] = useState(false);
  const [wishBanner, setWishBanner] = useState(false);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setLitMask(Array(safeCount).fill(true));
    setRecentlyExtinguished({});
    setWishBanner(false);
  }, [safeCount]);

  const litCount = litMask.filter(Boolean).length;
  const allOut = litCount === 0;
  const litRatio = litCount / safeCount;
  const cakeVisual = CAKE_IMAGE_BY_VARIANT[variant] || CAKE_IMAGE_BY_VARIANT.golden;

  const paletteForBurst = useMemo(() => {
    switch (variant) {
      case 'fairy':
      case 'couture':
      case 'wax_seal':
        return ['#f472b6', '#fbcfe8', '#d97706', '#a7f3d0'];
      case 'comic':
        return ['#facc15', '#ef4444', '#3b82f6', '#ffffff'];
      case 'mermaid':
        return ['#2dd4bf', '#38bdf8', '#f0abfc', '#fef08a'];
      case 'arcade':
      case 'festival':
        return ['#f72585', '#4cc9f0', '#b5179e', '#fde047'];
      case 'astronaut':
      case 'cosmic':
        return ['#38bdf8', '#fbbf24', '#a3e635', '#f8fafc'];
      default:
        return ['#f5c451', '#fb923c', '#fde68a', '#ffffff'];
    }
  }, [variant]);

  const sfxForWish: CelebrationSfxKind =
    variant === 'arcade'
      ? 'arcade_blip'
      : variant === 'comic'
      ? 'comic_pow'
      : variant === 'golden' || variant === 'vintage' || variant === 'heritage' || variant === 'wax_seal'
      ? 'champagne_pop'
      : 'magic_sparkle';

  const triggerWishCelebration = useCallback(() => {
    setWishBanner(true);
    setShowFireworks(true);
    playCelebrationSfx(sfxForWish, soundEnabled);
    onMakeWish?.();
  }, [onMakeWish, sfxForWish, soundEnabled]);

  const [isBlowingSweep, setIsBlowingSweep] = useState(false);
  const sweepTimersRef = useRef<number[]>([]);
  const uidPrefix = useId().replace(/:/g, '');

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      sweepTimersRef.current = sweepTimersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    sweepTimersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      sweepTimersRef.current.forEach((id) => window.clearTimeout(id));
      sweepTimersRef.current = [];
    };
  }, []);

  const blowCandle = useCallback(
    (idx: number) => {
      if (!litMask[idx]) return;
      const next = [...litMask];
      next[idx] = false;
      setLitMask(next);
      setRecentlyExtinguished((r) => ({ ...r, [idx]: true }));
      playCelebrationSfx('candle_blow', soundEnabled);
      if (next.every((v) => !v)) {
        scheduleTimer(triggerWishCelebration, 200);
      }
    },
    [litMask, scheduleTimer, soundEnabled, triggerWishCelebration]
  );

  const blowAll = () => {
    sweepTimersRef.current.forEach((id) => window.clearTimeout(id));
    sweepTimersRef.current = [];
    if (allOut) {
      setIsBlowingSweep(false);
      setLitMask(Array(safeCount).fill(true));
      setRecentlyExtinguished({});
      setWishBanner(false);
      setShowFireworks(false);
      playCelebrationSfx('chime', soundEnabled);
      return;
    }
    setIsBlowingSweep(true);
    const activeIndices = litMask
      .map((isLit, i) => (isLit ? i : -1))
      .filter((i) => i >= 0);
    if (activeIndices.length <= 1) {
      const idx = activeIndices[0] ?? 0;
      blowCandle(idx);
      scheduleTimer(() => setIsBlowingSweep(false), 300);
      return;
    }
    activeIndices.forEach((candleIdx, step) => {
      const isLast = step === activeIndices.length - 1;
      scheduleTimer(() => {
        setLitMask((prev) => {
          if (!prev[candleIdx]) return prev;
          const next = [...prev];
          next[candleIdx] = false;
          return next;
        });
        setRecentlyExtinguished((r) => ({ ...r, [candleIdx]: true }));
        if (step === 0 || step % 2 === 0) {
          playCelebrationSfx('candle_blow', soundEnabled);
        }
        if (isLast) {
          setIsBlowingSweep(false);
          scheduleTimer(triggerWishCelebration, 220);
        }
      }, step * 65);
    });
  };

  const extinguishAtPoint = (clientX: number, clientY: number) => {
    if (typeof document === 'undefined') return;
    const hit = document.elementFromPoint(clientX, clientY)?.closest('[data-candle-idx]');
    const rawIdx = hit?.getAttribute('data-candle-idx');
    if (rawIdx !== null && rawIdx !== undefined) {
      const idx = Number(rawIdx);
      if (Number.isInteger(idx) && litMask[idx]) {
        blowCandle(idx);
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons === 1) {
      extinguishAtPoint(e.clientX, e.clientY);
    }
    if (prefersReducedMotion() || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -(py * 6), ry: px * 8 });
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (touch) {
      extinguishAtPoint(touch.clientX, touch.clientY);
    }
  };

  const handlePointerLeave = () => setTilt({ rx: 0, ry: 0 });

  if (isThumbnail) return null;

  const isComic = variant === 'comic';
  const spreadSpan = safeCount === 1 ? 0 : Math.min(cakeVisual.plateauWidthPct, 6 + safeCount * 2.2);

  const headingText =
    customHeading ||
    (variant === 'festival' || variant === 'arcade' ? 'Birthday Wish Ritual' : 'Make a Wish');
  const showAgePrefix =
    Boolean(ageLabel) &&
    !headingText.toLowerCase().includes(String(ageLabel).toLowerCase()) &&
    !(
      /turning\s*(1|one)/i.test(String(ageLabel)) &&
      /turning\s*(1|one)/i.test(headingText)
    );

  return (
    <motion.section
      id="section-cake"
      initial={prefersReducedMotion() ? undefined : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.35 }}
      aria-label="Interactive birthday cake ritual"
      className={`relative overflow-hidden rounded-[2rem] border p-6 sm:p-9 text-center transition-all ${
        isComic
          ? 'border-[3px] border-black shadow-[6px_6px_0_#000]'
          : 'border-[var(--occ-border)] shadow-2xl'
      }`}
      style={{ background: 'var(--occ-card)' }}
    >
      <FireworksBurstCanvas
        active={showFireworks}
        onComplete={() => setShowFireworks(false)}
        palette={paletteForBurst}
      />

      <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[var(--occ-accent)] mb-1">
        {showAgePrefix ? `${ageLabel} • ` : ''}
        {headingText}
      </p>
      <h3 className="ih-stage-display text-2xl sm:text-3xl font-bold text-[var(--occ-ink)] mb-1.5">
        {allOut
          ? `Happy Birthday, ${honoreeName}!`
          : customSubheading || `Tap a flame or blow out ${litCount} ${litCount === 1 ? 'candle' : 'candles'}`}
      </h3>
      <p className="text-xs sm:text-sm text-[var(--occ-muted)] mb-6 max-w-md mx-auto">
        {allOut
          ? 'All candles are extinguished — may every wish from tonight come true.'
          : 'Tap or swipe across the flickering flames on the cake, or blow them all out together.'}
      </p>

      {/* Realistic 3D Cake Photography Stage with Sculpted Beeswax Candles & Atmospheric Radiance */}
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onTouchMove={handleTouchMove}
        onPointerLeave={handlePointerLeave}
        className="relative mx-auto max-w-[540px] select-none touch-pan-y"
        style={{ perspective: '1100px' }}
      >
        <div
          className={`relative w-full aspect-[4/3] rounded-[1.5rem] overflow-hidden border transition-transform duration-300 ease-out shadow-2xl ${
            isComic ? 'border-[3px] border-black' : 'border-[var(--occ-border)]'
          }`}
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          <img
            src={cakeVisual.src}
            alt={`3D celebration birthday cake for ${honoreeName}`}
            className="w-full h-full object-cover transition-all duration-700"
            style={{
              filter: allOut
                ? cakeVisual.isDarkStudio
                  ? 'brightness(0.84) contrast(1.06)'
                  : 'brightness(0.95) contrast(1.02)'
                : 'brightness(1.01) saturate(1.04)',
            }}
          />

          {/* Warm Frosting Illumination Cast Directly onto Top Plateau */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-700"
            style={{
              opacity: litCount > 0 ? (cakeVisual.isDarkStudio ? 0.28 + litRatio * 0.42 : 0.12 + litRatio * 0.18) : 0,
              mixBlendMode: cakeVisual.isDarkStudio ? 'screen' : 'soft-light',
              background: cakeVisual.isDarkStudio
                ? `radial-gradient(ellipse 62% 46% at 50% ${cakeVisual.plateauTopPct - 4}%, rgba(255, 224, 145, 0.46) 0%, rgba(245, 158, 11, 0.16) 40%, rgba(245, 158, 11, 0.03) 70%, transparent 100%)`
                : `radial-gradient(ellipse 46% 24% at 50% ${cakeVisual.plateauTopPct + 2}%, rgba(255, 232, 175, 0.78) 0%, rgba(251, 191, 36, 0.22) 52%, transparent 88%)`,
            }}
          />

          {/* Celebratory Starlight Shimmer When Candles Extinguish */}
          <AnimatePresence>
            {allOut && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: cakeVisual.isDarkStudio
                    ? 'radial-gradient(circle at 50% 35%, rgba(253, 224, 71, 0.16), transparent 65%)'
                    : 'radial-gradient(circle at 50% 35%, rgba(255, 255, 255, 0.22), transparent 60%)',
                }}
              />
            )}
          </AnimatePresence>

          {/* Anchored Elliptical 3D Sculpted Taper Candle Row */}
          <div
            className="absolute inset-x-0 top-0 bottom-0 z-10 pointer-events-none"
            role="group"
            aria-label="Birthday candles"
          >
            {litMask.map((isLit, idx) => {
              const norm = safeCount === 1 ? 0 : (idx / (safeCount - 1)) * 2 - 1;
              const leftPct = 50 + norm * (spreadSpan / 2);
              const curveOffsetPct = (1 - norm * norm) * 2.1;
              const anchorTopPct = cakeVisual.plateauTopPct + curveOffsetPct;
              const heightFactors = [0.95, 1.04, 0.91, 1.0, 0.93, 1.03, 0.89, 0.98];
              const scaleFactor = safeCount === 1 ? 1.16 : heightFactors[idx % heightFactors.length];
              const leanDeg = safeCount === 1 ? 0 : ((idx % 3) - 1) * 1.1;
              const gradKey = `${uidPrefix}-${idx}`;

              const waxColors =
                cakeVisual.candleStyle === 'neon'
                  ? idx % 2 === 0
                    ? { left: '#f472b6', mid: '#fdf2f8', right: '#be185d', stripe: '#38bdf8' }
                    : { left: '#38bdf8', mid: '#f0f9ff', right: '#0284c7', stripe: '#f472b6' }
                  : cakeVisual.candleStyle === 'pastel'
                  ? idx % 2 === 0
                    ? { left: '#fbcfe8', mid: '#fff5f8', right: '#e2a3bd', stripe: '#eab308' }
                    : { left: '#f5ead6', mid: '#fffdf9', right: '#d8c5a0', stripe: '#f472b6' }
                  : cakeVisual.candleStyle === 'gold'
                  ? idx % 2 === 0
                    ? { left: '#fef3c7', mid: '#fffdf5', right: '#b45309', stripe: '#f59e0b' }
                    : { left: '#fde68a', mid: '#fffbeb', right: '#92400e', stripe: '#ffffff' }
                  : idx % 2 === 0
                  ? { left: '#fef3c7', mid: '#ffffff', right: '#d6c3a5', stripe: '#e11d48' }
                  : { left: '#e0f2fe', mid: '#ffffff', right: '#94a3b8', stripe: '#eab308' };

              return (
                <button
                  key={idx}
                  type="button"
                  data-candle-idx={idx}
                  onClick={() => blowCandle(idx)}
                  aria-label={isLit ? `Blow out candle ${idx + 1}` : `Candle ${idx + 1} blown out`}
                  aria-pressed={!isLit}
                  className="pointer-events-auto group absolute -translate-x-1/2 -translate-y-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-full px-1 pt-2 pb-0.5"
                  style={{
                    left: `${leftPct}%`,
                    top: `${anchorTopPct}%`,
                    zIndex: 10 + Math.round((1 - Math.abs(norm)) * 10),
                  }}
                >
                  <div
                    className="relative flex flex-col items-center origin-bottom transition-transform group-hover:scale-105"
                    style={{
                      transform: `rotate(${leanDeg}deg) scale(${scaleFactor})`,
                    }}
                  >
                    {/* Pure SVG Translucent Flame (OR Curly Smoke + Ember) */}
                    <div className="relative h-6 sm:h-8 flex items-end justify-center -mb-0.5">
                      {isLit ? (
                        <motion.div
                          animate={
                            prefersReducedMotion()
                              ? undefined
                              : isBlowingSweep
                              ? { scaleX: [1, 1.3], rotate: [8, 22], opacity: [1, 0.7] }
                              : {
                                  scaleY: [1, 1.12, 0.94, 1.06, 1],
                                  scaleX: [1, 0.95, 1.04, 0.98, 1],
                                  rotate: [-2.5, 3, -1.5, 2, -2.5],
                                }
                          }
                          transition={{
                            duration: isBlowingSweep ? 0.22 : 0.95 + (idx % 4) * 0.16,
                            repeat: isBlowingSweep ? 0 : Infinity,
                            ease: 'easeInOut',
                          }}
                          className="relative origin-bottom"
                        >
                          <svg
                            viewBox="0 0 40 48"
                            className="w-5 h-7 sm:w-6 sm:h-8 overflow-visible"
                            aria-hidden="true"
                          >
                            <defs>
                              <radialGradient id={`halo-${gradKey}`} cx="50%" cy="60%" r="50%">
                                <stop offset="0%" stopColor="#fffbeb" stopOpacity={cakeVisual.isDarkStudio ? '0.9' : '0.45'} />
                                <stop offset="45%" stopColor="#fbbf24" stopOpacity={cakeVisual.isDarkStudio ? '0.35' : '0.16'} />
                                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                              </radialGradient>
                              <linearGradient id={`flame-${gradKey}`} x1="50%" y1="4%" x2="50%" y2="96%">
                                <stop offset="0%" stopColor="#fffef5" />
                                <stop offset="42%" stopColor="#fde047" />
                                <stop offset="82%" stopColor="#f97316" stopOpacity="0.95" />
                                <stop offset="100%" stopColor="#ea580c" stopOpacity="0.85" />
                              </linearGradient>
                            </defs>
                            {/* Soft Translucent Glow Halo (screen blend on dark, delicate shimmer on light) */}
                            <circle
                              cx="20"
                              cy="26"
                              r="21"
                              fill={`url(#halo-${gradKey})`}
                              style={{ mixBlendMode: cakeVisual.isDarkStudio ? 'screen' : 'normal' }}
                            />
                            {/* Sculpted Teardrop Outer Flame */}
                            <path
                              d="M20 7 C25.5 17 28.5 24 28.5 31.5 C28.5 37.5 24.7 42 20 42 C15.3 42 11.5 37.5 11.5 31.5 C11.5 24 14.5 17 20 7 Z"
                              fill={`url(#flame-${gradKey})`}
                            />
                            {/* Bright Incandescent Inner Core */}
                            <path
                              d="M20 18 C22.8 24 24 28.5 24 32.8 C24 36.4 22.2 39 20 39 C17.8 39 16 36.4 16 32.8 C16 28.5 17.2 24 20 18 Z"
                              fill="#fffef5"
                              fillOpacity="0.92"
                            />
                            {/* Paraffin Blue Base Cone right around the wick */}
                            <ellipse cx="20" cy="39.5" rx="3.2" ry="2.2" fill="#60a5fa" fillOpacity="0.65" />
                          </svg>
                        </motion.div>
                      ) : (
                        <div className="relative flex flex-col items-center">
                          {recentlyExtinguished[idx] && (
                            <motion.svg
                              viewBox="0 0 28 52"
                              initial={{ opacity: 0.9, y: 4, scale: 0.65 }}
                              animate={{
                                opacity: [0.85, 0.5, 0],
                                y: -32,
                                scale: 1.5,
                                x: [0, 4, -3, 5],
                              }}
                              transition={{ duration: 1.7, ease: 'easeOut' }}
                              className="w-5 h-10 -mb-2 pointer-events-none"
                              aria-hidden="true"
                            >
                              <path
                                d="M14 48 Q7 35 15 24 T13 3"
                                fill="none"
                                stroke={cakeVisual.isDarkStudio ? 'rgba(255,255,255,0.78)' : 'rgba(120,120,130,0.62)'}
                                strokeWidth="2.2"
                                strokeLinecap="round"
                              />
                            </motion.svg>
                          )}
                          <motion.span
                            initial={{ opacity: 1, scale: 1 }}
                            animate={{ opacity: 0, scale: 0.5 }}
                            transition={{ duration: 1.4 }}
                            className="w-1.5 h-1.5 rounded-full bg-orange-400 shadow-[0_0_8px_#fb923c]"
                          />
                        </div>
                      )}
                    </div>

                    {/* Sculpted Spiral Wax Taper + Miniature Brass Cup + Icing Depression */}
                    <svg
                      viewBox="0 0 36 80"
                      className="w-[18px] h-[40px] sm:w-[23px] sm:h-[52px] overflow-visible"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id={`wax-${gradKey}`} x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor={waxColors.left} />
                          <stop offset="38%" stopColor={waxColors.mid} />
                          <stop offset="100%" stopColor={waxColors.right} />
                        </linearGradient>
                        <linearGradient id={`waxWarm-${gradKey}`} x1="50%" y1="0%" x2="50%" y2="100%">
                          <stop offset="0%" stopColor="#fbbf24" stopOpacity={isLit ? '0.62' : '0'} />
                          <stop offset="45%" stopColor="#f59e0b" stopOpacity={isLit ? '0.18' : '0'} />
                          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                        </linearGradient>
                        <linearGradient id={`cup-${gradKey}`} x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#b45309" />
                          <stop offset="40%" stopColor="#fde68a" />
                          <stop offset="100%" stopColor="#78350f" />
                        </linearGradient>
                        <radialGradient id={`shadow-${gradKey}`} cx="50%" cy="50%" r="50%">
                          <stop
                            offset="0%"
                            stopColor={cakeVisual.isDarkStudio ? '#000000' : '#4a2e16'}
                            stopOpacity={cakeVisual.isDarkStudio ? '0.62' : '0.38'}
                          />
                          <stop
                            offset="60%"
                            stopColor={cakeVisual.isDarkStudio ? '#000000' : '#4a2e16'}
                            stopOpacity={cakeVisual.isDarkStudio ? '0.25' : '0.14'}
                          />
                          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                        </radialGradient>
                        <clipPath id={`clip-${gradKey}`}>
                          <path d="M13 10 Q18 8.5 23 10 L23.8 70 Q18 72 12.2 70 Z" />
                        </clipPath>
                      </defs>

                      {/* Feathered Contact Shadow Nesting the Bobeche Cup into Buttercream */}
                      <ellipse
                        cx="18"
                        cy="74.6"
                        rx="14"
                        ry="4.8"
                        fill={`url(#shadow-${gradKey})`}
                      />

                      {/* Miniature Brushed Brass Candle Holder Bobeche seated onto frosting */}
                      <path
                        d="M9 71.5 Q18 76.5 27 71.5 L25 68.5 Q18 72 11 68.5 Z"
                        fill={`url(#cup-${gradKey})`}
                      />
                      <ellipse cx="18" cy="69" rx="7.2" ry="1.8" fill="#fef3c7" fillOpacity="0.5" />

                      {/* Slightly Tapered 3D Beeswax Body */}
                      <path
                        d="M13 10 Q18 8.5 23 10 L23.8 70 Q18 72 12.2 70 Z"
                        fill={`url(#wax-${gradKey})`}
                      />

                      {/* Diagonal Satin Spiral Ribbon */}
                      <g clipPath={`url(#clip-${gradKey})`} opacity="0.55">
                        {[14, 28, 42, 56].map((yPos) => (
                          <path
                            key={yPos}
                            d={`M10 ${yPos + 6} L26 ${yPos - 4}`}
                            stroke={waxColors.stripe}
                            strokeWidth="2.3"
                            strokeLinecap="round"
                          />
                        ))}
                      </g>

                      {/* Subsurface Candlelight Scattering Inside Upper Wax While Lit */}
                      <path
                        d="M13 10 Q18 8.5 23 10 L23.8 70 Q18 72 12.2 70 Z"
                        fill={`url(#waxWarm-${gradKey})`}
                      />

                      {/* Sculpted Melted Wax Rim + Tiny Teardrop Drip */}
                      <ellipse cx="18" cy="10" rx="5" ry="1.6" fill={waxColors.mid} />
                      <path
                        d="M14.5 11.2 Q13.8 17 15.2 18.2 Q16.3 18.2 16 11.5 Z"
                        fill={waxColors.mid}
                        opacity="0.92"
                      />

                      {/* Curved Blackened Wick */}
                      <path
                        d="M18 10 Q18.4 6 17.7 3.5"
                        fill="none"
                        stroke="#1c1917"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Action Button & Wish Status */}
      <div className="mt-6 flex flex-col items-center gap-3 relative z-10">
        <button
          type="button"
          onClick={blowAll}
          className={`px-7 py-3 rounded-full text-xs sm:text-sm font-bold uppercase tracking-[0.2em] transition-transform hover:scale-105 active:scale-95 cursor-pointer ${
            isComic ? 'border-2 border-black shadow-[4px_4px_0_#000]' : 'shadow-lg'
          }`}
          style={{
            background: 'var(--occ-btn-bg)',
            color: 'var(--occ-btn-ink)',
          }}
        >
          {allOut ? '🕯️ Relight Candles' : '🌬️ Blow Out Candles & Make a Wish'}
        </button>

        <AnimatePresence>
          {wishBanner && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="mt-1 px-5 py-2.5 rounded-2xl border border-[var(--occ-border)] bg-[var(--occ-surface)] text-xs sm:text-sm font-medium text-[var(--occ-accent)]"
            >
              ✨ Wish captured in the stars for {honoreeName}!
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}

/* ============================================================================
   3. CURATED BIRTHDAY DRESS CODE & INTERACTIVE COLOR PALETTE SECTION
   ============================================================================ */
export interface DressCodeSwatchItem {
  name: string;
  hex: string;
  tagline?: string;
  note?: string;
}

export function BirthdayDressCodeSection({
  dressCodeCfg,
  isComic = false,
  isThumbnail = false,
}: {
  dressCodeCfg?: Record<string, any> | null;
  isComic?: boolean;
  isThumbnail?: boolean;
}) {
  const dressCodes: DressCodeSwatchItem[] = useMemo(() => {
    if (!Array.isArray(dressCodeCfg?.swatches)) return [];
    return dressCodeCfg.swatches
      .filter(
        (sw: any) => sw && typeof sw.name === 'string' && sw.name.trim() && typeof sw.hex === 'string'
      )
      .slice(0, BIRTHDAY_MAX_DRESS_CODES);
  }, [dressCodeCfg?.swatches]);

  if (isThumbnail) return null;

  const sectionTitle = String(dressCodeCfg?.section_title || 'Dress Code').trim();
  const dressLabel = String(dressCodeCfg?.dress_code_label || '').trim();
  const attireSummary = String(dressCodeCfg?.attire_summary || '').trim();
  const styleTip = String(dressCodeCfg?.style_tip || '').trim();

  if (!dressLabel && !attireSummary && dressCodes.length === 0) {
    return null;
  }

  const isSingleCard = dressCodes.length === 1;

  return (
    <motion.section
      id="section-dress_code"
      initial={prefersReducedMotion() ? undefined : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.45 }}
      aria-label="Celebration dress code"
      className={`rounded-[2rem] border bg-[var(--occ-card)] p-6 sm:p-9 text-center ${
        isComic ? 'border-[3px] border-black shadow-[6px_6px_0_#000]' : 'border-[var(--occ-border)] shadow-xl'
      }`}
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[var(--occ-accent)] mb-1">
        Dress Code
      </p>
      <h3 className="ih-stage-display text-2xl sm:text-3xl font-bold text-[var(--occ-ink)]">
        {sectionTitle}
      </h3>

      {dressLabel && (
        <div className="mt-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[var(--occ-border)] bg-[var(--occ-surface)] text-xs sm:text-sm font-semibold text-[var(--occ-ink)]">
          <span aria-hidden="true">👔</span>
          <span>{dressLabel}</span>
        </div>
      )}

      {attireSummary && (
        <p className="mt-3.5 text-sm sm:text-base text-[var(--occ-muted)] max-w-2xl mx-auto leading-relaxed">
          {attireSummary}
        </p>
      )}

      {dressCodes.length > 0 && (
        <div
          className={`mt-6 mx-auto ${
            isSingleCard
              ? 'max-w-lg'
              : 'grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl text-left'
          }`}
        >
          {dressCodes.map((dc, idx) => (
            <div
              key={`${dc.name}-${idx}`}
              data-dress-card="true"
              className={`rounded-2xl border border-[var(--occ-border)] bg-[var(--occ-surface)]/85 shadow-sm transition-transform hover:-translate-y-0.5 ${
                isSingleCard
                  ? 'p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4 sm:gap-5'
                  : 'p-5 flex items-start gap-4 h-full'
              }`}
            >
              <div
                className={`rounded-full shrink-0 shadow-inner border-2 border-white/40 ring-2 ring-black/10 flex items-center justify-center ${
                  isSingleCard ? 'w-14 h-14' : 'w-12 h-12 mt-0.5'
                }`}
                style={{ backgroundColor: dc.hex }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                {dc.tagline && (
                  <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] px-2.5 py-0.5 rounded-full bg-[var(--occ-bg)] border border-[var(--occ-border)] text-[var(--occ-accent)] mb-1.5">
                    {dc.tagline}
                  </span>
                )}
                <h4 className="ih-stage-display text-base sm:text-lg font-bold text-[var(--occ-ink)] leading-snug">
                  {dc.name}
                </h4>
                {dc.note && (
                  <p className="mt-1 text-xs sm:text-sm text-[var(--occ-muted)] leading-relaxed">
                    {dc.note}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {styleTip && (
        <div className="mt-5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--occ-surface)] border border-[var(--occ-border)] text-xs text-[var(--occ-muted)]">
          <span className="text-[var(--occ-accent)] font-bold">Tip:</span>
          <span>{styleTip}</span>
        </div>
      )}
    </motion.section>
  );
}

/* ============================================================================
   3B. SHARED BIRTHDAY SLOT COMPOSER (CAKE + DRESS CODE)
   ============================================================================ */
export function BirthdayCakeAndDressCode({
  s,
  variant,
  honoreeName,
  ageLabel,
  layoutVariant,
  isThumbnail = false,
}: {
  s: any;
  variant: BirthdayThemeVariant;
  honoreeName: string;
  ageLabel?: string | null;
  layoutVariant?: 'default' | 'comic' | 'couture' | 'storybook' | 'festival';
  isThumbnail?: boolean;
}) {
  if (isThumbnail) return null;
  if (!s.hasCake && !s.hasDressCode) return null;

  return (
    <>
      {s.hasCake && (
        <InteractiveBirthdayCake
          honoreeName={honoreeName}
          ageLabel={ageLabel}
          candleCount={s.candleCount}
          variant={variant}
          soundEnabled={s.soundEffectsEnabled}
          isThumbnail={isThumbnail}
          customHeading={s.cakeCfg?.cake_heading}
          customSubheading={s.cakeCfg?.cake_subheading}
        />
      )}
      {s.hasDressCode && (
        <BirthdayDressCodeSection
          dressCodeCfg={s.dressCodeCfg}
          isComic={layoutVariant === 'comic'}
          isThumbnail={isThumbnail}
        />
      )}
    </>
  );
}

/* ============================================================================
   4. LEGACY POPPABLE BALLOONS STAGE (RETAINED ONLY FOR BACKWARD IMPORT SAFETY)
   ============================================================================ */
export function PoppableBalloonsStage({
  notes,
  variant = 'balloons',
  soundEnabled = false,
  isThumbnail = false,
  heading = 'Tap to Pop Celebration Notes',
}: {
  notes: Array<{ label: string; text: string }>;
  variant?: 'balloons' | 'planets' | 'pearls' | 'vinyl' | 'sparkles';
  soundEnabled?: boolean;
  isThumbnail?: boolean;
  heading?: string;
}) {
  const safeNotes = notes.slice(0, 4);
  const [poppedIndices, setPoppedIndices] = useState<number[]>([]);

  if (isThumbnail || safeNotes.length === 0) return null;

  const togglePop = (idx: number) => {
    if (poppedIndices.includes(idx)) return;
    setPoppedIndices((prev) => [...prev, idx]);
    playCelebrationSfx(variant === 'pearls' || variant === 'sparkles' ? 'magic_sparkle' : 'balloon_pop', soundEnabled);
  };

  const resetAll = () => {
    setPoppedIndices([]);
    playCelebrationSfx('chime', soundEnabled);
  };

  const orbColors = [
    'linear-gradient(145deg, var(--occ-accent), var(--occ-accent-2))',
    'linear-gradient(145deg, var(--occ-accent-2), var(--occ-accent))',
    'linear-gradient(145deg, #38bdf8, #818cf8)',
    'linear-gradient(145deg, #fb7185, #fbbf24)',
  ];

  const iconForOrb = (i: number) => {
    if (variant === 'planets') return ['🪐', '🚀', '🌙', '⭐'][i % 4];
    if (variant === 'pearls') return ['🦪', '🐚', '🫧', '💎'][i % 4];
    if (variant === 'vinyl') return ['🎧', '📀', '🎸', '🪩'][i % 4];
    if (variant === 'sparkles') return ['🦋', '🌸', '✨', '🪄'][i % 4];
    return ['🎈', '🎁', '🎉', '⭐'][i % 4];
  };

  return (
    <section className="rounded-[2rem] border border-[var(--occ-border)] bg-[var(--occ-card)] p-6 sm:p-8 text-center">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <div className="text-left">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--occ-accent)]">
            Interactive Keepsakes
          </p>
          <h3 className="ih-stage-display text-xl sm:text-2xl font-bold text-[var(--occ-ink)]">
            {heading}
          </h3>
        </div>
        {poppedIndices.length > 0 && (
          <button
            type="button"
            onClick={resetAll}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[var(--occ-border)] text-[var(--occ-accent)] hover:opacity-80 cursor-pointer"
          >
            ↺ Refill ({safeNotes.length - poppedIndices.length} left)
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {safeNotes.map((note, idx) => {
          const isPopped = poppedIndices.includes(idx);
          return (
            <div key={`${note.label}-${idx}`} className="min-h-[138px]">
              {!isPopped ? (
                <motion.button
                  type="button"
                  onClick={() => togglePop(idx)}
                  whileHover={prefersReducedMotion() ? undefined : { y: -6, scale: 1.03 }}
                  whileTap={{ scale: 0.9 }}
                  className="w-full h-full min-h-[138px] rounded-2xl border border-[var(--occ-border)] bg-[var(--occ-surface)] p-4 flex flex-col items-center justify-center gap-2 cursor-pointer group"
                >
                  <span
                    className="w-14 h-16 rounded-full flex items-center justify-center text-2xl shadow-lg occ-float-bob"
                    style={{
                      background: orbColors[idx % orbColors.length],
                      animationDelay: `${idx * 0.4}s`,
                    }}
                  >
                    {iconForOrb(idx)}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--occ-accent)]">
                    {note.label}
                  </span>
                  <span className="text-[11px] text-[var(--occ-muted)]">Tap to reveal</span>
                </motion.button>
              ) : (
                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-full h-full min-h-[138px] rounded-2xl border border-[var(--occ-accent)] bg-[var(--occ-surface)] p-4 flex flex-col items-center justify-center text-center shadow-md"
                >
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--occ-accent)] mb-1">
                    {note.label}
                  </span>
                  <p className="text-xs sm:text-sm text-[var(--occ-ink)] leading-relaxed font-medium">
                    {note.text}
                  </p>
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ============================================================================
   4. TEEN & FESTIVAL INTERACTIVE SYNTH / BEAT PAD DECK
   ============================================================================ */
export function InteractiveBeatPadStage({
  title = 'Backstage Soundcheck Pad',
  subtitle = 'Tap a deck pad to test live party frequencies',
  soundEnabled = false,
  isThumbnail = false,
}: {
  title?: string;
  subtitle?: string;
  soundEnabled?: boolean;
  isThumbnail?: boolean;
}) {
  const [activePad, setActivePad] = useState<string | null>(null);
  const [spinning, setSpinning] = useState(false);

  if (isThumbnail) return null;

  const pads: Array<{ id: string; label: string; tag: string; sfx: CelebrationSfxKind; freqLabel: string }> = [
    { id: 'drop', label: 'Vinyl Drop', tag: '01', sfx: 'vinyl_drop', freqLabel: '110Hz Sub' },
    { id: 'arcade', label: 'Synth Arpeggio', tag: '02', sfx: 'arcade_blip', freqLabel: '880Hz Chiptune' },
    { id: 'confetti', label: 'Chorus Spark', tag: '03', sfx: 'confetti', freqLabel: '523Hz Chord' },
    { id: 'encore', label: 'Stage Finale', tag: '04', sfx: 'champagne_pop', freqLabel: 'VIP Hit' },
  ];

  const hitPad = (pad: typeof pads[number]) => {
    setActivePad(pad.id);
    setSpinning(true);
    playCelebrationSfx(pad.sfx, soundEnabled);
    window.setTimeout(() => setActivePad((curr) => (curr === pad.id ? null : curr)), 450);
  };

  return (
    <section className="rounded-[2rem] border border-[var(--occ-border)] bg-[var(--occ-card)] p-6 sm:p-8">
      <div className="flex flex-col md:flex-row items-center gap-6">
        {/* Spinning Vinyl Visual Deck */}
        <div className="flex items-center gap-4 shrink-0">
          <div
            className={`w-20 h-20 rounded-full border-2 border-[var(--occ-accent)] bg-zinc-950 flex items-center justify-center relative shadow-xl ${
              spinning ? 'animate-spin' : ''
            }`}
            style={{ animationDuration: '4s' }}
          >
            <div className="w-12 h-12 rounded-full border border-white/15" />
            <div
              className="absolute w-6 h-6 rounded-full"
              style={{ background: 'var(--occ-btn-bg)' }}
            />
          </div>
          <div className="text-left">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--occ-accent)]">
              Live Lineup Deck
            </p>
            <h3 className="ih-stage-display text-lg sm:text-xl font-bold text-[var(--occ-ink)]">
              {title}
            </h3>
            <p className="text-xs text-[var(--occ-muted)]">{subtitle}</p>
          </div>
        </div>

        {/* 4 Tactile Beat Pads */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
          {pads.map((pad) => {
            const lit = activePad === pad.id;
            return (
              <button
                key={pad.id}
                type="button"
                onClick={() => hitPad(pad)}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  lit
                    ? 'scale-95 border-[var(--occ-accent)] shadow-lg'
                    : 'border-[var(--occ-border)] bg-[var(--occ-surface)] hover:border-[var(--occ-accent)]'
                }`}
                style={lit ? { background: 'var(--occ-btn-bg)', color: 'var(--occ-btn-ink)' } : undefined}
              >
                <div className="flex items-center justify-between text-[10px] font-mono uppercase opacity-75 mb-1">
                  <span>PAD {pad.tag}</span>
                  <span>♪</span>
                </div>
                <div className="font-bold text-xs sm:text-sm truncate">{pad.label}</div>
                <div className="text-[10px] opacity-75 mt-0.5">{pad.freqLabel}</div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   5. BESPOKE SVG ATMOSPHERIC BACKDROP OVERLAYS
   ============================================================================ */
export function BirthdaySceneBackdrop({ variant }: { variant: BirthdayThemeVariant }) {
  if (variant === 'fairy' || variant === 'couture') {
    return (
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-[1]" aria-hidden="true">
        {[
          { left: '8%', top: '14%', delay: '0s', scale: 1 },
          { left: '82%', top: '18%', delay: '1.8s', scale: 0.85 },
          { left: '16%', top: '68%', delay: '3.2s', scale: 0.9 },
          { left: '88%', top: '72%', delay: '0.9s', scale: 1.05 },
        ].map((item, idx) => (
          <svg
            key={idx}
            viewBox="0 0 48 48"
            className="absolute w-9 h-9 opacity-30 occ-float-bob"
            style={{
              left: item.left,
              top: item.top,
              color: 'var(--occ-accent)',
              animationDelay: item.delay,
              transform: `scale(${item.scale})`,
            }}
          >
            <path
              d="M24 25 C17 12 6 12 6 22 C6 30 16 32 24 26 C32 32 42 30 42 22 C42 12 31 12 24 25 Z"
              fill="currentColor"
              fillOpacity="0.45"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M24 25 C19 32 13 39 18 42 C22 43 24 36 24 25 C24 36 26 43 30 42 C35 39 29 32 24 25 Z"
              fill="currentColor"
              fillOpacity="0.3"
            />
          </svg>
        ))}
      </div>
    );
  }

  if (variant === 'astronaut' || variant === 'cosmic') {
    return (
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-[1]" aria-hidden="true">
        {[
          { left: '10%', top: '20%', symbol: '🪐' },
          { left: '86%', top: '24%', symbol: '🌙' },
          { left: '14%', top: '74%', symbol: '✨' },
          { left: '84%', top: '76%', symbol: '⭐' },
        ].map((s, i) => (
          <span
            key={i}
            className="absolute text-2xl opacity-25 occ-float-bob"
            style={{ left: s.left, top: s.top, animationDelay: `${i * 1.1}s` }}
          >
            {s.symbol}
          </span>
        ))}
      </div>
    );
  }

  if (variant === 'comic') {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-[1] opacity-[0.07]"
        style={{
          backgroundImage: 'radial-gradient(var(--occ-ink) 1.4px, transparent 1.4px)',
          backgroundSize: '18px 18px',
        }}
        aria-hidden="true"
      />
    );
  }

  if (variant === 'mermaid') {
    return (
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-[1]" aria-hidden="true">
        {[12, 28, 48, 70, 86].map((leftPct, i) => (
          <div
            key={leftPct}
            className="occ-particle-dot is-rise rounded-full border border-white/40 bg-white/15"
            style={{
              left: `${leftPct}%`,
              width: `${12 + (i % 3) * 6}px`,
              height: `${12 + (i % 3) * 6}px`,
              animationDuration: `${9 + i * 1.7}s`,
              animationDelay: `${i * 0.9}s`,
            }}
          />
        ))}
      </div>
    );
  }

  return null;
}
