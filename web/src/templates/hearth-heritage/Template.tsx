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
import { OccasionBodySections, OCCASION_SECTION_REVEAL } from '../common/OccasionCommonSections';
import {
  AmbientCelebrationParticles,
  CelebrationTiltCard3D,
} from '../common/OccasionStagePrimitives';
import { LazyHeritageGate, buildHousewarmingProclamation } from '../common/LazyHeritageGate';
import { playCelebrationSfx } from '../common/audio';
import { HinduKalashCrest, MarigoldToranDivider } from './HearthOrnaments';
import '../common/occasionStage.css';
import './template.css';

const HOUSEWARMING_PRESET_VARS: Record<string, Record<string, string>> = {
  'terracotta-brass': {
    '--occ-bg': '#FAF2E4',
    '--occ-surface': '#F2E3C9',
    '--occ-card': 'rgba(255, 252, 245, 0.96)',
    '--occ-ink': '#6C1914',
    '--occ-muted': '#5B3829',
    '--occ-accent': '#C98A18',
    '--occ-accent-2': '#B84A24',
    '--occ-border': 'rgba(201, 138, 24, 0.42)',
    '--occ-btn-bg': 'linear-gradient(135deg, #8A241A 0%, #681810 100%)',
    '--occ-btn-ink': '#FFF9EC',
    '--occ-glass': 'rgba(125, 30, 23, 0.05)',
    '--occ-hairline': 'rgba(125, 30, 23, 0.14)',
    '--occ-badge-bg': 'rgba(255, 252, 245, 0.95)',
    '--occ-badge-ink': '#6C1914',
    '--occ-font-display': "'Cormorant Garamond', Georgia, serif",
    '--occ-font-serif': "'Cormorant Garamond', Georgia, serif",
    '--occ-font-body': "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  'nordic-olive': {
    '--occ-bg': '#EBF0E6',
    '--occ-surface': '#DDE5D6',
    '--occ-card': 'rgba(255, 255, 255, 0.95)',
    '--occ-ink': '#1E3528',
    '--occ-muted': '#4D6656',
    '--occ-accent': '#A6683C',
    '--occ-accent-2': '#496E54',
    '--occ-border': 'rgba(73, 110, 84, 0.30)',
    '--occ-btn-bg': 'linear-gradient(135deg, #274432 0%, #1B3124 100%)',
    '--occ-btn-ink': '#F7FAF4',
    '--occ-glass': 'rgba(30, 53, 40, 0.05)',
    '--occ-hairline': 'rgba(30, 53, 40, 0.14)',
    '--occ-badge-bg': 'rgba(255, 255, 255, 0.95)',
    '--occ-badge-ink': '#1E3528',
  },
  'haveli-saffron': {
    '--occ-bg': '#09192B',
    '--occ-surface': '#122943',
    '--occ-card': 'rgba(18, 41, 67, 0.90)',
    '--occ-ink': '#FFFBEB',
    '--occ-muted': '#FDE68A',
    '--occ-accent': '#F59E0B',
    '--occ-accent-2': '#FB923C',
    '--occ-border': 'rgba(245, 158, 11, 0.38)',
    '--occ-btn-bg': 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
    '--occ-btn-ink': '#09192B',
  },
  'coastal-seaglass': {
    '--occ-bg': '#EAF6F6',
    '--occ-surface': '#D8ECEC',
    '--occ-card': 'rgba(255, 255, 255, 0.96)',
    '--occ-ink': '#0F4C54',
    '--occ-muted': '#3D666B',
    '--occ-accent': '#B38332',
    '--occ-accent-2': '#177E89',
    '--occ-border': 'rgba(179, 131, 50, 0.35)',
    '--occ-btn-bg': 'linear-gradient(135deg, #0F4C54 0%, #0A383E 100%)',
    '--occ-btn-ink': '#F5FBF9',
    '--occ-glass': 'rgba(15, 76, 84, 0.05)',
    '--occ-hairline': 'rgba(15, 76, 84, 0.14)',
    '--occ-badge-bg': 'rgba(255, 255, 255, 0.95)',
    '--occ-badge-ink': '#0F4C54',
  },
};

const HOUSEWARMING_ALLOWED_PRESETS = [
  'terracotta-brass',
  'nordic-olive',
  'haveli-saffron',
  'coastal-seaglass',
] as const;

const HERO_DEFAULT = '/images/housewarming-templates/hearth-heritage/hero.jpg';

/**
 * Hearth & Heritage — Hindu Vedic Griha Pravesh sandstone courtyard template with
 * Veo 3.1 carved walnut-teak sanctuary doors video reveal, Kalash brass filigree,
 * interactive threshold brass diya blessing, merged Home Story & Photo Gallery,
 * max 2 events, and minimal accept/decline RSVP.
 */
export default function HearthHeritageTemplate({ data }: { data: TemplateData }) {
  const isThumbnail = Boolean((data as any)?._isThumbnail);
  const [diyaLit, setDiyaLit] = useState(false);

  const s = useCelebrationState(data, {
    defaultHeroPhoto: HERO_DEFAULT,
    defaultPreset: 'terracotta-brass',
    allowedPresets: HOUSEWARMING_ALLOWED_PRESETS,
    revealDelayMs: 0,
    occasionType: 'housewarming',
    musicalScale: 'devotional',
  });

  const presetCss = (HOUSEWARMING_PRESET_VARS[s.themePreset] ||
    HOUSEWARMING_PRESET_VARS['terracotta-brass']) as React.CSSProperties;

  const { t, heroCfg, p1, p2, coupleLine } = s;
  const hostName = s.isNonEmpty(p1) ? p1 : 'The Sharma Family';
  const homeTitle = s.isNonEmpty(p2) ? p2 : 'Aashiyana';
  const tagline =
    heroCfg.tagline ||
    data.couple?.tagline ||
    'Bricks build a house; your warmth, footsteps & blessings turn it into a home';

  const gateProclamation = useMemo(
    () =>
      buildHousewarmingProclamation(
        s,
        data,
        'शुभ गृह प्रवेश • VASTU SHANTI',
        hostName,
        homeTitle
      ),
    [data, homeTitle, hostName, s]
  );

  const handleGateStartAudio = useCallback(() => {
    playCelebrationSfx('chime', s.soundEffectsEnabled);
    const autoplay = Boolean(s.custom.settings?.music_autoplay || data.music?.autoplay);
    if (autoplay && (s.safeAudioUrl || s.previewMode) && !s.musicPlaying) {
      s.toggleMusic(true);
    }
  }, [data.music?.autoplay, s]);

  return (
    <div
      className="ih-stage-root ih-hearth-sandstone"
      data-theme={s.themePreset}
      data-occasion="housewarming"
      lang={s.lang}
      style={presetCss}
    >
      {!isThumbnail && <AmbientCelebrationParticles mood="embers_marigold" />}

      {s.previewMode && !isThumbnail && data.previewWatermark !== '' && (
        <div className="relative z-40 py-1.5 text-center text-[11px] font-bold uppercase tracking-[0.25em] bg-[#7D1E17] text-[#FFF9EC]">
          {data.previewWatermark || t('preview.watermark')}
        </div>
      )}

      {/* Veo 3.1 Video Opening Gate — Carved Hindu Sanctuary Doors Swinging Open */}
      {!s.curtainOpen && !isThumbnail && (
        <LazyHeritageGate
          themeKey="hearth-heritage"
          proclamation={gateProclamation}
          openCtaLabel="Open Sanctuary Doors"
          isOpening={s.isOpeningDoor}
          hasWatermark={Boolean(s.previewMode && data.previewWatermark !== '')}
          onStartAudio={handleGateStartAudio}
          onComplete={s.handleOpenInvitation}
        />
      )}

      {/* Sticky Sandstone Navigation */}
      {!isThumbnail && (
        <nav className="sticky top-0 z-40 backdrop-blur-xl border-b border-[var(--occ-border)] bg-[var(--occ-bg)]/92">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
            <a href="#section-hero" className="flex items-center gap-2.5 min-w-0">
              <HinduKalashCrest className="w-9 h-9 shrink-0" />
              <span className="ih-stage-display font-semibold text-sm sm:text-base tracking-wide text-[var(--occ-ink)] truncate">
                {coupleLine || hostName}
              </span>
            </a>

            <div className="hidden lg:flex items-center gap-5 text-xs font-semibold tracking-wider uppercase text-[var(--occ-muted)]">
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
                title="Replay sanctuary doors video"
                className="px-3 py-1.5 rounded-full text-[11px] font-semibold border border-[var(--occ-border)] bg-[var(--occ-surface)] text-[var(--occ-ink)] hover:brightness-95 transition cursor-pointer whitespace-nowrap"
              >
                &#8635; <span className="hidden sm:inline">Replay Doors</span>
              </button>
              {s.hasRsvp && (
                <a
                  href="#section-rsvp"
                  className="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest shrink-0 shadow-sm transition-transform hover:scale-105 whitespace-nowrap"
                  style={{ background: 'var(--occ-btn-bg)', color: 'var(--occ-btn-ink)' }}
                >
                  {t('nav.rsvpBtn')}
                </a>
              )}
            </div>
          </div>
        </nav>
      )}

      {/* HERO BANNER */}
      <header
        id="section-hero"
        className="relative z-10 py-12 sm:py-18 px-4 sm:px-8 max-w-6xl mx-auto"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full hh-kumkum-badge text-[11px] font-bold uppercase tracking-[0.22em] mb-5">
              <span>🪔</span>
              <span>{heroCfg.blessing_line || 'शुभ गृह प्रवेश • VASTU SHANTI'}</span>
            </div>

            {s.isNonEmpty(heroCfg.intro_line) && (
              <p className="text-xs uppercase tracking-[0.22em] text-[var(--occ-muted)] font-semibold mb-2">
                {heroCfg.intro_line}
              </p>
            )}

            <h1 className="ih-stage-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.06] tracking-tight text-[var(--occ-ink)] mb-3">
              {hostName}
            </h1>

            {homeTitle && (
              <div className="mb-3">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-[0.22em] border border-[var(--occ-border)] bg-[var(--occ-surface)] text-[var(--occ-ink)]">
                  🏡 {homeTitle}
                </span>
              </div>
            )}

            <MarigoldToranDivider className="lg:justify-start" />

            <p className="ih-stage-serif italic text-xl sm:text-2xl text-[var(--occ-muted)] leading-relaxed mb-4 max-w-2xl mx-auto lg:mx-0">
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
                <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[var(--occ-border)] bg-[var(--occ-card)] text-[var(--occ-ink)]">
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
                    Griha Pravesh Schedule 🪔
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

          <div className="lg:col-span-5 flex justify-center">
            <CelebrationTiltCard3D intensity={4} className="w-full max-w-md rounded-t-[10rem] rounded-b-3xl hh-arch-frame p-3 bg-[var(--occ-card)]">
              <div className="relative rounded-t-[9.5rem] rounded-b-2xl overflow-hidden aspect-[3/4]">
                <img
                  src={s.heroPhotoSrc}
                  alt={homeTitle}
                  className="w-full h-full object-cover"
                  style={{ objectPosition: s.heroPhotoPosition }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#3B120C]/45 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between occ-depth-badge">
                  <span
                    className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest border border-[var(--occ-border)] backdrop-blur-md"
                    style={{ background: 'var(--occ-badge-bg)', color: 'var(--occ-badge-ink)' }}
                  >
                    Welcome to {homeTitle}
                  </span>
                  <HinduKalashCrest className="w-9 h-9" />
                </div>
              </div>
            </CelebrationTiltCard3D>
          </div>
        </div>
      </header>

      {/* COUNTDOWN + THRESHOLD DIYA BLESSING */}
      {s.hasCountdown && !isThumbnail && (
        <motion.section
          {...OCCASION_SECTION_REVEAL}
          id="section-countdown"
          className="relative z-10 py-10 px-4 sm:px-8 max-w-4xl mx-auto text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-[var(--occ-ink)] mb-5">
            {s.countdownCfg.countdown_label || 'Counting Down to the Sacred Door Opening'}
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
            <div className="text-4xl mb-2 transition-all duration-500">
              {diyaLit ? '🪔✨' : '🪔'}
            </div>
            <p className="ih-stage-serif italic text-base text-[var(--occ-muted)] mb-3">
              {diyaLit
                ? `Threshold Diya glowing brightly! May peace and abundance fill ${homeTitle}.`
                : `Light a ceremonial brass diya to bless ${hostName}'s new threshold.`}
            </p>
            <button
              type="button"
              onClick={() => {
                playCelebrationSfx('chime', s.soundEffectsEnabled);
                setDiyaLit(true);
              }}
              className="px-5 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-transform hover:scale-105 cursor-pointer"
              style={{ background: 'var(--occ-btn-bg)', color: 'var(--occ-btn-ink)' }}
            >
              {diyaLit ? '✨ Diya Lit With Blessings' : '🪔 Light Threshold Diya'}
            </button>
          </CelebrationTiltCard3D>
        </motion.section>
      )}

      <OccasionBodySections
        s={s}
        crestKind="brass_key_diya"
        heroFallbackPhoto={HERO_DEFAULT}
        isThumbnail={isThumbnail}
        audioLabel="Morning Flute"
        labels={{
          welcomeHeading: 'Our Doors Are Open',
          familyTitle: 'New Homeowners & Elders',
          storyTitle: 'Home Story & Photo Gallery',
          eventsTitle: 'Griha Pravesh Schedule',
          guestbookTitle: 'Home Blessings Book',
          closingQuote: 'Blessed doorway • Endless warmth within 🏡',
        }}
      />
    </div>
  );
}
