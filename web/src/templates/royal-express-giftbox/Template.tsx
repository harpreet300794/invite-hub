import React, { useCallback, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import '@fontsource/cinzel/600.css';
import '@fontsource/cinzel/700.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import type { TemplateData } from '../adapter';
import { useCelebrationState } from '../common/useMasterWeddingState';
import { OccasionBodySections } from '../common/OccasionCommonSections';
import {
  InteractiveBirthdayCake,
  PoppableBalloonsStage,
} from '../common/BirthdayInteractiveWidgets';
import {
  AmbientCelebrationParticles,
  CelebrationTiltCard3D,
} from '../common/OccasionStagePrimitives';
import { LazyHeritageGate, buildBirthdayProclamation } from '../common/LazyHeritageGate';
import { playCelebrationSfx } from '../common/audio';
import {
  JaaliCornerFiligree,
  MarigoldToranDivider,
  RoyalCrownCrest,
} from './RoyalOrnaments';
import '../common/occasionStage.css';
import './template.css';

const HERO_DEFAULT = '/images/birthday-templates/royal-express-giftbox/hero.jpg';

const ROYAL_EXPRESS_PRESETS: Record<string, Record<string, string>> = {
  'royal-express-teal': {
    '--occ-bg': '#FAF5EB',
    '--occ-surface': '#F3E9D7',
    '--occ-card': 'rgba(255, 253, 249, 0.95)',
    '--occ-ink': '#0E4D5C',
    '--occ-muted': '#2A4A54',
    '--occ-accent': '#C8A15A',
    '--occ-accent-2': '#E89624',
    '--occ-border': 'rgba(200, 161, 90, 0.42)',
    '--occ-btn-bg': 'linear-gradient(135deg, #0E4D5C 0%, #08333E 100%)',
    '--occ-btn-ink': '#FAF5EB',
    '--occ-glass': 'rgba(14, 77, 92, 0.06)',
    '--occ-hairline': 'rgba(14, 77, 92, 0.14)',
    '--occ-badge-bg': 'rgba(250, 245, 235, 0.94)',
    '--occ-badge-ink': '#0E4D5C',
    '--occ-font-display': "'Cormorant Garamond', Georgia, serif",
    '--occ-font-serif': "'Cormorant Garamond', Georgia, serif",
    '--occ-font-body': "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  'marigold-royal': {
    '--occ-bg': '#FDF5E8',
    '--occ-surface': '#F6E5C9',
    '--occ-card': 'rgba(255, 250, 242, 0.95)',
    '--occ-ink': '#6A1629',
    '--occ-muted': '#5B3429',
    '--occ-accent': '#D97706',
    '--occ-accent-2': '#E89624',
    '--occ-border': 'rgba(217, 119, 6, 0.38)',
    '--occ-btn-bg': 'linear-gradient(135deg, #7C1A30 0%, #B45309 100%)',
    '--occ-btn-ink': '#FFFBF2',
    '--occ-glass': 'rgba(124, 26, 48, 0.06)',
    '--occ-hairline': 'rgba(124, 26, 48, 0.14)',
    '--occ-badge-bg': 'rgba(253, 245, 232, 0.94)',
    '--occ-badge-ink': '#6A1629',
    '--occ-font-display': "'Cormorant Garamond', Georgia, serif",
    '--occ-font-serif': "'Cormorant Garamond', Georgia, serif",
    '--occ-font-body': "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  'champagne-noir': {
    '--occ-bg': '#091821',
    '--occ-surface': '#0F2A38',
    '--occ-card': 'rgba(14, 38, 50, 0.92)',
    '--occ-ink': '#FAF5EB',
    '--occ-muted': '#CFE3E8',
    '--occ-accent': '#E8C984',
    '--occ-accent-2': '#E89624',
    '--occ-border': 'rgba(232, 201, 132, 0.38)',
    '--occ-btn-bg': 'linear-gradient(135deg, #E8C984 0%, #C8A15A 100%)',
    '--occ-btn-ink': '#08202B',
    '--occ-glass': 'rgba(255, 255, 255, 0.06)',
    '--occ-hairline': 'rgba(232, 201, 132, 0.18)',
    '--occ-badge-bg': 'rgba(8, 25, 34, 0.86)',
    '--occ-badge-ink': '#E8C984',
    '--occ-font-display': "'Cormorant Garamond', Georgia, serif",
    '--occ-font-serif': "'Cormorant Garamond', Georgia, serif",
    '--occ-font-body': "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  'ivory-buttercream': {
    '--occ-bg': '#FFFBF7',
    '--occ-surface': '#FDF2EC',
    '--occ-card': 'rgba(255, 255, 255, 0.95)',
    '--occ-ink': '#3C2330',
    '--occ-muted': '#7A5468',
    '--occ-accent': '#D95884',
    '--occ-accent-2': '#C8A15A',
    '--occ-border': 'rgba(217, 88, 132, 0.28)',
    '--occ-btn-bg': 'linear-gradient(135deg, #D95884 0%, #BE3E6C 100%)',
    '--occ-btn-ink': '#FFFFFF',
    '--occ-glass': 'rgba(60, 35, 48, 0.05)',
    '--occ-hairline': 'rgba(60, 35, 48, 0.14)',
    '--occ-badge-bg': 'rgba(255, 255, 255, 0.94)',
    '--occ-badge-ink': '#3C2330',
    '--occ-font-display': "'Cormorant Garamond', Georgia, serif",
    '--occ-font-serif': "'Cormorant Garamond', Georgia, serif",
    '--occ-font-body': "'Plus Jakarta Sans', system-ui, sans-serif",
  },
};

const DRESS_SWATCHES = [
  {
    name: 'Peacock Teal',
    hex: '#0E4D5C',
    tagline: 'Royal Classic',
    desc: 'Embroidered Nehru jackets, silk kurtas, or flowing Indo-western outfits beneath the warm marigold lights.',
  },
  {
    name: 'Marigold Gold',
    hex: '#E89624',
    tagline: 'Festive Glow',
    desc: 'Sunny mustard or marigold accents, bandhani dupattas, and cheerful kids’ festive wear.',
  },
  {
    name: 'Pearl Ivory',
    hex: '#F3E9D7',
    tagline: 'Timeless Grace',
    desc: 'Soft ivory chikankari, pastel linen shirts, or cream silk kurtas paired with antique gold details.',
  },
  {
    name: 'Rose Terracotta',
    hex: '#C95D63',
    tagline: 'Warm Heritage',
    desc: 'Dusty rose and warm terracotta tones that glow alongside marigold garlands and brass diyas.',
  },
] as const;

const BALLOON_NOTES = [
  { label: 'ROYAL EXPRESS', text: 'Board the mini peacock-teal toy train circling the courtyard garden!' },
  { label: 'MARIGOLD BOOTH', text: 'Golden-hour family portrait corner beneath carved sandstone arches & garlands.' },
  { label: 'CROWN CAKE', text: 'Three-tier ivory & teal celebration cake with Candle #1 lighting at 7:30 PM.' },
  { label: 'BLESSINGS', text: 'Release a glowing sky lantern & leave a keepsake blessing on the wishing wall.' },
];

interface LanternItem {
  id: number;
  leftPct: number;
  driftPx: number;
  delaySec: number;
}

export default function RoyalExpressGiftboxTemplate({ data }: { data: TemplateData }) {
  const isThumbnail = Boolean((data as any)?._isThumbnail);

  const s = useCelebrationState(data, {
    defaultHeroPhoto: HERO_DEFAULT,
    defaultPreset: 'royal-express-teal',
    allowedPresets: Object.keys(ROYAL_EXPRESS_PRESETS),
    revealDelayMs: 0,
    occasionType: 'birthday',
    musicalScale: 'celebration',
  });

  const { t, heroCfg, p1, p2, coupleLine } = s;
  const honoreeName = s.isNonEmpty(p1) ? p1 : 'Tashmeen';
  const milestoneBadge = s.celebrationAge || (s.isNonEmpty(p2) ? p2 : 'Turning One');
  const tagline =
    heroCfg.tagline ||
    data.couple?.tagline ||
    'Twelve magical months of first giggles, tiny footsteps, and royal carnival joy';

  const gateProclamation = useMemo(
    () => buildBirthdayProclamation(s, data, 'A ROYAL GIFT AWAITS', honoreeName, milestoneBadge),
    [data, honoreeName, milestoneBadge, s]
  );

  const handleGateStartAudio = useCallback(() => {
    playCelebrationSfx('magic_sparkle', s.soundEffectsEnabled);
    const autoplay = Boolean(s.custom.settings?.music_autoplay || data.music?.autoplay);
    if (autoplay && (s.safeAudioUrl || s.previewMode) && !s.musicPlaying) {
      s.toggleMusic(true);
    }
  }, [data.music?.autoplay, s]);

  const [selectedSwatch, setSelectedSwatch] = useState(0);
  const [lanternCount, setLanternCount] = useState(18);
  const [lanterns, setLanterns] = useState<LanternItem[]>([]);

  const launchBlessingLanterns = () => {
    playCelebrationSfx('magic_sparkle', s.soundEffectsEnabled);
    setLanternCount((c) => c + 1);
    const batchBase = Date.now();
    const nextBatch: LanternItem[] = Array.from({ length: 3 }, (_, i) => ({
      id: batchBase + i,
      leftPct: 16 + Math.random() * 68,
      driftPx: Math.round((Math.random() - 0.5) * 80),
      delaySec: i * 0.22,
    }));
    setLanterns((prev) => [...prev.slice(-9), ...nextBatch]);
    window.setTimeout(() => {
      setLanterns((prev) => prev.filter((item) => item.id < batchBase));
    }, 6800);
  };

  const presetCss = (ROYAL_EXPRESS_PRESETS[s.themePreset] ||
    ROYAL_EXPRESS_PRESETS['royal-express-teal']) as React.CSSProperties;

  return (
    <div
      className="ih-stage-root ih-royal-express"
      data-theme={s.themePreset}
      data-occasion="birthday"
      lang={s.lang}
      style={presetCss}
    >
      {!isThumbnail && <AmbientCelebrationParticles mood="embers_marigold" />}

      {/* Floating Sky Lanterns triggered by guest blessing action */}
      {!isThumbnail &&
        lanterns.map((ln) => (
          <div
            key={ln.id}
            className="re-sky-lantern"
            style={
              {
                left: `${ln.leftPct}%`,
                animationDelay: `${ln.delaySec}s`,
                '--re-drift': `${ln.driftPx}px`,
              } as React.CSSProperties
            }
            aria-hidden="true"
          >
            <div className="w-9 h-12 rounded-t-full rounded-b-lg bg-gradient-to-b from-amber-200 via-amber-400 to-orange-500 shadow-[0_0_24px_rgba(232,150,36,0.9)] border border-amber-100/80 flex items-end justify-center pb-1">
              <div className="w-3 h-3 rounded-full bg-yellow-100 blur-[1px]" />
            </div>
          </div>
        ))}

      {s.previewMode && !isThumbnail && data.previewWatermark !== '' && (
        <div className="relative z-40 py-1.5 text-center text-[11px] font-bold uppercase tracking-[0.25em] bg-[#C8A15A] text-[#08333E]">
          {data.previewWatermark || t('preview.watermark')}
        </div>
      )}

      {/* Gemini Video Opening Gate — Unboxing the Royal Peacock Gift Box */}
      {!s.curtainOpen && !isThumbnail && (
        <LazyHeritageGate
          themeKey="royal-express-giftbox"
          proclamation={gateProclamation}
          openCtaLabel="Tap to Unbox Invite"
          isOpening={s.isOpeningDoor}
          hasWatermark={Boolean(s.previewMode && data.previewWatermark !== '')}
          onStartAudio={handleGateStartAudio}
          onComplete={s.handleOpenInvitation}
        />
      )}

      {/* Sticky Royal Navigation Bar */}
      {!isThumbnail && (
        <nav className="sticky top-0 z-40 backdrop-blur-md border-b border-[var(--occ-border)] bg-[var(--occ-bg)]/90">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
            <a href="#section-hero" className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-full bg-[#0E4D5C] text-[#E8C984] font-serif font-bold text-lg flex items-center justify-center shadow-sm border border-[#C8A15A]/50 shrink-0">
                {s.unicodeInitial(honoreeName, 'T')}
              </span>
              <div className="leading-tight min-w-0">
                <span className="ih-stage-display font-bold text-base sm:text-lg text-[var(--occ-ink)] block truncate">
                  {honoreeName}
                </span>
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#B45309] font-semibold block truncate">
                  {milestoneBadge}
                </span>
              </div>
            </a>

            <div className="hidden lg:flex items-center gap-5 text-xs font-semibold uppercase tracking-wider text-[var(--occ-muted)]">
              {s.navItems.slice(0, 6).map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="hover:text-[var(--occ-accent)] transition-colors whitespace-nowrap"
                >
                  {item.label}
                </a>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={s.replayOpening}
                title="Replay gift box video opening"
                className="px-3 py-1.5 rounded-full text-[11px] font-semibold border border-[var(--occ-border)] bg-[var(--occ-surface)] text-[var(--occ-ink)] hover:brightness-95 transition cursor-pointer whitespace-nowrap"
              >
                &#8635; <span className="hidden sm:inline">Unbox Again</span>
              </button>
              {s.hasRsvp && (
                <a
                  href="#section-rsvp"
                  className="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-md transition-transform hover:scale-105 whitespace-nowrap"
                  style={{ background: 'var(--occ-btn-bg)', color: 'var(--occ-btn-ink)' }}
                >
                  {t('nav.rsvpBtn')}
                </a>
              )}
            </div>
          </div>
        </nav>
      )}

      {/* SECTION: HERO — MUGHAL ARCH PORTRAIT & ROYAL EXPRESS */}
      <header
        id="section-hero"
        className="relative z-10 pt-8 sm:pt-14 pb-10 px-4 sm:px-8 max-w-4xl mx-auto text-center"
      >
        <MarigoldToranDivider className="mb-4" />

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--occ-card)] border border-[var(--occ-border)] shadow-sm text-[11px] font-bold uppercase tracking-[0.22em] text-[#B45309] mb-4">
          <RoyalCrownCrest className="w-4 h-4 text-[var(--occ-accent)]" />
          <span>{heroCfg.blessing_line || 'EK SAAL KA JASHN • ROYAL 1ST BIRTHDAY'}</span>
        </div>

        {s.isNonEmpty(heroCfg.intro_line) && (
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--occ-muted)] font-semibold mb-2">
            {heroCfg.intro_line}
          </p>
        )}

        <h1 className="ih-stage-display text-5xl sm:text-7xl font-bold text-[var(--occ-ink)] tracking-tight leading-[1.03]">
          {honoreeName}
        </h1>
        <p className="ih-stage-serif italic text-2xl sm:text-3xl text-[#C87A18] mt-1 mb-6">
          {milestoneBadge}
        </p>

        {/* Mughal Arch Hero Artwork */}
        <CelebrationTiltCard3D className="max-w-2xl mx-auto mb-7 rounded-[210px_210px_28px_28px]">
          <div className="p-2.5 sm:p-3.5 bg-gradient-to-b from-[#C8A15A]/65 via-[#E8C984]/45 to-[#0E4D5C]/35 re-mughal-arch shadow-2xl">
            <div className="relative overflow-hidden re-mughal-arch bg-[#08333E] aspect-[4/3]">
              <img
                src={s.heroPhotoSrc}
                alt={`${honoreeName} — ${coupleLine}`}
                className="w-full h-full object-cover"
                style={{ objectPosition: s.heroPhotoPosition }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08333E]/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-2 text-left text-white">
                <div>
                  <span className="inline-block px-3 py-0.5 rounded-full bg-[#E8C984] text-[#08333E] text-[10px] font-bold uppercase tracking-widest mb-1">
                    {milestoneBadge}
                  </span>
                  {s.isNonEmpty(s.weddingDate) && (
                    <p className="ih-stage-display text-lg sm:text-2xl font-semibold drop-shadow">
                      {s.formatFriendlyDate(s.weddingDate, s.lang)}
                    </p>
                  )}
                </div>
                {s.isNonEmpty(s.weddingCity) && (
                  <span className="px-3 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-xs font-medium">
                    📍 {s.weddingCity}
                  </span>
                )}
              </div>
            </div>
          </div>
        </CelebrationTiltCard3D>

        <p className="ih-stage-serif italic text-xl sm:text-2xl text-[var(--occ-muted)] max-w-xl mx-auto mb-3">
          &ldquo;{tagline}&rdquo;
        </p>

        {s.isNonEmpty(heroCfg.invite_line) && (
          <p className="max-w-xl mx-auto text-sm sm:text-base text-[var(--occ-muted)]/90 leading-relaxed mb-7">
            {heroCfg.invite_line}
          </p>
        )}

        {!isThumbnail && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {s.hasEvents && (
              <a
                href="#section-events"
                className="px-5 py-3 rounded-full font-bold text-xs uppercase tracking-[0.18em] shadow-md transition-transform hover:scale-105"
                style={{ background: 'var(--occ-btn-bg)', color: 'var(--occ-btn-ink)' }}
              >
                {t('hero.exploreCta')} ✨
              </a>
            )}
            {s.hasRsvp && (
              <a
                href="#section-rsvp"
                className="px-5 py-3 rounded-full bg-[#E89624] text-[#08333E] font-bold text-xs uppercase tracking-[0.18em] shadow-md hover:brightness-105 transition"
              >
                {t('hero.rsvpCta')}
              </a>
            )}
            <button
              type="button"
              onClick={launchBlessingLanterns}
              className="px-5 py-3 rounded-full bg-[var(--occ-card)] border border-[var(--occ-border)] text-[var(--occ-ink)] font-semibold text-xs uppercase tracking-[0.14em] shadow-sm hover:bg-[var(--occ-surface)] transition cursor-pointer"
            >
              🏮 Release Blessing Lantern ({lanternCount})
            </button>
          </div>
        )}
      </header>

      {/* SECTION: PEACOCK TEAL COUNTDOWN RIBBON */}
      {s.hasCountdown && !isThumbnail && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.55 }}
          id="section-countdown"
          className="relative z-10 py-6 px-4 sm:px-8 max-w-4xl mx-auto"
        >
          <div className="rounded-3xl bg-[#0E4D5C] text-[#FAF5EB] p-6 sm:p-8 shadow-xl border border-[#C8A15A]/45 relative overflow-hidden">
            <div className="absolute top-2 left-2">
              <JaaliCornerFiligree position="tl" />
            </div>
            <div className="absolute top-2 right-2">
              <JaaliCornerFiligree position="tr" />
            </div>
            <div className="text-center mb-5">
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#E8C984] font-semibold">
                {s.countdownCfg.countdown_label || 'Counting Down to the Big Day'}
              </p>
              <h2 className="ih-stage-display text-2xl sm:text-3xl font-semibold mt-1">
                Until {honoreeName} Celebrates
              </h2>
            </div>

            {s.countdownParts.isPast ? (
              <div className="p-4 rounded-2xl bg-white/10 border border-[#C8A15A]/30 text-center text-sm">
                {s.countdownCfg.after_event_message || t('countdown.afterFallback')}
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2.5 sm:gap-5 max-w-lg mx-auto">
                {[
                  { val: s.countdownParts.days, label: t('countdown.days') },
                  { val: s.countdownParts.hours, label: t('countdown.hours') },
                  { val: s.countdownParts.mins, label: t('countdown.mins') },
                  { val: s.countdownParts.secs, label: t('countdown.secs') },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-2xl bg-white/10 backdrop-blur-sm border border-[#C8A15A]/35 py-3.5 px-2 text-center"
                  >
                    <span className="ih-stage-display text-3xl sm:text-4xl font-bold text-[#E8C984] block">
                      {String(unit.val).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] uppercase tracking-widest text-[#FAF5EB]/80">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.section>
      )}

      {/* SECTION: ROYAL CARNIVAL DRESS PALETTE */}
      {!isThumbnail && (
        <section className="relative z-10 py-8 px-4 sm:px-8 max-w-4xl mx-auto">
          <div className="rounded-3xl bg-[var(--occ-card)] border border-[var(--occ-border)] p-6 sm:p-8 shadow-md">
            <div className="text-center max-w-xl mx-auto mb-5">
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#B45309]">
                Festive Attire Guide
              </span>
              <h2 className="ih-stage-display text-2xl sm:text-4xl font-bold text-[var(--occ-ink)] mt-1">
                Royal Carnival Palette
              </h2>
              <p className="text-xs sm:text-sm text-[var(--occ-muted)] mt-1">
                Tap any color swatch below for festive outfit inspiration
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto mb-4">
              {DRESS_SWATCHES.map((swatch, idx) => (
                <button
                  key={swatch.name}
                  type="button"
                  onClick={() => setSelectedSwatch(idx)}
                  className={`rounded-2xl p-3 border-2 transition-all text-center cursor-pointer ${
                    selectedSwatch === idx
                      ? 'border-[#0E4D5C] bg-[var(--occ-surface)] shadow-sm'
                      : 'border-[var(--occ-border)] bg-[var(--occ-card)] hover:border-[#C8A15A]'
                  }`}
                >
                  <div
                    className="w-11 h-11 rounded-full mx-auto mb-2 shadow-inner border border-black/10"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <span className="text-xs font-bold text-[var(--occ-ink)] block">
                    {swatch.name}
                  </span>
                  <span className="text-[11px] text-[var(--occ-muted)] block">
                    {swatch.tagline}
                  </span>
                </button>
              ))}
            </div>

            <div className="max-w-2xl mx-auto rounded-2xl bg-[var(--occ-surface)] border border-[var(--occ-border)] p-4 text-center">
              <p className="text-sm font-bold text-[var(--occ-ink)]">
                {DRESS_SWATCHES[selectedSwatch].name} — {DRESS_SWATCHES[selectedSwatch].tagline}
              </p>
              <p className="text-xs sm:text-sm text-[var(--occ-muted)] mt-1">
                {DRESS_SWATCHES[selectedSwatch].desc}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Full 14-Section InviteHub Engine + Interactive Birthday Cake & Balloons */}
      <OccasionBodySections
        s={s}
        crestKind="cake_candle"
        heroFallbackPhoto={HERO_DEFAULT}
        isThumbnail={isThumbnail}
        audioLabel="Royal Lullaby Suite"
        layoutVariant="storybook"
        interactiveSlot={
          !isThumbnail ? (
            <>
              <InteractiveBirthdayCake
                honoreeName={honoreeName}
                ageLabel={milestoneBadge}
                candleCount={s.candleCount}
                variant="golden"
                soundEnabled={s.soundEffectsEnabled}
                isThumbnail={isThumbnail}
              />
              <PoppableBalloonsStage
                notes={BALLOON_NOTES}
                variant="balloons"
                soundEnabled={s.soundEffectsEnabled}
                isThumbnail={isThumbnail}
              />
            </>
          ) : undefined
        }
        labels={{
          welcomeHeading: 'A Royal Birthday Proclamation',
          closingQuote: '👑 Twelve magical months wrapped in marigold love & blessings 👑',
        }}
      />
    </div>
  );
}

