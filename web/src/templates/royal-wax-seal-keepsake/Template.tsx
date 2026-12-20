import React, { useCallback, useMemo } from 'react';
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
import { DeckleFoilDivider, WaxSealMedallion } from './KeepsakeOrnaments';
import '../common/occasionStage.css';
import './template.css';

const HERO_DEFAULT = '/images/birthday-templates/royal-wax-seal-keepsake/hero.jpg';

const KEEPSAKE_PRESETS: Record<string, Record<string, string>> = {
  'rosewood-ivory': {
    '--occ-bg': '#FBF6ED',
    '--occ-surface': '#F4EBDC',
    '--occ-card': 'rgba(255, 253, 249, 0.96)',
    '--occ-ink': '#7A1F31',
    '--occ-muted': '#4D3732',
    '--occ-accent': '#C69749',
    '--occ-accent-2': '#8E2438',
    '--occ-border': 'rgba(198, 151, 73, 0.42)',
    '--occ-btn-bg': 'linear-gradient(135deg, #8E2438 0%, #6D1829 100%)',
    '--occ-btn-ink': '#FCF2DF',
    '--occ-glass': 'rgba(142, 36, 56, 0.05)',
    '--occ-hairline': 'rgba(122, 31, 49, 0.14)',
    '--occ-badge-bg': 'rgba(251, 246, 237, 0.95)',
    '--occ-badge-ink': '#7A1F31',
    '--occ-font-display': "'Cormorant Garamond', Georgia, serif",
    '--occ-font-serif': "'Cormorant Garamond', Georgia, serif",
    '--occ-font-body': "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  'alabaster-rose': {
    '--occ-bg': '#FBF6EE',
    '--occ-surface': '#F3EADC',
    '--occ-card': 'rgba(255, 253, 249, 0.95)',
    '--occ-ink': '#2B1D17',
    '--occ-muted': '#6C5347',
    '--occ-accent': '#9D4E5A',
    '--occ-accent-2': '#5F856B',
    '--occ-border': 'rgba(157, 78, 90, 0.28)',
    '--occ-btn-bg': 'linear-gradient(135deg, #9D4E5A 0%, #7C3541 100%)',
    '--occ-btn-ink': '#FFFAF5',
    '--occ-glass': 'rgba(43, 29, 23, 0.05)',
    '--occ-hairline': 'rgba(43, 29, 23, 0.15)',
    '--occ-badge-bg': 'rgba(251, 246, 238, 0.94)',
    '--occ-badge-ink': '#2B1D17',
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
    '--occ-accent-2': '#6B9B76',
    '--occ-border': 'rgba(217, 88, 132, 0.25)',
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
  'champagne-noir': {
    '--occ-bg': '#120D1B',
    '--occ-surface': '#1D152B',
    '--occ-card': 'rgba(30, 22, 46, 0.90)',
    '--occ-ink': '#FFFAF0',
    '--occ-muted': '#D8CEE8',
    '--occ-accent': '#F5C451',
    '--occ-accent-2': '#F97316',
    '--occ-border': 'rgba(245, 196, 81, 0.35)',
    '--occ-btn-bg': 'linear-gradient(135deg, #F5C451 0%, #D4962A 100%)',
    '--occ-btn-ink': '#170F21',
    '--occ-glass': 'rgba(255, 255, 255, 0.05)',
    '--occ-hairline': 'rgba(255, 255, 255, 0.14)',
    '--occ-badge-bg': 'rgba(18, 13, 27, 0.88)',
    '--occ-badge-ink': '#F5C451',
    '--occ-font-display': "'Cormorant Garamond', Georgia, serif",
    '--occ-font-serif': "'Cormorant Garamond', Georgia, serif",
    '--occ-font-body': "'Plus Jakarta Sans', system-ui, sans-serif",
  },
};

const KEEPSAKE_NOTES = [
  { label: 'TIME CAPSULE', text: 'Write a handwritten blessing card at the memory table to be opened at Milestone 18!' },
  { label: 'CANDLELIGHT TEA', text: 'Artisanal rose-cardamom pastries, masala chai & pressed botanical florals.' },
  { label: 'HEIRLOOM CAKE', text: 'Two-tier buttercream & gold-leaf cake topped with garden roses and tall taper candle.' },
  { label: 'PORTRAIT CORNER', text: 'Warm golden-hour portraits styled beside brass diyas and vintage linen drapes.' },
];

export default function RoyalWaxSealKeepsakeTemplate({ data }: { data: TemplateData }) {
  const isThumbnail = Boolean((data as any)?._isThumbnail);

  const s = useCelebrationState(data, {
    defaultHeroPhoto: HERO_DEFAULT,
    defaultPreset: 'rosewood-ivory',
    allowedPresets: Object.keys(KEEPSAKE_PRESETS),
    revealDelayMs: 0,
    occasionType: 'birthday',
    musicalScale: 'orchestral',
  });

  const { t, heroCfg, p1, p2 } = s;
  const honoreeName = s.isNonEmpty(p1) ? p1 : 'Ananya Kapoor';
  const milestoneBadge = s.celebrationAge || (s.isNonEmpty(p2) ? p2 : 'First Milestone');
  const tagline =
    heroCfg.tagline ||
    data.couple?.tagline ||
    'Sealed with rosewood wax, golden candlelight, and a lifetime of cherished memories';

  const gateProclamation = useMemo(
    () => buildBirthdayProclamation(s, data, 'SEALED BIRTHDAY KEEPSAKE', honoreeName, milestoneBadge),
    [data, honoreeName, milestoneBadge, s]
  );

  const handleGateStartAudio = useCallback(() => {
    playCelebrationSfx('chime', s.soundEffectsEnabled);
    const autoplay = Boolean(s.custom.settings?.music_autoplay || data.music?.autoplay);
    if (autoplay && (s.safeAudioUrl || s.previewMode) && !s.musicPlaying) {
      s.toggleMusic(true);
    }
  }, [data.music?.autoplay, s]);

  const presetCss = (KEEPSAKE_PRESETS[s.themePreset] || KEEPSAKE_PRESETS['rosewood-ivory']) as React.CSSProperties;

  return (
    <div
      className="ih-stage-root ih-wax-keepsake"
      data-theme={s.themePreset}
      data-occasion="birthday"
      lang={s.lang}
      style={presetCss}
    >
      {!isThumbnail && <AmbientCelebrationParticles mood="petals_champagne" />}

      {s.previewMode && !isThumbnail && data.previewWatermark !== '' && (
        <div className="relative z-40 py-1.5 text-center text-[11px] font-bold uppercase tracking-[0.25em] bg-[#8E2438] text-[#FCF2DF]">
          {data.previewWatermark || t('preview.watermark')}
        </div>
      )}

      {/* Gemini Video Opening Gate — Breaking Wax Seal & Opening Envelope */}
      {!s.curtainOpen && !isThumbnail && (
        <LazyHeritageGate
          themeKey="royal-wax-seal-keepsake"
          proclamation={gateProclamation}
          openCtaLabel="Break Seal & Open"
          isOpening={s.isOpeningDoor}
          hasWatermark={Boolean(s.previewMode && data.previewWatermark !== '')}
          onStartAudio={handleGateStartAudio}
          onComplete={s.handleOpenInvitation}
        />
      )}

      {/* Sticky Editorial Keepsake Header */}
      {!isThumbnail && (
        <nav className="sticky top-0 z-40 backdrop-blur-md border-b border-[var(--occ-border)] bg-[var(--occ-bg)]/92">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
            <a href="#section-hero" className="flex items-center gap-2.5 min-w-0">
              <WaxSealMedallion initial={s.unicodeInitial(honoreeName, 'A')} className="w-9 h-9 shrink-0" />
              <div className="leading-tight min-w-0">
                <span className="ih-stage-display font-bold text-base sm:text-lg text-[var(--occ-ink)] block truncate">
                  {honoreeName}
                </span>
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#9B6A2F] font-semibold block truncate">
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
                title="Replay envelope wax-seal opening video"
                className="px-3 py-1.5 rounded-full text-[11px] font-semibold border border-[var(--occ-border)] bg-[var(--occ-surface)] text-[var(--occ-ink)] hover:brightness-95 transition cursor-pointer whitespace-nowrap"
              >
                &#8635; <span className="hidden sm:inline">Replay Seal</span>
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

      {/* SECTION: EDITORIAL SPLIT STATIONERY HERO */}
      <header
        id="section-hero"
        className="relative z-10 py-10 sm:py-16 px-4 sm:px-8 max-w-6xl mx-auto"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-3 mb-5">
              <WaxSealMedallion initial={s.unicodeInitial(honoreeName, 'A')} className="w-12 h-12" />
              <div className="text-left">
                <span className="block text-[10px] font-bold uppercase tracking-[0.25em] text-[#9B6A2F]">
                  {heroCfg.blessing_line || 'HEIRLOOM KEEPSAKE EDITION'}
                </span>
                <span className="block text-xs font-semibold text-[var(--occ-ink)]">
                  {heroCfg.intro_line || 'Cordially inviting you to celebrate'}
                </span>
              </div>
            </div>

            <h1 className="ih-stage-display text-5xl sm:text-6xl lg:text-7xl font-semibold text-[var(--occ-ink)] leading-[1.03] tracking-tight mb-3">
              {honoreeName}
            </h1>

            <div className="mb-5">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-[0.2em] wk-ribbon-tag shadow-md">
                ✦ {milestoneBadge} ✦
              </span>
            </div>

            <DeckleFoilDivider className="lg:justify-start" />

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
                <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[var(--occ-border)] bg-[var(--occ-card)] text-[#8E2438]">
                  {heroCfg.hashtag}
                </span>
              )}
            </div>

            {!isThumbnail && (
              <div className="flex flex-wrap justify-center lg:justify-start gap-3">
                {s.hasEvents && (
                  <a
                    href="#section-events"
                    className="px-6 py-3 rounded-full text-xs font-bold uppercase tracking-[0.2em] shadow-lg transition-transform hover:scale-105"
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

          <div className="lg:col-span-6 flex justify-center">
            <CelebrationTiltCard3D intensity={4} className="w-full max-w-lg rounded-2xl wk-folio-frame bg-[var(--occ-card)] p-3.5">
              <div className="relative overflow-hidden rounded-xl aspect-[4/3]">
                <img
                  src={s.heroPhotoSrc}
                  alt={honoreeName}
                  className="w-full h-full object-cover"
                  style={{ objectPosition: s.heroPhotoPosition }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between">
                  <span
                    className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest border border-[var(--occ-border)] backdrop-blur-md"
                    style={{ background: 'var(--occ-badge-bg)', color: 'var(--occ-badge-ink)' }}
                  >
                    {milestoneBadge}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#8E2438]/90 text-[#FCF2DF] text-[10px] font-semibold uppercase tracking-widest">
                    Wax-Sealed Keepsake
                  </span>
                </div>
              </div>
            </CelebrationTiltCard3D>
          </div>
        </div>
      </header>

      {/* SECTION: COUNTDOWN */}
      {s.hasCountdown && !isThumbnail && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.55 }}
          id="section-countdown"
          className="relative z-10 py-10 px-4 sm:px-8 max-w-4xl mx-auto text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#9B6A2F] mb-4">
            {s.countdownCfg.countdown_label || 'Keepsake Celebration Begins In'}
          </p>
          {s.countdownParts.isPast ? (
            <div className="p-6 rounded-2xl border border-[var(--occ-border)] bg-[var(--occ-card)] text-base font-medium text-[var(--occ-ink)]">
              {s.countdownCfg.after_event_message || t('countdown.afterFallback')}
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-3 sm:gap-5 max-w-xl mx-auto">
              {[
                { val: s.countdownParts.days, label: t('countdown.days') },
                { val: s.countdownParts.hours, label: t('countdown.hours') },
                { val: s.countdownParts.mins, label: t('countdown.mins') },
                { val: s.countdownParts.secs, label: t('countdown.secs') },
              ].map((unit) => (
                <div key={unit.label} className="occ-countdown-tile py-4 sm:py-5 px-2">
                  <div className="ih-stage-display text-2xl sm:text-4xl font-bold text-[#8E2438]">
                    {String(unit.val).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] sm:text-xs uppercase tracking-widest text-[var(--occ-muted)] mt-1">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.section>
      )}

      {/* Full InviteHub 14-Section Stack + Interactive Couture Birthday Cake & Keepsake Notes */}
      <OccasionBodySections
        s={s}
        crestKind="botanical_camellia"
        heroFallbackPhoto={HERO_DEFAULT}
        isThumbnail={isThumbnail}
        audioLabel="Chamber Keepsake Strings"
        layoutVariant="couture"
        interactiveSlot={
          !isThumbnail ? (
            <>
              <InteractiveBirthdayCake
                honoreeName={honoreeName}
                ageLabel={milestoneBadge}
                candleCount={s.candleCount}
                variant="couture"
                soundEnabled={s.soundEffectsEnabled}
                isThumbnail={isThumbnail}
              />
              <PoppableBalloonsStage
                notes={KEEPSAKE_NOTES}
                variant="sparkles"
                soundEnabled={s.soundEffectsEnabled}
                isThumbnail={isThumbnail}
              />
            </>
          ) : undefined
        }
        labels={{
          welcomeHeading: 'A Keepsake Note',
          closingQuote: '🕯️ Sealed in gold wax & treasured for years to come 🕯️',
        }}
      />
    </div>
  );
}

