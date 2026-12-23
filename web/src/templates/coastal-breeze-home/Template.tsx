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
import { BlessingCrossCrest, OliveGarlandDivider } from './CoastalBlessingOrnaments';
import '../common/occasionStage.css';
import './template.css';

const HERO_DEFAULT = '/images/housewarming-templates/coastal-breeze-home/hero.jpg';

const COASTAL_BLESSING_PRESETS: Record<string, Record<string, string>> = {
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
  },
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
};

export default function CoastalBreezeHomeTemplate({ data }: { data: TemplateData }) {
  const isThumbnail = Boolean((data as any)?._isThumbnail);
  const [prayerCandles, setPrayerCandles] = useState(0);

  const s = useCelebrationState(data, {
    defaultHeroPhoto: HERO_DEFAULT,
    defaultPreset: 'coastal-seaglass',
    allowedPresets: Object.keys(COASTAL_BLESSING_PRESETS),
    revealDelayMs: 0,
    occasionType: 'housewarming',
    musicalScale: 'orchestral',
  });

  const presetCss = (COASTAL_BLESSING_PRESETS[s.themePreset] ||
    COASTAL_BLESSING_PRESETS['coastal-seaglass']) as React.CSSProperties;

  const { t, heroCfg, p1, p2, coupleLine } = s;
  const hostName = s.isNonEmpty(p1) ? p1 : "The D'Souza Family";
  const homeTitle = s.isNonEmpty(p2) ? p2 : 'Villa Grace, Goa';
  const tagline =
    heroCfg.tagline ||
    data.couple?.tagline ||
    'Let grace, warm hospitality, and coastal serenity bless every threshold of our new home';

  const gateProclamation = useMemo(
    () =>
      buildHousewarmingProclamation(
        s,
        data,
        'CHRISTIAN HOME BLESSING • VILLA WELCOME',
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
      className="ih-stage-root ih-coastal-blessing"
      data-theme={s.themePreset}
      data-occasion="housewarming"
      lang={s.lang}
      style={presetCss}
    >
      {!isThumbnail && <AmbientCelebrationParticles mood="petals_champagne" />}

      {s.previewMode && !isThumbnail && data.previewWatermark !== '' && (
        <div className="relative z-40 py-1.5 text-center text-[11px] font-bold uppercase tracking-[0.25em] bg-[#0F4C54] text-[#EAF6F6]">
          {data.previewWatermark || t('preview.watermark')}
        </div>
      )}

      {/* Veo 3.1 Video Opening Gate — Unsealing Wax-Stamped Coastal Home Blessing Envelope */}
      {!s.curtainOpen && !isThumbnail && (
        <LazyHeritageGate
          themeKey="coastal-breeze-home"
          proclamation={gateProclamation}
          openCtaLabel="Unseal Blessing"
          isOpening={s.isOpeningDoor}
          hasWatermark={Boolean(s.previewMode && data.previewWatermark !== '')}
          onStartAudio={handleGateStartAudio}
          onComplete={s.handleOpenInvitation}
        />
      )}

      {/* Sticky Whitewashed Coastal Header */}
      {!isThumbnail && (
        <nav className="sticky top-0 z-40 backdrop-blur-xl border-b border-[var(--occ-border)] bg-[var(--occ-bg)]/92">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
            <a href="#section-hero" className="flex items-center gap-2.5 min-w-0">
              <BlessingCrossCrest className="w-9 h-9 shrink-0" />
              <span className="ih-stage-display font-semibold text-sm sm:text-base tracking-wide text-[var(--occ-ink)] truncate">
                {coupleLine || hostName}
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
                title="Replay envelope opening video"
                className="px-3 py-1.5 rounded-full text-[11px] font-semibold border border-[var(--occ-border)] bg-[var(--occ-surface)] text-[var(--occ-ink)] hover:brightness-95 transition cursor-pointer whitespace-nowrap"
              >
                &#8635; <span className="hidden sm:inline">Replay Card</span>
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

      {/* HERO BANNER — Goan Verandah Chapel Arch */}
      <header
        id="section-hero"
        className="relative z-10 py-12 sm:py-16 px-4 sm:px-8 max-w-6xl mx-auto"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 flex justify-center lg:order-2">
            <CelebrationTiltCard3D intensity={4} className="w-full max-w-md rounded-t-[10.5rem] rounded-b-3xl cb-chapel-frame p-3 bg-[var(--occ-card)]">
              <div className="relative rounded-t-[10rem] rounded-b-2xl overflow-hidden aspect-[3/4]">
                <img
                  src={s.heroPhotoSrc}
                  alt={homeTitle}
                  className="w-full h-full object-cover"
                  style={{ objectPosition: s.heroPhotoPosition }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F4C54]/35 via-transparent to-transparent" />
                <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between">
                  <span
                    className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest border border-[var(--occ-border)] backdrop-blur-md"
                    style={{ background: 'var(--occ-badge-bg)', color: 'var(--occ-badge-ink)' }}
                  >
                    Peace Be To This House
                  </span>
                  <BlessingCrossCrest className="w-9 h-9" />
                </div>
              </div>
            </CelebrationTiltCard3D>
          </div>

          <div className="lg:col-span-7 text-center lg:text-left lg:order-1">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full cb-seafoam-pill text-[11px] font-bold uppercase tracking-[0.22em] mb-5">
              <span>🕊️</span>
              <span>{heroCfg.blessing_line || 'BLESS THIS HOME • GRACE & PEACE'}</span>
            </div>

            {s.isNonEmpty(heroCfg.intro_line) && (
              <p className="text-xs uppercase tracking-[0.22em] text-[var(--occ-muted)] font-semibold mb-2">
                {heroCfg.intro_line}
              </p>
            )}

            <h1 className="ih-stage-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-[var(--occ-ink)] leading-[1.06] tracking-tight mb-3">
              {hostName}
            </h1>

            {homeTitle && (
              <div className="mb-3">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-[0.22em] border border-[var(--occ-border)] bg-[var(--occ-surface)] text-[var(--occ-ink)]">
                  ✝ {homeTitle}
                </span>
              </div>
            )}

            <OliveGarlandDivider className="lg:justify-start" />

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
                    House Blessing &amp; Lunch 🕊️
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

      {/* COUNTDOWN + HOME BLESSING CANDLE PRAYER */}
      {s.hasCountdown && !isThumbnail && (
        <motion.section
          {...OCCASION_SECTION_REVEAL}
          id="section-countdown"
          className="relative z-10 py-10 px-4 sm:px-8 max-w-4xl mx-auto text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-[var(--occ-ink)] mb-5">
            {s.countdownCfg.countdown_label || 'Gathering For Our Home Blessing'}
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
              {Array.from({ length: Math.min(5, Math.max(1, prayerCandles + 1)) }).map((_, i) => (
                <span key={i} className="text-2xl inline-block">
                  🕯️
                </span>
              ))}
            </div>
            <p className="ih-stage-serif italic text-base text-[var(--occ-muted)] mb-3">
              {prayerCandles > 0
                ? `${prayerCandles} grace ${prayerCandles === 1 ? 'candle' : 'candles'} lit! Peace and joy be upon ${homeTitle}.`
                : `Light a prayer candle of peace and blessing over ${hostName}'s new hearth.`}
            </p>
            <button
              type="button"
              onClick={() => {
                playCelebrationSfx('chime', s.soundEffectsEnabled);
                setPrayerCandles((c) => c + 1);
              }}
              className="px-5 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-transform hover:scale-105 cursor-pointer"
              style={{ background: 'var(--occ-btn-bg)', color: 'var(--occ-btn-ink)' }}
            >
              🕯️ Light a Grace Candle
            </button>
          </CelebrationTiltCard3D>
        </motion.section>
      )}

      <OccasionBodySections
        s={s}
        crestKind="coastal_anchor"
        heroFallbackPhoto={HERO_DEFAULT}
        isThumbnail={isThumbnail}
        audioLabel="Coastal Hymns"
        labels={{
          welcomeHeading: 'Bless This House',
          familyTitle: 'Hosts & Beloved Family',
          storyTitle: 'Home Story & Photo Gallery',
          eventsTitle: 'Home Blessing & Verandah Lunch',
          guestbookTitle: 'Blessings & Prayers',
          closingQuote: '🕊️ Peace be within these walls and grace at every door 🕊️',
        }}
      />
    </div>
  );
}
