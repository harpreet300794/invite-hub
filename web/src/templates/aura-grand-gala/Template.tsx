import { useCallback, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { TemplateData } from '../adapter';
import { useCelebrationState } from '../common/useMasterWeddingState';
import { OccasionBodySections, OCCASION_SECTION_REVEAL } from '../common/OccasionCommonSections';
import {
  AmbientCelebrationParticles,
  CelebrationTiltCard3D,
  OccasionCrestSvg,
} from '../common/OccasionStagePrimitives';
import { LazyHeritageGate, buildPartyProclamation } from '../common/LazyHeritageGate';
import { playCelebrationSfx } from '../common/audio';
import '../common/occasionStage.css';

const GALA_PRESET_VARS: Record<string, Record<string, string>> = {
  'sapphire-aura': {
    '--occ-bg': '#081128',
    '--occ-surface': '#101f44',
    '--occ-card': 'rgba(16, 31, 68, 0.88)',
    '--occ-ink': '#f8fafc',
    '--occ-muted': '#dbeafe',
    '--occ-accent': '#e0b96b',
    '--occ-accent-2': '#60a5fa',
    '--occ-border': 'rgba(224, 185, 107, 0.36)',
    '--occ-btn-bg': 'linear-gradient(135deg, #e0b96b 0%, #b88b37 100%)',
    '--occ-btn-ink': '#081128',
  },
  'speakeasy-amber': {
    '--occ-bg': '#120f0b',
    '--occ-surface': '#1f1a12',
    '--occ-card': 'rgba(31, 26, 18, 0.90)',
    '--occ-ink': '#fef3c7',
    '--occ-muted': '#fde68a',
    '--occ-accent': '#d4af37',
    '--occ-accent-2': '#b45309',
    '--occ-border': 'rgba(212, 175, 55, 0.38)',
    '--occ-btn-bg': 'linear-gradient(135deg, #eab308 0%, #a16207 100%)',
    '--occ-btn-ink': '#120f0b',
  },
  'ultraviolet-night': {
    '--occ-bg': '#100724',
    '--occ-surface': '#1c0d3d',
    '--occ-card': 'rgba(28, 13, 61, 0.88)',
    '--occ-ink': '#f8fafc',
    '--occ-muted': '#e9d5ff',
    '--occ-accent': '#d946ef',
    '--occ-accent-2': '#22d3ee',
    '--occ-border': 'rgba(217, 70, 239, 0.42)',
    '--occ-btn-bg': 'linear-gradient(135deg, #d946ef 0%, #22d3ee 100%)',
    '--occ-btn-ink': '#ffffff',
  },
  'daylight-summit': {
    '--occ-bg': '#F8FAFC',
    '--occ-surface': '#EEF2F8',
    '--occ-card': 'rgba(255, 255, 255, 0.96)',
    '--occ-ink': '#0F172A',
    '--occ-muted': '#475569',
    '--occ-accent': '#2563EB',
    '--occ-accent-2': '#0F766E',
    '--occ-border': 'rgba(37, 99, 235, 0.24)',
    '--occ-btn-bg': 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 100%)',
    '--occ-btn-ink': '#FFFFFF',
    '--occ-glass': 'rgba(15, 23, 42, 0.04)',
    '--occ-hairline': 'rgba(15, 23, 42, 0.12)',
    '--occ-badge-bg': 'rgba(255, 255, 255, 0.95)',
    '--occ-badge-ink': '#0F172A',
  },
};

const GALA_ALLOWED_PRESETS = [
  'sapphire-aura',
  'speakeasy-amber',
  'ultraviolet-night',
  'daylight-summit',
] as const;

const HERO_DEFAULT = '/images/party-templates/aura-grand-gala/hero.jpg';

/**
 * Aura Grand Gala — Black-tie corporate awards & honors suite featuring a Veo 3.1
 * sapphire velvet wax-sealed envelope unsealing video gate and unified section architecture.
 */
export default function AuraGrandGalaTemplate({ data }: { data: TemplateData }) {
  const isThumbnail = Boolean((data as any)?._isThumbnail);
  const [credentialReady, setCredentialReady] = useState(false);

  const s = useCelebrationState(data, {
    defaultHeroPhoto: HERO_DEFAULT,
    defaultPreset: 'sapphire-aura',
    allowedPresets: GALA_ALLOWED_PRESETS,
    revealDelayMs: 0,
    occasionType: 'party',
    musicalScale: 'orchestral',
  });

  const presetCss = (GALA_PRESET_VARS[s.themePreset] ||
    GALA_PRESET_VARS['sapphire-aura']) as React.CSSProperties;

  const { t, heroCfg, p1, p2, coupleLine } = s;
  const galaTitle = s.isNonEmpty(p1) ? p1 : 'The Aurora Honors Gala';
  const galaEdition = s.isNonEmpty(p2) ? p2 : 'Annual Corporate Edition';
  const tagline =
    heroCfg.tagline ||
    data.couple?.tagline ||
    'Crystal chandeliers, keynote conferral & black-tie banquet';

  const gateProclamation = useMemo(
    () =>
      buildPartyProclamation(
        s,
        data,
        heroCfg.blessing_line || 'BLACK TIE • ANNUAL HONORS GALA',
        galaTitle,
        galaEdition
      ),
    [data, galaEdition, galaTitle, heroCfg.blessing_line, s]
  );

  const handleGateStartAudio = useCallback(() => {
    playCelebrationSfx('champagne_pop', s.soundEffectsEnabled);
    const autoplay = Boolean(s.custom.settings?.music_autoplay || data.music?.autoplay);
    if (autoplay && (s.safeAudioUrl || s.previewMode) && !s.musicPlaying) {
      s.toggleMusic(true);
    }
  }, [data.music?.autoplay, s]);

  return (
    <div
      className="ih-stage-root"
      data-theme={s.themePreset}
      data-occasion="party"
      lang={s.lang}
      style={presetCss}
    >
      {!isThumbnail && <AmbientCelebrationParticles mood="aurora_crystals" />}

      {s.previewMode && !isThumbnail && data.previewWatermark !== '' && (
        <div className="relative z-40 py-1.5 text-center text-[11px] font-bold uppercase tracking-[0.25em] bg-amber-300 text-slate-950">
          {data.previewWatermark || t('preview.watermark')}
        </div>
      )}

      {/* Veo 3.1 Video Opening Gate — Sapphire Velvet Wax-Sealed Gala Envelope */}
      {!s.curtainOpen && !isThumbnail && (
        <LazyHeritageGate
          themeKey="aura-grand-gala"
          proclamation={gateProclamation}
          openCtaLabel="Unseal Gala Invitation"
          isOpening={s.isOpeningDoor}
          hasWatermark={Boolean(s.previewMode && data.previewWatermark !== '')}
          onStartAudio={handleGateStartAudio}
          onComplete={s.handleOpenInvitation}
        />
      )}

      {/* Navigation */}
      {!isThumbnail && (
        <nav className="sticky top-0 z-40 backdrop-blur-xl border-b border-[var(--occ-border)] bg-[var(--occ-bg)]/85 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#section-hero" className="flex items-center gap-2.5 min-w-0">
            <span className="text-[var(--occ-accent)] shrink-0">
              <OccasionCrestSvg kind="sapphire_laurel" className="w-7 h-7" />
            </span>
            <span className="ih-stage-display font-semibold text-sm sm:text-base tracking-wide text-[var(--occ-ink)] truncate">
              {coupleLine || galaTitle}
            </span>
          </a>

          <div className="hidden lg:flex items-center gap-5 text-xs font-medium tracking-wider uppercase text-[var(--occ-muted)]">
            {s.navItems.slice(0, 7).map((item) => (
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
              title="Replay wax-sealed gala envelope video"
              className="px-3 py-1.5 rounded-full text-[11px] font-semibold border border-[var(--occ-border)] bg-[var(--occ-surface)] text-[var(--occ-ink)] hover:brightness-110 transition cursor-pointer whitespace-nowrap"
            >
              &#8635; <span className="hidden sm:inline">Replay Seal</span>
            </button>
            {s.hasRsvp && (
              <a
                href="#section-rsvp"
                className="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest shrink-0 shadow-md transition-transform hover:scale-105 whitespace-nowrap"
                style={{ background: 'var(--occ-btn-bg)', color: 'var(--occ-btn-ink)' }}
              >
                {t('nav.rsvpBtn')}
              </a>
            )}
          </div>
        </nav>
      )}

      {/* HERO BANNER */}
      <header
        id="section-hero"
        className="relative z-10 py-14 sm:py-20 px-4 sm:px-8 max-w-6xl mx-auto"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[var(--occ-border)] bg-[var(--occ-card)] text-[11px] font-bold uppercase tracking-[0.24em] text-[var(--occ-accent)] mb-5">
              <span>✨</span>
              <span>{heroCfg.blessing_line || 'BLACK TIE • ANNUAL HONORS GALA'}</span>
            </div>

            {s.isNonEmpty(heroCfg.intro_line) && (
              <p className="text-xs uppercase tracking-[0.22em] text-[var(--occ-muted)] font-semibold mb-2">
                {heroCfg.intro_line}
              </p>
            )}

            <h1 className="ih-stage-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-[var(--occ-ink)] mb-4">
              {galaTitle}
            </h1>

            {galaEdition && (
              <div className="mb-5">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm sm:text-base font-bold uppercase tracking-[0.2em] border border-[var(--occ-border)] bg-[var(--occ-surface)] text-[var(--occ-accent)] shadow-lg">
                  ✦ {galaEdition}
                </span>
              </div>
            )}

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
                    className="px-6 py-3 rounded-full text-xs font-bold uppercase tracking-[0.2em] shadow-lg transition-transform hover:scale-105"
                    style={{ background: 'var(--occ-btn-bg)', color: 'var(--occ-btn-ink)' }}
                  >
                    Evening Agenda 🥂
                  </a>
                )}
                {s.hasRsvp && (
                  <a
                    href="#section-rsvp"
                    className="px-6 py-3 rounded-full text-xs font-bold uppercase tracking-[0.2em] border border-[var(--occ-border)] bg-[var(--occ-card)] text-[var(--occ-accent)] hover:bg-white/5 transition"
                  >
                    Confirm Seat
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <CelebrationTiltCard3D className="w-full max-w-md rounded-[2rem] p-3 border border-[var(--occ-border)] bg-[var(--occ-card)]">
              <div className="relative rounded-[1.5rem] overflow-hidden aspect-[4/4.6]">
                <img
                  src={s.heroPhotoSrc}
                  alt={galaTitle}
                  className="w-full h-full object-cover"
                  style={{ objectPosition: s.heroPhotoPosition }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between occ-depth-badge">
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-black/60 text-[var(--occ-accent)] border border-[var(--occ-border)] backdrop-blur-md">
                    {galaEdition}
                  </span>
                  <span className="text-[var(--occ-accent)]">
                    <OccasionCrestSvg kind="sapphire_laurel" className="w-8 h-8" />
                  </span>
                </div>
              </div>
            </CelebrationTiltCard3D>
          </div>
        </div>
      </header>

      {/* COUNTDOWN + DIGITAL PATRON PASS */}
      {s.hasCountdown && !isThumbnail && (
        <motion.section
          {...OCCASION_SECTION_REVEAL}
          id="section-countdown"
          className="relative z-10 py-10 px-4 sm:px-8 max-w-4xl mx-auto text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-[var(--occ-accent)] mb-5">
            {s.countdownCfg.countdown_label || 'Red Carpet Doors Open In'}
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
                  <div className="ih-stage-display text-2xl sm:text-4xl font-bold text-[var(--occ-accent)]">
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
            className="max-w-lg mx-auto rounded-3xl border border-[var(--occ-border)] bg-[var(--occ-card)] p-6 text-center"
          >
            <div className="flex justify-center mb-2 text-[var(--occ-accent)]">
              <OccasionCrestSvg kind="sapphire_laurel" className="w-11 h-11" />
            </div>
            <p className="ih-stage-serif italic text-base text-[var(--occ-muted)] mb-3">
              {credentialReady
                ? 'Digital Patron Pass Ready • Present your RSVP code at Sapphire Foyer Desk.'
                : 'Preview your distinguished red-carpet hospitality pass.'}
            </p>
            <button
              type="button"
              onClick={() => setCredentialReady(true)}
              className="px-5 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-transform hover:scale-105 cursor-pointer"
              style={{ background: 'var(--occ-btn-bg)', color: 'var(--occ-btn-ink)' }}
            >
              {credentialReady ? '🎟️ Patron Pass Ready' : '✨ Preview Patron Credential'}
            </button>
          </CelebrationTiltCard3D>
        </motion.section>
      )}

      <OccasionBodySections
        s={s}
        crestKind="sapphire_laurel"
        heroFallbackPhoto={HERO_DEFAULT}
        isThumbnail={isThumbnail}
        audioLabel="Gala Symphony"
        labels={{
          welcomeHeading: 'Chairman’s Protocol & Welcome',
          familyTitle: 'Hosts & Featured Leadership',
          storyTitle: 'Gala Highlights & Photo Gallery',
          eventsTitle: 'Party Event',
          guestbookTitle: 'Patrons & Laureates Notes',
          closingQuote: 'Excellence Honored • By Distinguished Invitation ✨',
        }}
      />
    </div>
  );
}
