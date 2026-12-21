import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  { src: string; plateauTopPct: number; plateauWidthPct: number }
> = {
  golden: { src: '/images/birthday-cakes/gold-noir-luxury.jpg', plateauTopPct: 27, plateauWidthPct: 30 },
  vintage: { src: '/images/birthday-cakes/gold-noir-luxury.jpg', plateauTopPct: 27, plateauWidthPct: 30 },
  heritage: { src: '/images/birthday-cakes/gold-noir-luxury.jpg', plateauTopPct: 27, plateauWidthPct: 30 },
  fairy: { src: '/images/birthday-cakes/royal-ivory-floral.jpg', plateauTopPct: 28.5, plateauWidthPct: 28 },
  couture: { src: '/images/birthday-cakes/royal-ivory-floral.jpg', plateauTopPct: 28.5, plateauWidthPct: 28 },
  storybook: { src: '/images/birthday-cakes/royal-ivory-floral.jpg', plateauTopPct: 28.5, plateauWidthPct: 28 },
  wax_seal: { src: '/images/birthday-cakes/royal-ivory-floral.jpg', plateauTopPct: 28.5, plateauWidthPct: 28 },
  royal_peacock: { src: '/images/birthday-cakes/royal-peacock-cake.jpg', plateauTopPct: 29, plateauWidthPct: 27 },
  safari: { src: '/images/birthday-cakes/safari-carnival-cake.jpg', plateauTopPct: 30.5, plateauWidthPct: 26 },
  cloud: { src: '/images/birthday-cakes/safari-carnival-cake.jpg', plateauTopPct: 30.5, plateauWidthPct: 26 },
  mela: { src: '/images/birthday-cakes/safari-carnival-cake.jpg', plateauTopPct: 30.5, plateauWidthPct: 26 },
  arcade: { src: '/images/birthday-cakes/neon-cyber-cake.jpg', plateauTopPct: 31, plateauWidthPct: 30 },
  festival: { src: '/images/birthday-cakes/neon-cyber-cake.jpg', plateauTopPct: 31, plateauWidthPct: 30 },
  astronaut: { src: '/images/birthday-cakes/cosmic-galaxy-cake.jpg', plateauTopPct: 28, plateauWidthPct: 34 },
  cosmic: { src: '/images/birthday-cakes/cosmic-galaxy-cake.jpg', plateauTopPct: 28, plateauWidthPct: 34 },
  mermaid: { src: '/images/birthday-cakes/mermaid-lagoon-cake.jpg', plateauTopPct: 27.5, plateauWidthPct: 29 },
  comic: { src: '/images/birthday-cakes/comic-hero-cake.jpg', plateauTopPct: 32, plateauWidthPct: 29 },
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
  soundEnabled = true,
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

  const blowCandle = (idx: number) => {
    setLitMask((prev) => {
      if (!prev[idx]) return prev;
      const next = [...prev];
      next[idx] = false;
      setRecentlyExtinguished((r) => ({ ...r, [idx]: true }));
      playCelebrationSfx('candle_blow', soundEnabled);
      if (next.every((v) => !v)) {
        window.setTimeout(triggerWishCelebration, 180);
      }
      return next;
    });
  };

  const blowAll = () => {
    if (allOut) {
      setLitMask(Array(safeCount).fill(true));
      setRecentlyExtinguished({});
      setWishBanner(false);
      setShowFireworks(false);
      playCelebrationSfx('chime', soundEnabled);
      return;
    }
    const puffed: Record<number, boolean> = {};
    litMask.forEach((isLit, i) => {
      if (isLit) puffed[i] = true;
    });
    setRecentlyExtinguished(puffed);
    setLitMask(Array(safeCount).fill(false));
    playCelebrationSfx('candle_blow', soundEnabled);
    window.setTimeout(triggerWishCelebration, 240);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion() || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -(py * 7), ry: px * 9 });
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
          : 'Tap individual flickering flames directly on the cake or blow them all out together.'}
      </p>

      {/* Realistic 3D Cake Photography Stage with Perspective Candle Arc & Atmospheric Light */}
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative mx-auto max-w-[540px] select-none"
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
              filter: allOut ? 'brightness(0.88) contrast(1.04)' : 'brightness(1.02) saturate(1.05)',
            }}
          />

          {/* Dynamic Warm Candlelight Pool Projected Across Cake Top */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-700"
            style={{
              opacity: litCount > 0 ? 0.3 + litRatio * 0.55 : 0.08,
              mixBlendMode: 'screen',
              background: `radial-gradient(ellipse 46% 32% at 50% ${cakeVisual.plateauTopPct}%, rgba(255, 214, 120, 0.85) 0%, rgba(251, 146, 60, 0.36) 42%, transparent 72%)`,
            }}
          />

          {/* Celebratory Shimmer Veil When Candles Blow Out */}
          <AnimatePresence>
            {allOut && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-amber-200/15"
              />
            )}
          </AnimatePresence>

          {/* Anchored Elliptical 3D Candle Row Right Atop the Real Cake Plateau */}
          <div
            className="absolute inset-x-0 top-0 bottom-0 z-10 pointer-events-none"
            role="group"
            aria-label="Birthday candles"
          >
            {litMask.map((isLit, idx) => {
              const norm = safeCount === 1 ? 0 : (idx / (safeCount - 1)) * 2 - 1;
              const leftPct = 50 + norm * (spreadSpan / 2);
              // Elliptical 3D perspective curve: center candle sits slightly closer/lower on the round rim
              const curveOffsetPct = (1 - norm * norm) * 2.4;
              const anchorTopPct = cakeVisual.plateauTopPct + curveOffsetPct + 1.2;
              const candleHeightClass =
                safeCount > 8 ? 'h-[22px] sm:h-[34px]' : 'h-[26px] sm:h-[40px]';

              return (
                <button
                  key={idx}
                  type="button"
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
                  <div className="relative flex flex-col items-center">
                    {/* Multi-Layer Realistic Flickering Flame OR Rising Smoke Wisp */}
                    <div className="relative h-6 sm:h-8 flex items-end justify-center mb-0.5">
                      {isLit ? (
                        <motion.div
                          animate={
                            prefersReducedMotion()
                              ? undefined
                              : {
                                  scaleY: [1, 1.14, 0.92, 1.07, 1],
                                  scaleX: [1, 0.94, 1.05, 0.97, 1],
                                  rotate: [-2, 3.5, -1.5, 2, 0],
                                }
                          }
                          transition={{ duration: 0.9 + (idx % 4) * 0.16, repeat: Infinity, ease: 'easeInOut' }}
                          className="relative flex items-end justify-center origin-bottom"
                        >
                          {/* Soft atmospheric flame aura */}
                          <span
                            className="absolute -inset-3 rounded-full blur-md pointer-events-none"
                            style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.75) 0%, rgba(234,88,12,0) 70%)' }}
                          />
                          {/* Outer golden teardrop */}
                          <span
                            className="block w-3.5 h-6 rounded-t-full rounded-b-[45%] relative shadow-lg"
                            style={{
                              background:
                                'radial-gradient(ellipse at 50% 70%, #fffbeb 0%, #fde047 28%, #f59e0b 65%, rgba(234,88,12,0.85) 100%)',
                              boxShadow: '0 0 18px 3px rgba(251, 191, 36, 0.92)',
                            }}
                          />
                          {/* Inner hot core */}
                          <span
                            className="absolute bottom-0.5 w-1.5 h-3 rounded-full"
                            style={{
                              background: 'linear-gradient(180deg, #ffffff 0%, #93c5fd 100%)',
                            }}
                          />
                        </motion.div>
                      ) : (
                        <div className="relative flex flex-col items-center">
                          {/* Curly smoke trail rising on extinguish */}
                          {recentlyExtinguished[idx] && (
                            <motion.svg
                              viewBox="0 0 24 48"
                              initial={{ opacity: 0.9, y: 4, scale: 0.65 }}
                              animate={{ opacity: [0.85, 0.55, 0], y: -28, scale: 1.45, x: [0, 3, -3, 2] }}
                              transition={{ duration: 1.6, ease: 'easeOut' }}
                              className="w-5 h-10 -mb-2 pointer-events-none"
                              aria-hidden="true"
                            >
                              <path
                                d="M12 46 Q6 34 13 24 T11 4"
                                fill="none"
                                stroke="rgba(255,255,255,0.82)"
                                strokeWidth="2.4"
                                strokeLinecap="round"
                              />
                            </motion.svg>
                          )}
                          {/* Glowing cooling ember tip */}
                          <motion.span
                            initial={{ opacity: 1, scale: 1 }}
                            animate={{ opacity: 0.15, scale: 0.7 }}
                            transition={{ duration: 1.2 }}
                            className="w-1.5 h-1.5 rounded-full bg-orange-400 shadow-[0_0_8px_#fb923c]"
                          />
                        </div>
                      )}
                    </div>

                    {/* Charred wick */}
                    <span className="w-[1.5px] h-1.5 bg-zinc-900 block -mb-[1px]" />

                    {/* Tapered 3D Metallic/Ivory Wax Cylinder Candle */}
                    <div
                      className={`w-1.5 sm:w-2.5 ${candleHeightClass} rounded-t-[2px] rounded-b-[3px] relative transition-transform group-hover:scale-110`}
                      style={{
                        background:
                          idx % 2 === 0
                            ? 'linear-gradient(90deg, #fde68a 0%, #fffbeb 38%, #d97706 100%)'
                            : 'linear-gradient(90deg, #fdf4ff 0%, #ffffff 40%, #cbd5e1 100%)',
                        boxShadow: isLit
                          ? 'inset 0 2px 5px rgba(255,243,196,0.95), 0 4px 8px rgba(0,0,0,0.42)'
                          : '0 3px 6px rgba(0,0,0,0.38)',
                      }}
                    >
                      {/* Warm top wax collar glow when lit */}
                      {isLit && (
                        <span
                          className="absolute inset-x-0 top-0 h-2 rounded-t-[2px]"
                          style={{ background: 'rgba(251, 191, 36, 0.55)' }}
                        />
                      )}
                    </div>

                    {/* Contact shadow anchoring candle onto real cake top plateau */}
                    <span
                      className="w-3.5 h-1 rounded-full -mt-0.5 blur-[1px]"
                      style={{ background: 'rgba(0,0,0,0.52)' }}
                    />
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
  const swatches: DressCodeSwatchItem[] = useMemo(() => {
    if (!Array.isArray(dressCodeCfg?.swatches)) return [];
    return dressCodeCfg.swatches.filter(
      (sw: any) => sw && typeof sw.name === 'string' && sw.name.trim() && typeof sw.hex === 'string'
    );
  }, [dressCodeCfg?.swatches]);

  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    if (selectedIdx >= swatches.length) {
      setSelectedIdx(0);
    }
  }, [swatches.length, selectedIdx]);

  if (isThumbnail) return null;

  const sectionTitle = String(dressCodeCfg?.section_title || 'Dress Code & Color Palette').trim();
  const dressLabel = String(dressCodeCfg?.dress_code_label || '').trim();
  const attireSummary = String(dressCodeCfg?.attire_summary || '').trim();
  const styleTip = String(dressCodeCfg?.style_tip || '').trim();

  if (!dressLabel && !attireSummary && swatches.length === 0) {
    return null;
  }

  const activeSwatch = swatches[selectedIdx] || swatches[0] || null;

  return (
    <motion.section
      id="section-dress_code"
      initial={prefersReducedMotion() ? undefined : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.5 }}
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

      {swatches.length > 0 && (
        <div className="mt-6 max-w-2xl mx-auto">
          <div
            className={`grid gap-3 ${
              swatches.length <= 2
                ? 'grid-cols-2 max-w-md mx-auto'
                : swatches.length === 3
                ? 'grid-cols-3'
                : 'grid-cols-2 sm:grid-cols-4'
            }`}
          >
            {swatches.map((sw, idx) => {
              const active = idx === selectedIdx;
              return (
                <button
                  key={`${sw.name}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`rounded-2xl p-3 sm:p-3.5 border transition-all text-center cursor-pointer ${
                    active
                      ? 'border-[var(--occ-accent)] bg-[var(--occ-surface)] shadow-md ring-1 ring-[var(--occ-accent)]/30 -translate-y-0.5'
                      : 'border-[var(--occ-border)] bg-[var(--occ-bg)]/50 hover:border-[var(--occ-accent)]/60'
                  }`}
                >
                  <div
                    className="w-11 h-11 rounded-full mx-auto mb-2.5 shadow-inner border border-white/25 ring-2 ring-black/10"
                    style={{ backgroundColor: sw.hex }}
                  />
                  <span className="text-xs font-bold text-[var(--occ-ink)] block truncate">
                    {sw.name}
                  </span>
                  {sw.tagline && (
                    <span className="text-[11px] text-[var(--occ-muted)] block truncate mt-0.5">
                      {sw.tagline}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {activeSwatch && activeSwatch.note && (
            <div className="mt-3.5 rounded-2xl bg-[var(--occ-surface)] border border-[var(--occ-border)] px-4 py-3 text-xs sm:text-sm text-[var(--occ-ink)]">
              <span className="font-semibold text-[var(--occ-accent)]">{activeSwatch.name}:</span>{' '}
              <span className="text-[var(--occ-muted)]">{activeSwatch.note}</span>
            </div>
          )}
        </div>
      )}

      {styleTip && (
        <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--occ-surface)] border border-[var(--occ-border)] text-xs text-[var(--occ-muted)]">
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
  soundEnabled = true,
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
  soundEnabled = true,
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
