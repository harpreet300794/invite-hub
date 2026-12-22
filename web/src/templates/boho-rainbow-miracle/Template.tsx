import React, { useCallback, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import type { TemplateData } from '../adapter';
import { useCelebrationState } from '../common/useMasterWeddingState';
import { OccasionBodySections } from '../common/OccasionCommonSections';
import {
  AmbientCelebrationParticles,
  CelebrationTiltCard3D,
  OccasionCrestSvg,
} from '../common/OccasionStagePrimitives';
import { LazyHeritageGate, buildBabyShowerProclamation } from '../common/LazyHeritageGate';
import { playCelebrationSfx } from '../common/audio';
import { BohoRainbowDivider } from './BohoOrnaments';
import '../common/occasionStage.css';
import './template.css';

const HERO_DEFAULT = '/images/baby-shower-templates/boho-rainbow-miracle/hero.jpg';

const BOHO_BABY_PRESETS: Record<string, Record<string, string>> = {
  'boho-terracotta-linen': {
    '--occ-bg': '#FBF4EC',
    '--occ-surface': '#F4E6D6',
    '--occ-card': 'rgba(255, 251, 246, 0.96)',
    '--occ-ink': '#612D21',
    '--occ-muted': '#82574B',
    '--occ-accent': '#B85D43',
    '--occ-accent-2': '#65836B',
    '--occ-border': 'rgba(184, 93, 67, 0.30)',
    '--occ-btn-bg': 'linear-gradient(135deg, #A85038 0%, #863C27 100%)',
    '--occ-btn-ink': '#FFF9F2',
    '--occ-glass': 'rgba(97, 45, 33, 0.05)',
    '--occ-hairline': 'rgba(97, 45, 33, 0.14)',
    '--occ-badge-bg': 'rgba(251, 244, 236, 0.95)',
    '--occ-badge-ink': '#612D21',
    '--occ-font-display': "'Playfair Display', Georgia, serif",
    '--occ-font-serif': "'Playfair Display', Georgia, serif",
    '--occ-font-body': "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  'blush-nursery': {
    '--occ-bg': '#FFF7F9',
    '--occ-surface': '#FCEBF0',
    '--occ-card': 'rgba(255, 255, 255, 0.95)',
    '--occ-ink': '#4A2131',
    '--occ-muted': '#7D4D60',
    '--occ-accent': '#BE5076',
    '--occ-accent-2': '#E3A47B',
    '--occ-border': 'rgba(190, 80, 118, 0.28)',
    '--occ-btn-bg': 'linear-gradient(135deg, #BE5076 0%, #963759 100%)',
    '--occ-btn-ink': '#FFFFFF',
    '--occ-font-display': "'Playfair Display', Georgia, serif",
    '--occ-font-serif': "'Playfair Display', Georgia, serif",
    '--occ-font-body': "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  'woodland-sage': {
    '--occ-bg': '#F3F7F0',
    '--occ-surface': '#E5EFE0',
    '--occ-card': 'rgba(255, 255, 255, 0.95)',
    '--occ-ink': '#1E3A2B',
    '--occ-muted': '#4D6B58',
    '--occ-accent': '#B36639',
    '--occ-accent-2': '#4D7C58',
    '--occ-border': 'rgba(77, 124, 88, 0.28)',
    '--occ-btn-bg': 'linear-gradient(135deg, #2B543C 0%, #1E3A2B 100%)',
    '--occ-btn-ink': '#F7FBF4',
    '--occ-font-display': "'Playfair Display', Georgia, serif",
    '--occ-font-serif': "'Playfair Display', Georgia, serif",
    '--occ-font-body': "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  'starlight-mist': {
    '--occ-bg': '#182238',
    '--occ-surface': '#243252',
    '--occ-card': 'rgba(36, 50, 82, 0.90)',
    '--occ-ink': '#FDFAF6',
    '--occ-muted': '#DBEAFE',
    '--occ-accent': '#FDE68A',
    '--occ-accent-2': '#93C5FD',
    '--occ-border': 'rgba(253, 230, 138, 0.36)',
    '--occ-btn-bg': 'linear-gradient(135deg, #FDE68A 0%, #F59E0B 100%)',
    '--occ-btn-ink': '#182238',
    '--occ-font-display': "'Playfair Display', Georgia, serif",
    '--occ-font-serif': "'Playfair Display', Georgia, serif",
    '--occ-font-body': "'Plus Jakarta Sans', system-ui, sans-serif",
  },
};

export default function BohoRainbowMiracleTemplate({ data }: { data: TemplateData }) {
  const isThumbnail = Boolean((data as any)?._isThumbnail);
  const [rainbowsSent, setRainbowsSent] = useState(0);

  const s = useCelebrationState(data, {
    defaultHeroPhoto: HERO_DEFAULT,
    defaultPreset: 'boho-terracotta-linen',
    allowedPresets: Object.keys(BOHO_BABY_PRESETS),
    revealDelayMs: 0,
    occasionType: 'baby_shower',
    musicalScale: 'lullaby',
  });

  const { t, heroCfg, p1, p2, coupleLine } = s;
  const parent1 = s.isNonEmpty(p1) ? p1 : 'Tara';
  const parent2 = s.isNonEmpty(p2) ? p2 : 'Dev';
  const parentsHeadline = parent2 ? `${parent1} & ${parent2}` : parent1;
  const tagline =
    heroCfg.tagline ||
    data.couple?.tagline ||
    'Woven macramé rainbows, oatmeal linen warmth & overflowing gratitude';

  const gateProclamation = useMemo(
    () =>
      buildBabyShowerProclamation(
        s,
        data,
        'RAINBOW MIRACLE • BABY SHOWER',
        parent1,
        parent2
      ),
    [data, parent1, parent2, s]
  );

  const handleGateStartAudio = useCallback(() => {
    playCelebrationSfx('magic_sparkle', s.soundEffectsEnabled);
    const autoplay = Boolean(s.custom.settings?.music_autoplay || data.music?.autoplay);
    if (autoplay && (s.safeAudioUrl || s.previewMode) && !s.musicPlaying) {
      s.toggleMusic(true);
    }
  }, [data.music?.autoplay, s]);

  const presetCss = (BOHO_BABY_PRESETS[s.themePreset] || BOHO_BABY_PRESETS['boho-terracotta-linen']) as React.CSSProperties;

  return (
    <div
      className="ih-stage-root ih-boho-rainbow"
      data-theme={s.themePreset}
      data-occasion="baby_shower"
      lang={s.lang}
      style={presetCss}
    >
      {!isThumbnail && <AmbientCelebrationParticles mood="petals_champagne" />}

      {s.previewMode && !isThumbnail && data.previewWatermark !== '' && (
        <div className="relative z-40 py-1.5 text-center text-[11px] font-bold uppercase tracking-[0.25em] bg-[#A85038] text-[#FFF9F2]">
          {data.previewWatermark || t('preview.watermark')}
        </div>
      )}

      {/* Gemini Video Opening Gate — Woven Terracotta Keepsake Gift Chest Unboxing */}
      {!s.curtainOpen && !isThumbnail && (
        <LazyHeritageGate
          themeKey="boho-rainbow-miracle"
          proclamation={gateProclamation}
          openCtaLabel="Untie Gift Chest"
          isOpening={s.isOpeningDoor}
          hasWatermark={Boolean(s.previewMode && data.previewWatermark !== '')}
          onStartAudio={handleGateStartAudio}
          onComplete={s.handleOpenInvitation}
        />
      )}

      {/* Sticky Warm Linen Header */}
      {!isThumbnail && (
        <nav className="sticky top-0 z-40 backdrop-blur-md border-b border-[var(--occ-border)] bg-[var(--occ-bg)]/92">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
            <a href="#section-hero" className="flex items-center gap-2.5 min-w-0">
              <span className="text-[var(--occ-accent)] shrink-0">
                <OccasionCrestSvg kind="boho_rainbow" className="w-7 h-7" />
              </span>
              <span className="ih-stage-display font-semibold text-sm sm:text-base tracking-wide text-[var(--occ-ink)] truncate">
                {coupleLine || parentsHeadline}
              </span>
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
                title="Replay gift chest opening video"
                className="px-3 py-1.5 rounded-full text-[11px] font-semibold border border-[var(--occ-border)] bg-[var(--occ-surface)] text-[var(--occ-ink)] hover:brightness-95 transition cursor-pointer whitespace-nowrap"
              >
                &#8635; <span className="hidden sm:inline">Replay Box</span>
              </button>
              {s.hasRsvp && (
                <a
                  href="#section-rsvp"
                  className="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-sm transition-transform hover:scale-105 whitespace-nowrap"
                  style={{ background: 'var(--occ-btn-bg)', color: 'var(--occ-btn-ink)' }}
                >
                  {t('nav.rsvpBtn')}
                </a>
              )}
            </div>
          </div>
        </nav>
      )}

      {/* SECTION: ORGANIC TERRACOTTA ARCH HERO */}
      <header
        id="section-hero"
        className="relative z-10 py-10 sm:py-16 px-4 sm:px-8 max-w-6xl mx-auto"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 flex justify-center lg:order-2">
            <CelebrationTiltCard3D intensity={4} className="w-full max-w-md rounded-t-[11rem] rounded-b-3xl boho-clay-arch bg-[var(--occ-card)] p-3.5">
              <div className="relative overflow-hidden rounded-t-[10.5rem] rounded-b-2xl aspect-[3/4]">
                <img
                  src={s.heroPhotoSrc}
                  alt={parentsHeadline}
                  className="w-full h-full object-cover"
                  style={{ objectPosition: s.heroPhotoPosition }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#612D21]/35 via-transparent to-transparent" />
                <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between">
                  <span
                    className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest border border-[var(--occ-border)] backdrop-blur-md"
                    style={{ background: 'var(--occ-badge-bg)', color: 'var(--occ-badge-ink)' }}
                  >
                    Our Miracle Rainbow
                  </span>
                  <span className="text-[var(--occ-accent)] bg-white/90 p-1.5 rounded-full">
                    <OccasionCrestSvg kind="boho_rainbow" className="w-6 h-6" />
                  </span>
                </div>
              </div>
            </CelebrationTiltCard3D>
          </div>

          <div className="lg:col-span-7 text-center lg:text-left lg:order-1">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.22em] boho-terracotta-badge mb-5">
              <span>🌈</span>
              <span>{heroCfg.blessing_line || 'RAINBOW AFTER EVERY STORM'}</span>
            </div>

            {s.isNonEmpty(heroCfg.intro_line) && (
              <p className="text-xs uppercase tracking-[0.22em] text-[var(--occ-muted)] font-semibold mb-3">
                {heroCfg.intro_line}
              </p>
            )}

            <h1 className="ih-stage-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-[var(--occ-ink)] leading-[1.06] tracking-tight mb-3">
              {parent1}{' '}
              {parent2 && (
                <>
                  <span className="text-[var(--occ-accent)] font-normal italic ih-stage-serif">&amp;</span>{' '}
                  {parent2}
                </>
              )}
            </h1>

            <BohoRainbowDivider className="lg:justify-start" />

            <p className="ih-stage-serif italic text-xl sm:text-2xl text-[var(--occ-muted)] leading-relaxed mb-4 max-w-xl mx-auto lg:mx-0">
              &ldquo;{tagline}&rdquo;
            </p>

            {s.isNonEmpty(heroCfg.invite_line) && (
              <p className="text-sm sm:text-base text-[var(--occ-muted)]/90 leading-relaxed mb-7 max-w-xl mx-auto lg:mx-0">
                {heroCfg.invite_line}
              </p>
            )}

            <div className="flex flex-wrap justify-center lg:justify-start gap-2.5 mb-8">
              {s.isNonEmpty(s.weddingDate) && (
                <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[var(--occ-border)] bg-[var(--occ-card)] text-[var(--occ-ink)]">
                  📅 {s.formatFriendlyDate(s.weddingDate, s.lang)}
                </span>
              )}
              {s.isNonEmpty(s.weddingCity) && (
                <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[var(--occ-border)] bg-[var(--occ-card)] text-[var(--occ-ink)]">
                  📍 {s.weddingCity}
                </span>
              )}
              {s.isNonEmpty(heroCfg.hashtag) && (
                <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[var(--occ-border)] bg-[var(--occ-card)] text-[var(--occ-accent)]">
                  {heroCfg.hashtag}
                </span>
              )}
            </div>

            {!isThumbnail && (
              <div className="flex flex-wrap justify-center lg:justify-start gap-3">
                {s.hasEvents && (
                  <a
                    href="#section-events"
                    className="px-6 py-3 rounded-full text-xs font-bold uppercase tracking-[0.2em] shadow-md transition-transform hover:scale-105"
                    style={{ background: 'var(--occ-btn-bg)', color: 'var(--occ-btn-ink)' }}
                  >
                    {t('hero.exploreCta')} ✨
                  </a>
                )}
                {s.hasRsvp && (
                  <a
                    href="#section-rsvp"
                    className="px-6 py-3 rounded-full text-xs font-bold uppercase tracking-[0.2em] border border-[var(--occ-border)] bg-[var(--occ-card)] text-[var(--occ-ink)] hover:bg-[var(--occ-surface)] transition"
                  >
                    {t('hero.rsvpCta')}
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* SECTION: COUNTDOWN + RAINBOW MIRACLE CIRCLE */}
      {s.hasCountdown && !isThumbnail && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.55 }}
          id="section-countdown"
          className="relative z-10 py-10 px-4 sm:px-8 max-w-4xl mx-auto text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-[var(--occ-accent)] mb-4">
            {s.countdownCfg.countdown_label || 'Miracle Arrival Countdown'}
          </p>
          {s.countdownParts.isPast ? (
            <div className="p-6 rounded-2xl border border-[var(--occ-border)] bg-[var(--occ-card)] text-base font-medium text-[var(--occ-ink)] mb-8">
              {s.countdownCfg.after_event_message || t('countdown.afterFallback')}
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-3 sm:gap-5 max-w-xl mx-auto mb-8">
              {[
                { val: s.countdownParts.days, label: t('countdown.days') },
                { val: s.countdownParts.hours, label: t('countdown.hours') },
                { val: s.countdownParts.mins, label: t('countdown.mins') },
                { val: s.countdownParts.secs, label: t('countdown.secs') },
              ].map((unit) => (
                <div key={unit.label} className="occ-countdown-tile py-4 sm:py-5 px-2">
                  <div className="ih-stage-display text-2xl sm:text-4xl font-bold text-[var(--occ-ink)]">
                    {String(unit.val).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] sm:text-xs uppercase tracking-widest text-[var(--occ-muted)] mt-1">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          <CelebrationTiltCard3D
            intensity={4}
            className="max-w-lg mx-auto rounded-3xl border border-[var(--occ-border)] bg-[var(--occ-card)] p-6 text-center shadow-sm"
          >
            <div className="flex justify-center gap-2 mb-3">
              {Array.from({ length: Math.min(5, Math.max(1, rainbowsSent + 1)) }).map((_, i) => (
                <span key={i} className="text-xl inline-block">
                  🌈
                </span>
              ))}
            </div>
            <p className="ih-stage-serif italic text-base text-[var(--occ-muted)] mb-3">
              {rainbowsSent > 0
                ? `You added a rainbow blessing ribbon! (${rainbowsSent} warm ${rainbowsSent === 1 ? 'blessing' : 'blessings'} gathered)`
                : 'Tie a gentle rainbow wish around our woven miracle circle!'}
            </p>
            <button
              type="button"
              onClick={() => {
                playCelebrationSfx('magic_sparkle', s.soundEffectsEnabled);
                setRainbowsSent((c) => c + 1);
              }}
              className="px-5 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-transform hover:scale-105 cursor-pointer"
              style={{ background: 'var(--occ-btn-bg)', color: 'var(--occ-btn-ink)' }}
            >
              🌈 Send a Miracle Blessing
            </button>
          </CelebrationTiltCard3D>
        </motion.section>
      )}

      <OccasionBodySections
        s={s}
        crestKind="boho_rainbow"
        heroFallbackPhoto={HERO_DEFAULT}
        isThumbnail={isThumbnail}
        audioLabel="Kalimba Lullaby Suite"
        labels={{
          welcomeHeading: 'With Overflowing Gratitude',
          familyTitle: 'Village & Grandparents-to-be',
          storyTitle: 'Bump to Cradle & Photo Gallery',
          eventsTitle: 'Boho Rainbow Gathering',
          guestbookTitle: 'Rainbow Miracle Wishes',
          closingQuote: '🌈 After every storm blooms our brightest little rainbow 🌈',
        }}
      />
    </div>
  );
}
