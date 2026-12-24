import { Component, Suspense, lazy, type ReactNode } from 'react';
import {
  HeritageGateFallback,
  type HeritageProclamationInfo,
} from './HeritageGateFallback';
import { HERITAGE_GATE_THEMES } from './heritageGateThemes';

const LazyHeritageOpeningGate = lazy(() => import('./HeritageOpeningGate'));

class GateErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface LazyHeritageGateProps {
  themeKey: keyof typeof HERITAGE_GATE_THEMES;
  proclamation: HeritageProclamationInfo;
  openCtaLabel?: string;
  isOpening?: boolean;
  hasWatermark?: boolean;
  onStartAudio?: () => void;
  onComplete: () => void;
}

/**
 * Shared lazy-loaded wrapper with instant fallback & error boundary so any
 * wedding template can adopt a bespoke photorealistic opening experience cleanly.
 */
export function LazyHeritageGate({
  themeKey,
  proclamation,
  openCtaLabel = 'Open Invitation',
  isOpening = false,
  hasWatermark = false,
  onStartAudio,
  onComplete,
}: LazyHeritageGateProps) {
  const config = HERITAGE_GATE_THEMES[themeKey];
  if (!config) return null;

  const fallbackGate = (
    <HeritageGateFallback
      proclamation={proclamation}
      openCtaLabel={openCtaLabel}
      isOpening={isOpening}
      onOpen={() => {
        onStartAudio?.();
        onComplete();
      }}
      hasWatermark={hasWatermark}
      palette={config.palette}
    />
  );

  return (
    <GateErrorBoundary fallback={fallbackGate}>
      <Suspense fallback={fallbackGate}>
        <LazyHeritageOpeningGate
          config={config}
          proclamation={proclamation}
          openCtaLabel={openCtaLabel}
          hasWatermark={hasWatermark}
          onStartAudio={onStartAudio}
          onComplete={onComplete}
        />
      </Suspense>
    </GateErrorBoundary>
  );
}

/**
 * Extracts dynamic proclamation details from a `useMasterWeddingState` hook instance.
 */
export function buildMasterProclamation(
  s: any,
  data: any,
  defaultEyebrow: string
): HeritageProclamationInfo {
  const events: any[] = Array.isArray(s.visibleEvents) ? s.visibleEvents : [];
  const rawWeddingDate = String(s.weddingDate || '').split('T')[0];
  const primaryEvent =
    events.find(
      (ev) =>
        (rawWeddingDate && String(ev.eventDate || ev.date || '').startsWith(rawWeddingDate)) ||
        String(ev.eventArtwork || '').toLowerCase() === 'wedding'
    ) ||
    events[0] ||
    null;

  const effectiveDate = s.weddingDate || primaryEvent?.eventDate || primaryEvent?.date || '';
  const dateText = s.isNonEmpty(effectiveDate) ? s.formatFriendlyDate(effectiveDate, s.lang) : '';
  const timeText = primaryEvent ? s.formatEventTimeRange(primaryEvent) : '';

  const rawVenueName = primaryEvent ? primaryEvent.venueName || primaryEvent.venue || '' : '';
  const rawVenueCity = primaryEvent
    ? primaryEvent.addressLocked
      ? primaryEvent.venueAreaPublic || primaryEvent.venueCity || s.weddingCity
      : primaryEvent.venueCity || s.weddingCity
    : s.weddingCity;

  const venueParts = [
    rawVenueName,
    rawVenueCity && !String(rawVenueName).toLowerCase().includes(String(rawVenueCity).toLowerCase())
      ? rawVenueCity
      : '',
  ].filter(s.isNonEmpty);

  const heroCfg = s.heroCfg || {};
  return {
    blessingLine: s.isNonEmpty(heroCfg.blessing_line) ? String(heroCfg.blessing_line) : '',
    eyebrowLine: s.isNonEmpty(heroCfg.intro_line) ? String(heroCfg.intro_line) : defaultEyebrow,
    p1: String(s.p1 || ''),
    p2: String(s.p2 || ''),
    initial1: s.unicodeInitial(s.p1, 'A'),
    initial2: s.p2 ? s.unicodeInitial(s.p2, 'M') : '',
    tagline: String(heroCfg.tagline || data?.couple?.tagline || ''),
    dateText,
    timeText,
    venueText: venueParts.join(', '),
  };
}

/**
 * Extracts birthday / single-honoree proclamation details from a `useCelebrationState` hook instance.
 */
export function buildBirthdayProclamation(
  s: any,
  data: any,
  defaultEyebrow: string,
  defaultName = 'Birthday Star',
  defaultMilestone = ''
): HeritageProclamationInfo {
  const base = buildMasterProclamation(s, data, defaultEyebrow);
  const milestone = String(s.celebrationAge || base.p2 || defaultMilestone || '').trim();
  return {
    ...base,
    p1: base.p1 || defaultName,
    p2: milestone,
    initial1: s.unicodeInitial(base.p1 || defaultName, 'B'),
    initial2: '',
    p2IsMilestone: Boolean(milestone),
  };
}

/**
 * Extracts baby shower proclamation details preserving parent pair names or solo parent fallback.
 */
export function buildBabyShowerProclamation(
  s: any,
  data: any,
  defaultEyebrow: string,
  defaultName1 = 'Priya',
  defaultName2 = 'Aarav'
): HeritageProclamationInfo {
  const base = buildMasterProclamation(s, data, defaultEyebrow);
  const p1 = base.p1 || defaultName1;
  const p2 = base.p2 || (base.p1 ? '' : defaultName2);
  return {
    ...base,
    p1,
    p2,
    initial1: s.unicodeInitial(p1, 'P'),
    initial2: p2 ? s.unicodeInitial(p2, 'A') : '',
    p2IsMilestone: false,
  };
}

/**
 * Extracts housewarming proclamation details keeping host/family primary and home title on milestone line.
 */
export function buildHousewarmingProclamation(
  s: any,
  data: any,
  defaultEyebrow: string,
  defaultHost = 'The Sharma Family',
  defaultHome = 'Aashiyana'
): HeritageProclamationInfo {
  const base = buildMasterProclamation(s, data, defaultEyebrow);
  const p1 = base.p1 || defaultHost;
  const p2 = String(base.p2 || (base.p1 ? '' : defaultHome) || '').trim();
  return {
    ...base,
    p1,
    p2,
    initial1: s.unicodeInitial(p1, 'H'),
    initial2: '',
    p2IsMilestone: Boolean(p2),
  };
}

/**
 * Extracts party/event proclamation details keeping Event/Party Title primary (no couple ampersand).
 */
export function buildPartyProclamation(
  s: any,
  data: any,
  defaultEyebrow: string,
  defaultTitle = 'Signature Soiree',
  defaultSubtitle = ''
): HeritageProclamationInfo {
  const base = buildMasterProclamation(s, data, defaultEyebrow);
  const p1 = String(base.p1 || data?.title || defaultTitle || '').trim();
  const p2 = String(base.p2 || (base.p1 ? '' : defaultSubtitle) || '').trim();
  return {
    ...base,
    p1,
    p2,
    initial1: s.unicodeInitial(p1, 'P'),
    initial2: '',
    p2IsMilestone: Boolean(p2),
  };
}

/**
 * Extracts festival / sacred ceremony proclamation details keeping host family primary and ceremony title on milestone line.
 */
export function buildReligiousProclamation(
  s: any,
  data: any,
  defaultEyebrow: string,
  defaultFamily = 'The Host Family',
  defaultCeremony = ''
): HeritageProclamationInfo {
  const base = buildMasterProclamation(s, data, defaultEyebrow);
  const p1 = String(base.p1 || data?.title || defaultFamily || '').trim();
  const p2 = String(base.p2 || (base.p1 ? '' : defaultCeremony) || '').trim();
  return {
    ...base,
    p1,
    p2,
    initial1: s.unicodeInitial(p1, 'R'),
    initial2: '',
    p2IsMilestone: Boolean(p2),
  };
}

/**
 * Extracts engagement proclamation details keeping both partner names paired on the crest line.
 */
export function buildEngagementProclamation(
  s: any,
  data: any,
  defaultEyebrow: string,
  defaultName1 = 'Aarav',
  defaultName2 = 'Meera'
): HeritageProclamationInfo {
  const base = buildMasterProclamation(s, data, defaultEyebrow);
  const p1 = base.p1 || defaultName1;
  const p2 = base.p2 || (base.p1 ? '' : defaultName2);
  return {
    ...base,
    p1,
    p2,
    initial1: s.unicodeInitial(p1, 'A'),
    initial2: p2 ? s.unicodeInitial(p2, 'M') : '',
    p2IsMilestone: false,
  };
}

/**
 * Extracts anniversary proclamation details keeping both partner names paired on the crest line.
 */
export function buildAnniversaryProclamation(
  s: any,
  data: any,
  defaultEyebrow: string,
  defaultName1 = 'Rajesh',
  defaultName2 = 'Sunita'
): HeritageProclamationInfo {
  const base = buildMasterProclamation(s, data, defaultEyebrow);
  const p1 = base.p1 || defaultName1;
  const p2 = base.p2 || (base.p1 ? '' : defaultName2);
  return {
    ...base,
    p1,
    p2,
    initial1: s.unicodeInitial(p1, 'R'),
    initial2: p2 ? s.unicodeInitial(p2, 'S') : '',
    p2IsMilestone: false,
  };
}

