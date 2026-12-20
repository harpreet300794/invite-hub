import React, { useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import '@fontsource/cormorant-garamond/600.css';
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
  CarnivalBuntingGarland,
  MelaFloralOrnament,
  MelaMascotBadges,
} from './MelaOrnaments';
import '../common/occasionStage.css';
import './template.css';

const HERO_DEFAULT = '/images/birthday-templates/birthday-mela-carnival/hero.jpg';

const MELA_PRESETS: Record<string, Record<string, string>> = {
  'mela-terracotta': {
    '--occ-bg': '#FFF9ED',
    '--occ-surface': '#F8ECD5',
    '--occ-card': 'rgba(255, 250, 240, 0.96)',
    '--occ-ink': '#5B443D',
    '--occ-muted': '#866F62',
    '--occ-accent': '#BD5948',
    '--occ-accent-2': '#D79E43',
    '--occ-border': 'rgba(215, 158, 67, 0.42)',
    '--occ-btn-bg': 'linear-gradient(135deg, #BD5948 0%, #9E4738 100%)',
    '--occ-btn-ink': '#FFF9ED',
    '--occ-glass': 'rgba(101, 140, 124, 0.08)',
    '--occ-hairline': 'rgba(134, 111, 98, 0.16)',
    '--occ-badge-bg': 'rgba(255, 249, 237, 0.94)',
    '--occ-badge-ink': '#9D493E',
    '--occ-font-display': "'Playfair Display', Georgia, serif",
    '--occ-font-serif': "'Playfair Display', Georgia, serif",
    '--occ-font-body': "'DM Sans', 'Plus Jakarta Sans', system-ui, sans-serif",
  },
  'pastel-carousel': {
    '--occ-bg': '#EFF8FF',
    '--occ-surface': '#E0F2FE',
    '--occ-card': 'rgba(255, 255, 255, 0.95)',
    '--occ-ink': '#0C4A6E',
    '--occ-muted': '#0369A1',
    '--occ-accent': '#EA580C',
    '--occ-accent-2': '#0284C7',
    '--occ-border': 'rgba(14, 116, 144, 0.28)',
    '--occ-btn-bg': 'linear-gradient(135deg, #F97316 0%, #0284C7 100%)',
    '--occ-btn-ink': '#FFFFFF',
    '--occ-glass': 'rgba(12, 74, 110, 0.06)',
    '--occ-hairline': 'rgba(12, 74, 110, 0.14)',
    '--occ-badge-bg': 'rgba(255, 255, 255, 0.94)',
    '--occ-badge-ink': '#0C4A6E',
    '--occ-font-display': "'Playfair Display', Georgia, serif",
    '--occ-font-serif': "'Playfair Display', Georgia, serif",
    '--occ-font-body': "'DM Sans', 'Plus Jakarta Sans', system-ui, sans-serif",
  },
  'safari-sunburst': {
    '--occ-bg': '#1C2416',
    '--occ-surface': '#28331F',
    '--occ-card': 'rgba(38, 49, 30, 0.92)',
    '--occ-ink': '#FEFAE0',
    '--occ-muted': '#DCD7B8',
    '--occ-accent': '#E9C46A',
    '--occ-accent-2': '#F4A261',
    '--occ-border': 'rgba(233, 196, 106, 0.38)',
    '--occ-btn-bg': 'linear-gradient(135deg, #E9C46A 0%, #E76F51 100%)',
    '--occ-btn-ink': '#1C2416',
    '--occ-glass': 'rgba(255, 255, 255, 0.06)',
    '--occ-hairline': 'rgba(233, 196, 106, 0.18)',
    '--occ-badge-bg': 'rgba(28, 36, 22, 0.88)',
    '--occ-badge-ink': '#E9C46A',
    '--occ-font-display': "'Playfair Display', Georgia, serif",
    '--occ-font-serif': "'Playfair Display', Georgia, serif",
    '--occ-font-body': "'DM Sans', 'Plus Jakarta Sans', system-ui, sans-serif",
  },
  'fairy-twilight': {
    '--occ-bg': '#FDF4FF',
    '--occ-surface': '#F5E8FF',
    '--occ-card': 'rgba(255, 255, 255, 0.94)',
    '--occ-ink': '#3B0764',
    '--occ-muted': '#6B21A8',
    '--occ-accent': '#DB2777',
    '--occ-accent-2': '#9333EA',
    '--occ-border': 'rgba(219, 39, 119, 0.30)',
    '--occ-btn-bg': 'linear-gradient(135deg, #DB2777 0%, #9333EA 100%)',
    '--occ-btn-ink': '#FFFFFF',
    '--occ-glass': 'rgba(59, 7, 100, 0.05)',
    '--occ-hairline': 'rgba(59, 7, 100, 0.14)',
    '--occ-badge-bg': 'rgba(255, 255, 255, 0.94)',
    '--occ-badge-ink': '#3B0764',
    '--occ-font-display': "'Playfair Display', Georgia, serif",
    '--occ-font-serif': "'Playfair Display', Georgia, serif",
    '--occ-font-body': "'DM Sans', 'Plus Jakarta Sans', system-ui, sans-serif",
  },
};

const MELA_BALLOON_NOTES = [
  { label: 'MELA RING TOSS', text: 'Colorful wooden ring-toss & carnival prize booth open on the lawn from 4:30 PM!' },
  { label: 'BUBBLE WIZARD', text: 'Giant shimmering soap bubbles & cheerful sing-along circle for little guests.' },
  { label: 'JUNGLE CAKE', text: 'Marigold & cream celebration cake surrounded by our little elephant, lion & monkey!' },
  { label: 'CHAI & SNACKS', text: 'Warm masala chai, fresh fruit cups & kid-friendly carnival snacks all afternoon.' },
];

export default function BirthdayMelaCarnivalTemplate({ data }: { data: TemplateData }) {
  const isThumbnail = Boolean((data as any)?._isThumbnail);

  const s = useCelebrationState(data, {
    defaultHeroPhoto: HERO_DEFAULT,
    defaultPreset: 'mela-terracotta',
    allowedPresets: Object.keys(MELA_PRESETS),
    revealDelayMs: 0,
    occasionType: 'birthday',
    musicalScale: 'celebration',
  });

  const { t, heroCfg, p1, p2 } = s;
  const honoreeName = s.isNonEmpty(p1) ? p1 : 'Aarav';
  const milestoneBadge = s.celebrationAge || (s.isNonEmpty(p2) ? p2 : 'Turning One');
  const tagline =
    heroCfg.tagline ||
    data.couple?.tagline ||
    'Ek saal ki masti, dher saari khushiyan — our little star is turning ONE!';

  const gateProclamation = useMemo(
    () => buildBirthdayProclamation(s, data, 'THE GRAND LITTLE CELEBRATION', honoreeName, milestoneBadge),
    [data, honoreeName, milestoneBadge, s]
  );

  const handleGateStartAudio = useCallback(() => {
    playCelebrationSfx('confetti', s.soundEffectsEnabled);
    const autoplay = Boolean(s.custom.settings?.music_autoplay || data.music?.autoplay);
    if (autoplay && (s.safeAudioUrl || s.previewMode) && !s.musicPlaying) {
      s.toggleMusic(true);
    }
  }, [data.music?.autoplay, s]);

  const presetCss = (MELA_PRESETS[s.themePreset] || MELA_PRESETS['mela-terracotta']) as React.CSSProperties;

  return (
    <div
      className="ih-stage-root ih-birthday-mela"
      data-theme={s.themePreset}
      data-occasion="birthday"
      lang={s.lang}
      style={presetCss}
    >
      {!isThumbnail && <AmbientCelebrationParticles mood="confetti_spark" />}

      {s.previewMode && !isThumbnail && data.previewWatermark !== '' && (
        <div className="relative z-40 py-1.5 text-center text-[11px] font-bold uppercase tracking-[0.25em] bg-[#D79E43] text-[#3B261F]">
          {data.previewWatermark || t('preview.watermark')}
        </div>
      )}

      {/* Gemini Video Opening Gate — Opening the Striped Carnival Birthday Gift */}
      {!s.curtainOpen && !isThumbnail && (
        <LazyHeritageGate
          themeKey="birthday-mela-carnival"
          proclamation={gateProclamation}
          openCtaLabel="Open Your Gift"
          isOpening={s.isOpeningDoor}
          hasWatermark={Boolean(s.previewMode && data.previewWatermark !== '')}
          onStartAudio={handleGateStartAudio}
          onComplete={s.handleOpenInvitation}
        />
      )}

      {/* Sticky Festive Mela Nav */}
      {!isThumbnail && (
        <nav className="sticky top-0 z-40 backdrop-blur-md border-b border-[var(--occ-border)] bg-[var(--occ-bg)]/92">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
            <a href="#section-hero" className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-full bg-[#BD5948] text-[#FFF9ED] font-serif font-bold text-lg flex items-center justify-center shadow-sm shrink-0">
                🎪
              </span>
              <div className="leading-tight min-w-0">
                <span className="ih-stage-display font-bold text-base sm:text-lg text-[var(--occ-ink)] block truncate">
                  {honoreeName}
                </span>
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#BD5948] font-bold block truncate">
                  Birthday Mela • {milestoneBadge}
                </span>
              </div>
            </a>

            <div className="hidden lg:flex items-center gap-5 text-xs font-bold uppercase tracking-wider text-[var(--occ-muted)]">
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
                title="Replay gift unboxing video"
                className="px-3 py-1.5 rounded-full text-[11px] font-bold border border-[var(--occ-border)] bg-[var(--occ-surface)] text-[var(--occ-ink)] hover:brightness-95 transition cursor-pointer whitespace-nowrap"
              >
                &#8635; <span className="hidden sm:inline">Open Again</span>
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

      {/* SECTION: HERO — BIRTHDAY MELA & CARNIVAL */}
      <header id="section-hero" className="mela-hero-banner mela-hero-curve pb-14 pt-0 px-4 sm:px-8 text-center">
        <CarnivalBuntingGarland />

        <div className="relative max-w-4xl mx-auto pt-2 sm:pt-4">
          <span className="hidden sm:inline-block absolute left-4 top-20 text-2xl text-[#D39A3D] mela-star" aria-hidden="true">
            ✦
          </span>
          <span className="hidden sm:inline-block absolute right-6 top-14 text-xl text-[#D39A3D] mela-star" style={{ animationDelay: '0.8s' }} aria-hidden="true">
            ✧
          </span>

          <div className="inline-flex items-center gap-2.5 bg-[#BD5948] text-[#FFF6E8] px-4 py-2 rounded-t rounded-b-2xl text-[10px] font-bold tracking-[0.2em] uppercase shadow-[0_4px_0_#A94C40] mb-5">
            <span className="text-[#FFDB91]">✦</span>
            <span>{heroCfg.blessing_line || 'THE GRAND LITTLE CELEBRATION'}</span>
            <span className="text-[#FFDB91]">✦</span>
          </div>

          {s.isNonEmpty(heroCfg.intro_line) && (
            <p className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#A36D3F] mb-3">
              {heroCfg.intro_line}
            </p>
          )}

          <h1 className="ih-stage-display text-4xl sm:text-6xl font-medium text-[#9D493E] tracking-tight leading-[1.02]">
            {honoreeName}
          </h1>

          <p className="ih-stage-display text-5xl sm:text-7xl font-semibold text-[#D49A3B] mt-1 mb-2 drop-shadow-[2px_4px_0_#F5D99F]">
            {milestoneBadge}
            <span className="text-[#BD5948]">!</span>
          </p>

          <p className="ih-stage-serif italic text-lg sm:text-2xl text-[#986D44] max-w-xl mx-auto mb-5">
            &ldquo;{tagline}&rdquo;
          </p>

          <MelaMascotBadges />

          {/* Storybook Mela Hero Frame */}
          <CelebrationTiltCard3D className="max-w-2xl mx-auto my-6 rounded-[28px] border-2 border-[#EAD9BD] bg-[#FFFDF8] p-2.5 shadow-xl">
            <div className="relative overflow-hidden rounded-[22px] aspect-[4/3]">
              <img
                src={s.heroPhotoSrc}
                alt={`${honoreeName} Birthday Mela`}
                className="w-full h-full object-cover"
                style={{ objectPosition: s.heroPhotoPosition }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#5B443D]/70 via-transparent to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-white text-left">
                {s.isNonEmpty(s.weddingDate) && (
                  <span className="px-3.5 py-1 rounded-full bg-[#BD5948]/95 text-[#FFF9ED] text-xs font-bold shadow">
                    📅 {s.formatFriendlyDate(s.weddingDate, s.lang)}
                  </span>
                )}
                {s.isNonEmpty(s.weddingCity) && (
                  <span className="px-3.5 py-1 rounded-full bg-[#FFF9ED]/95 text-[#5B443D] text-xs font-bold shadow">
                    📍 {s.weddingCity}
                  </span>
                )}
              </div>
            </div>
          </CelebrationTiltCard3D>

          {s.isNonEmpty(heroCfg.invite_line) && (
            <p className="text-sm sm:text-base text-[var(--occ-muted)] max-w-xl mx-auto leading-relaxed mb-7">
              {heroCfg.invite_line}
            </p>
          )}

          {!isThumbnail && (
            <div className="flex flex-wrap items-center justify-center gap-3">
              {s.hasEvents && (
                <a
                  href="#section-events"
                  className="mela-pill-btn bg-[#BD5948] text-[#FFF7E9]"
                >
                  <span>Open Celebration</span>
                  <span>↓</span>
                </a>
              )}
              {s.hasRsvp && (
                <a
                  href="#section-rsvp"
                  className="mela-pill-btn bg-[#658C7C] text-[#FFF9ED]"
                  style={{ boxShadow: '0 5px 0 #46695A' }}
                >
                  <span>Join Our Mela</span>
                  <span>♡</span>
                </a>
              )}
            </div>
          )}
        </div>
      </header>

      {/* SECTION: SPOTLIGHT STAR CARD & COUNTDOWN */}
      <section className="relative z-10 py-10 px-4 sm:px-8 max-w-3xl mx-auto text-center">
        <MelaFloralOrnament className="mb-6" />

        <div className="rounded-[24px] bg-[#F8ECD5] border border-[#EBD8B5] px-6 py-9 relative overflow-hidden shadow-md mb-10">
          <span className="absolute left-4 top-2 text-4xl text-[#E1B46C] opacity-35" aria-hidden="true">
            ✿
          </span>
          <span className="absolute right-4 bottom-1 text-4xl text-[#E1B46C] opacity-35" aria-hidden="true">
            ✿
          </span>
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#A36D3F] mb-2">
            THE BIRTHDAY STAR
          </p>
          <h2 className="ih-stage-display text-4xl sm:text-6xl text-[#A44E42] font-medium mb-2">
            {honoreeName}
          </h2>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8B715B]">
            {milestoneBadge} • LOVE, LAUGHTER &amp; LITTLE ADVENTURES
          </p>
        </div>

        {s.hasCountdown && !isThumbnail && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
            id="section-countdown"
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#A36D3F] mb-2">
              THE BIG DAY IS ALMOST HERE
            </p>
            <h2 className="ih-stage-display text-3xl sm:text-4xl text-[#A34F42] mb-6">
              {s.countdownCfg.countdown_label || 'Let the Countdown Begin'}
            </h2>
            {s.countdownParts.isPast ? (
              <div className="p-5 rounded-2xl bg-[var(--occ-card)] border border-[var(--occ-border)] text-sm text-[var(--occ-ink)]">
                {s.countdownCfg.after_event_message || t('countdown.afterFallback')}
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-lg mx-auto">
                {[
                  { val: s.countdownParts.days, label: t('countdown.days') },
                  { val: s.countdownParts.hours, label: t('countdown.hours') },
                  { val: s.countdownParts.mins, label: t('countdown.mins') },
                  { val: s.countdownParts.secs, label: t('countdown.secs') },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-2xl bg-[#F7ECD7] border border-[#EAD9BD] py-4 px-2 flex flex-col gap-1 shadow-xs"
                  >
                    <strong className="ih-stage-display text-2xl sm:text-4xl font-semibold text-[#A34F42]">
                      {String(unit.val).padStart(2, '0')}
                    </strong>
                    <span className="text-[9px] uppercase tracking-widest font-bold text-[#987B5D]">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </section>

      {/* Full InviteHub 14-Section Stack + Interactive Mela Cake & Balloons */}
      <OccasionBodySections
        s={s}
        crestKind="safari_sun"
        heroFallbackPhoto={HERO_DEFAULT}
        isThumbnail={isThumbnail}
        audioLabel="Sunny Mela Melody"
        layoutVariant="storybook"
        interactiveSlot={
          !isThumbnail ? (
            <>
              <InteractiveBirthdayCake
                honoreeName={honoreeName}
                ageLabel={milestoneBadge}
                candleCount={s.candleCount}
                variant="safari"
                soundEnabled={s.soundEffectsEnabled}
                isThumbnail={isThumbnail}
              />
              <PoppableBalloonsStage
                notes={MELA_BALLOON_NOTES}
                variant="balloons"
                soundEnabled={s.soundEffectsEnabled}
                isThumbnail={isThumbnail}
              />
            </>
          ) : undefined
        }
        labels={{
          welcomeHeading: 'A Special Milestone',
          closingQuote: '🎈 See you at the Birthday Mela — lots of love! 🎂',
        }}
      />
    </div>
  );
}

