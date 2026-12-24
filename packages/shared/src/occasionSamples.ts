import {
  isLegacyDefaultAudioUrl,
  pickDefaultBackgroundMusic,
} from './backgroundMusic.js';
import {
  MASTER_WEDDING_CUSTOM_FIELDS,
  MASTER_WEDDING_EVENTS,
  MASTER_WEDDING_WISHES,
} from './masterWeddingSample.js';
import {
  BIRTHDAY_INTERACTIVE_SECTIONS,
  INVITATION_SECTION_CONFIG,
  ROYAL_WEDDING_DEFAULT_PRESETS,
  type InvitationSectionKey,
  type RegistryFieldSpec,
  type SectionRegistryConfig,
  type ThemePresetDefinition,
} from './registry.js';

export type OccasionCategoryKey =
  | 'wedding'
  | 'engagement'
  | 'birthday'
  | 'anniversary'
  | 'baby_shower'
  | 'housewarming'
  | 'party'
  | 'religious';

export interface OccasionEventSample {
  name: string;
  subtitle: string;
  quote: string;
  description: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  timeNote: string;
  timezone: string;
  venueName: string;
  venueAddress: string;
  venueCity: string;
  venueAreaPublic: string;
  hideFullAddressUntilRsvp: boolean;
  mapLink: string;
  dressCode: string;
  eventArtwork:
    | 'haldi'
    | 'mehendi'
    | 'sangeet'
    | 'wedding'
    | 'reception'
    | 'custom'
    | 'celebration'
    | 'cake'
    | 'toast'
    | 'pooja'
    | 'dinner'
    | 'party';
  posterImageUrl?: string;
  rsvpRequiredForEvent: boolean;
  showEvent: boolean;
  orderIndex: number;
}

export interface OccasionWishSample {
  id: string;
  name: string;
  relation: string;
  message: string;
  approved: boolean;
}

export interface OccasionSampleDataset {
  customFields: Record<string, any>;
  events: OccasionEventSample[];
  wishes: OccasionWishSample[];
}

export function normalizeOccasionKey(raw?: string | null): OccasionCategoryKey {
  const clean = (raw || 'wedding').toLowerCase().trim().replace(/[-\s]/g, '_');
  const valid: Record<string, OccasionCategoryKey> = {
    wedding: 'wedding',
    weddings: 'wedding',
    engagement: 'engagement',
    engagements: 'engagement',
    ring_ceremony: 'engagement',
    roka: 'engagement',
    sagai: 'engagement',
    birthday: 'birthday',
    birthdays: 'birthday',
    anniversary: 'anniversary',
    anniversaries: 'anniversary',
    baby_shower: 'baby_shower',
    baby_showers: 'baby_shower',
    housewarming: 'housewarming',
    party: 'party',
    parties: 'party',
    parties_events: 'party',
    corporate: 'party',
    corporate_events: 'party',
    other: 'party',
    religious: 'religious',
    festival: 'religious',
    festivals: 'religious',
    festivals_puja: 'religious',
    puja: 'religious',
    pooja: 'religious',
    family_celebration: 'religious',
  };
  return valid[clean] || 'party';
}

function makeUuid(catCode: string, seq: string): string {
  return `aaaaaaaa-${catCode}-4000-8000-00000000${seq.padStart(4, '0')}`;
}

export const ENGAGEMENT_HERO_IMAGES = {
  velvet_ring: '/images/occasions/engagement/velvet-ring-exchange.jpg',
  roka_courtyard: '/images/occasions/engagement/roka-marigold-courtyard.jpg',
  starlight_rooftop: '/images/occasions/engagement/starlight-rooftop-soiree.jpg',
  botanical_garden: '/images/occasions/engagement/botanical-promise-garden.jpg',
  emerald_pearl: '/images/occasions/engagement/emerald-pearl-sagai.jpg',
} as const;

const LEGACY_SHARED_GALLERY_PHOTOS = {
  familyBanquet: '/images/occasions/family-hero.jpg',
  grandGala: '/images/occasions/gala-hero.jpg',
} as const;

export const OCCASION_HERO_IMAGES: Record<OccasionCategoryKey, string> = {
  wedding: '/images/royal-jaipur/hero-couple.jpg',
  engagement: '/images/occasions/engagement-hero.jpg',
  birthday: '/images/occasions/birthday-hero.jpg',
  anniversary: '/images/occasions/anniversary-hero.jpg',
  baby_shower: '/images/occasions/baby-shower-hero.jpg',
  housewarming: '/images/occasions/housewarming-hero.jpg',
  party: '/images/party-templates/midnight-soiree/hero.jpg',
  religious: '/images/religious-templates/divya-mandap/hero.jpg',
};

export const PARTY_HERO_IMAGES = {
  midnight: '/images/party-templates/midnight-soiree/hero.jpg',
  gala: '/images/party-templates/aura-grand-gala/hero.jpg',
  speakeasy: '/images/party-templates/speakeasy-roaring-twenties/hero.jpg',
  summit: '/images/party-templates/tech-summit-future-vision/hero.jpg',
  luau: '/images/party-templates/tropical-sunset-luau/hero.jpg',
  poolside: '/images/party-templates/poolside-sun-drenched-bash/hero.jpg',
  disco: '/images/party-templates/studio54-disco-glam/hero.jpg',
} as const;

export const RELIGIOUS_HERO_IMAGES = {
  mandap: '/images/religious-templates/divya-mandap/hero.jpg',
  ganesh: '/images/religious-templates/shree-ganesh-vandana/hero.jpg',
  kirtan: '/images/religious-templates/waheguru-anand-blessings/hero.jpg',
  communion: '/images/religious-templates/cathedral-grace-communion/hero.jpg',
  noor: '/images/religious-templates/noor-e-mehfil-nikah-eid/hero.jpg',
  diwali: '/images/religious-templates/festive-diwali-family-milan/hero.jpg',
} as const;

export const BIRTHDAY_AGE_HERO_IMAGES = {
  age_1: '/images/occasions/birthday/age-1-safari.jpg',
  age_2_3: '/images/occasions/birthday/age-2-3-toddler.jpg',
  age_3_6: '/images/occasions/birthday/age-3-6-kids.jpg',
  age_8_11: '/images/occasions/birthday/age-8-11-preteen.jpg',
  age_13_17: '/images/occasions/birthday/age-13-17-teen.jpg',
  age_18_29: '/images/occasions/birthday-hero.jpg',
  age_30_55: '/images/occasions/birthday/age-30-55-adult.jpg',
  age_60_plus: '/images/occasions/birthday/age-60-plus-elder.jpg',
  boy_astronaut: '/images/occasions/birthday/little-astronaut-boy.jpg',
  girl_fairy: '/images/occasions/birthday/fairy-petal-baby-girl.jpg',
  boy_superhero: '/images/occasions/birthday/comic-superhero-hq.jpg',
  girl_mermaid: '/images/occasions/birthday/mermaid-lagoon-girls.jpg',
  teen_festival: '/images/occasions/birthday/velvet-festival-pass.jpg',
  women_couture: '/images/occasions/birthday/couture-botanical-women.jpg',
} as const;

export const BABY_SHOWER_HERO_IMAGES = {
  celestial: '/images/baby-shower-templates/celestial-lullaby/hero.jpg',
  woodland: '/images/baby-shower-templates/woodland-fable-shower/hero.jpg',
  royal: '/images/baby-shower-templates/royal-little-prince-princess/hero.jpg',
  sunshine: '/images/baby-shower-templates/sunshine-meadow-shower/hero.jpg',
  boho: '/images/baby-shower-templates/boho-rainbow-miracle/hero.jpg',
} as const;

export const HOUSEWARMING_HERO_IMAGES = {
  hearth: '/images/housewarming-templates/hearth-heritage/hero.jpg',
  scandi: '/images/housewarming-templates/scandi-minimal-haven/hero.jpg',
  jharokha: '/images/housewarming-templates/rajasthani-jharokha-griha/hero.jpg',
  urban: '/images/housewarming-templates/urban-terrace-soiree/hero.jpg',
  coastal: '/images/housewarming-templates/coastal-breeze-home/hero.jpg',
} as const;

const PARTY_EXTRA_PRESETS: Record<string, ThemePresetDefinition> = {
  'sapphire-aura': { id: 'sapphire-aura', label: 'Sapphire Gala & Gold', swatchPrimary: '#081128', swatchAccent: '#E0B96B' },
  'daylight-summit': { id: 'daylight-summit', label: 'Daylight Carrara & Cobalt', swatchPrimary: '#F4F7FC', swatchAccent: '#1D4ED8' },
  'riviera-daylight': { id: 'riviera-daylight', label: 'Sunlit Turquoise & Terracotta', swatchPrimary: '#E8F7F8', swatchAccent: '#E05D44' },
  'tropical-sunset': { id: 'tropical-sunset', label: 'Sunset Coral & Lagoon', swatchPrimary: '#240E14', swatchAccent: '#FB7185' },
};

const RELIGIOUS_EXTRA_PRESETS: Record<string, ThemePresetDefinition> = {
  'sandstone-marigold': { id: 'sandstone-marigold', label: 'Daylight Sandstone & Vermillion', swatchPrimary: '#FBF4E6', swatchAccent: '#8B2318' },
  'cathedral-daylight': { id: 'cathedral-daylight', label: 'Daylight Cathedral Limestone', swatchPrimary: '#F1F5FA', swatchAccent: '#1E3A5F' },
  'diwali-plum-gold': { id: 'diwali-plum-gold', label: 'Deepavali Plum & Diya Gold', swatchPrimary: '#210A2B', swatchAccent: '#F59E0B' },
};

const HOUSEWARMING_EXTRA_PRESETS: Record<string, ThemePresetDefinition> = {
  'urban-skyline': { id: 'urban-skyline', label: 'Obsidian Skyline & Brass', swatchPrimary: '#0B101B', swatchAccent: '#F2C97D' },
};

const BABY_SHOWER_EXTRA_PRESETS: Record<string, ThemePresetDefinition> = {
  'royal-porcelain': { id: 'royal-porcelain', label: 'Porcelain Ivory & Powder Blue', swatchPrimary: '#1E3A5F', swatchAccent: '#C59B43' },
  'boho-terracotta-linen': { id: 'boho-terracotta-linen', label: 'Terracotta Clay & Oatmeal', swatchPrimary: '#9D4E38', swatchAccent: '#E49F73' },
  'woodland-parchment': { id: 'woodland-parchment', label: 'Sage Parchment & Birch', swatchPrimary: '#1E3A2B', swatchAccent: '#C07443' },
  'sunshine-editorial': { id: 'sunshine-editorial', label: 'Buttercup Sun & Daisy White', swatchPrimary: '#EAB308', swatchAccent: '#451A03' },
};

const BIRTHDAY_EXTRA_PRESETS: Record<string, ThemePresetDefinition> = {
  'pastel-carousel': { id: 'pastel-carousel', label: 'Pastel Sky & Carousel', swatchPrimary: '#13293D', swatchAccent: '#7DD3FC' },
  'cosmic-galaxy': { id: 'cosmic-galaxy', label: 'Cosmic Cobalt & Neon', swatchPrimary: '#070E24', swatchAccent: '#22D3EE' },
  'oak-reserve': { id: 'oak-reserve', label: 'Walnut Oak & Amber', swatchPrimary: '#1D110A', swatchAccent: '#E89B3C' },
  'heritage-emerald': { id: 'heritage-emerald', label: 'Sandalwood & Emerald', swatchPrimary: '#0B291E', swatchAccent: '#E5B85B' },
  'midnight-lullaby': { id: 'midnight-lullaby', label: 'Midnight Moon & Teddy', swatchPrimary: '#0F1B33', swatchAccent: '#F8D47C' },
  'ivory-buttercream': { id: 'ivory-buttercream', label: 'Ivory Garden & Rose', swatchPrimary: '#FFF9F5', swatchAccent: '#E07A9A' },
  'comic-pop': { id: 'comic-pop', label: 'Hero Cobalt & Sunburst', swatchPrimary: '#FFFDF4', swatchAccent: '#E11D48' },
  'turquoise-pearl': { id: 'turquoise-pearl', label: 'Crystal Aqua & Pearl', swatchPrimary: '#ECFEFF', swatchAccent: '#0D9488' },
  'holographic-pass': { id: 'holographic-pass', label: 'Backstage Chrome & Violet', swatchPrimary: '#110E1C', swatchAccent: '#F472B6' },
  'alabaster-rose': { id: 'alabaster-rose', label: 'Alabaster & Sage Couture', swatchPrimary: '#FBF7F1', swatchAccent: '#9D4E5A' },
  'royal-express-teal': { id: 'royal-express-teal', label: 'Peacock Teal & Marigold', swatchPrimary: '#0E4D5C', swatchAccent: '#C8A15A' },
  'marigold-royal': { id: 'marigold-royal', label: 'Marigold & Maroon', swatchPrimary: '#7C1A30', swatchAccent: '#D97706' },
  'mela-terracotta': { id: 'mela-terracotta', label: 'Mela Terracotta & Cream', swatchPrimary: '#BD5948', swatchAccent: '#D79E43' },
  'rosewood-ivory': { id: 'rosewood-ivory', label: 'Rosewood Wax & Ivory', swatchPrimary: '#8E2438', swatchAccent: '#C69749' },
};

export const OCCASION_PRESETS: Record<OccasionCategoryKey, ThemePresetDefinition[]> = {
  wedding: ROYAL_WEDDING_DEFAULT_PRESETS,
  engagement: [
    { id: 'garnet-champagne', label: 'Velvet Garnet & Champagne', swatchPrimary: '#3B0B18', swatchAccent: '#F3C78B' },
    { id: 'saffron-sandstone', label: 'Saffron & Sandstone Ivory', swatchPrimary: '#FDF5E8', swatchAccent: '#B91C1C' },
    { id: 'midnight-platinum', label: 'Midnight & Platinum', swatchPrimary: '#090D1F', swatchAccent: '#FDE68A' },
    { id: 'sage-alabaster', label: 'Conservatory Sage & Rose', swatchPrimary: '#FAF8F2', swatchAccent: '#3D6B56' },
    { id: 'emerald-pearl', label: 'Royal Emerald & Pearl', swatchPrimary: '#07241A', swatchAccent: '#E5B85B' },
  ],
  birthday: [
    { id: 'champagne-noir', label: 'Champagne & Obsidian', swatchPrimary: '#1A1328', swatchAccent: '#F5C451' },
    { id: 'cyber-arcade', label: 'Neon Synthwave', swatchPrimary: '#0E0626', swatchAccent: '#F72585' },
    { id: 'fairy-twilight', label: 'Storybook Lilac', swatchPrimary: '#24123D', swatchAccent: '#F472B6' },
    { id: 'safari-sunburst', label: 'Sunburst Terracotta', swatchPrimary: '#2D3A24', swatchAccent: '#E09F3E' },
  ],
  anniversary: [
    { id: 'sterling-navy', label: 'Sterling & Midnight', swatchPrimary: '#1E293B', swatchAccent: '#E2E8F0' },
    { id: 'jubilee-emerald', label: '24K Gold & Emerald', swatchPrimary: '#0F2E24', swatchAccent: '#D4AF37' },
    { id: 'ruby-velvet', label: 'Ruby & Pearl', swatchPrimary: '#581224', swatchAccent: '#F3D2B3' },
    { id: 'boho-terracotta', label: 'Sunset Terracotta', swatchPrimary: '#4A251B', swatchAccent: '#E08E6D' },
  ],
  baby_shower: [
    { id: 'starlight-mist', label: 'Starlight Sky & Cream', swatchPrimary: '#283655', swatchAccent: '#F6D68B' },
    { id: 'woodland-sage', label: 'Woodland Moss', swatchPrimary: '#243B2E', swatchAccent: '#E2B488' },
    { id: 'blush-nursery', label: 'Blush Petal & Pearl', swatchPrimary: '#723D4B', swatchAccent: '#F5C6AA' },
    { id: 'honey-meadow', label: 'Sunshine & Buttercup', swatchPrimary: '#5E4B22', swatchAccent: '#FACC15' },
  ],
  housewarming: [
    { id: 'terracotta-brass', label: 'Sandstone & Kumkum Brass', swatchPrimary: '#FAF2E4', swatchAccent: '#7D1E17' },
    { id: 'nordic-olive', label: 'Nordic Sage & Pale Oak', swatchPrimary: '#EBF0E6', swatchAccent: '#243A2C' },
    { id: 'haveli-saffron', label: 'Royal Indigo & Saffron', swatchPrimary: '#09192B', swatchAccent: '#F59E0B' },
    { id: 'coastal-seaglass', label: 'Coastal Chalk & Seafoam', swatchPrimary: '#EAF6F6', swatchAccent: '#0F4C54' },
  ],
  party: [
    { id: 'ultraviolet-night', label: 'Ultraviolet Rooftop', swatchPrimary: '#170B33', swatchAccent: '#D946EF' },
    { id: 'disco-chrome', label: 'Studio 54 Chrome', swatchPrimary: '#140E24', swatchAccent: '#F43F5E' },
    { id: 'speakeasy-amber', label: '1920s Noir & Gold', swatchPrimary: '#1A1611', swatchAccent: '#D4AF37' },
    { id: 'poolside-aqua', label: 'Turquoise Resort', swatchPrimary: '#083D47', swatchAccent: '#FF7E67' },
  ],
  religious: [
    { id: 'saffron-kumkum', label: 'Sacred Saffron & Gold', swatchPrimary: '#6B1C12', swatchAccent: '#F59E0B' },
    { id: 'darbar-kesari', label: 'Kesari & Royal Navy', swatchPrimary: '#14264C', swatchAccent: '#F79D1E' },
    { id: 'cathedral-sapphire', label: 'Stained Glass Sapphire', swatchPrimary: '#182449', swatchAccent: '#E7C572' },
    { id: 'noor-emerald', label: 'Noor Emerald & Pearl', swatchPrimary: '#0E3B2E', swatchAccent: '#E6C27A' },
  ],
};

export const THEME_PRESET_OVERRIDES: Record<string, ThemePresetDefinition[]> = {
  'golden-milestone': OCCASION_PRESETS.birthday,
  'retro-synth-arcade': OCCASION_PRESETS.birthday.slice().sort((a) => (a.id === 'cyber-arcade' ? -1 : 0)),
  'enchanted-storybook-birthday': OCCASION_PRESETS.birthday.slice().sort((a) => (a.id === 'fairy-twilight' ? -1 : 0)),
  'safari-wild-one': OCCASION_PRESETS.birthday.slice().sort((a) => (a.id === 'safari-sunburst' ? -1 : 0)),
  'toddler-cloud-bounce': [BIRTHDAY_EXTRA_PRESETS['pastel-carousel'], ...OCCASION_PRESETS.birthday.slice(0, 3)],
  'cosmic-quest-kids': [BIRTHDAY_EXTRA_PRESETS['cosmic-galaxy'], ...OCCASION_PRESETS.birthday.slice(0, 3)],
  'vintage-distillery-milestone': [BIRTHDAY_EXTRA_PRESETS['oak-reserve'], ...OCCASION_PRESETS.birthday.slice(0, 3)],
  'emerald-heirloom-jubilee': [BIRTHDAY_EXTRA_PRESETS['heritage-emerald'], ...OCCASION_PRESETS.birthday.slice(0, 3)],
  'little-astronaut-boy': [BIRTHDAY_EXTRA_PRESETS['midnight-lullaby'], BIRTHDAY_EXTRA_PRESETS['cosmic-galaxy'], ...OCCASION_PRESETS.birthday.slice(0, 2)],
  'fairy-petal-baby-girl': [BIRTHDAY_EXTRA_PRESETS['ivory-buttercream'], BIRTHDAY_EXTRA_PRESETS['pastel-carousel'], ...OCCASION_PRESETS.birthday.slice(0, 2)],
  'comic-superhero-hq': [BIRTHDAY_EXTRA_PRESETS['comic-pop'], ...OCCASION_PRESETS.birthday.slice(0, 3)],
  'mermaid-lagoon-girls': [BIRTHDAY_EXTRA_PRESETS['turquoise-pearl'], BIRTHDAY_EXTRA_PRESETS['pastel-carousel'], ...OCCASION_PRESETS.birthday.slice(0, 2)],
  'velvet-festival-pass': [BIRTHDAY_EXTRA_PRESETS['holographic-pass'], ...OCCASION_PRESETS.birthday.slice(0, 3)],
  'couture-botanical-women': [BIRTHDAY_EXTRA_PRESETS['alabaster-rose'], BIRTHDAY_EXTRA_PRESETS['ivory-buttercream'], ...OCCASION_PRESETS.birthday.slice(0, 2)],
  'royal-express-giftbox': [BIRTHDAY_EXTRA_PRESETS['royal-express-teal'], BIRTHDAY_EXTRA_PRESETS['marigold-royal'], BIRTHDAY_EXTRA_PRESETS['ivory-buttercream'], OCCASION_PRESETS.birthday[0]],
  'birthday-mela-carnival': [BIRTHDAY_EXTRA_PRESETS['mela-terracotta'], BIRTHDAY_EXTRA_PRESETS['pastel-carousel'], ...OCCASION_PRESETS.birthday.slice(2, 4)],
  'royal-wax-seal-keepsake': [BIRTHDAY_EXTRA_PRESETS['rosewood-ivory'], BIRTHDAY_EXTRA_PRESETS['alabaster-rose'], BIRTHDAY_EXTRA_PRESETS['ivory-buttercream'], OCCASION_PRESETS.birthday[0]],
  'velvet-ring-exchange': OCCASION_PRESETS.engagement.slice().sort((a) => (a.id === 'garnet-champagne' ? -1 : 0)),
  'roka-marigold-courtyard': OCCASION_PRESETS.engagement.slice().sort((a) => (a.id === 'saffron-sandstone' ? -1 : 0)),
  'starlight-rooftop-soiree': OCCASION_PRESETS.engagement.slice().sort((a) => (a.id === 'midnight-platinum' ? -1 : 0)),
  'botanical-promise-garden': OCCASION_PRESETS.engagement.slice().sort((a) => (a.id === 'sage-alabaster' ? -1 : 0)),
  'emerald-pearl-sagai': OCCASION_PRESETS.engagement.slice().sort((a) => (a.id === 'emerald-pearl' ? -1 : 0)),
  'golden-jubilee-50th': OCCASION_PRESETS.anniversary.slice().sort((a) => (a.id === 'jubilee-emerald' ? -1 : 0)),
  'ruby-romance-40th': OCCASION_PRESETS.anniversary.slice().sort((a) => (a.id === 'ruby-velvet' ? -1 : 0)),
  'boho-sunset-vows': OCCASION_PRESETS.anniversary.slice().sort((a) => (a.id === 'boho-terracotta' ? -1 : 0)),
  'celestial-lullaby': [OCCASION_PRESETS.baby_shower[0], ...Object.values(BABY_SHOWER_EXTRA_PRESETS).slice(0, 3)],
  'woodland-fable-shower': [BABY_SHOWER_EXTRA_PRESETS['woodland-parchment'], ...OCCASION_PRESETS.baby_shower.slice().sort((a) => (a.id === 'woodland-sage' ? -1 : 0))],
  'royal-little-prince-princess': [BABY_SHOWER_EXTRA_PRESETS['royal-porcelain'], ...OCCASION_PRESETS.baby_shower.slice(0, 3)],
  'sunshine-meadow-shower': [BABY_SHOWER_EXTRA_PRESETS['sunshine-editorial'], ...OCCASION_PRESETS.baby_shower.slice().sort((a) => (a.id === 'honey-meadow' ? -1 : 0))],
  'boho-rainbow-miracle': [BABY_SHOWER_EXTRA_PRESETS['boho-terracotta-linen'], ...OCCASION_PRESETS.baby_shower.slice().sort((a) => (a.id === 'blush-nursery' ? -1 : 0))],
  'scandi-minimal-haven': OCCASION_PRESETS.housewarming.slice().sort((a) => (a.id === 'nordic-olive' ? -1 : 0)),
  'rajasthani-jharokha-griha': OCCASION_PRESETS.housewarming.slice().sort((a) => (a.id === 'haveli-saffron' ? -1 : 0)),
  'urban-terrace-soiree': [HOUSEWARMING_EXTRA_PRESETS['urban-skyline'], ...OCCASION_PRESETS.housewarming.slice(0, 3)],
  'coastal-breeze-home': OCCASION_PRESETS.housewarming.slice().sort((a) => (a.id === 'coastal-seaglass' ? -1 : 0)),
  'midnight-soiree': [OCCASION_PRESETS.party[0], PARTY_EXTRA_PRESETS['sapphire-aura'], OCCASION_PRESETS.party[2], OCCASION_PRESETS.party[1]],
  'aura-grand-gala': [PARTY_EXTRA_PRESETS['sapphire-aura'], OCCASION_PRESETS.party[2], OCCASION_PRESETS.party[0], PARTY_EXTRA_PRESETS['daylight-summit']],
  'tech-summit-future-vision': [PARTY_EXTRA_PRESETS['daylight-summit'], PARTY_EXTRA_PRESETS['sapphire-aura'], PARTY_EXTRA_PRESETS['riviera-daylight'], OCCASION_PRESETS.party[0]],
  'studio54-disco-glam': OCCASION_PRESETS.party.slice().sort((a) => (a.id === 'disco-chrome' ? -1 : 0)),
  'speakeasy-roaring-twenties': [OCCASION_PRESETS.party[2], PARTY_EXTRA_PRESETS['sapphire-aura'], OCCASION_PRESETS.party[0], OCCASION_PRESETS.party[1]],
  'poolside-sun-drenched-bash': [PARTY_EXTRA_PRESETS['riviera-daylight'], PARTY_EXTRA_PRESETS['tropical-sunset'], OCCASION_PRESETS.party[3], OCCASION_PRESETS.party[0]],
  'tropical-sunset-luau': [PARTY_EXTRA_PRESETS['tropical-sunset'], PARTY_EXTRA_PRESETS['riviera-daylight'], OCCASION_PRESETS.party[3], OCCASION_PRESETS.party[0]],
  'divya-mandap': [RELIGIOUS_EXTRA_PRESETS['sandstone-marigold'], ...OCCASION_PRESETS.religious.slice(0, 3)],
  'waheguru-anand-blessings': OCCASION_PRESETS.religious.slice().sort((a) => (a.id === 'darbar-kesari' ? -1 : 0)),
  'cathedral-grace-communion': [RELIGIOUS_EXTRA_PRESETS['cathedral-daylight'], OCCASION_PRESETS.religious[2], OCCASION_PRESETS.religious[1], OCCASION_PRESETS.religious[3]],
  'noor-e-mehfil-nikah-eid': OCCASION_PRESETS.religious.slice().sort((a) => (a.id === 'noor-emerald' ? -1 : 0)),
  'festive-diwali-family-milan': [RELIGIOUS_EXTRA_PRESETS['diwali-plum-gold'], RELIGIOUS_EXTRA_PRESETS['sandstone-marigold'], OCCASION_PRESETS.religious[0], OCCASION_PRESETS.religious[1]],
};

export function getOccasionThemePresets(
  occasionType?: string | null,
  themeSlug?: string | null
): ThemePresetDefinition[] {
  const cleanSlug = (themeSlug || '').toLowerCase().trim();
  if (cleanSlug && THEME_PRESET_OVERRIDES[cleanSlug]) {
    return THEME_PRESET_OVERRIDES[cleanSlug];
  }
  const key = normalizeOccasionKey(occasionType);
  return OCCASION_PRESETS[key] || ROYAL_WEDDING_DEFAULT_PRESETS;
}

const BASE_VISIBLE_SECTIONS = {
  COUNTDOWN: true,
  COUPLE_INTRO: true,
  FAMILY_BLESSINGS: true,
  LOVE_STORY: true,
  EVENTS_TIMELINE: true,
  GALLERY: true,
  VIDEO_GALLERY: true,
  RSVP_FORM: true,
  GUEST_INFO: true,
  HOSPITALITY_CONTACT: true,
  GUESTBOOK_WISHES: true,
};

const BIRTHDAY_VISIBLE_SECTIONS = {
  ...BASE_VISIBLE_SECTIONS,
  BIRTHDAY_CAKE: true,
  DRESS_CODE: true,
  COUPLE_INTRO: false,
  FAMILY_BLESSINGS: false,
  GUEST_INFO: false,
};

const OCCASION_BASE_SAMPLES: Record<Exclude<OccasionCategoryKey, 'wedding'>, OccasionSampleDataset> = {
  birthday: {
    customFields: {
      visible_sections: BIRTHDAY_VISIBLE_SECTIONS,
      settings: {
        language: 'en' as const,
        timezone: 'Asia/Kolkata',
        theme_color: 'champagne-noir',
        music_title: 'Champagne Sax & Celebratory Suite',
        music_url: '',
        music_autoplay: true,
        share_image: OCCASION_HERO_IMAGES.birthday,
        share_description: "You're invited to celebrate Aryan's 25th Golden Soirée under the skyline stars.",
      },
      hero: {
        blessing_line: 'GOLDEN SOIRÉE • AGES 18–29',
        intro_line: 'Put on your sparkles & raise a glass with us for',
        partner1_name: 'Aryan Malhotra',
        partner2_name: 'Turning 25',
        partner1_full_name: 'Aryan Malhotra',
        partner2_full_name: 'Quarter-Century • Rooftop Edition',
        tagline: 'Young, fearless dreams, loud laughs & unforgettable midnight toasts',
        invite_line: 'Join friends and family for craft cocktails, candlelit toasts, birthday cake & rooftop dancing until late.',
        wedding_date: '2027-04-18',
        wedding_city: 'South Mumbai',
        hero_photo: OCCASION_HERO_IMAGES.birthday,
        hashtag: '#AryanTurns25',
      },
      countdown: {
        countdown_target: '2027-04-18T19:30',
        countdown_label: 'Countdown to Cake & Champagne Toast',
        after_event_message: 'Thank you for making this milestone birthday utterly unforgettable!',
      },
      cake: {
        cake_heading: 'Make a Wish',
        cake_subheading: 'Tap a flame or blow out the candles',
        candle_count: 5,
      },
      dress_code: {
        section_title: 'Dress Code & Color Palette',
        dress_code_label: 'Cocktail Chic with a Touch of Gold',
        attire_summary:
          'Arrive in obsidian black, champagne silk, espresso tailoring, or metallic gold accents ready for rooftop toasts.',
        style_tip: 'Smart cocktail shoes recommended for terrace lounge & late dancing.',
        swatches: [
          { name: 'Midnight Jacket & Silk Shirt', hex: '#14111D', tagline: 'Boys & Men', note: 'Tailored black or espresso blazer, crisp open-collar shirt & loafers.' },
          { name: 'Champagne Satin & Gold Glow', hex: '#E8C56E', tagline: 'Girls & Women', note: 'Champagne satin dress or cocktail suit with metallic gold accents.' },
        ],
      },
      welcome: {
        welcome_title: 'An Evening Worth Raising a Glass To',
        welcome_message:
          'Turning thirty feels sweeter when the people who shaped every chapter are in the same room.\n\nCome hungry for truffle canapés, live jazz transitioning to vinyl dance hits, and a midnight sparkler toast overlooking the Arabian Sea.',
        closing_note: 'Come with your brightest energy — Aryan & Hosts',
      },
      family: {
        family_section_title: 'Hosted By & Inner Circle',
        side1_heading: 'Hosted With Love By',
        side2_heading: 'Party Squad & Toasters',
        compliments_heading: 'Cheers & Best Wishes From',
        hosted_by: 'Hosted by The Malhotra Family & Friends',
        request_line: 'Together with our closest friends and cousins, we cannot wait to welcome you at the rooftop.',
        partner1_family_name: 'Vikram & Anjali Malhotra',
        partner1_family_city: 'Marine Drive, Mumbai',
        partner1_mother_name: 'Anjali Malhotra',
        partner1_father_name: 'Vikram Malhotra',
        partner2_family_name: 'Club 30 Inner Circle',
        partner2_family_city: 'Bandra & Colaba',
        partner2_mother_name: 'Rhea Kapoor (Chief Planner)',
        partner2_father_name: 'Kabir Khanna (Emcee & Toastmaster)',
        with_best_compliments_from: [
          'The Malhotra Parents & Siblings',
          'College Crew from St. Xavier’s',
          'Sunday Cricket & Coffee Club',
        ],
        family_members: [
          {
            id: makeUuid('1001', '01'),
            side: 'Host',
            relation: 'Party Planner & Sister',
            name: 'Naina Malhotra',
            photo: OCCASION_HERO_IMAGES.birthday,
          },
          {
            id: makeUuid('1001', '02'),
            side: 'Squad',
            relation: 'Toastmaster & Best Friend',
            name: 'Kabir Khanna',
            photo: OCCASION_HERO_IMAGES.party,
          },
        ],
      },
      story: {
        story_title: 'Three Decades in Highlights',
        story_text:
          'From backyard cricket matches in Mumbai to launching a studio, trekking through Spiti, and adopting our golden retriever Leo — these past ten years flew by in good company.\n\nBefore kicking off the next decade, let’s pause to celebrate every laugh and late-night memory together.',
        milestones_heading: 'Milestone Chapters',
        milestones: [
          {
            id: makeUuid('1001', '11'),
            label: 'First Backyard Concert',
            date: 'Age 12',
            description: 'Borrowed my cousin’s acoustic guitar and played two chords all summer.',
            photo: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet,
          },
          {
            id: makeUuid('1001', '12'),
            label: 'Midnight Ladakhi Roadtrip',
            date: 'Age 24',
            description: 'Five friends, one old SUV, and the clearest Milky Way sky imaginable.',
            photo: OCCASION_HERO_IMAGES.party,
          },
          {
            id: makeUuid('1001', '13'),
            label: 'Entering Chapter 30',
            date: 'April 2027',
            description: 'Bringing everyone together under one golden candlelit roof.',
            photo: OCCASION_HERO_IMAGES.birthday,
          },
        ],
      },
      events_section: {
        events_title: 'Party Program & Schedule',
        events_subtitle: 'Cocktails at dusk, sparkler cake cutting & rooftop after-party',
      },
      gallery: {
        gallery_title: 'Flashback Moments',
        gallery_subtitle: 'Snapshots from unforgettable travels & birthdays past',
        albums: [
          {
            id: makeUuid('1001', '21'),
            album_name: 'Golden Flashbacks',
            caption: 'Candid moments across the decades',
            cover_photo: OCCASION_HERO_IMAGES.birthday,
            photos: [
              { id: makeUuid('1001', '31'), image: OCCASION_HERO_IMAGES.birthday, caption: 'Sparkler cake inspiration for the big 30' },
              { id: makeUuid('1001', '32'), image: OCCASION_HERO_IMAGES.party, caption: 'Rooftop cocktails with the crew' },
            ],
          },
          {
            id: makeUuid('1001', '22'),
            album_name: 'Travel & Friends',
            caption: 'Warm evenings and late laughs',
            cover_photo: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet,
            photos: [
              { id: makeUuid('1001', '33'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Family dinner table under lantern light' },
              { id: makeUuid('1001', '34'), image: LEGACY_SHARED_GALLERY_PHOTOS.grandGala, caption: 'Black-tie celebration moments' },
            ],
          },
        ],
        photos: [
          { id: makeUuid('1001', '31'), image: OCCASION_HERO_IMAGES.birthday, caption: 'Sparkler cake inspiration', album: 'Golden Flashbacks' },
          { id: makeUuid('1001', '32'), image: OCCASION_HERO_IMAGES.party, caption: 'Rooftop cocktails with the crew', album: 'Golden Flashbacks' },
          { id: makeUuid('1001', '33'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Dinner table warmth', album: 'Travel & Friends' },
        ],
      },
      video: {
        video_section_title: 'Birthday Teaser & Highlights',
        video_subtitle: 'Hit play on the highlight reel or watch our favorite throwbacks',
        videos: [
          {
            id: makeUuid('1001', '41'),
            video_title: 'Chapter 30 — Highlight Reel',
            video_category: 'Birthday Teaser',
            video_source: 'link',
            video_url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
            thumbnail: OCCASION_HERO_IMAGES.birthday,
            video_caption: 'A celebratory teaser leading into our big evening.',
          },
        ],
      },
      rsvp: {
        rsvp_title: 'Confirm Your Party Spot',
        rsvp_intro: 'Please let us know if you will be able to celebrate with us.',
        rsvp_deadline: '2027-04-05',
        ask_guest_count: false,
        ask_meal_preference: false,
        meal_options: [],
        ask_accommodation: false,
        ask_message_to_couple: false,
        custom_question: '',
        confirmation_message: 'See you on the dance floor! Your digital party pass is locked in.',
      },
      guest_info: {
        guest_info_title: 'Party Guide & Tips',
        guest_info_subtitle: 'Everything to make your evening effortless',
        info_blocks: [
          {
            id: makeUuid('1001', '51'),
            type: 'dress',
            title: 'Dress Code Inspiration',
            body: 'Cocktail Chic with a touch of gold, obsidian, or jewel tones — comfortable shoes encouraged for dancing!',
          },
          {
            id: makeUuid('1001', '52'),
            type: 'parking',
            title: 'Complimentary Valet',
            body: 'Valet drop-off is right outside the West Lobby elevators starting at 7:00 PM.',
          },
          {
            id: makeUuid('1001', '53'),
            type: 'gifts',
            title: 'Your Presence Is the Gift',
            body: 'No boxed gifts needed — bring a favorite photo, story, or a toast card for the memory jar.',
          },
        ],
      },
      contact: {
        contact_title: 'Host & Planner Desk',
        contacts: [
          { id: makeUuid('1001', '61'), label: 'Host Contact', name: 'Naina Malhotra', phone: '+91 98200 11223', whatsapp: '+91 98200 11223', email: 'celebrate@invitehub.example' },
          { id: makeUuid('1001', '62'), label: 'Venue Concierge', name: 'Skyline Lounge Desk', phone: '+91 22 4000 3030', whatsapp: '', email: '' },
        ],
      },
      guestbook: {
        guestbook_title: 'Birthday Wishes Wall',
        guestbook_subtitle: 'Drop a favorite memory or birthday blessing before the candles are lit',
        allow_guest_wishes: true,
        require_approval: false,
      },
      footer: {
        footer_names: 'Aryan • Turning 30',
        footer_message: 'Made with sparklers & joy • See you at the toast',
        show_platform_branding: true,
      },
    },
    events: [
      {
        name: 'Golden Hour Mixology & Canapés',
        subtitle: 'Sunset Cocktails & Live Jazz Sax',
        quote: 'Warm evening breeze and signature smoked-gold elixirs',
        description: 'Arrive early for coastal views, Polaroid memory booths, and live saxophone.',
        eventDate: '2027-04-18',
        startTime: '19:30',
        endTime: '21:00',
        timeNote: 'Doors open at 7:15 PM',
        timezone: 'Asia/Kolkata',
        venueName: 'The Skyview Observatory Terrace',
        venueAddress: 'Level 42, Horizon Tower, Marine Drive, Mumbai 400020',
        venueCity: 'Mumbai',
        venueAreaPublic: 'Marine Drive, South Mumbai',
        hideFullAddressUntilRsvp: false,
        mapLink: 'https://maps.google.com/?q=Marine+Drive+Mumbai',
        dressCode: 'Cocktail Chic / Touch of Gold',
        eventArtwork: 'toast',
        posterImageUrl: OCCASION_HERO_IMAGES.party,
        rsvpRequiredForEvent: true,
        showEvent: true,
        orderIndex: 0,
      },
      {
        name: 'Sparkler Cake Cutting & Milestone Toast',
        subtitle: 'Chapter 30 Candle Wish & Speeches',
        quote: 'Make a wish under indoor cold sparklers and champagne cascades',
        description: 'Family and close friends share short 60-second toasts before the artisan dark-chocolate & gold-leaf cake.',
        eventDate: '2027-04-18',
        startTime: '21:15',
        endTime: '22:15',
        timeNote: 'Main countdown wish at 9:30 PM',
        timezone: 'Asia/Kolkata',
        venueName: 'The Celestial Lounge',
        venueAddress: 'Level 42, Horizon Tower, Marine Drive, Mumbai 400020',
        venueCity: 'Mumbai',
        venueAreaPublic: 'Marine Drive, South Mumbai',
        hideFullAddressUntilRsvp: false,
        mapLink: 'https://maps.google.com/?q=Marine+Drive+Mumbai',
        dressCode: 'Festive Evening Glam',
        eventArtwork: 'cake',
        posterImageUrl: OCCASION_HERO_IMAGES.birthday,
        rsvpRequiredForEvent: true,
        showEvent: true,
        orderIndex: 1,
      },
    ],
    wishes: [
      {
        id: makeUuid('1001', '71'),
        name: 'Rohan & Tara Kapoor',
        relation: 'Best Friends since College',
        message: 'Happy 30th Aryan! Counting down to the rooftop toast — already picked our throwback track!',
        approved: true,
      },
      {
        id: makeUuid('1001', '72'),
        name: 'Vikram & Anjali Malhotra',
        relation: 'Proud Parents',
        message: 'Watching you grow into the kindest, most driven person has been our greatest joy.',
        approved: true,
      },
    ],
  },

  anniversary: {
    customFields: {
      visible_sections: BASE_VISIBLE_SECTIONS,
      settings: {
        language: 'en' as const,
        timezone: 'Asia/Kolkata',
        theme_color: 'sterling-navy',
        music_title: 'Moonlight Violin & Waltz Sonata',
        music_url: '',
        music_autoplay: true,
        share_image: OCCASION_HERO_IMAGES.anniversary,
        share_description: 'Celebrating 25 radiant years of Rajesh & Sunita — Vow Renewal & Silver Jubilee Banquet.',
      },
      hero: {
        blessing_line: 'SILVER JUBILEE • 25 YEARS OF DEVOTION',
        intro_line: 'With gratitude for every shared season, join us to celebrate',
        partner1_name: 'Rajesh',
        partner2_name: 'Sunita',
        partner1_full_name: 'Rajesh Sharma',
        partner2_full_name: 'Sunita Sharma',
        tagline: 'Twenty-five golden seasons, one timeless love story still unfolding',
        invite_line: 'Our children and families warmly invite you to an intimate candlelit vow renewal and Silver Jubilee celebration banquet.',
        wedding_date: '2027-09-20',
        wedding_city: 'Udaipur, Rajasthan',
        hero_photo: OCCASION_HERO_IMAGES.anniversary,
        hashtag: '#25YearsOfRajeshSunita',
      },
      countdown: {
        countdown_target: '2027-09-20T18:30',
        countdown_label: 'Countdown to the Silver Vow Renewal',
        after_event_message: 'Thank you for walking alongside us through twenty-five cherished years!',
      },
      welcome: {
        welcome_title: 'A Quarter Century of Shared Dreams',
        welcome_message:
          'Twenty-five years ago we made a quiet promise in front of the people we loved most.\n\nThrough milestones big and small, your friendship and family warmth anchored our home. Come raise a silver-rimmed glass with us under the lantern-lit courtyard.',
        closing_note: 'With eternal affection — Rajesh, Sunita, Rohan & Priya',
      },
      family: {
        family_section_title: 'Hosted By Our Family',
        side1_heading: 'Our Proud Children',
        side2_heading: 'Extended Family & Elders',
        compliments_heading: 'Blessings From Both Families',
        hosted_by: 'Lovingly hosted by Rohan, Priya & The Sharma Family',
        request_line: 'From grandchildren to lifelong college friends — every generation completes this celebration.',
        partner1_family_name: 'Rohan & Priya Sharma',
        partner1_family_city: 'Mumbai & Bengaluru',
        partner1_mother_name: 'Priya Sharma (Daughter & Planner)',
        partner1_father_name: 'Rohan Sharma (Son & Emcee)',
        partner2_family_name: 'The Elders & Siblings Circle',
        partner2_family_city: 'New Delhi & Jaipur',
        partner2_mother_name: 'Smt. Kamla Sharma',
        partner2_father_name: 'Shri Harbans Lal Verma',
        with_best_compliments_from: [
          'The Verma & Sharma Families',
          'Neighbors & Friends of 25 Years',
        ],
        family_members: [
          {
            id: makeUuid('1002', '01'),
            side: 'Children',
            relation: 'Daughter & Event Host',
            name: 'Priya Sharma',
            photo: OCCASION_HERO_IMAGES.anniversary,
          },
          {
            id: makeUuid('1002', '02'),
            side: 'Children',
            relation: 'Son & Film Curator',
            name: 'Rohan Sharma',
            photo: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet,
          },
        ],
      },
      story: {
        story_title: 'Years Together & Photo Gallery',
        story_text:
          'From a rainy November wedding in Delhi to raising two wonderful children, Sunday morning filter coffee rituals, and silver-haired walks by Lake Pichola — every year has taught us deeper kindness.',
        milestones_heading: 'Our Silver Timeline',
        milestones: [
          {
            id: makeUuid('1002', '11'),
            label: 'Where Forever Began',
            date: 'September 2002',
            description: 'Exchanged wedding garlands under monsoon clouds with three hundred smiling guests.',
            photo: OCCASION_HERO_IMAGES.anniversary,
          },
          {
            id: makeUuid('1002', '12'),
            label: 'Our First Home Together',
            date: 'May 2009',
            description: 'Painted our living room walls at midnight while our kids drew stars on cardboard boxes.',
            photo: OCCASION_HERO_IMAGES.housewarming,
          },
          {
            id: makeUuid('1002', '13'),
            label: 'Quarter-Century Jubilee',
            date: 'September 2027',
            description: 'Renewing our promises surrounded by everyone who believed in our journey.',
            photo: LEGACY_SHARED_GALLERY_PHOTOS.grandGala,
          },
        ],
      },
      events_section: {
        events_title: 'Events',
        events_subtitle: 'A sunset vow renewal ceremony followed by dinner & family tributes',
      },
      gallery: {
        gallery_title: 'Albums Across 25 Years',
        gallery_subtitle: 'Archival frames, travel memories & family milestones',
        albums: [
          {
            id: makeUuid('1002', '21'),
            album_name: 'Candlelit Reflections',
            caption: 'Golden evenings & celebration highlights',
            cover_photo: OCCASION_HERO_IMAGES.anniversary,
            photos: [
              { id: makeUuid('1002', '31'), image: OCCASION_HERO_IMAGES.anniversary, caption: 'Lanterns by the anniversary table' },
              { id: makeUuid('1002', '32'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Sunday courtyard gatherings' },
            ],
          },
        ],
        photos: [
          { id: makeUuid('1002', '31'), image: OCCASION_HERO_IMAGES.anniversary, caption: 'Lanterns by the anniversary table', album: 'Candlelit Reflections' },
          { id: makeUuid('1002', '32'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Sunday courtyard gatherings', album: 'Candlelit Reflections' },
        ],
      },
      video: {
        video_section_title: '25-Year Retrospective Film',
        video_subtitle: 'A heartfelt tribute reel assembled by family',
        videos: [
          {
            id: makeUuid('1002', '41'),
            video_title: '25 Years of Rajesh & Sunita',
            video_category: 'Jubilee Tribute',
            video_source: 'link',
            video_url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
            thumbnail: OCCASION_HERO_IMAGES.anniversary,
            video_caption: 'A visual anthology of twenty-five unforgettable years.',
          },
        ],
      },
      rsvp: {
        rsvp_title: 'Celebrate With Us',
        rsvp_intro: 'Please let us know if you will be able to celebrate with us.',
        rsvp_deadline: '2027-09-01',
        ask_guest_count: false,
        ask_meal_preference: false,
        meal_options: ['Pure Vegetarian', 'Non-Vegetarian', 'Jain', 'Kids Plate'],
        ask_accommodation: false,
        ask_message_to_couple: false,
        custom_question: '',
        confirmation_message: 'With warmest gratitude — your RSVP has been recorded.',
      },
      guest_info: {
        guest_info_title: 'Hospitality & Dress Note',
        guest_info_subtitle: 'Travel, wardrobe & stay arrangements',
        info_blocks: [
          {
            id: makeUuid('1002', '51'),
            type: 'dress',
            title: 'Evening Wardrobe',
            body: 'Silver, charcoal, champagne pastels, or heirloom silk sarees & bandhgalas.',
          },
          {
            id: makeUuid('1002', '52'),
            type: 'stay',
            title: 'Palace Wing Suites',
            body: 'Preferred family suite rates are held under “Sharma 25th Jubilee”.',
          },
        ],
      },
      contact: {
        contact_title: 'Children & Host Concierge',
        contacts: [
          { id: makeUuid('1002', '61'), label: 'Host Planner', name: 'Priya Sharma', phone: '+91 98111 22334', whatsapp: '+91 98111 22334', email: '' },
          { id: makeUuid('1002', '62'), label: 'Hospitality', name: 'Rohan Sharma', phone: '+91 98111 55667', whatsapp: '+91 98111 55667', email: '' },
        ],
      },
      guestbook: {
        guestbook_title: 'Anniversary Wishes',
        guestbook_subtitle: 'Share your blessings and favorite memories of the couple',
        allow_guest_wishes: true,
        require_approval: false,
      },
      footer: {
        footer_names: 'Rajesh & Sunita • 25 Years',
        footer_message: 'Forever young at heart • Silver Jubilee 2027',
        show_platform_branding: true,
      },
    },
    events: [
      {
        name: 'Moonlit Vow Renewal & Ring Exchange',
        subtitle: 'Intimate Lakeside Ceremony Under Fairylights',
        quote: 'Reaffirming twenty-five years of promise and tenderness',
        description: 'Live string quartet welcomes guests as children escort Rajesh & Sunita down the petal aisle.',
        eventDate: '2027-09-20',
        startTime: '18:00',
        endTime: '19:30',
        timeNote: 'Welcome tea served at 5:30 PM',
        timezone: 'Asia/Kolkata',
        venueName: 'The Silver Pavilion Terrace',
        venueAddress: 'Heritage Lakefront Hotel, Fateh Sagar, Udaipur 313001',
        venueCity: 'Udaipur',
        venueAreaPublic: 'Fateh Sagar Promenade, Udaipur',
        hideFullAddressUntilRsvp: false,
        mapLink: 'https://maps.google.com/?q=Fateh+Sagar+Udaipur',
        dressCode: 'Silver & Ivory Evening Attire',
        eventArtwork: 'celebration',
        posterImageUrl: OCCASION_HERO_IMAGES.anniversary,
        rsvpRequiredForEvent: true,
        showEvent: true,
        orderIndex: 0,
      },
      {
        name: 'Silver Jubilee Toast & Sit-Down Gala Dinner',
        subtitle: 'Tribute Film, Family Speeches & Ballroom Waltz',
        quote: 'Raising a sparkling flute to the next twenty-five golden years',
        description: 'Curated five-course heritage banquet accompanied by family stories and romantic waltzes.',
        eventDate: '2027-09-20',
        startTime: '20:00',
        endTime: '23:30',
        timeNote: 'Champagne toast at 8:30 PM',
        timezone: 'Asia/Kolkata',
        venueName: 'Crystal Courtyard Ballroom',
        venueAddress: 'Heritage Lakefront Hotel, Fateh Sagar, Udaipur 313001',
        venueCity: 'Udaipur',
        venueAreaPublic: 'Fateh Sagar Promenade, Udaipur',
        hideFullAddressUntilRsvp: false,
        mapLink: 'https://maps.google.com/?q=Fateh+Sagar+Udaipur',
        dressCode: 'Formal Evening / Sterling Accents',
        eventArtwork: 'dinner',
        posterImageUrl: LEGACY_SHARED_GALLERY_PHOTOS.grandGala,
        rsvpRequiredForEvent: true,
        showEvent: true,
        orderIndex: 1,
      },
    ],
    wishes: [
      {
        id: makeUuid('1002', '71'),
        name: 'Dr. Anand & Meenakshi Verma',
        relation: 'Siblings',
        message: 'Twenty-five years of kindness, warmth, and setting the gold standard for marriage. Congratulations!',
        approved: true,
      },
    ],
  },

  baby_shower: {
    customFields: {
      visible_sections: BASE_VISIBLE_SECTIONS,
      settings: {
        language: 'en' as const,
        timezone: 'Asia/Kolkata',
        theme_color: 'starlight-mist',
        music_title: 'Celestial Musicbox Lullaby',
        music_url: '',
        music_autoplay: true,
        share_image: BABY_SHOWER_HERO_IMAGES.celestial,
        share_description: 'A sweet little miracle is on the way! Join Aarav & Priya for a Celestial Baby Shower.',
      },
      hero: {
        blessing_line: 'OVER THE MOON • A SWEET MIRACLE ARRIVES SOON',
        intro_line: 'With hearts overflowing with wonder, come shower love upon',
        partner1_name: 'Priya',
        partner2_name: 'Aarav',
        partner1_full_name: 'Priya & Aarav Verma',
        partner2_full_name: 'Welcoming Baby Verma • Autumn 2027',
        tagline: 'Tiny toes, starlit dreams, and a lifetime of cuddles waiting to begin',
        invite_line: 'Join us for a sunlit conservatory afternoon of high tea, storybook wishes, warm laughter, and blessings before our little star arrives.',
        wedding_date: '2027-05-18',
        wedding_city: 'Bengaluru',
        hero_photo: BABY_SHOWER_HERO_IMAGES.celestial,
        hashtag: '#LittleStarVerma',
      },
      countdown: {
        countdown_target: '2027-05-18T15:30',
        countdown_label: 'Counting Down to High Tea & Blessings',
        after_event_message: 'Thank you for wrapping our little miracle in so much love and prayer!',
      },
      welcome: {
        welcome_title: 'Hello, Sweetest Chapter',
        welcome_message:
          'Before tiny footsteps echo through our hallways, we want to gather our dearest village of aunts, uncles, grandparents, and friends.\n\nCome enjoy pastel macaroons, light acoustic lullabies, predictions for Baby’s birthday, and heartfelt notes for Baby’s keepsake time capsule.',
        closing_note: 'Full of wonder & gratitude — Priya & Aarav',
      },
      family: {
        family_section_title: 'Grandparents & Shower Hosts',
        side1_heading: 'Host Circle & Godparents',
        side2_heading: 'Overjoyed Grandparents',
        compliments_heading: 'Wrapped In Warm Wishes By',
        hosted_by: 'Hosted with love by Aunties & Grandparents-to-be',
        request_line: 'It takes a village full of love to raise a child — and we are blessed with the very best.',
        partner1_family_name: 'Neha & Kriti (Showrunners)',
        partner1_family_city: 'Indiranagar, Bengaluru',
        partner1_mother_name: 'Neha Rao (Maternal Aunt)',
        partner1_father_name: 'Dev Verma (Paternal Uncle)',
        partner2_family_name: 'Soon-to-Be Dada, Dadi, Nana & Nani',
        partner2_family_city: 'Bengaluru & Pune',
        partner2_mother_name: 'Smt. Rekha Verma & Smt. Lata Kulkarni',
        partner2_father_name: 'Shri Suresh Verma & Shri Arvind Kulkarni',
        with_best_compliments_from: [
          'Cousins Waiting to Play',
          'Mama’s Mommy Group & Friends',
        ],
        family_members: [
          {
            id: makeUuid('1003', '01'),
            side: 'Host',
            relation: 'Aunt-to-be & Decorator',
            name: 'Neha Rao',
            photo: OCCASION_HERO_IMAGES.baby_shower,
          },
          {
            id: makeUuid('1003', '02'),
            side: 'Elders',
            relation: 'Overjoyed Grandmother-to-be',
            name: 'Smt. Lata Kulkarni',
            photo: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet,
          },
        ],
      },
      story: {
        story_title: 'Bump to Cradle & Photo Gallery',
        story_text:
          'Painting clouds across the nursery ceiling, folding thumb-sized socks, and hearing that very first heartbeat turned our whole world softer and brighter.\n\nWe cannot wait to introduce our little star to all of you.',
        milestones_heading: 'Bump to Cradle Moments',
        milestones: [
          {
            id: makeUuid('1003', '11'),
            label: 'Two Pink Lines of Pure Magic',
            date: 'December 2026',
            description: 'Tears, happy hugs, and a quiet morning coffee soaking in the sweetest news.',
            photo: OCCASION_HERO_IMAGES.baby_shower,
          },
          {
            id: makeUuid('1003', '12'),
            label: 'Building the Storybook Nursery',
            date: 'March 2027',
            description: 'Assembling the heirloom wooden cradle and hanging felt stars above.',
            photo: OCCASION_HERO_IMAGES.housewarming,
          },
        ],
      },
      events_section: {
        events_title: 'Shower Program & Activities',
        events_subtitle: 'Garden high tea, Godh Bharai blessings & storybook keepsake table',
      },
      gallery: {
        gallery_title: 'Pre-Arrival Keepsakes',
        gallery_subtitle: 'Maternity portraits & nursery details',
        albums: [
          {
            id: makeUuid('1003', '21'),
            album_name: 'Bump to Cradle & Nursery',
            caption: 'Dreamy pre-arrival keepsakes & portraits ahead of baby’s debut',
            cover_photo: BABY_SHOWER_HERO_IMAGES.celestial,
            photos: [
              { id: makeUuid('1003', '31'), image: BABY_SHOWER_HERO_IMAGES.celestial, caption: 'Moonlit crescent cradle ready for our little star' },
              { id: makeUuid('1003', '32'), image: OCCASION_HERO_IMAGES.baby_shower, caption: 'Sunlit conservatory high-tea setting' },
              { id: makeUuid('1003', '33'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Family blessings & storybook corner' },
            ],
          },
        ],
        photos: [
          { id: makeUuid('1003', '31'), image: BABY_SHOWER_HERO_IMAGES.celestial, caption: 'Moonlit crescent cradle ready for our little star', album: 'Bump to Cradle & Nursery' },
          { id: makeUuid('1003', '32'), image: OCCASION_HERO_IMAGES.baby_shower, caption: 'Sunlit conservatory setting', album: 'Bump to Cradle & Nursery' },
          { id: makeUuid('1003', '33'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Family blessings & storybook corner', album: 'Bump to Cradle & Nursery' },
        ],
      },
      video: {
        video_section_title: 'Nursery Peek & Invite Film',
        video_subtitle: 'A gentle message from the parents-to-be',
        videos: [
          {
            id: makeUuid('1003', '41'),
            video_title: 'Counting Stars Until You Arrive',
            video_category: 'Storybook Film',
            video_source: 'link',
            video_url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
            thumbnail: OCCASION_HERO_IMAGES.baby_shower,
            video_caption: 'A warm peek into the nursery preparations.',
          },
        ],
      },
      rsvp: {
        rsvp_title: 'Join Our Baby Shower',
        rsvp_intro: 'Please let us know if you will be able to celebrate our baby on the way.',
        rsvp_deadline: '2027-05-05',
        ask_guest_count: false,
        ask_meal_preference: false,
        meal_options: ['Vegetarian High Tea', 'Gluten-Free / Vegan', 'Non-Vegetarian Savory'],
        ask_accommodation: false,
        ask_message_to_couple: false,
        custom_question: '',
        confirmation_message: 'Wrapped in gratitude — your RSVP has been recorded!',
      },
      guest_info: {
        guest_info_title: 'Wishing Well & Notes',
        guest_info_subtitle: 'Attire, books & registry guidelines',
        info_blocks: [
          {
            id: makeUuid('1003', '51'),
            type: 'gifts',
            title: 'Bring a Book Instead of a Card',
            body: 'We are building Baby’s first library! Please sign your favorite childhood storybook inside the cover.',
          },
          {
            id: makeUuid('1003', '52'),
            type: 'dress',
            title: 'Daytime Garden Pastels',
            body: 'Buttercream, dusty sage, soft lilac, sky blue, or breathable ivory florals.',
          },
        ],
      },
      contact: {
        contact_title: 'Shower Host Contacts',
        contacts: [
          { id: makeUuid('1003', '61'), label: 'Hostess', name: 'Neha Rao', phone: '+91 99000 11223', whatsapp: '+91 99000 11223', email: '' },
        ],
      },
      guestbook: {
        guestbook_title: 'Blessings for Baby & Parents',
        guestbook_subtitle: 'Leave a gentle wish or prediction for our little miracle',
        allow_guest_wishes: true,
        require_approval: false,
      },
      footer: {
        footer_names: 'Priya & Aarav • Baby Verma 2027',
        footer_message: 'Over the moon and counting stars',
        show_platform_branding: true,
      },
    },
    events: [
      {
        name: 'Welcome Mocktails & Wish-Book Station',
        subtitle: 'Storybook Signing & Polaroid Corner',
        quote: 'Sign Baby’s first bookshelf while sipping chilled lavender lemonade',
        description: 'Write predictions for birth date, eye color, and timeless parenting wisdom.',
        eventDate: '2027-05-18',
        startTime: '15:30',
        endTime: '16:30',
        timeNote: 'Conservatory doors open at 3:30 PM',
        timezone: 'Asia/Kolkata',
        venueName: 'Rosewood Glass Conservatory',
        venueAddress: '18 Botanical Lane, Sadashivanagar, Bengaluru 560080',
        venueCity: 'Bengaluru',
        venueAreaPublic: 'Sadashivanagar, Bengaluru',
        hideFullAddressUntilRsvp: false,
        mapLink: 'https://maps.google.com/?q=Bengaluru',
        dressCode: 'Garden Pastels & Floral Daywear',
        eventArtwork: 'celebration',
        posterImageUrl: OCCASION_HERO_IMAGES.baby_shower,
        rsvpRequiredForEvent: true,
        showEvent: true,
        orderIndex: 0,
      },
      {
        name: 'Blessings Circle, Games & Afternoon High Tea',
        subtitle: 'Godh Bharai Blessings & Cake Cutting',
        quote: 'Showering love, elders’ blessings & sweet treats before baby’s debut',
        description: 'Warm blessing ritual followed by playful baby trivia and artisanal patisserie tower.',
        eventDate: '2027-05-18',
        startTime: '16:45',
        endTime: '18:45',
        timeNote: 'Blessing circle begins at 4:45 PM',
        timezone: 'Asia/Kolkata',
        venueName: 'Sunlit Courtyard Lawn',
        venueAddress: '18 Botanical Lane, Sadashivanagar, Bengaluru 560080',
        venueCity: 'Bengaluru',
        venueAreaPublic: 'Sadashivanagar, Bengaluru',
        hideFullAddressUntilRsvp: false,
        mapLink: 'https://maps.google.com/?q=Bengaluru',
        dressCode: 'Garden Chic Pastels',
        eventArtwork: 'cake',
        posterImageUrl: OCCASION_HERO_IMAGES.baby_shower,
        rsvpRequiredForEvent: true,
        showEvent: true,
        orderIndex: 1,
      },
    ],
    wishes: [
      {
        id: makeUuid('1003', '71'),
        name: 'Dr. Meera & Kunal Kulkarni',
        relation: 'Grandparents-to-be',
        message: 'Counting down every single day to hold our tiniest star. May peace and laughter fill your nursery!',
        approved: true,
      },
    ],
  },

  housewarming: {
    customFields: {
      visible_sections: BASE_VISIBLE_SECTIONS,
      settings: {
        language: 'en' as const,
        timezone: 'Asia/Kolkata',
        theme_color: 'terracotta-brass',
        music_title: 'Morning Flute & Warm Hearth Suite',
        music_url: '',
        music_autoplay: true,
        share_image: HOUSEWARMING_HERO_IMAGES.hearth,
        share_description: 'Come bless our new home "Aashiyana" for Griha Pravesh Puja & Housewarming Lunch!',
      },
      hero: {
        blessing_line: 'शुभ गृह प्रवेश • NEW THRESHOLD, ENDLESS WARMTH',
        intro_line: 'With thankful hearts, our family welcomes you across our new threshold',
        partner1_name: 'The Sharma Family',
        partner2_name: 'Aashiyana',
        partner1_full_name: 'Siddharth & Kavya Sharma',
        partner2_full_name: 'Villa 42, Palm Meadows',
        tagline: 'Bricks build a house; your warmth, footsteps & blessings turn it into a home',
        invite_line: 'Join us for morning Griha Pravesh prayers, mango-leaf toran ribbons, guided home tours, and a joyful festive feast.',
        wedding_date: '2027-04-10',
        wedding_city: 'Gurugram, NCR',
        hero_photo: HOUSEWARMING_HERO_IMAGES.hearth,
        hashtag: '#AashiyanaGrihaPravesh',
      },
      countdown: {
        countdown_target: '2027-04-10T09:30',
        countdown_label: 'Counting Down to the Sacred Door Opening',
        after_event_message: 'Thank you for filling our new walls with blessings, laughter & prosperity!',
      },
      welcome: {
        welcome_title: 'Our Doors Are Open With Warmth',
        welcome_message:
          'After two years of sketches, sunlit windows, and dreaming together, our keys finally turned in the lock.\n\nBefore our first family dinners begin inside, we would be honored if your footsteps bless every corner of Aashiyana.',
        closing_note: 'Always an open door & warm kettle — Siddharth, Kavya & Family',
      },
      family: {
        family_section_title: 'New Homeowners & Elders',
        side1_heading: 'Homeowners & Hosts',
        side2_heading: 'Blessings From Elders',
        compliments_heading: 'With Warm Welcome From',
        hosted_by: 'Hosted by Siddharth, Kavya & Little Aarush',
        request_line: 'Join us with parents, elders, neighbors, and dear friends to celebrate this auspicious chapter.',
        partner1_family_name: 'Siddharth & Kavya Sharma',
        partner1_family_city: 'Palm Meadows, Gurugram',
        partner1_mother_name: 'Kavya Sharma',
        partner1_father_name: 'Siddharth Sharma',
        partner2_family_name: 'Shri Rakesh & Smt. Asha Sharma',
        partner2_family_city: 'New Delhi',
        partner2_mother_name: 'Smt. Asha Sharma',
        partner2_father_name: 'Shri Rakesh Sharma',
        with_best_compliments_from: [
          'Dada & Dadi',
          'Nana & Nani',
          'Our Wonderful New Neighbors',
        ],
        family_members: [
          {
            id: makeUuid('1004', '01'),
            side: 'Hosts',
            relation: 'Homeowners',
            name: 'Siddharth & Kavya Sharma',
            photo: OCCASION_HERO_IMAGES.housewarming,
          },
        ],
      },
      story: {
        story_title: 'Home Story & Photo Gallery',
        story_text:
          'Every beam, terracotta tile, and courtyard basil planter holds a story of patience and joy.\n\nWe saved the very best corner for shared chai mornings with all of you.',
        milestones_heading: 'Building Our Sanctuary',
        milestones: [
          {
            id: makeUuid('1004', '11'),
            label: 'First Sunlit Sketch',
            date: 'June 2025',
            description: 'Picked this quiet corner plot with an east-facing verandah.',
            photo: OCCASION_HERO_IMAGES.housewarming,
          },
          {
            id: makeUuid('1004', '12'),
            label: 'Keys in Our Hands',
            date: 'April 2027',
            description: 'Opening our wooden doors for the sacred Griha Pravesh morning.',
            photo: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet,
          },
        ],
      },
      events_section: {
        events_title: 'Griha Pravesh & Open House Schedule',
        events_subtitle: 'Morning puja blessings followed by house tour and courtyard lunch',
      },
      gallery: {
        gallery_title: 'Inside Our New Sanctuary',
        gallery_subtitle: 'Sneak peek at the doorway, sunlit verandah & courtyard',
        albums: [
          {
            id: makeUuid('1004', '21'),
            album_name: 'Home & Hearth',
            caption: 'Warm light and festive marigolds',
            cover_photo: HOUSEWARMING_HERO_IMAGES.hearth,
            photos: [
              { id: makeUuid('1004', '31'), image: HOUSEWARMING_HERO_IMAGES.hearth, caption: 'Carved entryway, brass Kalash & marigold toran' },
              { id: makeUuid('1004', '32'), image: OCCASION_HERO_IMAGES.housewarming, caption: 'Sunlit verandah steps ready for guests' },
              { id: makeUuid('1004', '33'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Evening courtyard feast table' },
            ],
          },
        ],
        photos: [
          { id: makeUuid('1004', '31'), image: HOUSEWARMING_HERO_IMAGES.hearth, caption: 'Carved entryway, brass Kalash & marigold toran', album: 'Home & Hearth' },
          { id: makeUuid('1004', '32'), image: OCCASION_HERO_IMAGES.housewarming, caption: 'Sunlit verandah steps ready for guests', album: 'Home & Hearth' },
          { id: makeUuid('1004', '33'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Evening courtyard feast table', album: 'Home & Hearth' },
        ],
      },
      video: {
        video_section_title: 'Walkthrough & Invitation Reel',
        video_subtitle: 'A sneak peek down the garden pathway',
        videos: [
          {
            id: makeUuid('1004', '41'),
            video_title: 'Welcome to Aashiyana',
            video_category: 'Home Film',
            video_source: 'link',
            video_url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
            thumbnail: HOUSEWARMING_HERO_IMAGES.hearth,
            video_caption: 'Steps to our brand new doorway.',
          },
        ],
      },
      rsvp: {
        rsvp_title: 'Confirm Your Visit',
        rsvp_intro: 'Let us know if you will join morning puja, afternoon feast, or evening open house.',
        rsvp_deadline: '2027-04-02',
        ask_guest_count: true,
        ask_meal_preference: true,
        meal_options: ['Pure Vegetarian Thali', 'Jain Puja Thali', 'Vegan'],
        ask_accommodation: false,
        ask_message_to_couple: true,
        custom_question: 'Joining morning puja (9:30 AM), lunch (1:00 PM), or evening tea?',
        confirmation_message: 'Aashiyana awaits your footsteps — we have saved your seat at the courtyard feast!',
      },
      guest_info: {
        guest_info_title: 'Gate Pass & Parking Info',
        guest_info_subtitle: 'Smooth directions for your arrival',
        info_blocks: [
          {
            id: makeUuid('1004', '51'),
            type: 'parking',
            title: 'Guest Gate & Valet',
            body: 'Mention “Villa 42 Sharma Housewarming” at Gate 2 for express entry and visitor valet parking.',
          },
          {
            id: makeUuid('1004', '52'),
            type: 'gifts',
            title: 'Your Blessings Are Enough',
            body: 'No boxed gifts please — only your smiles, laughter, and auspicious presence.',
          },
        ],
      },
      contact: {
        contact_title: 'Gate & Arrival Help',
        contacts: [
          { id: makeUuid('1004', '61'), label: 'Home Host', name: 'Siddharth Sharma', phone: '+91 98100 77889', whatsapp: '+91 98100 77889', email: '' },
        ],
      },
      guestbook: {
        guestbook_title: 'House Blessings Book',
        guestbook_subtitle: 'Write an auspicious blessing for our new home',
        allow_guest_wishes: true,
        require_approval: false,
      },
      footer: {
        footer_names: 'Aashiyana • Villa 42',
        footer_message: 'Blessed doorway • Endless joy within',
        show_platform_branding: true,
      },
    },
    events: [
      {
        name: 'Shubh Griha Pravesh & Kalash Sthapana',
        subtitle: 'Sacred Threshold Ritual & Havan',
        quote: 'Stepping across the threshold with brass lamps and Vedic chants',
        description: 'Morning Vastu Shanti prayer followed by milk-boiling ceremony and ribbon cutting.',
        eventDate: '2027-04-10',
        startTime: '09:30',
        endTime: '12:00',
        timeNote: 'Auspicious Muhurat at 9:45 AM',
        timezone: 'Asia/Kolkata',
        venueName: 'Aashiyana — Villa 42, Palm Meadows',
        venueAddress: 'Sector 45, Golf Course Extension Road, Gurugram 122003',
        venueCity: 'Gurugram',
        venueAreaPublic: 'Palm Meadows Gate 2, Gurugram',
        hideFullAddressUntilRsvp: false,
        mapLink: 'https://maps.google.com/?q=Golf+Course+Extension+Road+Gurugram',
        dressCode: 'Morning Ethnic Pastels / Kurta & Sarees',
        eventArtwork: 'pooja',
        posterImageUrl: OCCASION_HERO_IMAGES.housewarming,
        rsvpRequiredForEvent: true,
        showEvent: true,
        orderIndex: 0,
      },
      {
        name: 'Courtyard Festive Feast & House Tour',
        subtitle: 'Saffron Lassi, Thali Feast & Garden Walk',
        quote: 'Come explore the kitchen, rooftop terrace & cozy corners',
        description: 'Heartfelt celebratory lunch in the sunlit courtyard accompanied by acoustic sitar.',
        eventDate: '2027-04-10',
        startTime: '12:30',
        endTime: '16:30',
        timeNote: 'Open-house tea continues until 6:00 PM',
        timezone: 'Asia/Kolkata',
        venueName: 'Aashiyana Courtyard Garden',
        venueAddress: 'Villa 42, Sector 45, Gurugram 122003',
        venueCity: 'Gurugram',
        venueAreaPublic: 'Palm Meadows, Gurugram',
        hideFullAddressUntilRsvp: false,
        mapLink: 'https://maps.google.com/?q=Golf+Course+Extension+Road+Gurugram',
        dressCode: 'Smart Casual / Festive',
        eventArtwork: 'dinner',
        posterImageUrl: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet,
        rsvpRequiredForEvent: true,
        showEvent: true,
        orderIndex: 1,
      },
    ],
    wishes: [
      {
        id: makeUuid('1004', '71'),
        name: 'Rakesh & Asha Sharma',
        relation: 'Proud Parents',
        message: 'May happiness, serenity, and radiant health echo through every room of Aashiyana!',
        approved: true,
      },
    ],
  },

  party: {
    customFields: {
      visible_sections: BASE_VISIBLE_SECTIONS,
      settings: {
        language: 'en' as const,
        timezone: 'Asia/Kolkata',
        theme_color: 'ultraviolet-night',
        music_title: 'Midnight Velvet Lounge Mix',
        music_url: '',
        music_autoplay: true,
        share_image: PARTY_HERO_IMAGES.midnight,
        share_description: 'Your VIP pass to Midnight Velvet Soirée — rooftop cocktails, curated sets & skyline views.',
      },
      hero: {
        blessing_line: 'VIP ACCESS • ROOFTOP COCKTAIL EDITION',
        intro_line: 'Put on your sharpest evening look for',
        partner1_name: 'Midnight Velvet Soirée',
        partner2_name: 'Rooftop Cocktail Edition',
        partner1_full_name: 'Collectif 42 Entertainment',
        partner2_full_name: 'Skyline Sanctuary Level 19 • Bandra',
        tagline: 'Skyline lights, crystal coupes, deep house beats & pure midnight electricity',
        invite_line: 'Step past the velvet rope for an unforgettable night of signature mixology, curated soundscapes, and skyline views.',
        wedding_date: '2027-06-25',
        wedding_city: 'Bandra, Mumbai',
        hero_photo: PARTY_HERO_IMAGES.midnight,
        hashtag: '#MidnightSoiree27',
      },
      countdown: {
        countdown_target: '2027-06-25T20:00',
        countdown_label: 'Doors Drop & Beat Begins In',
        after_event_message: 'Thank you for celebrating an unforgettable night above the skyline!',
      },
      welcome: {
        welcome_title: 'Event Welcome & Experience',
        welcome_message:
          'No long speeches, no stiff seating charts — just refined skyline acoustics, botanical mixology, midnight brick-oven sliders, and everybody’s favorite crowd under one neon horizon.',
        closing_note: 'Arrive ready to celebrate — Collectif 42 Host Team',
      },
      family: {
        family_section_title: 'Event Hosts & Featured Talent',
        side1_heading: 'Event Hosts',
        side2_heading: 'Music & Mixology',
        compliments_heading: 'In Collaboration With',
        hosted_by: 'Presented by Collectif 42 & Skyline Lounge',
        request_line: 'Curated lighting, artisan cocktails, and panoramic views.',
        partner1_family_name: 'Collectif 42 Production',
        partner1_family_city: 'Pali Hill, Mumbai',
        partner1_mother_name: 'Devika Nair (Visual Director)',
        partner1_father_name: 'Karan Singhania (Event Lead)',
        partner2_family_name: 'Headline Sets & Cocktail Bar',
        partner2_family_city: 'Skydeck Level 19',
        partner2_mother_name: 'DJ Sasha Velvet (Nu-Disco)',
        partner2_father_name: 'Artisan Bar by Atelier',
        with_best_compliments_from: ['VIP Guestlist Required', 'Check-In Desk Open at 8:00 PM'],
        family_members: [
          {
            id: makeUuid('1005', '01'),
            side: 'Host',
            relation: 'Event Producer',
            name: 'Karan Singhania',
            photo: PARTY_HERO_IMAGES.midnight,
          },
          {
            id: makeUuid('1005', '02'),
            side: 'Talent',
            relation: 'Headline DJ Set',
            name: 'Sasha Velvet',
            photo: PARTY_HERO_IMAGES.disco,
          },
        ],
      },
      story: {
        story_title: 'Highlights & Photo Gallery',
        story_text:
          'Three distinct atmospheres across one panoramic space: twilight aperitifs on the open deck, mirrorball grooves at peak hour, and artisan espresso nightcaps by the firepit.',
        milestones_heading: 'Evening Moments',
        milestones: [
          {
            id: makeUuid('1005', '11'),
            label: 'Sunset Mixology Deck',
            date: '8:00 PM',
            description: 'Smoked passionfruit spritzers and truffle bar bites under amber lanterns.',
            photo: PARTY_HERO_IMAGES.midnight,
          },
        ],
      },
      events_section: {
        events_title: 'Event Details & Program',
        events_subtitle: 'One signature evening from welcome doors to finale set',
      },
      gallery: {
        gallery_title: 'Highlights & Photo Gallery',
        gallery_subtitle: 'Skylines, glassware & evening ambiance',
        albums: [
          {
            id: makeUuid('1005', '21'),
            album_name: 'After Dark Moods',
            caption: 'Lights, velvet & skyline crystal',
            cover_photo: PARTY_HERO_IMAGES.midnight,
            photos: [
              { id: makeUuid('1005', '31'), image: PARTY_HERO_IMAGES.midnight, caption: 'Rooftop coupe cocktails above city lights' },
              { id: makeUuid('1005', '32'), image: PARTY_HERO_IMAGES.gala, caption: 'Grand evening candlelit hospitality' },
              { id: makeUuid('1005', '33'), image: PARTY_HERO_IMAGES.speakeasy, caption: 'Velvet lounge booths & brass accents' },
            ],
          },
        ],
        photos: [
          { id: makeUuid('1005', '31'), image: PARTY_HERO_IMAGES.midnight, caption: 'Rooftop coupe cocktails above city lights', album: 'After Dark Moods' },
          { id: makeUuid('1005', '32'), image: PARTY_HERO_IMAGES.gala, caption: 'Grand evening candlelit hospitality', album: 'After Dark Moods' },
          { id: makeUuid('1005', '33'), image: PARTY_HERO_IMAGES.speakeasy, caption: 'Velvet lounge booths & brass accents', album: 'After Dark Moods' },
        ],
      },
      video: {
        video_section_title: 'Teaser Loop & Highlights',
        video_subtitle: 'Preview the evening mood before stepping off the elevator',
        videos: [
          {
            id: makeUuid('1005', '41'),
            video_title: 'Event Highlights Teaser',
            video_category: 'Aftermovie Teaser',
            video_source: 'link',
            video_url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
            thumbnail: PARTY_HERO_IMAGES.midnight,
            video_caption: 'Lighting, atmosphere, and signature evening highlights.',
          },
        ],
      },
      rsvp: {
        rsvp_title: 'Confirm Your Guestlist Pass',
        rsvp_intro: 'Confirm attendance, party size, and menu preferences below.',
        rsvp_deadline: '2027-06-18',
        ask_guest_count: true,
        ask_meal_preference: true,
        meal_options: ['Standard Lounge Bites', 'Chef Vegetarian', 'Vegan', 'Gluten-Free'],
        ask_accommodation: false,
        ask_message_to_couple: true,
        custom_question: 'Preferred signature drink or dietary request?',
        confirmation_message: 'You are confirmed on the Door List — see you there!',
      },
      guest_info: {
        guest_info_title: 'Entry & Attire Guide',
        guest_info_subtitle: 'Arrival details, parking & evening dress code',
        info_blocks: [
          {
            id: makeUuid('1005', '51'),
            type: 'dress',
            title: 'Noir Glam / Elevated Evening',
            body: 'Tailored evening looks, monochrome black, blazers or festive cocktail accents.',
          },
          {
            id: makeUuid('1005', '52'),
            type: 'entry',
            title: 'Express Check-In',
            body: 'Express elevator opens to RSVP-confirmed guests at 8:00 PM sharp.',
          },
        ],
      },
      contact: {
        contact_title: 'Event Desk & Hospitality',
        contacts: [
          { id: makeUuid('1005', '61'), label: 'Event Host Desk', name: 'Karan Singhania', phone: '+91 98201 44556', whatsapp: '+91 98201 44556', email: '' },
        ],
      },
      guestbook: {
        guestbook_title: 'Event Wall & Shoutouts',
        guestbook_subtitle: 'Leave a note or track request ahead of the event',
        allow_guest_wishes: true,
        require_approval: false,
      },
      footer: {
        footer_names: 'Midnight Velvet Soirée',
        footer_message: 'High above the city lights • RSVP Required',
        show_platform_branding: true,
      },
    },
    events: [
      {
        name: 'Skyline Cocktails, DJ Set & Midnight Toast',
        subtitle: 'VIP Doors, Signature Bar & Peak-Hour Music',
        quote: 'As dusk meets neon above the city skyline',
        description: 'Signature gourmet grazing table, artisanal cocktails, and live DJ dancefloor until late.',
        eventDate: '2027-06-25',
        startTime: '20:00',
        endTime: '01:00',
        timeNote: 'Private elevator access opens at 8:00 PM sharp',
        timezone: 'Asia/Kolkata',
        venueName: 'The Amber Skydeck Lounge',
        venueAddress: '19th Floor, Pali Crest, Bandra West, Mumbai 400050',
        venueCity: 'Mumbai',
        venueAreaPublic: 'Pali Hill, Bandra West',
        hideFullAddressUntilRsvp: false,
        mapLink: 'https://maps.google.com/?q=Bandra+West+Mumbai',
        dressCode: 'Noir Glam / Metallic Sparkle',
        eventArtwork: 'party',
        posterImageUrl: PARTY_HERO_IMAGES.midnight,
        rsvpRequiredForEvent: true,
        showEvent: true,
        orderIndex: 0,
      },
    ],
    wishes: [
      {
        id: makeUuid('1005', '71'),
        name: 'Zoya & Neil',
        relation: 'Guests',
        message: 'Count us in! Ready for an unforgettable evening above the skyline.',
        approved: true,
      },
    ],
  },

  religious: {
    customFields: {
      visible_sections: BASE_VISIBLE_SECTIONS,
      settings: {
        language: 'en' as const,
        timezone: 'Asia/Kolkata',
        theme_color: 'sandstone-marigold',
        music_title: 'Sacred Flute & Bhajan Chimes',
        music_url: '',
        music_autoplay: true,
        share_image: RELIGIOUS_HERO_IMAGES.mandap,
        share_description: 'With divine grace, The Gupta Family cordially invites you to Sacred Pooja & Mahaprasad.',
      },
      hero: {
        blessing_line: '॥ ॐ श्री गणेशाय नमः ॥',
        intro_line: 'With divine blessings and humble devotion, join the family of',
        partner1_name: 'The Gupta Family',
        partner2_name: 'Divya Pooja & Satsang',
        partner1_full_name: 'Shri Naresh & Smt. Sushma Gupta',
        partner2_full_name: 'Shree Satyanarayan Mahapuja',
        tagline: 'A morning of sacred mantras, glowing brass diyas & sanctified Mahaprasad',
        invite_line: 'We humbly invite you with elders and family to seek blessings together during traditional prayers, kirtan melodies, and community feast.',
        wedding_date: '2027-05-05',
        wedding_city: 'Jaipur, Rajasthan',
        hero_photo: RELIGIOUS_HERO_IMAGES.mandap,
        hashtag: '#ShubhSatsang2027',
      },
      countdown: {
        countdown_target: '2027-05-05T09:30',
        countdown_label: 'Auspicious Sankalp Starts In',
        after_event_message: 'May divine peace, health, and abundance bless every household.',
      },
      welcome: {
        welcome_title: 'Prayerful Invitation With Love & Reverence',
        welcome_message:
          'There is no joy purer than chanting sacred hymns alongside loved ones beneath fragrant marigold garlands.\n\nWe warmly request your gracious presence for the Sankalp prayers, soulful bhajans, Purnahuti Aarti, and traditional Mahaprasad lunch.',
        closing_note: 'With folded hands & warm regards — All Elders & Youth of The Gupta Family',
      },
      family: {
        family_section_title: 'Host Family & Seva Circle',
        side1_heading: 'Chief Hosts',
        side2_heading: 'Family Elders & Organizers',
        compliments_heading: 'With Humble Pranam From',
        hosted_by: 'Organized by Three Generations of The Gupta Family',
        request_line: 'Your gracious presence is the sweetest offering to our prayers.',
        partner1_family_name: 'Shri Naresh & Smt. Sushma Gupta',
        partner1_family_city: 'Bapu Nagar, Jaipur',
        partner1_mother_name: 'Smt. Sushma Gupta',
        partner1_father_name: 'Shri Naresh Gupta',
        partner2_family_name: 'Next Generation Hosts',
        partner2_family_city: 'Jaipur',
        partner2_mother_name: 'Ankita & Gaurav Gupta',
        partner2_father_name: 'Rishabh & Neha Gupta',
        with_best_compliments_from: [
          'Dada & Dadi (Shri Harihar & Smt. Saraswati Devi)',
          'All Extended Relatives & Temple Community',
        ],
        family_members: [
          {
            id: makeUuid('1006', '01'),
            side: 'Elders',
            relation: 'Family Matriarch',
            name: 'Smt. Saraswati Devi',
            photo: RELIGIOUS_HERO_IMAGES.mandap,
          },
          {
            id: makeUuid('1006', '02'),
            side: 'Hosts',
            relation: 'Seva Coordinator',
            name: 'Gaurav Gupta',
            photo: RELIGIOUS_HERO_IMAGES.ganesh,
          },
        ],
      },
      story: {
        story_title: 'Tradition, Seva & Photo Gallery',
        story_text:
          'Guided by Acharya Pandit Haridas Shastri Ji, the ceremony celebrates gratitude for family wellbeing, peace, and auspicious new beginnings.\n\nEvery guest receives a blessed silver coin & kumkum prasad packet following Maha Aarti and seated Mahaprasad.',
        milestones_heading: 'Ceremonial Flow',
        milestones: [
          {
            id: makeUuid('1006', '11'),
            label: 'Ganesh Vandana & Kalash Puja',
            date: '9:30 AM',
            description: 'Invocation of peace and auspicious clarity amidst sandalwood and incense.',
            photo: RELIGIOUS_HERO_IMAGES.mandap,
          },
        ],
      },
      events_section: {
        events_title: 'Sacred Ceremony & Mahaprasad',
        events_subtitle: 'One blessed gathering uniting prayers, devotional hymns & community feast',
      },
      gallery: {
        gallery_title: 'Tradition, Seva & Photo Gallery',
        gallery_subtitle: 'Sacred lamps, floral torans & devotional beauty',
        albums: [
          {
            id: makeUuid('1006', '21'),
            album_name: 'Sanctum Offerings',
            caption: 'Sacred flowers, brass Kalash & diya light',
            cover_photo: RELIGIOUS_HERO_IMAGES.mandap,
            photos: [
              { id: makeUuid('1006', '31'), image: RELIGIOUS_HERO_IMAGES.mandap, caption: 'Sunlit sandstone mandap & marigold garlands' },
              { id: makeUuid('1006', '32'), image: RELIGIOUS_HERO_IMAGES.ganesh, caption: 'Sacred altar lamps & floral offerings' },
              { id: makeUuid('1006', '33'), image: RELIGIOUS_HERO_IMAGES.diwali, caption: 'Rows of golden earthen ghee diyas' },
            ],
          },
        ],
        photos: [
          { id: makeUuid('1006', '31'), image: RELIGIOUS_HERO_IMAGES.mandap, caption: 'Sunlit sandstone mandap & marigold garlands', album: 'Sanctum Offerings' },
          { id: makeUuid('1006', '32'), image: RELIGIOUS_HERO_IMAGES.ganesh, caption: 'Sacred altar lamps & floral offerings', album: 'Sanctum Offerings' },
          { id: makeUuid('1006', '33'), image: RELIGIOUS_HERO_IMAGES.diwali, caption: 'Rows of golden earthen ghee diyas', album: 'Sanctum Offerings' },
        ],
      },
      video: {
        video_section_title: 'Sacred Chant & Mandap Preview',
        video_subtitle: 'Hear the soothing flute & bell prelude',
        videos: [
          {
            id: makeUuid('1006', '41'),
            video_title: 'Morning Darbar Invitation Hymn',
            video_category: 'Sacred Prelude',
            video_source: 'link',
            video_url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
            thumbnail: RELIGIOUS_HERO_IMAGES.mandap,
            video_caption: 'Welcome visual for our sacred gathering.',
          },
        ],
      },
      rsvp: {
        rsvp_title: 'Confirm Your Family Attendance',
        rsvp_intro: 'Please share family member count so Mahaprasad & cushioned seating are thoughtfully prepared.',
        rsvp_deadline: '2027-04-28',
        ask_guest_count: true,
        ask_meal_preference: true,
        meal_options: ['Satvik Pure Veg (No Onion/Garlic)', 'Jain Prasad Thali', 'Regular Vegetarian'],
        ask_accommodation: false,
        ask_message_to_couple: true,
        custom_question: 'Will elders in your party require cushioned chair seating instead of floor mats?',
        confirmation_message: 'Pranam — your family’s names have been noted with utmost respect for the sacred prasad!',
      },
      guest_info: {
        guest_info_title: 'Darbar Etiquette & Seva Notes',
        guest_info_subtitle: 'Modest traditional guidance for serene participation',
        info_blocks: [
          {
            id: makeUuid('1006', '51'),
            type: 'dress',
            title: 'Traditional Modest Attire',
            body: 'Indian traditional silks, white/ivory cotton kurtas, sarees, or head scarves as customary in sanctum spaces.',
          },
          {
            id: makeUuid('1006', '52'),
            type: 'seating',
            title: 'Footwear & Wheelchair Access',
            body: 'Complimentary guarded footwear token desk & ramp access straight to the main mandap chairs.',
          },
        ],
      },
      contact: {
        contact_title: 'Darbar Hospitality Desk',
        contacts: [
          { id: makeUuid('1006', '61'), label: 'Seva Coordinator', name: 'Gaurav Gupta', phone: '+91 98290 66778', whatsapp: '+91 98290 66778', email: '' },
        ],
      },
      guestbook: {
        guestbook_title: 'Pranam & Blessings Wall',
        guestbook_subtitle: 'Offer a prayer or note of devotion before the ceremony',
        allow_guest_wishes: true,
        require_approval: false,
      },
      footer: {
        footer_names: 'Divya Mandap • Shree Satyanarayan Pooja',
        footer_message: 'Sarve Bhavantu Sukhinah • Peace & Blessings to All',
        show_platform_branding: true,
      },
    },
    events: [
      {
        name: 'Ganesh Puja, Satyanarayan Katha & Mahaprasad Feast',
        subtitle: 'Morning Sankalp, Aarti & Community Satvik Bhojan',
        quote: 'Seeking harmony and light as sacred hymns fill the courtyard',
        description: 'Traditional morning Sankalp prayers and musical recitation followed by Maha Aarti and seated Mahaprasad lunch.',
        eventDate: '2027-05-05',
        startTime: '09:30',
        endTime: '14:30',
        timeNote: 'Purnahuti Aarti at 12:00 PM followed by seated Mahaprasad',
        timezone: 'Asia/Kolkata',
        venueName: 'Shree Divya Mandap Sanctuary Hall',
        venueAddress: '14 Heritage Temple Road, Bapu Nagar, Jaipur 302015',
        venueCity: 'Jaipur',
        venueAreaPublic: 'Bapu Nagar, Jaipur',
        hideFullAddressUntilRsvp: false,
        mapLink: 'https://maps.google.com/?q=Bapu+Nagar+Jaipur',
        dressCode: 'Traditional Saffron, Cream & Gold',
        eventArtwork: 'pooja',
        posterImageUrl: RELIGIOUS_HERO_IMAGES.mandap,
        rsvpRequiredForEvent: true,
        showEvent: true,
        orderIndex: 0,
      },
    ],
    wishes: [
      {
        id: makeUuid('1006', '71'),
        name: 'Acharya Shastri & Family',
        relation: 'Temple Purohit',
        message: 'Shubham Bhavatu — may divine grace brighten the entire clan for generations.',
        approved: true,
      },
    ],
  },

  engagement: {
    customFields: {
      visible_sections: BASE_VISIBLE_SECTIONS,
      settings: {
        language: 'en' as const,
        timezone: 'Asia/Kolkata',
        theme_color: 'garnet-champagne',
        music_title: 'Moonlit Piano & Violin Romance',
        music_url: '',
        music_autoplay: true,
        share_image: ENGAGEMENT_HERO_IMAGES.velvet_ring,
        share_description: 'Celebrating the Ring Exchange & Sagai of Aarav & Meera — An Evening of Forever.',
      },
      hero: {
        blessing_line: 'SHUBH SAGAI • RING EXCHANGE',
        intro_line: 'With joyful hearts and elders’ blessings, we celebrate the engagement of',
        partner1_name: 'Aarav',
        partner2_name: 'Meera',
        partner1_full_name: 'Aarav Malhotra',
        partner2_full_name: 'Meera Kapoor',
        tagline: 'Two rings, one luminous promise beneath candlelight and rose petals',
        invite_line: 'Join both our families as we exchange rings, share traditional shagun sweets, and toast to the beginning of our forever.',
        wedding_date: '2027-10-16',
        wedding_city: 'Jaipur, Rajasthan',
        hero_photo: ENGAGEMENT_HERO_IMAGES.velvet_ring,
        hashtag: '#AaravMeeraEngaged',
      },
      countdown: {
        countdown_target: '2027-10-16T18:30',
        countdown_label: 'Countdown to Our Ring Exchange',
        after_event_message: 'Thank you for showering us with blessings on our engagement day!',
      },
      welcome: {
        welcome_title: 'She Said Yes — Now Celebrate With Us',
        welcome_message:
          'What began as coffee conversations turned into our favorite life story.\n\nBefore our wedding bells ring, our families are coming together for an intimate ring exchange, dholki music, and champagne toasts. Your presence completes this milestone.',
        closing_note: 'With warm excitement — Aarav, Meera & Both Families',
      },
      family: {
        family_section_title: 'Two Families Uniting',
        side1_heading: 'Groom’s Family (Ladkewale)',
        side2_heading: 'Bride’s Family (Ladkiwale)',
        compliments_heading: 'Blessings From Our Elders',
        hosted_by: 'Cordially hosted by The Malhotra & Kapoor Families',
        request_line: 'From grandparents’ blessings to closest college friends — we cannot wait to celebrate together.',
        partner1_family_name: 'The Malhotra Family',
        partner1_family_city: 'New Delhi',
        partner1_mother_name: 'Smt. Sunita Malhotra',
        partner1_father_name: 'Shri Vivek Malhotra',
        partner2_family_name: 'The Kapoor Family',
        partner2_family_city: 'Jaipur, Rajasthan',
        partner2_mother_name: 'Smt. Kavita Kapoor',
        partner2_father_name: 'Shri Rajeshwar Kapoor',
        with_best_compliments_from: [
          'Malhotra & Kapoor Clans',
          'Close Circle & Friends',
        ],
        family_members: [
          {
            id: makeUuid('1009', '01'),
            side: 'Malhotra Family',
            relation: 'Elder Sister & Roka Host',
            name: 'Neha Malhotra',
            photo: ENGAGEMENT_HERO_IMAGES.botanical_garden,
          },
          {
            id: makeUuid('1009', '02'),
            side: 'Kapoor Family',
            relation: 'Brother & Toastmaster',
            name: 'Karan Kapoor',
            photo: ENGAGEMENT_HERO_IMAGES.starlight_rooftop,
          },
        ],
      },
      story: {
        story_title: 'From First Spark to Forever Ring',
        story_text:
          'From a rainy bookshop meeting in Delhi to a quiet sunset proposal overlooking Udaipur’s lakes — our journey has been filled with warmth, curiosity, and effortless laughter.',
        milestones_heading: 'Our Story Milestones',
        milestones: [
          {
            id: makeUuid('1009', '11'),
            label: 'The First Coffee',
            date: 'November 2024',
            description: 'A two-hour chai that stretched past midnight at Khan Market.',
            photo: ENGAGEMENT_HERO_IMAGES.botanical_garden,
          },
          {
            id: makeUuid('1009', '12'),
            label: 'The Proposal',
            date: 'February 2027',
            description: 'Under fairy lights by Pichola pier, Aarav asked and Meera said yes before he finished the sentence.',
            photo: ENGAGEMENT_HERO_IMAGES.velvet_ring,
          },
        ],
      },
      events_section: {
        events_title: 'Engagement Ceremonies',
        events_subtitle: 'A joyful day moving from traditional shagun blessings to our evening ring exchange',
      },
      gallery: {
        gallery_title: 'Engagement Moments',
        gallery_subtitle: 'Pre-engagement portraits, rings & family laughter',
        albums: [
          {
            id: makeUuid('1009', '21'),
            album_name: 'Proposal & Rings',
            caption: 'Our favorite frames ahead of the ceremony',
            cover_photo: ENGAGEMENT_HERO_IMAGES.velvet_ring,
            photos: [
              { id: makeUuid('1009', '31'), image: ENGAGEMENT_HERO_IMAGES.velvet_ring, caption: 'Platinum bands & candlelit roses' },
              { id: makeUuid('1009', '32'), image: ENGAGEMENT_HERO_IMAGES.starlight_rooftop, caption: 'City lights celebration toast' },
              { id: makeUuid('1009', '33'), image: ENGAGEMENT_HERO_IMAGES.botanical_garden, caption: 'Sunlit floral conservatory portraits' },
            ],
          },
        ],
        photos: [
          { id: makeUuid('1009', '31'), image: ENGAGEMENT_HERO_IMAGES.velvet_ring, caption: 'Platinum bands & candlelit roses', album: 'Proposal & Rings' },
          { id: makeUuid('1009', '32'), image: ENGAGEMENT_HERO_IMAGES.starlight_rooftop, caption: 'City lights celebration toast', album: 'Proposal & Rings' },
          { id: makeUuid('1009', '33'), image: ENGAGEMENT_HERO_IMAGES.botanical_garden, caption: 'Sunlit floral conservatory portraits', album: 'Proposal & Rings' },
        ],
      },
      video: {
        video_section_title: 'Our Proposal Story Reel',
        video_subtitle: 'A short highlight film leading up to the engagement',
        videos: [
          {
            id: makeUuid('1009', '41'),
            video_title: 'How We Got Engaged',
            video_category: 'Proposal Film',
            video_source: 'link',
            video_url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
            thumbnail: ENGAGEMENT_HERO_IMAGES.velvet_ring,
            video_caption: 'A candid montage from our proposal weekend.',
          },
        ],
      },
      rsvp: {
        rsvp_title: 'Celebrate Our Yes',
        rsvp_intro: 'Please let us know if you will be able to celebrate our engagement with us.',
        rsvp_deadline: '2027-10-01',
        ask_guest_count: false,
        ask_meal_preference: false,
        meal_options: ['Pure Vegetarian', 'Non-Vegetarian', 'Jain', 'Gluten-Free'],
        ask_accommodation: false,
        ask_message_to_couple: false,
        custom_question: '',
        confirmation_message: 'Thank you for RSVPing — our families cannot wait to welcome you!',
      },
      guest_info: {
        guest_info_title: 'Dress Code & Venue Notes',
        guest_info_subtitle: 'Everything guests need for a relaxed celebration',
        info_blocks: [
          {
            id: makeUuid('1009', '51'),
            type: 'dress',
            title: 'Evening Wardrobe',
            body: 'Velvet lehengas, pastel sarees, champagne cocktail gowns, or tailored bandhgalas.',
          },
          {
            id: makeUuid('1009', '52'),
            type: 'stay',
            title: 'Hospitality Desk',
            body: 'Airport transfers & valet parking are complimentary at the Palace Pavilion entrance.',
          },
        ],
      },
      contact: {
        contact_title: 'Family Coordinators',
        contacts: [
          { id: makeUuid('1009', '61'), label: 'Malhotra Family', name: 'Neha Malhotra', phone: '+91 98111 33445', whatsapp: '+91 98111 33445', email: '' },
          { id: makeUuid('1009', '62'), label: 'Kapoor Family', name: 'Karan Kapoor', phone: '+91 98222 44556', whatsapp: '+91 98222 44556', email: '' },
        ],
      },
      guestbook: {
        guestbook_title: 'Engagement Wishes',
        guestbook_subtitle: 'Leave a blessing or warm note for the newly engaged couple',
        allow_guest_wishes: true,
        require_approval: false,
      },
      footer: {
        footer_names: 'Aarav & Meera • Engagement 2027',
        footer_message: 'Crafted for the Ring Exchange • With Family Blessings',
        show_platform_branding: true,
      },
    },
    events: [
      {
        name: 'Shagun Tilak & Morning Chunni Tea',
        subtitle: 'Elders’ Blessings, Floral Garlands & Sweets',
        quote: 'Two families sharing mithai, warm embraces, and traditional shagun',
        description: 'Traditional Chunni ceremony followed by artisanal chai, folk melodies, and family introductions.',
        eventDate: '2027-10-16',
        startTime: '11:30',
        endTime: '13:30',
        timeNote: 'Shagun platter ritual at 11:45 AM',
        timezone: 'Asia/Kolkata',
        venueName: 'Sandstone Veranda Courtyard',
        venueAddress: 'Rambagh Heritage Pavilion, Bhawani Singh Rd, Jaipur 302005',
        venueCity: 'Jaipur',
        venueAreaPublic: 'Bhawani Singh Road, Jaipur',
        hideFullAddressUntilRsvp: false,
        mapLink: 'https://maps.google.com/?q=Jaipur',
        dressCode: 'Pastel Indian Festive',
        eventArtwork: 'celebration',
        posterImageUrl: ENGAGEMENT_HERO_IMAGES.roka_courtyard,
        rsvpRequiredForEvent: true,
        showEvent: true,
        orderIndex: 0,
      },
      {
        name: 'Velvet Ring Exchange & Champagne Soirée',
        subtitle: 'Ring Exchange Ceremony, Live Quartet & Gala Dinner',
        quote: 'Sealing forever under rose petals, candlelight, and cheers',
        description: 'Couple entrance beneath sparklers, official ring exchange on stage, cake cutting, and gourmet gala dinner.',
        eventDate: '2027-10-16',
        startTime: '19:00',
        endTime: '23:00',
        timeNote: 'Ring exchange ceremony begins at 8:00 PM',
        timezone: 'Asia/Kolkata',
        venueName: 'The Velvet Chandelier Hall',
        venueAddress: 'Rambagh Heritage Pavilion, Bhawani Singh Rd, Jaipur 302005',
        venueCity: 'Jaipur',
        venueAreaPublic: 'Bhawani Singh Road, Jaipur',
        hideFullAddressUntilRsvp: false,
        mapLink: 'https://maps.google.com/?q=Jaipur',
        dressCode: 'Evening Glam / Garnet & Champagne Gold',
        eventArtwork: 'toast',
        posterImageUrl: ENGAGEMENT_HERO_IMAGES.velvet_ring,
        rsvpRequiredForEvent: true,
        showEvent: true,
        orderIndex: 1,
      },
    ],
    wishes: [
      {
        id: makeUuid('1009', '71'),
        name: 'Vikram & Anjali Singhania',
        relation: 'Family Friends',
        message: 'Watching you two choose each other fills every heart with joy — happiest engagement!',
        approved: true,
      },
    ],
  },
};

/** Per-theme signature overlays so every theme card shows deeply authentic, tailored names & program */
const THEME_SAMPLE_PATCHES: Record<
  string,
  {
    hero?: Record<string, any>;
    settings?: Record<string, any>;
    countdown?: Record<string, any>;
    cake?: Record<string, any>;
    dress_code?: Record<string, any>;
    welcome?: Record<string, any>;
    family?: Record<string, any>;
    story?: Record<string, any>;
    events_section?: Record<string, any>;
    gallery?: Record<string, any>;
    video?: Record<string, any>;
    rsvp?: Record<string, any>;
    events?: Partial<OccasionEventSample>[];
    guest_info?: Record<string, any>;
    contact?: Record<string, any>;
    guestbook?: Record<string, any>;
    footer?: Record<string, any>;
    wishes?: OccasionWishSample[];
  }
> = {
  'retro-synth-arcade': {
    settings: {
      theme_color: 'cyber-arcade',
      music_title: '80s Neon Synthwave Mix',
      share_image: BIRTHDAY_AGE_HERO_IMAGES.age_13_17,
      share_description: 'Level Up Sweet 16 — High Scores, Neon Arcade Co-Op & Pizza Lounge for Teens!',
    },
    hero: {
      blessing_line: 'TEEN ARCADE NIGHT • AGES 13–17',
      intro_line: 'Press Start with Player One:',
      partner1_name: 'Rohan',
      partner2_name: 'Sweet 16',
      partner1_full_name: 'Rohan Sharma',
      partner2_full_name: 'Level 16 Unlocked • Glow Lounge',
      tagline: 'Leveling up to Sweet 16 with neon cabinets, boba & midnight glow beats',
      invite_line: 'Grab your squad for high-score co-op challenges, pizza & mocktail bars, Polaroid walls, and DJ drops.',
      wedding_date: '2027-05-02',
      wedding_city: 'Indiranagar, Bengaluru',
      hero_photo: BIRTHDAY_AGE_HERO_IMAGES.age_13_17,
      hashtag: '#RohanLevel16',
    },
    countdown: {
      countdown_target: '2027-05-02T19:00',
      countdown_label: 'Game Lobby & Doors Open In',
      after_event_message: 'GG! Thanks for playing at the ultimate Sweet 16 arcade bash!',
    },
    dress_code: {
      section_title: 'Player One Dress Code',
      dress_code_label: 'Neon Streetwear & Retro Arcade Glow',
      attire_summary: 'Graphic tees, bomber jackets, vibrant sneakers, and electric neons that pop under blacklights.',
      style_tip: 'Comfortable sneakers ready for DDR & arcade high-score battles.',
      swatches: [
        { name: 'Cyber Hoodie & Denim', hex: '#4CC9F0', tagline: 'Boys & Men', note: 'Retro arcade graphic tee, cyan/black windbreaker & high-top sneakers.' },
        { name: 'Neon Bomber & Glow Streetwear', hex: '#F72585', tagline: 'Girls & Women', note: 'Electric magenta jacket, cargo trousers or sequined top ready to glow.' },
      ],
    },
    welcome: {
      welcome_title: 'Squad Up & Hit Press Start',
      welcome_message: 'No boring formalities — just unlimited arcade tokens, glowing sneakers, custom mocktail towers, and our favorite playlist dropping till late.',
      closing_note: 'See you on the leaderboard — Rohan & Crew',
    },
    events: [
      { name: 'Retro Arcade Co-Op & Boba Hangout', subtitle: 'Free-Play Cabinets & High-Score Leaderboard', eventArtwork: 'party', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.age_13_17 },
      { name: 'Neon Synthwave Cake Drop & Glow DJ', subtitle: 'Midnight High-Score Ceremony', eventArtwork: 'cake', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.age_13_17 },
    ],
    footer: { footer_names: 'Rohan • Sweet 16', footer_message: 'Game On • Teens 13–17 Edition' },
  },
  'enchanted-storybook-birthday': {
    settings: {
      theme_color: 'fairy-twilight',
      music_title: 'Stardust Harp & Fairy Chimes',
      share_image: BIRTHDAY_AGE_HERO_IMAGES.age_3_6,
      share_description: 'Once Upon a 5th Birthday — Twilight Garden Puppet Theatre, Butterflies & Sprinkle Cake!',
    },
    hero: {
      blessing_line: 'STORYBOOK WONDER • KIDS 3–6 YRS',
      intro_line: 'Follow the fairy lights & butterflies to celebrate',
      partner1_name: 'Ananya',
      partner2_name: 'Turning 5',
      partner1_full_name: 'Little Princess Ananya',
      partner2_full_name: 'Chapter Five • Garden Magic',
      tagline: 'Twirling into Age 5 with paper butterflies, puppet magic & pastel sprinkle cake',
      invite_line: 'Come dressed in wings, capes, or pastel party best for treasure hunts, story circles, mini cupcakes & bubble wands.',
      wedding_date: '2027-05-12',
      wedding_city: 'Lonavala Hills, Pune',
      hero_photo: BIRTHDAY_AGE_HERO_IMAGES.age_3_6,
      hashtag: '#AnanyaTurnsFive',
    },
    countdown: {
      countdown_target: '2027-05-12T16:00',
      countdown_label: 'Fairy Garden Portal Opens In',
      after_event_message: 'Thank you for sharing in Ananya’s magical 5th birthday afternoon!',
    },
    dress_code: {
      section_title: 'Storybook Garden Dress Code',
      dress_code_label: 'Pastel Wings, Capes & Garden Chiffon',
      attire_summary: 'Dreamy lavender, blush rose, soft sage, and playful fairy wings or knight capes for little explorers.',
      style_tip: 'Flat lawn-friendly shoes or comfy sandals for garden treasure hunts.',
      swatches: [
        { name: 'Sage Linen & Explorer Vest', hex: '#86EFAC', tagline: 'Boys & Men', note: 'Soft sage cotton shirt, cream chinos, or storybook explorer cape.' },
        { name: 'Twilight Lavender & Rose Tulle', hex: '#F472B6', tagline: 'Girls & Women', note: 'Pastel tulle or chiffon dress with butterfly clips and garden flats.' },
      ],
    },
    welcome: {
      welcome_title: 'Magic Waits in the Conservatory Garden',
      welcome_message: 'Our little storyteller is turning FIVE! Pack your curiosity for flower crown crafting, friendly puppet adventures, and sparkler wishes around the garden table.',
      closing_note: 'Warm hugs — Neha, Vikram & Ananya',
    },
    story: {
      story_title: 'Five Bright Years of Giggles',
      story_text: 'From painted finger-print butterflies to reciting every bedtime storybook by heart, five playful years have turned every afternoon into pure magic.',
      milestones_heading: 'Tiny Storybook Chapters',
      milestones: [
        { id: makeUuid('1001', '11'), label: 'First Garden Walk', date: 'Age 1', description: 'Chasing dandelions across the lawn in oversized yellow boots.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_1 },
        { id: makeUuid('1001', '12'), label: 'Butterfly Wings Era', date: 'Age 3', description: 'Wore tulle wings even to breakfast and tea parties.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_2_3 },
        { id: makeUuid('1001', '13'), label: 'Turning Big Five', date: 'May 2027', description: 'Inviting every friend to the fairy-lit lawn for puppets & cake.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_3_6 },
      ],
    },
    events: [
      { name: 'Treasure Hunt & Enchanted Puppet Show', subtitle: 'Wisteria Garden Lawn (Ages 3–6 Play Zone)', eventArtwork: 'celebration', dressCode: 'Wings, Capes & Pastel Playwear', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.age_3_6 },
      { name: 'Butterfly Sparkler Cake & Bubble Parade', subtitle: 'Low Picnic Table & Kids Treat Bar', eventArtwork: 'cake', dressCode: 'Storybook Chic', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.age_3_6 },
    ],
    footer: { footer_names: 'Ananya • Turning 5', footer_message: 'And they celebrated happily ever after • Kids 3–6 Yrs' },
  },
  'safari-wild-one': {
    settings: {
      theme_color: 'safari-sunburst',
      music_title: 'Sunlit Jungle Marimba',
      share_image: BIRTHDAY_AGE_HERO_IMAGES.age_1,
      share_description: 'Wild One 1st Birthday — Come celebrate Baby Kabir turning ONE with smash cake & safari games!',
    },
    hero: {
      blessing_line: 'FIRST BIRTHDAY KEEPSAKE • AGE 1',
      intro_line: 'Join Mom & Dad for the sweetest first milestone of',
      partner1_name: 'Baby Kabir',
      partner2_name: 'Wild One',
      partner1_full_name: 'Baby Kabir Rao',
      partner2_full_name: 'First Year Around The Sun',
      tagline: 'Our little cub is turning ONE — grab your binoculars for smash cake & sunshine!',
      invite_line: 'Three hundred and sixty-five days of gummy grins, first wobbly steps, and midnight cuddles deserve the warmest morning garden celebration.',
      wedding_date: '2027-06-05',
      wedding_city: 'Green Meadows, Pune',
      hero_photo: BIRTHDAY_AGE_HERO_IMAGES.age_1,
      hashtag: '#KabirWildOne',
    },
    countdown: {
      countdown_target: '2027-06-05T10:30',
      countdown_label: 'First Smash Cake Moment In',
      after_event_message: 'Thank you for loving & cheering on our Wild One’s very first year!',
    },
    dress_code: {
      section_title: 'Safari Lawn Dress Code',
      dress_code_label: 'Earthy Linen, Sage & Sunlit Ivory',
      attire_summary: 'Breathable khaki, olive sage, cream cotton, and warm ochre tones suited for a sunlit garden brunch.',
      style_tip: 'Sun hats encouraged for strollers and outdoor lawn portraits.',
      swatches: [
        { name: 'Khaki & Sage Cotton', hex: '#52796F', tagline: 'Boys & Men', note: 'Breathable linen bush shirt, cream trousers, or tan loafers.' },
        { name: 'Sunlit Ivory & Earthy Linen', hex: '#D4A373', tagline: 'Girls & Women', note: 'Breezy ivory or warm sand sundresses paired with garden sun hats.' },
      ],
    },
    welcome: {
      welcome_title: 'One Whole Year Around The Sun',
      welcome_message: 'What started as tiny footprints in a hospital nursery is now a curious, giggling one-year-old who loves lion plushies and clapping to music.\n\nWe planned an unhurried, sunlit morning tea & picnic with stroller-friendly lawns so parents and grandparents can relax together.',
      closing_note: 'With endless love — Mom, Dad & Baby Kabir',
    },
    family: {
      family_section_title: 'Welcomed With Love By Parents & Grandparents',
      side1_heading: 'Proud Parents',
      side2_heading: 'Grandparents & Elders',
      compliments_heading: 'Blessed By The Entire Family',
      hosted_by: 'Hosted by Aditi & Dev Rao',
      partner1_family_name: 'Aditi & Dev Rao',
      partner1_family_city: 'Indiranagar, Bengaluru',
      partner2_family_name: 'Dada, Dadi, Nana & Nani',
      partner2_family_city: 'Mysuru & Bengaluru',
    },
    story: {
      story_title: '12 Months of Tiny Miracles',
      story_text: 'Every week of Kabir’s first year brought a brand new sound, tooth, or favorite stuffed animal. Here are a few favorite Polaroids along the trail.',
      milestones_heading: 'First-Year Milestones',
      milestones: [
        { id: makeUuid('1001', '11'), label: 'First Real Giggle', date: 'Month 3', description: 'Burst out laughing watching our family puppy chase a bubble.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_1 },
        { id: makeUuid('1001', '12'), label: 'First Tiny Bite & Crawl', date: 'Month 8', description: 'Explored the entire living room rug after mashed mango!', photo: BIRTHDAY_AGE_HERO_IMAGES.age_2_3 },
        { id: makeUuid('1001', '13'), label: 'Turning ONE!', date: 'June 2027', description: 'Ready to dive hands-first into an organic berry smash cake.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_1 },
      ],
    },
    events_section: {
      events_title: '1st Birthday Morning Itinerary',
      events_subtitle: 'Baby-friendly daylight timing • Stroller parking & quiet nursing tent available',
    },
    events: [
      { name: 'Jungle Sensory Play & Balloon Arch Photos', subtitle: 'Morning Nursery Welcome & Polaroid Wall', eventArtwork: 'celebration', startTime: '10:30', endTime: '11:30', dressCode: 'Soft Sage, Cream & Comfort Cotton', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.age_1 },
      { name: 'Wild One Cake Smash & Blessing Song', subtitle: 'Dairy-Free Organic Smash Cake & Wishes', eventArtwork: 'cake', startTime: '11:45', endTime: '12:30', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.age_1 },
    ],
    footer: { footer_names: 'Kabir • Wild One (1st Birthday)', footer_message: 'Tiny footprints, boundless joy • 1st Birthday Keepsake' },
  },
  'toddler-cloud-bounce': {
    settings: {
      theme_color: 'pastel-carousel',
      music_title: 'Playful Cloud Xylophone',
      share_image: BIRTHDAY_AGE_HERO_IMAGES.age_2_3,
      share_description: 'Toddlers 2–3 Yrs Birthday — Pastel balloons, soft-play carousel, bubble party & sprinkle cupcakes!',
    },
    hero: {
      blessing_line: 'TODDLER CELEBRATION • AGES 2–3 YRS',
      intro_line: 'Come bounce among pastel clouds & rainbow balloons for',
      partner1_name: 'Little Meera',
      partner2_name: 'Turning 3',
      partner1_full_name: 'Meera & Friends',
      partner2_full_name: 'Three Cheers • Toddler Bash',
      tagline: 'Soft-play rainbows, giant soap bubbles & rainbow buttercream sprinkles!',
      invite_line: 'Designed around morning play energy & afternoon naps — join us for pastel soft-play castles, carousel fun, and kid-approved treats.',
      wedding_date: '2027-05-08',
      wedding_city: 'Jubilee Hills, Bengaluru',
      hero_photo: BIRTHDAY_AGE_HERO_IMAGES.age_2_3,
      hashtag: '#MeeraOnCloudThree',
    },
    countdown: {
      countdown_target: '2027-05-08T11:00',
      countdown_label: 'Carousel & Bubble Show Begins In',
      after_event_message: 'Thanks for bouncing, giggling, and celebrating Age 3 with us!',
    },
    dress_code: {
      section_title: 'Cloud Carousel Dress Code',
      dress_code_label: 'Soft Pastels & Comfy Socks',
      attire_summary: 'Powder blue, buttercream yellow, mint, and cozy knits for toddlers ready to play on the soft mats.',
      style_tip: 'Grip socks ready for indoor carousel soft-play zones.',
      swatches: [
        { name: 'Cloud Blue & Cream Knit', hex: '#93C5FD', tagline: 'Boys & Men', note: 'Powder-blue tee, beige linen pants, or cozy knit romper with grip socks.' },
        { name: 'Peach & Buttercream Pastel', hex: '#FDA4AF', tagline: 'Girls & Women', note: 'Playful peach gingham or soft buttercream dress for carousel mats.' },
      ],
    },
    welcome: {
      welcome_title: 'Balloons, Bubbles & Toddler Giggles',
      welcome_message: 'Ages 2 and 3 mean boundless curiosity, wooden carousel horses, and sticky frosting smiles! Parents can sip iced lattes while toddlers safely explore our soft-play cloud castle and acoustic sing-along.',
      closing_note: 'Big toddler hugs — Sneha, Arjun & Little Meera',
    },
    story: {
      story_title: 'Two & Three: Pure Sunshine Years',
      story_text: 'From learning twenty animal sounds to demanding rainbow sprinkles on every pancake, life with a toddler is nonstop color and song.',
      milestones_heading: 'Favorite Toddler Memories',
      milestones: [
        { id: makeUuid('1001', '11'), label: 'First Carousel Ride', date: 'Age 2', description: 'Picked the white pony twice in a row with huge cheers.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_2_3 },
        { id: makeUuid('1001', '12'), label: 'Bubble Garden Afternoon', date: 'Age 2.5', description: 'Turned the terrace into a giant soap-bubble wonderland.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_3_6 },
        { id: makeUuid('1001', '13'), label: 'Cloud Three Party', date: 'May 2027', description: 'Gathering playgroup buddies before afternoon naptime!', photo: BIRTHDAY_AGE_HERO_IMAGES.age_2_3 },
      ],
    },
    events_section: {
      events_title: 'Nap-Friendly Play Schedule',
      events_subtitle: 'All-soft play zone, nut-free snack station & parent espresso corner',
    },
    events: [
      { name: 'Pastel Soft-Play & Bubble Wizard Show', subtitle: 'Toddler-Safe Carousel & Sensory Corner', eventArtwork: 'celebration', startTime: '11:00', endTime: '12:15', dressCode: 'Playful Pastels & Comfy Socks', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.age_2_3 },
      { name: 'Rainbow Sprinkle Cake & Sing-Along', subtitle: 'Two/Three Candle Wish Circle', eventArtwork: 'cake', startTime: '12:15', endTime: '13:00', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.age_2_3 },
    ],
    footer: { footer_names: 'Little Meera • Turning 3', footer_message: 'Made with pastel rainbows & happy giggles • Toddlers 2–3 Yrs' },
  },
  'cosmic-quest-kids': {
    settings: {
      theme_color: 'cosmic-galaxy',
      music_title: 'Starlight Synth Adventure',
      share_image: BIRTHDAY_AGE_HERO_IMAGES.age_8_11,
      share_description: 'Kids 8–11 Yrs Birthday — Cosmic Quest, DIY Neon Slime Lab, Gaming Stations & Galaxy Cake!',
    },
    hero: {
      blessing_line: 'MISSION: DOUBLE DIGITS • KIDS 8–11 YRS',
      intro_line: 'Report to Mission Control & Suit Up for',
      partner1_name: 'Aarush',
      partner2_name: 'Level 10',
      partner1_full_name: 'Captain Aarush Patel',
      partner2_full_name: 'Galactic Explorer • Ages 8–11',
      tagline: 'Slime lab experiments, multiplayer tournament & glow-in-the-dark galaxy cake!',
      invite_line: 'No toddlers, no grown-up speeches — just cool glow wristbands, co-op gaming stations, DIY comet slime & galactic pizza fuel.',
      wedding_date: '2027-07-17',
      wedding_city: 'Koramangala, Bengaluru',
      hero_photo: BIRTHDAY_AGE_HERO_IMAGES.age_8_11,
      hashtag: '#AarushCosmic10',
    },
    countdown: {
      countdown_target: '2027-07-17T16:30',
      countdown_label: 'Starship Ignition Countdown',
      after_event_message: 'Mission Accomplished! Thank you to every astronaut in Squad 10!',
    },
    dress_code: {
      section_title: 'Mission Crew Dress Code',
      dress_code_label: 'Cosmic Galaxy Blues, Metallic Silver & Space Tees',
      attire_summary: 'Deep space navy, star-print hoodies, silver sneakers, or neon slime-lab-friendly casual wear.',
      style_tip: 'Lava-proof washable playwear recommended for the glow slime station!',
      swatches: [
        { name: 'Galaxy Blue & Space Tee', hex: '#1D4ED8', tagline: 'Boys & Men', note: 'Cobalt space hoodie or star-print tee with silver/white sneakers.' },
        { name: 'Starlight Denim & Solar Gold', hex: '#FACC15', tagline: 'Girls & Women', note: 'Holographic silver jacket, dark denim, or bright gold accents.' },
      ],
    },
    welcome: {
      welcome_title: 'Calling All Young Explorers (Ages 8–11)',
      welcome_message: 'Reaching 8, 9, 10, or 11 is a huge deal — you officially graduate to real co-op tournaments, glow-in-the-dark science experiments, and zero-parent trivia quests!\n\nGrab your neon glow band at check-in and claim your squad team.',
      closing_note: 'Over & out — Captain Aarush & Parents',
    },
    story: {
      story_title: 'Flight Log to Year 10',
      story_text: 'From building LEGO Saturn V rockets to leading the school robotics relay — ten orbit cycles down and infinite galaxies to go!',
      milestones_heading: 'Astronaut Achievements',
      milestones: [
        { id: makeUuid('1001', '11'), label: 'First Robotics Trophy', date: 'Age 8', description: 'Built a mini lunar rover that crossed the finish line first.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_8_11 },
        { id: makeUuid('1001', '12'), label: 'Midnight Meteor Watch', date: 'Age 9', description: 'Counted twelve shooting stars from our roof telescope.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_13_17 },
        { id: makeUuid('1001', '13'), label: 'Mission Double Digits', date: 'July 2027', description: 'Celebrating 10 with slime labs, gaming & Saturn lanterns.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_8_11 },
      ],
    },
    events_section: {
      events_title: 'Space Station Agenda',
      events_subtitle: 'Supervised kids gaming & activity zone with separate parent lounge nearby',
    },
    events: [
      { name: 'Glow Slime Lab & Co-Op Console Tournament', subtitle: 'DIY Galaxy Slime Jars & Mario Kart Heats', eventArtwork: 'party', dressCode: 'Space Tees, Hoodies & Glowing Sneakers', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.age_8_11 },
      { name: 'Cosmic Saturn Cake & Pinata Drop', subtitle: 'Glow-Stick Countdown Wish & Prizes', eventArtwork: 'cake', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.age_8_11 },
    ],
    footer: { footer_names: 'Aarush • Cosmic Quest (Ages 8–11)', footer_message: 'Next Stop: Orbit 11 • Kids 8–11 Yrs Edition' },
  },
  'vintage-distillery-milestone': {
    settings: {
      theme_color: 'oak-reserve',
      music_title: 'Barrel Reserve Blues & Jazz',
      share_image: BIRTHDAY_AGE_HERO_IMAGES.age_30_55,
      share_description: 'Adults 30–55 Yrs Milestone — Warm walnut dining lounge, vintage vinyl jazz, fine tastings & family toasts.',
    },
    hero: {
      blessing_line: 'OAK & AMBER LOUNGE • ADULTS 30–55',
      intro_line: 'Raise a cut-crystal glass beside warm candlelight with',
      partner1_name: 'Vikramaditya',
      partner2_name: '45th Chapter',
      partner1_full_name: 'Vikramaditya Mehta',
      partner2_full_name: 'Aged With Grace • Supper Club',
      tagline: 'Rich conversation, vinyl classics, dark ganache & unforgettable company',
      invite_line: 'Stepping away from frantic schedules for one unhurried evening around a candlelit walnut table of closest family and old friends.',
      wedding_date: '2027-07-10',
      wedding_city: 'Nariman Point, Mumbai',
      hero_photo: BIRTHDAY_AGE_HERO_IMAGES.age_30_55,
      hashtag: '#VikramOakAndAmber',
    },
    countdown: {
      countdown_target: '2027-07-10T19:30',
      countdown_label: 'Supper Lounge Opens In',
      after_event_message: 'Thank you for every story, laugh, and toast shared around our table.',
    },
    dress_code: {
      section_title: 'Supper Club Attire',
      dress_code_label: 'Smart Evening Linen & Tailored Earth Tones',
      attire_summary: 'Walnut brown, charcoal tailoring, silk slip dresses, or crisp open-collar linen blazers.',
      style_tip: 'Relaxed smart-casual elegance — no ties required.',
      swatches: [
        { name: 'Oak Reserve & Charcoal Blazer', hex: '#7C4A2D', tagline: 'Boys & Men', note: 'Unstructured wool blazer, linen open-collar shirt & espresso loafers.' },
        { name: 'Amber Silk & Earth Tones', hex: '#D97706', tagline: 'Girls & Women', note: 'Warm bronze, olive silk separates, or evening cocktail attire.' },
      ],
    },
    welcome: {
      welcome_title: 'Good Years Taste Even Richer Together',
      welcome_message: 'In your thirties, forties, and fifties, the greatest luxury isn’t noise — it’s three unhurried hours around one warm table with the people who know your whole journey.\n\nExpect aged single malts & zero-proof botanical infusions, live vinyl records, and heartfelt toasts.',
      closing_note: 'Warmly — Priya & Vikramaditya',
    },
    events: [
      { name: 'Aperitif Tasting & Vinyl Record Hour', subtitle: 'Walnut Library Bar & Acoustic Quartet', eventArtwork: 'toast', dressCode: 'Smart Evening Linen, Earth Tones & Loafers', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.age_30_55 },
      { name: 'Candlelit Supper & Artisanal Fig Cake', subtitle: 'Heartfelt Family & Friends Speeches', eventArtwork: 'dinner', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.age_30_55 },
    ],
    footer: { footer_names: 'Vikramaditya • Chapter 45', footer_message: 'Crafted for 30th–55th Adult Milestones' },
  },
  'emerald-heirloom-jubilee': {
    settings: {
      theme_color: 'heritage-emerald',
      music_title: 'Classical Sitar & Morning Tea Strings',
      share_image: BIRTHDAY_AGE_HERO_IMAGES.age_60_plus,
      share_description: 'Elders 60+ Golden Years Celebration — Morning blessings, courtyard tea, family stories & cherished honor feast.',
      sound_effects: false,
      celebration_age: '70 Golden Years',
      candle_count: 7,
    },
    hero: {
      blessing_line: 'HONORING GOLDEN YEARS • SENIORS 60+ YRS',
      intro_line: 'With deepest love and gratitude, our three generations honor',
      partner1_name: 'Dada Ji Harihar',
      partner2_name: '70 Golden Years',
      partner1_full_name: 'Shri Harihar Prasad Sharma',
      partner2_full_name: 'Seventy Luminous Years of Wisdom',
      tagline: 'Jasmine garlands, multi-generational hugs & thanking the pillar of our home',
      invite_line: 'Join our children, grandchildren, lifelong colleagues, and neighbors for an accessible afternoon of prayers, vintage slideshows & heritage feast.',
      wedding_date: '2027-11-14',
      wedding_city: 'Civil Lines, Jaipur',
      hero_photo: BIRTHDAY_AGE_HERO_IMAGES.age_60_plus,
      hashtag: '#DadaJiTurns70',
    },
    countdown: {
      countdown_target: '2027-11-14T15:30',
      countdown_label: 'Courtyard Blessing Ceremony In',
      after_event_message: 'Your warmth and presence blessed our family milestone beyond words.',
    },
    dress_code: {
      section_title: 'Heritage Courtyard Dress Code',
      dress_code_label: 'Traditional Silk, Crisp Linen Kurtas & Soft Sarees',
      attire_summary: 'Warm emerald, antique ivory, muted gold chanderi sarees, or comfortable breathable silk kurtas.',
      style_tip: 'Bring a light pashmina shawl for pleasant late-afternoon courtyard breezes.',
      swatches: [
        { name: 'Emerald Silk Kurta & Bandi', hex: '#166534', tagline: 'Boys & Men', note: 'Breathable linen kurta-pajama or embroidered emerald Nehru jacket.' },
        { name: 'Raw Silk Saree & Marigold Gold', hex: '#D97706', tagline: 'Girls & Women', note: 'Chanderi silk saree or ivory suit with antique gold borders & pashmina.' },
      ],
    },
    welcome: {
      welcome_title: 'Celebrating Seventy Years of Grace & Strength',
      welcome_message: 'Seven decades of quiet integrity, Sunday morning wisdom, and carrying an entire family forward deserves our deepest gratitude.\n\nWe have thoughtfully chosen a ground-floor sunlit courtyard with comfortable cushioned seating, gentle acoustic melodies, and traditional warm hospitality.',
      closing_note: 'With reverence & joy — All Children & Grandchildren',
    },
    family: {
      family_section_title: 'Honored Lovingly By Three Generations',
      side1_heading: 'Children & Spouses',
      side2_heading: 'Grandchildren & Elders',
      compliments_heading: 'With Blessings & Warmest Regards',
      hosted_by: 'Hosted by Dr. Kavita, Rajesh & All Seven Grandchildren',
      partner1_family_name: 'Dr. Kavita & Rajesh Sharma',
      partner1_family_city: 'Civil Lines, Jaipur',
      partner2_family_name: 'Aarav, Diya, Kabir & Cousins',
      partner2_family_city: 'Grandchildren Tribute Committee',
    },
    story: {
      story_title: 'Seventy Chapters of Wisdom',
      story_text: 'From cycling five miles to university in the 1970s to teaching every grandchild their first chess opening, every decade glows with quiet kindness.',
      milestones_heading: 'Heirloom Memories',
      milestones: [
        { id: makeUuid('1001', '11'), label: 'Engineering & Early Career', date: '1978', description: 'Built bridges and lifelong friendships across northern India.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_60_plus },
        { id: makeUuid('1001', '12'), label: 'Becoming Dada Ji', date: '2012', description: 'Nothing outshines the pride of holding his first grandchild.', photo: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet },
        { id: makeUuid('1001', '13'), label: '70 Golden Years Gathering', date: 'November 2027', description: 'All three generations embracing under one marigold arch.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_60_plus },
      ],
    },
    events_section: {
      events_title: 'Comfortable Afternoon Heritage Program',
      events_subtitle: 'Wheelchair-friendly courtyard, cushioned seating, light diet options & doorstep valet',
    },
    events: [
      { name: 'Morning Shanti Blessing & Diya Lighting', subtitle: 'Courtyard Prayer & Jasmine Welcome', eventArtwork: 'pooja', startTime: '15:30', endTime: '16:45', dressCode: 'Traditional Silk, Linen Kurta & Saree', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.age_60_plus },
      { name: 'Family Photo Reel & Grandchildren Tribute', subtitle: 'Porcelain Masala Chai & Almond Cake Cutting', eventArtwork: 'cake', startTime: '17:00', endTime: '18:15', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.age_60_plus },
    ],
    guest_info: {
      info_title: 'Accessibility & Comfort Guide',
      items: [
        { id: makeUuid('1001', '41'), title: 'Step-Free Courtyard Seating', category: 'general', body: 'All ceremonies & dining take place on the flat garden-level veranda with ergonomic chairs.' },
        { id: makeUuid('1001', '42'), title: 'Complimentary Doorstep Valet', category: 'travel', body: 'Drop off right at the marigold archway — complimentary attendant valet handles parking.' },
        { id: makeUuid('1001', '43'), title: 'Low-Sugar & Classic Menu', category: 'etiquette', body: 'Sugar-free mithai, warm herbal teas & gentle comfort courses prepared alongside traditional dishes.' },
        { id: makeUuid('1001', '44'), title: 'Blessings Over Gifts', category: 'gifts', body: 'Your presence and a handwritten blessing card are the only gifts our family treasures.' },
      ],
    },
    footer: { footer_names: 'Dada Ji Harihar • 70 Golden Years', footer_message: 'Honoring elders 60+ with warmth, gratitude & family love' },
  },
  'golden-milestone': {
    settings: {
      theme_color: 'champagne-noir',
      sound_effects: false,
      celebration_age: 'Turning 25',
      candle_count: 5,
    },
  },
  'little-astronaut-boy': {
    settings: {
      theme_color: 'midnight-lullaby',
      music_title: 'Moonlight Music Box & Star Chimes',
      share_image: BIRTHDAY_AGE_HERO_IMAGES.boy_astronaut,
      share_description: 'Baby Boy 1st Orbit Birthday — Teddy bears, glowing crescent moons & starlight nursery celebration!',
      sound_effects: false,
      celebration_age: '1st Orbit',
      candle_count: 1,
    },
    hero: {
      blessing_line: 'BABY BOY 1ST BIRTHDAY • ORBIT ONE',
      intro_line: 'Join Mom & Dad under warm starlight lanterns to celebrate',
      partner1_name: 'Baby Reyansh',
      partner2_name: 'First Orbit',
      partner1_full_name: 'Baby Reyansh Nair',
      partner2_full_name: 'One Year Around the Stars',
      tagline: 'Knitted teddy astronauts, glowing planet lanterns & sweetest first smash cake',
      invite_line: 'Twelve moonlit months of nursery lullabies, tiny yawns, and first steps bring us together for a cozy afternoon tea.',
      wedding_date: '2027-08-22',
      wedding_city: 'Koramangala, Bengaluru',
      hero_photo: BIRTHDAY_AGE_HERO_IMAGES.boy_astronaut,
      hashtag: '#ReyanshOrbitOne',
    },
    countdown: {
      countdown_target: '2027-08-22T16:30',
      countdown_label: 'Starship Nursery Doors Open In',
      after_event_message: 'Thank you for orbiting Baby Reyansh’s magical first birthday!',
    },
    dress_code: {
      section_title: 'Starlight Nursery Dress Code',
      dress_code_label: 'Midnight Navy, Starlight Gold & Soft Ivory',
      attire_summary: 'Cozy navy knits, cream linen separates, and subtle gold stars — comfort first for carrying little ones.',
      style_tip: 'Slip-on flats or soft soles welcome on the carpeted play deck.',
      swatches: [
        { name: 'Midnight Navy Knit & Chinos', hex: '#1E3A8A', tagline: 'Boys & Men', note: 'Cozy starry navy sweater, cream cotton shirt, and relaxed trousers.' },
        { name: 'Starlight Ivory & Soft Gold', hex: '#FDE68A', tagline: 'Girls & Women', note: 'Flowy cream linen dress or cashmere wrap with gentle gold jewelry.' },
      ],
    },
    welcome: {
      welcome_title: 'One Little Boy, One Big Universe',
      welcome_message: 'From midnight bottle feeds under glowing star projectors to waving at the evening moon, Reyansh has made our whole world brighter.\n\nWe planned a peaceful afternoon terrace gathering with soft cushions, baby music corner, and warm hospitality.',
      closing_note: 'To the moon & back — Tanya, Rohit & Baby Reyansh',
    },
    family: {
      family_section_title: 'Flight Crew & Family Blessings',
      side1_heading: 'Co-Pilots (Parents)',
      side2_heading: 'Grandparents & Cheer Squad',
      hosted_by: 'Hosted by Tanya & Rohit Nair',
      partner1_family_name: 'Tanya & Rohit Nair',
      partner1_family_city: 'Koramangala, Bengaluru',
      partner2_family_name: 'Dada, Dadi, Nana & Nani',
      partner2_family_city: 'Kochi & Bengaluru',
    },
    story: {
      story_title: 'Twelve Moonbeams of Firsts',
      story_text: 'Every month brought a tiny new superpower — rolling over on the space mat, laughing at shadow puppets, and waving bye-bye to the moon.',
      milestones_heading: 'Mission Logs (Months 1–12)',
      milestones: [
        { id: makeUuid('1009', '11'), label: 'First Starlight Smile', date: 'Month 2', description: 'Smiled back at the rotating planet mobile above his crib.', photo: BIRTHDAY_AGE_HERO_IMAGES.boy_astronaut },
        { id: makeUuid('1009', '12'), label: 'Lift-Off Crawl', date: 'Month 8', description: 'Chased his blue teddy bear clear across the nursery rug.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_1 },
        { id: makeUuid('1009', '13'), label: 'Touchdown One!', date: 'August 2027', description: 'Diving hands-first into vanilla bean starlight cake.', photo: BIRTHDAY_AGE_HERO_IMAGES.boy_astronaut },
      ],
    },
    events: [
      { name: 'Starlight Nursery Meet & Teddy Corner', subtitle: 'Soft Play Moon Mat & Polaroid Keepsakes', eventArtwork: 'celebration', startTime: '16:30', endTime: '17:30', dressCode: 'Navy, Star Gold & Cozy Linen', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.boy_astronaut },
      { name: 'First Orbit Smash Cake & Candle Wish', subtitle: 'Single Candle Blessing Ceremony', eventArtwork: 'cake', startTime: '17:45', endTime: '18:30', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.boy_astronaut },
    ],
    footer: { footer_names: 'Baby Reyansh • 1st Orbit', footer_message: 'Loved to the moon & back • Baby Boy 0–2 Yrs' },
  },
  'fairy-petal-baby-girl': {
    settings: {
      theme_color: 'ivory-buttercream',
      music_title: 'Morning Garden Harp & Butterfly Chimes',
      share_image: BIRTHDAY_AGE_HERO_IMAGES.girl_fairy,
      share_description: 'Baby Girl 1st Birthday — Sunlit ivory conservatory, translucent butterflies & blush peony cake!',
      sound_effects: false,
      celebration_age: 'Turning ONE',
      candle_count: 1,
    },
    hero: {
      blessing_line: 'BABY GIRL 1ST BIRTHDAY • FAIRY GARDEN',
      intro_line: 'Follow delicate paper butterflies into a sunlit garden for',
      partner1_name: 'Baby Aria',
      partner2_name: 'Turning One',
      partner1_full_name: 'Little Princess Aria Verma',
      partner2_full_name: 'Blossom Chapter • First Birthday Tea',
      tagline: 'Blush peonies, fluttering silk butterflies & one rose-gold candle morning',
      invite_line: 'Our sweet garden rose is turning ONE! Join her proud parents and grandparents for morning espresso, floral pastries, and soft conservatory play.',
      wedding_date: '2027-09-12',
      wedding_city: 'Vasant Vihar, New Delhi',
      hero_photo: BIRTHDAY_AGE_HERO_IMAGES.girl_fairy,
      hashtag: '#AriaButterflyOne',
    },
    countdown: {
      countdown_target: '2027-09-12T10:30',
      countdown_label: 'Butterfly Conservatory Opens In',
      after_event_message: 'Thank you for showering Baby Aria’s first year with so much tenderness!',
    },
    dress_code: {
      section_title: 'Conservatory Tea Dress Code',
      dress_code_label: 'Cream Linen, Blush Petal & Soft Sage',
      attire_summary: 'Sunlit floral tea dresses, pearl ivory shirts, pastel cardigans, and breathable summer linens.',
      style_tip: 'Block heels or flats ideal for garden stone paths.',
      swatches: [
        { name: 'Porcelain Ivory Linen Shirt', hex: '#FFFBF5', tagline: 'Boys & Men', note: 'Crisp ivory cotton shirt, soft sage chinos, and garden loafers.' },
        { name: 'Petal Blush & Tea Floral', hex: '#F9A8D4', tagline: 'Girls & Women', note: 'Sunlit floral tea dress in blush rose, peach, or soft sage green.' },
      ],
    },
    welcome: {
      welcome_title: 'A Sunlit Morning for Our Little Flower',
      welcome_message: 'Aria spent her first year giggling at swaying garden leaves and reaching for butterfly mobiles above her crib.\n\nEverything is bathed in warm morning light with cushioned lawn picnic blankets, organic baby treats, and gentle harp strings.',
      closing_note: 'With overflowing love — Mira, Kunal & Baby Aria',
    },
    family: {
      family_section_title: 'Raised in a Circle of Tenderness',
      side1_heading: 'Mom & Dad',
      side2_heading: 'Grandparents & Fairy Godmothers',
      hosted_by: 'Hosted by Mira & Kunal Verma',
      partner1_family_name: 'Mira & Kunal Verma',
      partner1_family_city: 'Vasant Vihar, New Delhi',
      partner2_family_name: 'Grandparents & Sisters',
      partner2_family_city: 'New Delhi & Chandigarh',
    },
    story: {
      story_title: 'Blossoms of Year One',
      story_text: 'From her first sunlit stroll through the rose garden to saying "Ma-ma" during storytime, every petal of this year has been pure wonder.',
      milestones_heading: 'Garden Diary',
      milestones: [
        { id: makeUuid('100a', '11'), label: 'First Conservatory Picnic', date: 'Month 4', description: 'Watched sunbeams dance across linen cushions all morning.', photo: BIRTHDAY_AGE_HERO_IMAGES.girl_fairy },
        { id: makeUuid('100a', '12'), label: 'Fluttering Fairy Laugh', date: 'Month 9', description: 'Giggled endlessly whenever paper butterflies spun overhead.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_2_3 },
        { id: makeUuid('100a', '13'), label: 'First Birthday Petal Tea', date: 'September 2027', description: 'Celebrating One under a conservatory roof filled with roses.', photo: BIRTHDAY_AGE_HERO_IMAGES.girl_fairy },
      ],
    },
    events: [
      { name: 'Orangerie Flower Crown Bar & Stroll', subtitle: 'Petite Floral Hoops & Stroller Lawn', eventArtwork: 'celebration', startTime: '10:30', endTime: '11:30', dressCode: 'Cream Linen, Ivory, Blush & Sage', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.girl_fairy },
      { name: 'Rose-Gold Candle Wish & Peony Cake', subtitle: 'Baby Aria’s First Cake Cutting', eventArtwork: 'cake', startTime: '11:45', endTime: '12:30', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.girl_fairy },
    ],
    footer: { footer_names: 'Baby Aria • 1st Birthday', footer_message: 'Sunlit petals & sweet beginnings • Baby Girl 0–2 Yrs' },
  },
  'comic-superhero-hq': {
    settings: {
      theme_color: 'comic-pop',
      music_title: 'Heroic Brass & Action Percussion',
      share_image: BIRTHDAY_AGE_HERO_IMAGES.boy_superhero,
      share_description: 'Issue #7 Special Edition — Assemble at Superhero HQ for caped training, obstacle course & action cake!',
      sound_effects: false,
      celebration_age: 'Turning 7',
      candle_count: 7,
      section_order: ['events', 'story', 'video', 'rsvp', 'contact', 'guestbook'],
    },
    hero: {
      blessing_line: 'ISSUE #07 • BOYS COMIC HEROES (3–12 YRS)',
      intro_line: 'Signal in the skyline! Report to Secret HQ for',
      partner1_name: 'Captain Veer',
      partner2_name: 'Turning 7',
      partner1_full_name: 'Super Veer Deshmukh',
      partner2_full_name: 'Edition #7 • Rooftop Hero Academy',
      tagline: 'BAM! Seven sparks of bravery, cape missions & skyscraper birthday energy!',
      invite_line: 'Agents ages 3 to 12: suit up in your favorite jersey or hero cape for ninja obstacle courses, power-mask crafting & sparkler cake!',
      wedding_date: '2027-09-25',
      wedding_city: 'Bandra West, Mumbai',
      hero_photo: BIRTHDAY_AGE_HERO_IMAGES.boy_superhero,
      hashtag: '#VeerSquadIssue7',
    },
    countdown: {
      countdown_target: '2027-09-25T16:30',
      countdown_label: 'Mission Briefing Launches In',
      after_event_message: 'MISSION COMPLETE! Thanks to every Super-Agent who saved the cake!',
    },
    cake: {
      cake_heading: 'Power Surge Cake',
      cake_subheading: 'Tap to blow out all 7 hero candles',
      candle_count: 7,
    },
    dress_code: {
      section_title: 'Hero HQ Dress Code',
      dress_code_label: 'Comic Colors, Capes & Action Sneakers',
      attire_summary: 'Cobalt blue, crimson red, canary gold comic graphic tees — or show off your favorite hero cape!',
      style_tip: 'Sneakers mandatory for rooftop obstacle relays!',
      swatches: [
        { name: 'Hero Cobalt & Comic Cape', hex: '#2563EB', tagline: 'Boys & Men', note: 'Royal blue superhero tee, dark denim & fast rooftop sneakers.' },
        { name: 'Power Crimson & Gold Badge', hex: '#DC2626', tagline: 'Girls & Women', note: 'Bright red jacket, golden lightning pins & athletic comfort wear.' },
      ],
    },
    welcome: {
      welcome_title: 'Attention Junior Heroes: Report for Cake!',
      welcome_message: 'Commander Veer is turning SEVEN and HQ needs backup!\n\nExpect laser-maze agility runs, build-your-own lightning gauntlet station, pizza refueling pods, and a rooftop lightning-bolt cake Finale!',
      closing_note: 'Up, up & away — Commander Veer & Ground Control (Mom & Dad)',
    },
    story: {
      story_title: 'Origin Story Chronicles',
      story_text: 'Every superhero needs an origin tale. Here are Veer’s biggest hero feats from sandbox rescue missions to bike-without-training-wheels velocity.',
      milestones_heading: 'Comic Book Issues #1–#7',
      milestones: [
        { id: makeUuid('100b', '11'), label: 'Discovered Cape Velocity', date: 'Issue #3', description: 'Swore a red towel cape increased living-room running speed 200%.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_3_6 },
        { id: makeUuid('100b', '12'), label: 'Two-Wheel Turbo Launch', date: 'Issue #5', description: 'No training wheels needed down the entire park trail.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_8_11 },
        { id: makeUuid('100b', '13'), label: 'Hero HQ Birthday Assemble', date: 'Issue #7', description: 'Recruiting the whole school crew for the ultimate obstacle bash.', photo: BIRTHDAY_AGE_HERO_IMAGES.boy_superhero },
      ],
    },
    events: [
      { name: 'Agent Check-In & Cape Armory Station', subtitle: 'Custom Lightning Badges & Hero Mask Craft', eventArtwork: 'celebration', startTime: '16:30', endTime: '17:30', dressCode: 'Capes, Comic Tees & Fast Sneakers', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.boy_superhero },
      { name: 'Skyline Sparkler Cake & Refuel Pizzeria', subtitle: 'Seven Candles & Hero Loot Packs', eventArtwork: 'cake', startTime: '18:45', endTime: '20:00', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.boy_superhero },
    ],
    footer: { footer_names: 'Captain Veer • Issue #7', footer_message: 'To Be Continued... Boys 3–12 Comic Action Edition' },
  },
  'mermaid-lagoon-girls': {
    settings: {
      theme_color: 'turquoise-pearl',
      music_title: 'Crystal Tide Harp & Sea Chimes',
      share_image: BIRTHDAY_AGE_HERO_IMAGES.girl_mermaid,
      share_description: 'Under the Shimmering Lagoon — Pearl treasure hunt, iridescent shell crafts & mermaid sparkle cake!',
      sound_effects: false,
      celebration_age: 'Turning 8',
      candle_count: 8,
    },
    hero: {
      blessing_line: 'MERMAID LAGOON • GIRLS 3–12 YRS',
      intro_line: 'Dive through sunlit turquoise waves to celebrate',
      partner1_name: 'Princess Tara',
      partner2_name: 'Turning 8',
      partner1_full_name: 'Mermaid Tara Malhotra',
      partner2_full_name: 'Pearl Kingdom • Splash & Sparkle Soirée',
      tagline: 'Sunlit sea-glass waves, glowing oyster pearls & iridescent ocean magic!',
      invite_line: 'Mermaids & ocean explorers: join us for pearl charm bracelet crafting, bubble dome magic, coral cupcakes & lagoon cake wishes.',
      wedding_date: '2027-10-03',
      wedding_city: 'Juhu Coast, Mumbai',
      hero_photo: BIRTHDAY_AGE_HERO_IMAGES.girl_mermaid,
      hashtag: '#TaraPearlLagoon',
    },
    countdown: {
      countdown_target: '2027-10-03T16:00',
      countdown_label: 'Lagoon Clamshell Opens In',
      after_event_message: 'Sending mermaid waves of thanks for celebrating with Tara!',
    },
    cake: {
      cake_heading: 'Lagoon Wish Ritual',
      cake_subheading: 'Tap a flame or blow out all 8 pearl candles',
      candle_count: 8,
    },
    dress_code: {
      section_title: 'Pearl Lagoon Dress Code',
      dress_code_label: 'Seafoam Aqua, Lavender & Shimmering Pearl',
      attire_summary: 'Coastal pastels in sea-glass turquoise, iridescent lilac, shell pink, or breezy resort linen.',
      style_tip: 'Sandals or comfortable garden sneakers for the pearl hunt.',
      swatches: [
        { name: 'Lagoon Teal Linen & Cream', hex: '#2DD4BF', tagline: 'Boys & Men', note: 'Breezy aqua resort shirt, cream cotton shorts or trousers, and sandals.' },
        { name: 'Pearl Lavender & Coral Glow', hex: '#C084FC', tagline: 'Girls & Women', note: 'Iridescent lilac tulle or coral shimmer sundress with pearl clips.' },
      ],
    },
    welcome: {
      welcome_title: 'Welcome to the Pearl Lagoon Kingdom',
      welcome_message: 'Whether she’s swimming laps like a dolphin or painting pastel seashells every Sunday afternoon, Tara’s eighth year sparkles under bright skies!\n\nBring your best ocean spirit for shimmer face art, pearl crafting, and underwater treasure hints.',
      closing_note: 'Sparkling waves — Tara, Nisha & Dev',
    },
    story: {
      story_title: 'Treasures Along the Shore',
      story_text: 'From her very first ocean wave jump in Goa to collecting dozens of pink scallop shells on beach walks, the sea always brings out Tara’s brightest smile.',
      milestones_heading: 'Mermaid Keepsakes',
      milestones: [
        { id: makeUuid('100c', '11'), label: 'First Splash Adventure', date: 'Age 3', description: 'Learned to float kicking pastel glitter floaties.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_3_6 },
        { id: makeUuid('100c', '12'), label: 'The Pink Shell Box', date: 'Age 6', description: 'Curated thirty treasures from beaches across two coasts.', photo: BIRTHDAY_AGE_HERO_IMAGES.girl_mermaid },
        { id: makeUuid('100c', '13'), label: 'Queen of the 8th Tide', date: 'October 2027', description: 'Eight bright pearl candles with every friend at the lagoon.', photo: BIRTHDAY_AGE_HERO_IMAGES.girl_mermaid },
      ],
    },
    events: [
      { name: 'Iridescent Shell Jewelry & Glitter Bar', subtitle: 'Create Your Own Pearl Necklace', eventArtwork: 'celebration', startTime: '16:00', endTime: '17:15', dressCode: 'Aqua, Lavender, Coral & Shimmer Sequins', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.girl_mermaid },
      { name: 'Sea-Glass Cake Wish & Gelato Stand', subtitle: 'Eight Candles & Mermaid Swirl Cones', eventArtwork: 'cake', startTime: '18:30', endTime: '19:45', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.girl_mermaid },
    ],
    footer: { footer_names: 'Tara • Mermaid Lagoon (Age 8)', footer_message: 'Made of stardust & sea foam • Girls 3–12 Yrs' },
  },
  'velvet-festival-pass': {
    settings: {
      theme_color: 'holographic-pass',
      music_title: 'Backstage Vinyl & Loft Electronic Mix',
      share_image: BIRTHDAY_AGE_HERO_IMAGES.teen_festival,
      share_description: 'ALL-ACCESS VIP PASS — Live vinyl listening lounge, mocktail bar & midnight sparkler drop!',
      sound_effects: false,
      celebration_age: '18th Edition',
      candle_count: 8,
      section_order: ['events', 'story', 'video', 'rsvp', 'contact', 'guestbook'],
    },
    hero: {
      blessing_line: 'VIP BACKSTAGE PASS • TEENS 13–19 YRS',
      intro_line: 'All-Access Wristband Authorized for',
      partner1_name: 'Zoya Sen',
      partner2_name: '18th Edition',
      partner1_full_name: 'Zoya Sen • Headliner',
      partner2_full_name: 'Velvet Vinyl Fest • Midnight Loft',
      tagline: 'No confetti clichés — just analog turntables, holographic passes & the squad’s top setlist',
      invite_line: 'Scan in at the terrace listening room for curated vinyl sets, cold-brew tonic bars, Polaroid strip booths, and sparkler countdown.',
      wedding_date: '2027-10-16',
      wedding_city: 'Hauz Khas, New Delhi',
      hero_photo: BIRTHDAY_AGE_HERO_IMAGES.teen_festival,
      hashtag: '#ZoyaVIP18',
    },
    countdown: {
      countdown_target: '2027-10-16T19:00',
      countdown_label: 'Doors & Soundcheck Begin In',
      after_event_message: 'Encore complete! Thanks for making 18 iconic from open to last track.',
    },
    cake: {
      cake_heading: 'After-Hours Birthday Drop',
      cake_subheading: 'Tap to blow out all 8 chrome candles',
      candle_count: 8,
    },
    dress_code: {
      section_title: 'Backstage VIP Dress Code',
      dress_code_label: 'Monochrome Streetwear, Leather & Chrome',
      attire_summary: 'All-black denim, oversized leather jackets, silver chains, or Y2K metallics built for the vinyl loft.',
      style_tip: 'Statement boots or crisp sneakers — dancing starts early.',
      swatches: [
        { name: 'All-Black Leather & Chrome', hex: '#09090B', tagline: 'Boys & Men', note: 'Oversized monochrome hoodie or leather jacket paired with silver rings.' },
        { name: 'Laser Violet & Metallic Glam', hex: '#A855F7', tagline: 'Girls & Women', note: 'Silver satin, dark streetwear denim & statement backstage boots.' },
      ],
    },
    welcome: {
      welcome_title: 'Waitlist Cleared: Welcome Backstage',
      welcome_message: 'Eighteen calls for something genuinely memorable — less banquet hall, more intimate late-evening vinyl studio.\n\nDrop your must-play song request when you RSVP, grab a custom laminated lanyard at the door, and let’s spin till midnight.',
      closing_note: 'See you front row — Zoya',
    },
    story: {
      story_title: 'B-Sides & Backstage Memories',
      story_text: 'From bedroom guitar covers at thirteen to hauling crates at indie gigs — these are the liner notes from turning eighteen.',
      milestones_heading: 'Tracklist Timeline',
      milestones: [
        { id: makeUuid('100d', '11'), label: 'First Cassette & Headphones', date: 'Track 01 • Age 13', description: 'Built the playlist everyone still borrows on road trips.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_13_17 },
        { id: makeUuid('100d', '12'), label: 'School Amphitheatre Encore', date: 'Track 02 • Age 16', description: 'Closed the autumn fest with three encores under rainlights.', photo: BIRTHDAY_AGE_HERO_IMAGES.teen_festival },
        { id: makeUuid('100d', '13'), label: 'Headlining Chapter 18', date: 'Track 03 • May 2027', description: 'One penthouse deck, dual turntables & every favorite person.', photo: BIRTHDAY_AGE_HERO_IMAGES.teen_festival },
      ],
    },
    events: [
      { name: 'Check-In, Lanyards & Analog Listening Hour', subtitle: 'Loft Vinyl Bar & Yuzu Espresso Tonics', eventArtwork: 'toast', startTime: '19:00', endTime: '20:30', dressCode: 'Monochrome Streetwear, Leather Jackets & Silver', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.teen_festival },
      { name: 'Charcoal Sparkler Cake & Midnight Noodles', subtitle: 'Late-Night Comfort Cart on the Terrace', eventArtwork: 'cake', startTime: '22:15', endTime: '23:45', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.teen_festival },
    ],
    footer: { footer_names: 'Zoya • VIP Fest Pass 18', footer_message: 'All Access • Teens & Young Creators (13–19 Yrs)' },
  },
  'couture-botanical-women': {
    settings: {
      theme_color: 'alabaster-rose',
      music_title: 'Chamber Cello & Salon Strings',
      share_image: BIRTHDAY_AGE_HERO_IMAGES.women_couture,
      share_description: 'Sunlit Parisian Garden Soirée — Pressed floral patisserie cake, rose spritz & golden-hour portraits!',
      sound_effects: false,
      celebration_age: 'Chapter 30',
      candle_count: 6,
    },
    hero: {
      blessing_line: 'BOTANICAL ATELIER • WOMEN 20+ YRS',
      intro_line: 'With warm affection, you are invited into a golden-hour garden salon for',
      partner1_name: 'Nandini Singh',
      partner2_name: 'Chapter 30',
      partner1_full_name: 'Nandini Elizabeth Singh',
      partner2_full_name: 'Orangerie Soirée • Blooms & Toasts',
      tagline: 'Pressed wildflowers, deckle-edge poetry, rosé coupes & unhurried friendship',
      invite_line: 'Stepping into a sunlit thirty beneath ivy-draped limestone arches — join close friends and family for long-table grazing, string music, and pressed-flower cake.',
      wedding_date: '2027-11-06',
      wedding_city: 'Lutyens’ New Delhi',
      hero_photo: BIRTHDAY_AGE_HERO_IMAGES.women_couture,
      hashtag: '#NandiniInBloom',
    },
    countdown: {
      countdown_target: '2027-11-06T17:00',
      countdown_label: 'Orangerie Doors Open In',
      after_event_message: 'Thank you for bringing such warmth, beauty, and laughter to our garden table.',
    },
    dress_code: {
      section_title: 'Orangerie Couture Dress Code',
      dress_code_label: 'Silk Slip Dresses, Natural Ecru Linen & Rose',
      attire_summary: 'Parisian garden elegance in champagne silk, olive sage tailoring, dusty rose, or crisp ivory linen.',
      style_tip: 'Wedges or classic flats encouraged for the stone terrace lawn.',
      swatches: [
        { name: 'Ecru Linen & Olive Blazer', hex: '#6B9B76', tagline: 'Boys & Men', note: 'Relaxed ivory or olive-sage linen blazer with tailored cream trousers.' },
        { name: 'Camellia Rose Silk Slip', hex: '#D95884', tagline: 'Girls & Women', note: 'Dusty rose or champagne summer silk dress with garden-ready flats.' },
      ],
    },
    welcome: {
      welcome_title: 'Golden Light, Old Friends & Fresh Peonies',
      welcome_message: 'Turning another luminous decade deserves slow sunlight, linen tablecloths, handmade place notes, and the women and family who have carried every season beside me.\n\nNo rushed schedule — linger over chilled white peach spritzes, bespoke bouquets to carry home, and heartfelt stories.',
      closing_note: 'With grace & gratitude — Nandini',
    },
    story: {
      story_title: 'Notes From A Radiant Decade',
      story_text: 'Ten years of architecture studio deadlines, solo journeys through Kyoto and Provence, rescued stray dogs, and Friday dinners that turned friends into sisters.',
      milestones_heading: 'Selected Letters',
      milestones: [
        { id: makeUuid('100e', '11'), label: 'First Studio Keys', date: 'Chapter 24', description: 'Celebrated our very first client commission on floor cushions.', photo: BIRTHDAY_AGE_HERO_IMAGES.age_30_55 },
        { id: makeUuid('100e', '12'), label: 'Spring in Kyoto', date: 'Chapter 27', description: 'Sketched cherry-blossom courtyards until notebooks overflowed.', photo: BIRTHDAY_AGE_HERO_IMAGES.women_couture },
        { id: makeUuid('100e', '13'), label: 'Thirty in Full Bloom', date: 'November 2027', description: 'One long candlelit limestone table surrounded by dearest hearts.', photo: BIRTHDAY_AGE_HERO_IMAGES.women_couture },
      ],
    },
    events: [
      { name: 'Orangerie Rosé Spritz & Bouquet Bar', subtitle: 'Craft Your Own Garden Posy Upon Arrival', eventArtwork: 'toast', startTime: '17:00', endTime: '18:30', dressCode: 'Silk Slip Dresses, Linen, Ecru, Sage & Dusty Rose', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.women_couture },
      { name: 'Pressed-Petal Cake & Keepsake Polaroids', subtitle: 'Golden-Hour Candlelight Finale', eventArtwork: 'cake', startTime: '20:30', endTime: '22:00', posterImageUrl: BIRTHDAY_AGE_HERO_IMAGES.women_couture },
    ],
    footer: { footer_names: 'Nandini • Botanical Couture', footer_message: 'An Editorial Garden Birthday • Women 20+ Collection' },
  },
  'royal-express-giftbox': {
    settings: {
      theme_color: 'royal-express-teal',
      music_title: 'Royal Courtyard Strings & Lullaby',
      share_image: '/images/birthday-templates/royal-express-giftbox/hero.jpg',
      share_description: 'Tap to unbox the Royal Express gift box & celebrate turning ONE with marigold magic and cake!',
      sound_effects: false,
      celebration_age: 'Turning One',
      candle_count: 1,
    },
    hero: {
      blessing_line: 'WAHEGURU JI KA SHUKRANA • 1ST BIRTHDAY',
      intro_line: 'A royal gift box awaits — come celebrate',
      partner1_name: 'Tashmeen',
      partner2_name: 'Turning One',
      partner1_full_name: 'Little Prince Tashmeen',
      partner2_full_name: 'Royal Express & Marigold Carnival',
      tagline: 'Twelve magical months of first giggles, tiny footsteps & endless blessings',
      invite_line: 'Board the Royal Express beneath carved Mughal arches for marigold photo corners, toy train rides, crown cake & joyful family celebrations!',
      wedding_date: '2027-01-16',
      wedding_city: 'Ludhiana, Punjab',
      hero_photo: '/images/birthday-templates/royal-express-giftbox/hero.jpg',
      hashtag: '#TashmeenTurnsOne',
    },
    countdown: {
      countdown_target: '2027-01-16T17:30',
      countdown_label: 'Royal Gift Unboxing Begins In',
      after_event_message: 'Thank you for showering our little prince with love and blessings on his 1st Birthday!',
    },
    cake: {
      cake_heading: 'Crown Cake Wish',
      cake_subheading: 'Tap to blow out the candle & make a blessing',
      candle_count: 1,
    },
    events_section: {
      events_title: 'Royal Celebration Program',
      events_subtitle: 'All aboard the Royal Express — toy-train rides, crown cake cutting & family feast',
    },
    dress_code: {
      section_title: 'Royal Celebration Dress Code',
      dress_code_label: 'Peacock Teal, Marigold Gold & Pearl Ivory',
      attire_summary: 'Festive Indo-western silhouettes, chikankari kurtas, silk dupattas, and joyful marigold or teal tones.',
      style_tip: 'Juttis or cushioned flats ideal for the marigold courtyard lawn.',
      swatches: [
        { name: 'Peacock Teal Kurta & Jacket', hex: '#0E4D5C', tagline: 'Boys & Men', note: 'Teal embroidered Nehru jacket or pearl-ivory silk kurta with juttis.' },
        { name: 'Marigold & Rose Terracotta', hex: '#E89624', tagline: 'Girls & Women', note: 'Warm marigold, dusty rose, or ivory chikankari lehenga & sarees.' },
      ],
    },
    welcome: {
      welcome_title: 'Ek Saal Ka Jashn — Welcome Aboard!',
      welcome_message: 'From his very first smile to tiny footsteps chasing sunlight across the courtyard, these twelve months have turned our home into a kingdom of joy.\n\nJoin Mom, Dad, and Grandparents for an evening of toy-train rides, brass diyas, marigold garlands, and Candle #1 wishes!',
      closing_note: 'With endless love — Mom, Dad & Grandparents',
    },
    story: {
      story_title: 'Twelve Months of Royal Wonder',
      story_text: 'Every giggle, tiny jutti step, and bedtime lullaby stitched together a year we will treasure forever.',
      milestones_heading: 'Story Chapters',
      milestones: [
        { id: makeUuid('1011', '11'), label: 'A Little Star Arrived', date: 'Month 0 • Arrival', description: 'Wrapped in marigold warmth, blessings, and lullabies inside the carved family cradle.', photo: '/images/birthday-templates/royal-express-giftbox/milestone.jpg' },
        { id: makeUuid('1011', '12'), label: 'Tiny Juttis & Giggles', date: 'Months 4–8 • First Smiles', description: 'Golden bell rattles, colorful spinning tops, and adorable first laughs.', photo: '/images/birthday-templates/royal-wax-seal-keepsake/milestone.jpg' },
        { id: makeUuid('1011', '13'), label: 'All Aboard Royal Express', date: 'Month 12 • Turning One', description: 'Lights, crown cake, and everyone who loves him gathered under one courtyard sky.', photo: '/images/birthday-templates/royal-express-giftbox/hero.jpg' },
      ],
    },
    family: {
      family_section_title: 'With Love & Blessings From',
      side1_heading: 'Parents',
      side2_heading: 'Grandparents',
      hosted_by: 'Hosted by Tashmeen’s Parents & Grandparents',
      request_line: 'With Waheguru’s grace, our entire family joyfully welcomes you to celebrate Tashmeen turning One.',
      partner1_family_name: 'Mom & Dad',
      partner1_family_city: 'Ludhiana, Punjab',
      partner1_mother_name: 'Harleen Kaur',
      partner1_father_name: 'Gurpreet Singh',
      partner2_family_name: 'Dadi, Dadu, Nani & Nanu',
      partner2_family_city: 'Sarabha Nagar, Ludhiana',
      partner2_mother_name: 'Dadi & Nani',
      partner2_father_name: 'Dadu & Nanu',
      with_best_compliments_from: ['Chacha & Chachi', 'Masi & Masad Ji', 'Mama & Mami Ji'],
      family_members: [
        { id: makeUuid('1011', '01'), side: 'Parents', relation: 'Proud Mom & Dad', name: 'Harleen & Gurpreet', photo: '/images/birthday-templates/royal-express-giftbox/milestone.jpg' },
        { id: makeUuid('1011', '02'), side: 'Elders', relation: 'Blessings & Love', name: 'Dadi & Dadu', photo: '/images/birthday-templates/royal-express-giftbox/hero.jpg' },
      ],
    },
    gallery: {
      gallery_title: 'Royal Keepsake Gallery',
      gallery_subtitle: 'Twelve magical months illustrated in watercolor memories',
      albums: [
        {
          id: makeUuid('1011', '21'),
          album_name: 'Royal Express Year One',
          caption: 'From cradle lullabies to the first birthday express',
          cover_photo: '/images/birthday-templates/royal-express-giftbox/hero.jpg',
          photos: [
            { id: makeUuid('1011', '31'), image: '/images/birthday-templates/royal-express-giftbox/hero.jpg', caption: 'All aboard the Royal Express!' },
            { id: makeUuid('1011', '32'), image: '/images/birthday-templates/royal-express-giftbox/milestone.jpg', caption: 'Carved cradle & blessings' },
            { id: makeUuid('1011', '33'), image: '/images/birthday-templates/royal-wax-seal-keepsake/milestone.jpg', caption: 'Tiny embroidered juttis & golden bell' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1011', '31'), image: '/images/birthday-templates/royal-express-giftbox/hero.jpg', caption: 'All aboard the Royal Express!', album: 'Royal Express Year One' },
        { id: makeUuid('1011', '32'), image: '/images/birthday-templates/royal-express-giftbox/milestone.jpg', caption: 'Carved cradle & blessings', album: 'Royal Express Year One' },
        { id: makeUuid('1011', '33'), image: '/images/birthday-templates/royal-wax-seal-keepsake/milestone.jpg', caption: 'Tiny juttis & golden bell rattle', album: 'Royal Express Year One' },
      ],
    },
    video: {
      video_section_title: 'Royal Gift Box Reveal Film',
      video_subtitle: 'Rewatch our animated gift box unboxing announcement anytime',
      videos: [
        {
          id: makeUuid('1011', '41'),
          video_title: 'Royal Gift Box — Invitation Unboxing Reveal',
          video_category: 'Invitation Film',
          video_source: 'upload',
          video_file_url: '/videos/birthday-gates/royal-express-open-box.mp4',
          thumbnail: '/images/birthday-templates/royal-express-giftbox/hero.jpg',
          video_caption: 'Peacock-teal velvet box untying inside the sunlit Mughal courtyard.',
        },
      ],
    },
    rsvp: {
      rsvp_title: 'RSVP for Tashmeen',
      rsvp_intro: 'Please let us know whether you can join us aboard the Royal Express!',
      rsvp_deadline: '2027-01-10',
      confirmation_message: 'Hooray! Your royal seats are reserved — we cannot wait to celebrate with you!',
    },
    guest_info: {
      guest_info_title: 'Celebration Guide',
      guest_info_subtitle: 'Valet, stroller access & dress palette tips',
      info_blocks: [
        { id: makeUuid('1011', '51'), type: 'dress', title: 'Festive Palette', body: 'Peacock Teal, Marigold Gold, Pearl Ivory, or Rose Terracotta Indo-western attire.' },
        { id: makeUuid('1011', '52'), type: 'parking', title: 'Valet & Stroller Access', body: 'Complimentary valet parking and step-free lawn pathways for strollers & elders.' },
        { id: makeUuid('1011', '53'), type: 'gifts', title: 'Your Blessings Are Enough', body: 'Your warm presence and a blessing on Tashmeen’s wishing wall mean the world to us!' },
      ],
    },
    contact: {
      contact_title: 'Family Contact Desk',
      contacts: [
        { id: makeUuid('1011', '61'), label: 'Parents Desk', name: 'Gurpreet & Harleen', phone: '+91 98140 11223', whatsapp: '+91 98140 11223' },
        { id: makeUuid('1011', '62'), label: 'Venue Desk', name: 'Grand Marigold Lawn', phone: '+91 161 400 3030' },
      ],
    },
    wishes: [
      { id: makeUuid('1011', '71'), name: 'Dadi & Dadu', relation: 'Grandparents', message: 'Waheguru bless our little prince with lifelong health, laughter, and endless happiness!', approved: true },
      { id: makeUuid('1011', '72'), name: 'Masi & Masad Ji', relation: 'Family', message: 'Happy 1st Birthday to the sweetest Maharaja in town — counting down to the crown cake!', approved: true },
    ],
    events: [
      {
        name: 'Royal Express Toy Train & Carnival Play',
        subtitle: 'Bubble Magic Show & Mini Toy Train Rides',
        quote: 'All aboard the miniature train — bubbles, wooden toys & endless little giggles',
        description: 'Guided mini toy-train rides around the lotus pool alongside giant soap bubbles, balloon twisters, and toddler play corners.',
        eventArtwork: 'party',
        eventDate: '2027-01-16',
        startTime: '18:15',
        endTime: '19:30',
        venueName: 'The Grand Marigold Lawn',
        venueAddress: 'Ferozepur Road, Near Sarabha Nagar, Ludhiana',
        venueCity: 'Ludhiana',
        venueAreaPublic: 'Sarabha Nagar, Ludhiana',
        mapLink: 'https://maps.google.com/?q=Sarabha+Nagar+Ludhiana',
        dressCode: 'Peacock Teal, Marigold Gold & Pearl Ivory',
        posterImageUrl: '/images/birthday-templates/royal-express-giftbox/milestone.jpg',
      },
      {
        name: 'Royal Crown Cake Cutting & Punjabi Feast',
        subtitle: 'Candle #1 Wish Ceremony & Gourmet Dinner',
        quote: 'One golden crown, one glowing candle, and a whole village singing Happy Birthday',
        description: 'Tashmeen blows out his very first birthday candle atop the royal crown cake, followed by wood-fired chaat and family feast.',
        eventArtwork: 'cake',
        eventDate: '2027-01-16',
        startTime: '19:30',
        endTime: '21:30',
        venueName: 'The Grand Marigold Lawn',
        venueAddress: 'Ferozepur Road, Near Sarabha Nagar, Ludhiana',
        venueCity: 'Ludhiana',
        venueAreaPublic: 'Sarabha Nagar, Ludhiana',
        mapLink: 'https://maps.google.com/?q=Sarabha+Nagar+Ludhiana',
        dressCode: 'Royal Festive Attire',
        posterImageUrl: '/images/birthday-templates/royal-express-giftbox/hero.jpg',
      },
    ],
    footer: { footer_names: 'Tashmeen • Royal Express 1st Birthday', footer_message: 'Crafted with love & marigold blessings' },
  },
  'birthday-mela-carnival': {
    settings: {
      theme_color: 'mela-terracotta',
      music_title: 'Cheerful Mela Marimba & Bells',
      share_image: '/images/birthday-templates/birthday-mela-carnival/hero.jpg',
      share_description: 'Open your Birthday Mela gift! Ek saal ki masti, dher saari khushiyan — jungle friends, bunting & cake!',
      sound_effects: false,
      celebration_age: 'Turning 1',
      candle_count: 1,
    },
    hero: {
      blessing_line: 'THE GRAND LITTLE CELEBRATION • BIRTHDAY MELA',
      intro_line: 'With lots of love & little magic, celebrate',
      partner1_name: 'Aarav',
      partner2_name: 'Turning 1',
      partner1_full_name: 'Little Star Aarav',
      partner2_full_name: 'One Year of Love & Little Adventures',
      tagline: 'Ek saal ki masti, dher saari khushiyan — our little star is turning ONE!',
      invite_line: 'Step right into our sunlit Birthday Mela with cute safari pals, triangle bunting, ring-toss games, bubbles, and a crown birthday cake!',
      wedding_date: '2027-01-18',
      wedding_city: 'Ludhiana, Punjab',
      hero_photo: '/images/birthday-templates/birthday-mela-carnival/hero.jpg',
      hashtag: '#AaravBirthdayMela',
    },
    countdown: {
      countdown_target: '2027-01-18T17:00',
      countdown_label: 'Birthday Mela Gates Open In',
      after_event_message: 'Thank you for filling Aarav’s Birthday Mela with giggles, balloons, and warm hugs!',
    },
    cake: {
      cake_heading: 'Mela Cake Wish',
      cake_subheading: 'Tap to blow out Aarav’s first candle',
      candle_count: 1,
    },
    events_section: {
      events_title: 'Birthday Mela Program',
      events_subtitle: 'Sunlit ring-toss games, bubble magic & sweet first birthday feast',
    },
    dress_code: {
      section_title: 'Birthday Mela Dress Code',
      dress_code_label: 'Sunny Cream, Terracotta & Comfortable Playwear',
      attire_summary: 'Breezy sunlit creams, warm terracotta, sunny mustard, and sage cottons made for lawn games and bubbles.',
      style_tip: 'Comfortable play clothes & sneakers for kids jumping into ring-toss booths!',
      swatches: [
        { name: 'Sage Linen & Sunny Shirt', hex: '#65A30D', tagline: 'Boys & Men', note: 'Airy cream cotton shirt or sage casuals with grass-friendly sneakers.' },
        { name: 'Terracotta & Sunshine Floral', hex: '#C25949', tagline: 'Girls & Women', note: 'Breezy warm terracotta, mustard, or vanilla gingham garden outfits.' },
      ],
    },
    welcome: {
      welcome_title: 'Let’s Make Some Mela Memories!',
      welcome_message: 'Our tiny bundle of joy is turning ONE! We would love to celebrate this bright, joyful milestone with the people who make our world brighter.\n\nExpect sunshine, ring-toss stalls, floating soap bubbles, warm masala chai, and lots of birthday cake!',
      closing_note: 'Lots of love — Aarav’s Mom, Dad & Family',
    },
    story: {
      story_title: 'Little Star Adventures',
      story_text: 'From tiny morning yawns to clapping along to every dholki beat, Aarav’s first year has been pure sunshine.',
      milestones_heading: 'Mela Memory Snapshots',
      milestones: [
        { id: makeUuid('1012', '11'), label: 'First Sunlit Giggle', date: 'Month 3 • Spring', description: 'Discovered soap bubbles floating across the garden veranda.', photo: '/images/birthday-templates/birthday-mela-carnival/milestone.jpg' },
        { id: makeUuid('1012', '12'), label: 'Safari Animal Friends', date: 'Month 8 • Summer', description: 'Adopted plush elephant, lion cub, and monkey buddies for every nap.', photo: '/images/birthday-templates/birthday-mela-carnival/hero.jpg' },
        { id: makeUuid('1012', '13'), label: 'The Big Birthday Mela', date: 'Month 12 • Turning 1', description: 'Gathering all family & little friends under sunlit bunting garlands.', photo: '/images/birthday-templates/birthday-mela-carnival/hero.jpg' },
      ],
    },
    family: {
      family_section_title: 'Mela Hosts & Family',
      side1_heading: 'Parents',
      side2_heading: 'Blessings From',
      hosted_by: 'Hosted by Aarav’s Parents & Grandparents',
      request_line: 'Come join our little birthday mela with smiles, hugs, and playful cheer.',
      partner1_family_name: 'Riya & Kabir Sharma',
      partner1_family_city: 'Ludhiana, Punjab',
      partner1_mother_name: 'Riya Sharma',
      partner1_father_name: 'Kabir Sharma',
      partner2_family_name: 'Grandparents & Cousins',
      partner2_family_city: 'Model Town, Ludhiana',
      partner2_mother_name: 'Dadi & Nani',
      partner2_father_name: 'Dadu & Nanu',
      with_best_compliments_from: ['Chachu & Chachi', 'Bua & Fufaji', 'All Little Playmates'],
      family_members: [
        { id: makeUuid('1012', '01'), side: 'Parents', relation: 'Birthday Hosts', name: 'Riya & Kabir', photo: '/images/birthday-templates/birthday-mela-carnival/hero.jpg' },
      ],
    },
    gallery: {
      gallery_title: 'Birthday Mela Scrapbook',
      gallery_subtitle: 'Sunlit moments from Aarav’s first year',
      albums: [
        {
          id: makeUuid('1012', '21'),
          album_name: 'Year One Mela',
          caption: 'Sunshine, safari pals & bunting garlands',
          cover_photo: '/images/birthday-templates/birthday-mela-carnival/hero.jpg',
          photos: [
            { id: makeUuid('1012', '31'), image: '/images/birthday-templates/birthday-mela-carnival/hero.jpg', caption: 'Jungle friends & birthday cake!' },
            { id: makeUuid('1012', '32'), image: '/images/birthday-templates/birthday-mela-carnival/milestone.jpg', caption: 'Ring-toss booth & bubble fun' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1012', '31'), image: '/images/birthday-templates/birthday-mela-carnival/hero.jpg', caption: 'Jungle friends & birthday cake', album: 'Year One Mela' },
        { id: makeUuid('1012', '32'), image: '/images/birthday-templates/birthday-mela-carnival/milestone.jpg', caption: 'Ring-toss & bubble corner', album: 'Year One Mela' },
      ],
    },
    video: {
      video_section_title: 'Birthday Mela Gift Reveal Film',
      video_subtitle: 'Tap play to rewatch Aarav’s festive carnival box opening',
      videos: [
        {
          id: makeUuid('1012', '41'),
          video_title: 'Birthday Mela — Gift Chest Opening Reveal',
          video_category: 'Invitation Film',
          video_source: 'upload',
          video_file_url: '/videos/birthday-gates/birthday-mela-open-gift.mp4',
          thumbnail: '/images/birthday-templates/birthday-mela-carnival/hero.jpg',
          video_caption: 'Striped birthday gift chest unwrapping with balloons & jungle pals.',
        },
      ],
    },
    rsvp: {
      rsvp_title: 'Will You Join Our Mela?',
      rsvp_intro: 'We can’t wait to celebrate Aarav’s big milestone with you and your little ones!',
      rsvp_deadline: '2027-01-12',
      confirmation_message: 'Yay! See you under the bunting garlands at The Celebration Garden!',
    },
    guest_info: {
      guest_info_title: 'Mela Details',
      guest_info_subtitle: 'Good to know before you arrive',
      info_blocks: [
        { id: makeUuid('1012', '51'), type: 'dress', title: 'Mela Attire', body: 'Breezy creams, terracotta, sunny yellows, sage green, and comfortable play clothes for kids!' },
        { id: makeUuid('1012', '52'), type: 'parking', title: 'Garden Entry', body: 'Stroller-friendly garden lawn with easy courtyard drop-off.' },
      ],
    },
    contact: {
      contact_title: 'Reach Out To Us',
      contacts: [
        { id: makeUuid('1012', '61'), label: 'Mom & Dad', name: 'Kabir Sharma', phone: '+91 98155 22334', whatsapp: '+91 98155 22334' },
      ],
    },
    wishes: [
      { id: makeUuid('1012', '71'), name: 'Nani & Nanu', relation: 'Grandparents', message: 'May our little sunshine always laugh just as brightly as he does today!', approved: true },
      { id: makeUuid('1012', '72'), name: 'Bua Ji', relation: 'Aunt', message: 'Cannot wait to play ring-toss and share birthday cake with our Birthday Star!', approved: true },
    ],
    events: [
      {
        name: 'Mela Welcome, Ring-Toss & Bubble Magic',
        subtitle: 'Outdoor Lawn Games & Carnival Stalls',
        quote: 'Colorful triangle bunting, wooden ring-toss & giggles under golden sunlight',
        description: 'Step into the sunlit tent pavilion with wooden ring-toss booths, bubble machines, face painting, and jungle-friend mascots.',
        eventArtwork: 'celebration',
        eventDate: '2027-01-18',
        startTime: '17:00',
        endTime: '18:15',
        venueName: 'The Celebration Garden',
        venueAddress: 'Sarabha Nagar Road, Ludhiana',
        venueCity: 'Ludhiana',
        venueAreaPublic: 'Ludhiana, Punjab',
        mapLink: 'https://maps.google.com/?q=Ludhiana,Punjab',
        dressCode: 'Sunny Cream, Terracotta, Sage & Comfy Playwear',
        posterImageUrl: '/images/birthday-templates/birthday-mela-carnival/milestone.jpg',
      },
      {
        name: 'First Birthday Cake Cutting & Mela Feast',
        subtitle: 'Candle #1 Song, Sweet Counters & Family Dinner',
        quote: 'Ek saal ki masti, dher saari khushiyan & one bright first candle',
        description: 'Gather around the storybook cake with Haathi Raja & friends before enjoying wood-fired snacks, chaat counters & mango lassi.',
        eventArtwork: 'cake',
        eventDate: '2027-01-18',
        startTime: '18:30',
        endTime: '20:30',
        venueName: 'The Celebration Garden',
        venueAddress: 'Sarabha Nagar Road, Ludhiana',
        venueCity: 'Ludhiana',
        venueAreaPublic: 'Ludhiana, Punjab',
        mapLink: 'https://maps.google.com/?q=Ludhiana,Punjab',
        dressCode: 'Festive Casual',
        posterImageUrl: '/images/birthday-templates/birthday-mela-carnival/hero.jpg',
      },
    ],
    footer: { footer_names: 'Aarav • Birthday Mela', footer_message: 'See you at the Birthday Mela! • Ek Saal Ki Masti' },
  },
  'royal-wax-seal-keepsake': {
    settings: {
      theme_color: 'rosewood-ivory',
      music_title: 'Warm Strings & Keepsake Waltz',
      share_image: '/images/birthday-templates/royal-wax-seal-keepsake/hero.jpg',
      share_description: 'Break the crimson wax seal to open an heirloom birthday keepsake invitation bathed in warm candlelight.',
      sound_effects: false,
      celebration_age: 'First Milestone',
      candle_count: 1,
    },
    hero: {
      blessing_line: 'SEALED KEEPSAKE EDITION • BIRTHDAY INVITATION',
      intro_line: 'With warm affection and heartfelt gratitude, please celebrate',
      partner1_name: 'Ananya Kapoor',
      partner2_name: 'First Milestone',
      partner1_full_name: 'Ananya Kapoor',
      partner2_full_name: 'A Candlelit Heirloom Celebration',
      tagline: 'Deckle-edged cotton stationery, golden bell chimes & cherished wishes sealed in wax',
      invite_line: 'Break the rosewood wax seal to enter an intimate celebration of family stories, handwritten time-capsule notes, candlelit cake cutting, and golden-hour toasts.',
      wedding_date: '2027-02-14',
      wedding_city: 'Chandigarh',
      hero_photo: '/images/birthday-templates/royal-wax-seal-keepsake/hero.jpg',
      hashtag: '#AnanyaKeepsake',
    },
    countdown: {
      countdown_target: '2027-02-14T16:30',
      countdown_label: 'Keepsake Celebration Opens In',
      after_event_message: 'Thank you for adding your handwritten blessing to our timeless family keepsake capsule.',
    },
    cake: {
      cake_heading: 'Keepsake Candle Ritual',
      cake_subheading: 'Tap a flame or blow out the candles together',
      candle_count: 5,
    },
    dress_code: {
      section_title: 'Heirloom Table Dress Code',
      dress_code_label: 'Ivory Linen, Rosewood Crimson & Champagne',
      attire_summary: 'Timeless tea-time tailoring, cashmere cardigans, dusty rose silk, and warm champagne gold details.',
      style_tip: 'Garden heels or loafers suited for conservatory limestone.',
      swatches: [
        { name: 'Deckle Ivory & Charcoal Tailoring', hex: '#FAF5EB', tagline: 'Boys & Men', note: 'Crisp cream linen shirt, navy/charcoal blazer & rosewood pocket square.' },
        { name: 'Rosewood Crimson & Antique Gold', hex: '#882B3A', tagline: 'Girls & Women', note: 'Wine velvet, dusty rose silk, or champagne heirloom shawl.' },
      ],
    },
    welcome: {
      welcome_title: 'A Note Sealed With Love',
      welcome_message: 'Some birthdays pass in a flash, while others deserve heavy cotton paper, fresh garden roses, and unhurried time together around one warm table.\n\nCome add your heartfelt wish to our keepsake capsule and celebrate with floral tea, heirloom desserts, and music.',
      closing_note: 'With warmth & gratitude — The Kapoor Family',
    },
    events_section: {
      events_title: 'Keepsake Celebration Program',
      events_subtitle: 'Afternoon botanical tea, time-capsule notes & candlelit cake supper',
    },
    story: {
      story_title: 'Treasures & Keepsake Chapters',
      story_text: 'Tiny embroidered shoes, an antique brass rattle, pressed wildflowers, and family letters collected across joyful seasons.',
      milestones_heading: 'Heirloom Album',
      milestones: [
        { id: makeUuid('1013', '11'), label: 'Embroidered Keepsakes', date: 'Chapter 01', description: 'Handcrafted velvet juttis, golden chimes, and painted wooden tops.', photo: '/images/birthday-templates/royal-wax-seal-keepsake/milestone.jpg' },
        { id: makeUuid('1013', '12'), label: 'Sunlit Tea & Roses', date: 'Chapter 02', description: 'Pressed botanicals, golden taper candles, and afternoon family stories.', photo: '/images/birthday-templates/royal-wax-seal-keepsake/hero.jpg' },
        { id: makeUuid('1013', '13'), label: 'Candlelight Wish Table', date: 'Chapter 03', description: 'Toasts, floral cake cutting, and handwritten letters for future birthdays.', photo: '/images/birthday-templates/royal-wax-seal-keepsake/hero.jpg' },
      ],
    },
    family: {
      family_section_title: 'Hosted With Warmth',
      side1_heading: 'Hosts',
      side2_heading: 'Family Elders',
      hosted_by: 'Hosted by The Kapoor Family',
      request_line: 'Your heartfelt presence and written blessing for our keepsake capsule is all we wish for.',
      partner1_family_name: 'Meera & Siddharth Kapoor',
      partner1_family_city: 'Sector 9, Chandigarh',
      partner1_mother_name: 'Meera Kapoor',
      partner1_father_name: 'Siddharth Kapoor',
      partner2_family_name: 'Kapoor & Malhotra Elders',
      partner2_family_city: 'Chandigarh',
      partner2_mother_name: 'Dadi & Nani',
      partner2_father_name: 'Dadu & Nanu',
      with_best_compliments_from: ['Dev & Tara', 'Rohan & Simran', 'All Family Friends'],
      family_members: [
        { id: makeUuid('1013', '01'), side: 'Hosts', relation: 'Parents', name: 'Meera & Siddharth Kapoor', photo: '/images/birthday-templates/royal-wax-seal-keepsake/hero.jpg' },
      ],
    },
    gallery: {
      gallery_title: 'Keepsake Folio',
      gallery_subtitle: 'Heirloom moments preserved in watercolor warmth',
      albums: [
        {
          id: makeUuid('1013', '21'),
          album_name: 'Keepsake Highlights',
          caption: 'Candlelight, floral cake & heirloom charms',
          cover_photo: '/images/birthday-templates/royal-wax-seal-keepsake/hero.jpg',
          photos: [
            { id: makeUuid('1013', '31'), image: '/images/birthday-templates/royal-wax-seal-keepsake/hero.jpg', caption: 'Two-tier floral cake & brass chime' },
            { id: makeUuid('1013', '32'), image: '/images/birthday-templates/royal-wax-seal-keepsake/milestone.jpg', caption: 'Crimson velvet juttis & golden bell' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1013', '31'), image: '/images/birthday-templates/royal-wax-seal-keepsake/hero.jpg', caption: 'Two-tier floral cake & brass chime', album: 'Keepsake Highlights' },
        { id: makeUuid('1013', '32'), image: '/images/birthday-templates/royal-wax-seal-keepsake/milestone.jpg', caption: 'Crimson velvet juttis & golden bell', album: 'Keepsake Highlights' },
      ],
    },
    video: {
      video_section_title: 'Wax-Sealed Invitation Film',
      video_subtitle: 'Tap play to rewatch the deckle-edge envelope unsealing reveal',
      videos: [
        {
          id: makeUuid('1013', '41'),
          video_title: 'Wax-Sealed Keepsake — Envelope Opening Reveal',
          video_category: 'Invitation Film',
          video_source: 'upload',
          video_file_url: '/videos/birthday-gates/wax-seal-open-envelope.mp4',
          thumbnail: '/images/birthday-templates/royal-wax-seal-keepsake/hero.jpg',
          video_caption: 'Rosewood wax seal releasing the deckle-edge cotton invitation.',
        },
      ],
    },
    rsvp: {
      rsvp_title: 'RSVP',
      rsvp_intro: 'Kindly let us know whether you will join our keepsake celebration.',
      rsvp_deadline: '2027-02-05',
      confirmation_message: 'Your seat at our keepsake table is warmly reserved!',
    },
    guest_info: {
      guest_info_title: 'Evening Notes',
      guest_info_subtitle: 'Dress palette & keepsake corner details',
      info_blocks: [
        { id: makeUuid('1013', '51'), type: 'dress', title: 'Attire Palette', body: 'Ivory linen, dusty rose, rosewood crimson, and warm champagne gold.' },
        { id: makeUuid('1013', '52'), type: 'gifts', title: 'Time Capsule Table', body: 'Cotton stationery cards & wax stamps will be ready for your handwritten keepsake wish.' },
      ],
    },
    contact: {
      contact_title: 'Hospitality Desk',
      contacts: [
        { id: makeUuid('1013', '61'), label: 'Host Contact', name: 'Siddharth Kapoor', phone: '+91 98760 44556', whatsapp: '+91 98760 44556' },
      ],
    },
    wishes: [
      { id: makeUuid('1013', '71'), name: 'Dadi & Dadu', relation: 'Grandparents', message: 'May every birthday ahead bloom with grace, health, and warm laughter!', approved: true },
      { id: makeUuid('1013', '72'), name: 'Masi Ji', relation: 'Aunt', message: 'Already writing a special letter for the keepsake box — see you on the 14th!', approved: true },
    ],
    events: [
      {
        name: 'Rosewood Tea & Time-Capsule Note Bar',
        subtitle: 'Botanical Chai, Handwritten Keepsake Cards & Portraits',
        quote: 'Ink, wax stamps & unhurried afternoon conversations on cotton rag paper',
        description: 'Write a keepsake blessing on deckle-edge stationery and seal it in rosewood wax beside botanical iced teas and scones.',
        eventArtwork: 'toast',
        eventDate: '2027-02-14',
        startTime: '16:30',
        endTime: '18:00',
        venueName: 'Rosewood Conservatory Lawn',
        venueAddress: 'Sector 9 Heritage Gardens, Chandigarh',
        venueCity: 'Chandigarh',
        venueAreaPublic: 'Sector 9, Chandigarh',
        mapLink: 'https://maps.google.com/?q=Sector+9+Chandigarh',
        dressCode: 'Ivory Linen, Rosewood Crimson & Champagne Gold',
        posterImageUrl: '/images/birthday-templates/royal-wax-seal-keepsake/milestone.jpg',
      },
      {
        name: 'Candlelit Cake Wish & Family Supper',
        subtitle: 'Two-Tier Floral Cake & Chamber String Music',
        quote: 'A single tapered flame reflected in crystal glasses and proud smiles',
        description: 'Family and grandparents gather around the sunlit conservatory table for live acoustic strings, heirloom cake cutting, and dinner.',
        eventArtwork: 'cake',
        eventDate: '2027-02-14',
        startTime: '18:15',
        endTime: '20:15',
        venueName: 'Rosewood Conservatory Lawn',
        venueAddress: 'Sector 9 Heritage Gardens, Chandigarh',
        venueCity: 'Chandigarh',
        venueAreaPublic: 'Sector 9, Chandigarh',
        mapLink: 'https://maps.google.com/?q=Sector+9+Chandigarh',
        dressCode: 'Classic Festive',
        posterImageUrl: '/images/birthday-templates/royal-wax-seal-keepsake/hero.jpg',
      },
    ],
    footer: { footer_names: 'Ananya • Wax-Sealed Keepsake', footer_message: 'Sealed with rosewood wax & cherished blessings' },
  },
  'velvet-ring-exchange': {
    settings: {
      theme_color: 'garnet-champagne',
      music_title: 'Candlelight Velvet Violin Sonata',
      share_image: ENGAGEMENT_HERO_IMAGES.velvet_ring,
      share_description: 'Velvet Ring Exchange & Champagne Sagai — Celebrating Aarav & Meera.',
    },
    hero: {
      blessing_line: 'RING EXCHANGE • VELVET EDITION',
      intro_line: 'With love and elders’ grace, join us for the ring exchange of',
      partner1_name: 'Aarav',
      partner2_name: 'Meera',
      tagline: 'Deep garnet velvet, diamond solitaire sparkle & candlelit rose petals',
      hero_photo: ENGAGEMENT_HERO_IMAGES.velvet_ring,
      hashtag: '#AaravMeeraEngaged',
    },
    events: [
      { name: 'Cocktail Welcome & Chunni Blessing', subtitle: 'Rose-Petal Spritz & Family Blessings', posterImageUrl: ENGAGEMENT_HERO_IMAGES.velvet_ring },
      { name: 'Velvet Ring Exchange & Candlelit Gala', subtitle: 'Ring Exchange Under Crystal Chandeliers', posterImageUrl: ENGAGEMENT_HERO_IMAGES.velvet_ring },
    ],
  },
  'roka-marigold-courtyard': {
    settings: {
      theme_color: 'saffron-sandstone',
      music_title: 'Sunlit Courtyard Shehnai & Dholki',
      share_image: ENGAGEMENT_HERO_IMAGES.roka_courtyard,
      share_description: 'Saffron Roka & Shagun Courtyard Celebration — Kabir & Ananya.',
    },
    hero: {
      blessing_line: 'शुभ रोका व शगुन • COURTYARD EDITION',
      intro_line: 'Beneath golden marigold garlands, join the auspicious Roka ceremony of',
      partner1_name: 'Kabir',
      partner2_name: 'Ananya',
      partner1_full_name: 'Kabir Rathore',
      partner2_full_name: 'Ananya Joshi',
      tagline: 'Sunlit sandstone arches, hammered brass shagun trays & joyous dholki beats',
      wedding_date: '2027-11-08',
      wedding_city: 'Udaipur, Rajasthan',
      hero_photo: ENGAGEMENT_HERO_IMAGES.roka_courtyard,
      hashtag: '#KabirAnanyaRoka',
    },
    gallery: {
      albums: [
        {
          id: makeUuid('1009', '22'),
          album_name: 'Courtyard Shagun',
          caption: 'Sandstone arches, marigold floral torans & family warmth',
          cover_photo: ENGAGEMENT_HERO_IMAGES.roka_courtyard,
          photos: [
            { id: makeUuid('1009', '34'), image: ENGAGEMENT_HERO_IMAGES.roka_courtyard, caption: 'Jharokha sunlit Roka courtyard' },
            { id: makeUuid('1009', '35'), image: ENGAGEMENT_HERO_IMAGES.emerald_pearl, caption: 'Evening pearl & lantern courtyard' },
            { id: makeUuid('1009', '36'), image: ENGAGEMENT_HERO_IMAGES.botanical_garden, caption: 'Fresh garlands & floral blessings' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1009', '34'), image: ENGAGEMENT_HERO_IMAGES.roka_courtyard, caption: 'Jharokha sunlit Roka courtyard', album: 'Courtyard Shagun' },
        { id: makeUuid('1009', '35'), image: ENGAGEMENT_HERO_IMAGES.emerald_pearl, caption: 'Evening pearl & lantern courtyard', album: 'Courtyard Shagun' },
        { id: makeUuid('1009', '36'), image: ENGAGEMENT_HERO_IMAGES.botanical_garden, caption: 'Fresh garlands & floral blessings', album: 'Courtyard Shagun' },
      ],
    },
    events: [
      { name: 'Morning Ardas, Tilak & Roka Thali Ritual', subtitle: 'Sacred Shagun, Saffron Sweets & Garlands', eventDate: '2027-11-08', startTime: '10:30', endTime: '13:00', venueName: 'Jharokha Sun Courtyard', venueCity: 'Udaipur', venueAddress: 'Surya Haveli Veranda, Udaipur', dressCode: 'Marigold Yellow, Ivory & Festive Silks', posterImageUrl: ENGAGEMENT_HERO_IMAGES.roka_courtyard },
      { name: 'Courtyard Dholki & Mithai Luncheon', subtitle: 'Live Folk Singers, Mehendi Corners & Royal Thali', eventDate: '2027-11-08', startTime: '13:00', endTime: '16:00', venueName: 'Neem Terrace Lawn', venueCity: 'Udaipur', venueAddress: 'Surya Haveli Veranda, Udaipur', dressCode: 'Radiant Daytime Indian Festive', posterImageUrl: ENGAGEMENT_HERO_IMAGES.roka_courtyard },
    ],
    footer: { footer_names: 'Kabir & Ananya • Shubh Roka', footer_message: 'Sunlit Courtyard Roka & Shagun Celebration' },
  },
  'starlight-rooftop-soiree': {
    settings: {
      theme_color: 'midnight-platinum',
      music_title: 'Midnight Jazz & Rooftop Lounge',
      share_image: ENGAGEMENT_HERO_IMAGES.starlight_rooftop,
      share_description: 'She Said Yes! Rooftop Engagement Cocktail Soirée — Dev & Tara.',
    },
    hero: {
      blessing_line: 'SHE SAID YES • ROOFTOP COCKTAIL SOIREE',
      intro_line: 'Raise a chilled coupe under city stars to celebrate the engagement of',
      partner1_name: 'Dev',
      partner2_name: 'Tara',
      partner1_full_name: 'Dev Oberoi',
      partner2_full_name: 'Tara Nair',
      tagline: 'Midnight skyline lights, cascading champagne tower & acoustic cocktail beats',
      wedding_date: '2027-12-05',
      wedding_city: 'South Mumbai',
      hero_photo: ENGAGEMENT_HERO_IMAGES.starlight_rooftop,
      hashtag: '#DevTaraSaidYes',
    },
    gallery: {
      albums: [
        {
          id: makeUuid('1009', '23'),
          album_name: 'Skyline Nights',
          caption: 'Champagne coupes, orchids & city lights',
          cover_photo: ENGAGEMENT_HERO_IMAGES.starlight_rooftop,
          photos: [
            { id: makeUuid('1009', '37'), image: ENGAGEMENT_HERO_IMAGES.starlight_rooftop, caption: 'Rooftop champagne tower toast' },
            { id: makeUuid('1009', '38'), image: ENGAGEMENT_HERO_IMAGES.velvet_ring, caption: 'Solitaire diamond & candlelit velvet' },
            { id: makeUuid('1009', '39'), image: ENGAGEMENT_HERO_IMAGES.emerald_pearl, caption: 'Moonlit evening celebration reflection' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1009', '37'), image: ENGAGEMENT_HERO_IMAGES.starlight_rooftop, caption: 'Rooftop champagne tower toast', album: 'Skyline Nights' },
        { id: makeUuid('1009', '38'), image: ENGAGEMENT_HERO_IMAGES.velvet_ring, caption: 'Solitaire diamond & candlelit velvet', album: 'Skyline Nights' },
        { id: makeUuid('1009', '39'), image: ENGAGEMENT_HERO_IMAGES.emerald_pearl, caption: 'Moonlit evening celebration reflection', album: 'Skyline Nights' },
      ],
    },
    events: [
      { name: 'Golden-Hour Skyline Aperitifs', subtitle: 'Craft Martinis, Polaroid Strip Booth & Saxophone', eventDate: '2027-12-05', startTime: '19:00', endTime: '21:15', venueName: 'Altitude Observatory Deck', venueCity: 'Mumbai', venueAddress: 'Colaba Seaface Tower, Mumbai', dressCode: 'Midnight Cocktail Chic / Platinum & Black', posterImageUrl: ENGAGEMENT_HERO_IMAGES.starlight_rooftop },
      { name: 'Champagne Tower Toast & Ring Showcase', subtitle: 'Sparkler Toast & Late-Night Vinyl DJ Set', eventDate: '2027-12-05', startTime: '21:15', endTime: '23:55', venueName: 'The Glass Lounge', venueCity: 'Mumbai', venueAddress: 'Colaba Seaface Tower, Mumbai', dressCode: 'Black-Tie Cocktail Elegance', posterImageUrl: ENGAGEMENT_HERO_IMAGES.starlight_rooftop },
    ],
    footer: { footer_names: 'Dev & Tara • She Said Yes!', footer_message: 'Midnight Skyline Engagement Soirée' },
  },
  'botanical-promise-garden': {
    settings: {
      theme_color: 'sage-alabaster',
      music_title: 'Conservatory Acoustic Cello & Harp',
      share_image: ENGAGEMENT_HERO_IMAGES.botanical_garden,
      share_description: 'Conservatory Promise Brunch & Garden Ring Ceremony — Rhea & Vikram.',
    },
    hero: {
      blessing_line: 'CONSERVATORY PROMISE BRUNCH',
      intro_line: 'Amidst blooming roses and sunlit glasshouse arches, celebrate',
      partner1_name: 'Rhea',
      partner2_name: 'Vikram',
      partner1_full_name: 'Rhea Deshmukh',
      partner2_full_name: 'Vikram Menon',
      tagline: 'Soft sage eucalyptus, peony garden blooms & bubbly afternoon toasts',
      wedding_date: '2027-09-26',
      wedding_city: 'Sadashivanagar, Bengaluru',
      hero_photo: ENGAGEMENT_HERO_IMAGES.botanical_garden,
      hashtag: '#RheaVikramBloom',
    },
    gallery: {
      albums: [
        {
          id: makeUuid('1009', '24'),
          album_name: 'Conservatory Blooms',
          caption: 'Sunlit glass arches, blush peonies & garden tables',
          cover_photo: ENGAGEMENT_HERO_IMAGES.botanical_garden,
          photos: [
            { id: makeUuid('1009', '40'), image: ENGAGEMENT_HERO_IMAGES.botanical_garden, caption: 'Sunlit conservatory floral table' },
            { id: makeUuid('1009', '41'), image: ENGAGEMENT_HERO_IMAGES.velvet_ring, caption: 'Morning promise rings & rose petals' },
            { id: makeUuid('1009', '42'), image: ENGAGEMENT_HERO_IMAGES.roka_courtyard, caption: 'Warm heritage courtyard florals' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1009', '40'), image: ENGAGEMENT_HERO_IMAGES.botanical_garden, caption: 'Sunlit conservatory floral table', album: 'Conservatory Blooms' },
        { id: makeUuid('1009', '41'), image: ENGAGEMENT_HERO_IMAGES.velvet_ring, caption: 'Morning promise rings & rose petals', album: 'Conservatory Blooms' },
        { id: makeUuid('1009', '42'), image: ENGAGEMENT_HERO_IMAGES.roka_courtyard, caption: 'Warm heritage courtyard florals', album: 'Conservatory Blooms' },
      ],
    },
    events: [
      { name: 'Glasshouse Mimosa & Botanical Posy Bar', subtitle: 'Wildflower Table Styling & Live String Trio', eventDate: '2027-09-26', startTime: '11:00', endTime: '12:45', venueName: 'The Orangerie Pavilion', venueCity: 'Bengaluru', venueAddress: '14 Botanical Boulevard, Sadashivanagar, Bengaluru', dressCode: 'Soft Sage, Blush Linen & Pastels', posterImageUrl: ENGAGEMENT_HERO_IMAGES.botanical_garden },
      { name: 'Garden Arch Ring Exchange & Patisserie Tea', subtitle: 'Intimate Vows & Artisanal High-Tea Service', eventDate: '2027-09-26', startTime: '12:45', endTime: '15:30', venueName: 'Rose Courtyard Lawn', venueCity: 'Bengaluru', venueAddress: '14 Botanical Boulevard, Sadashivanagar, Bengaluru', dressCode: 'Garden Brunch Chic', posterImageUrl: ENGAGEMENT_HERO_IMAGES.botanical_garden },
    ],
    footer: { footer_names: 'Rhea & Vikram • Garden Promise', footer_message: 'Botanical Glasshouse Engagement Brunch' },
  },
  'emerald-pearl-sagai': {
    settings: {
      theme_color: 'emerald-pearl',
      music_title: 'Royal Durbar Santoor & Strings',
      share_image: ENGAGEMENT_HERO_IMAGES.emerald_pearl,
      share_description: 'Emerald & Pearl Royal Heritage Sagai — Arjun & Diya.',
    },
    hero: {
      blessing_line: 'ROYAL HERITAGE SAGAI • PEARL EDITION',
      intro_line: 'By the candlelight of scalloped arches, our families invite you to the Sagai of',
      partner1_name: 'Arjun',
      partner2_name: 'Diya',
      partner1_full_name: 'Arjun Singhania',
      partner2_full_name: 'Diya Qureshi',
      tagline: 'Deep emerald satin, luminous pearls & scalloped palace archways',
      wedding_date: '2027-11-21',
      wedding_city: 'Hyderabad',
      hero_photo: ENGAGEMENT_HERO_IMAGES.emerald_pearl,
      hashtag: '#ArjunDiyaSagai',
    },
    gallery: {
      albums: [
        {
          id: makeUuid('1009', '25'),
          album_name: 'Pearl Durbar',
          caption: 'Emerald marble arches, freshwater pearls & palace reflections',
          cover_photo: ENGAGEMENT_HERO_IMAGES.emerald_pearl,
          photos: [
            { id: makeUuid('1009', '43'), image: ENGAGEMENT_HERO_IMAGES.emerald_pearl, caption: 'Pearl courtyard water reflection' },
            { id: makeUuid('1009', '44'), image: ENGAGEMENT_HERO_IMAGES.velvet_ring, caption: 'Heirloom diamond bands & roses' },
            { id: makeUuid('1009', '45'), image: ENGAGEMENT_HERO_IMAGES.roka_courtyard, caption: 'Traditional brass thali & garlands' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1009', '43'), image: ENGAGEMENT_HERO_IMAGES.emerald_pearl, caption: 'Pearl courtyard water reflection', album: 'Pearl Durbar' },
        { id: makeUuid('1009', '44'), image: ENGAGEMENT_HERO_IMAGES.velvet_ring, caption: 'Heirloom diamond bands & roses', album: 'Pearl Durbar' },
        { id: makeUuid('1009', '45'), image: ENGAGEMENT_HERO_IMAGES.roka_courtyard, caption: 'Traditional brass thali & garlands', album: 'Pearl Durbar' },
      ],
    },
    events: [
      { name: 'Gilded Durbar Reception & Pearl Welcome', subtitle: 'Itr Fragrance Bar, Chandbali Showcase & Sufi Ghazals', eventDate: '2027-11-21', startTime: '18:00', endTime: '20:00', venueName: 'Pearl Water Courtyard', venueCity: 'Hyderabad', venueAddress: 'Falaknuma Heritage Terrace, Hyderabad', dressCode: 'Royal Emerald, Ivory Pearl & Zari', posterImageUrl: ENGAGEMENT_HERO_IMAGES.emerald_pearl },
      { name: 'Heirloom Ring Exchange & Palace Banquet', subtitle: 'Ceremonial Ring Exchange Beneath Chandeliers', eventDate: '2027-11-21', startTime: '20:00', endTime: '23:00', venueName: 'The Emerald Chandelier Hall', venueCity: 'Hyderabad', venueAddress: 'Falaknuma Heritage Terrace, Hyderabad', dressCode: 'Heritage Couture / Emerald & Gold', posterImageUrl: ENGAGEMENT_HERO_IMAGES.emerald_pearl },
    ],
    footer: { footer_names: 'Arjun & Diya • Royal Sagai', footer_message: 'Emerald & Pearl Heritage Engagement Atelier' },
  },
  'golden-jubilee-50th': {
    settings: { theme_color: 'jubilee-emerald', music_title: '24K Golden Waltz Suite' },
    hero: {
      blessing_line: 'GOLDEN JUBILEE • 50 YEARS OF GRACE',
      intro_line: 'Honoring fifty luminous years of love between',
      partner1_name: 'Mahendra',
      partner2_name: 'Gayatri',
      tagline: 'Half a century of laughter, resilience & unwavering devotion',
      wedding_date: '2027-08-14',
      wedding_city: 'Colaba, Mumbai',
      hashtag: '#GoldenJubilee50',
    },
    events: [
      { name: 'Golden Vow Renewal Ceremony', subtitle: 'Exchanging Golden Garlands & Family Blessings', eventDate: '2027-08-14', startTime: '11:00', endTime: '13:00', venueName: 'The Grand Ballroom', venueCity: 'Mumbai', venueAddress: 'Taj Mahal Palace, Colaba, Mumbai' },
      { name: 'Royal Jubilee Banquet & Sangeet', subtitle: 'Multi-Course Royal Dinner & Musical Tribute', eventDate: '2027-08-14', startTime: '19:30', endTime: '23:00', venueName: 'Crystal Palace Hall', venueCity: 'Mumbai', venueAddress: 'Taj Mahal Palace, Colaba, Mumbai' },
    ],
  },
  'ruby-romance-40th': {
    settings: { theme_color: 'ruby-velvet', music_title: 'Ruby Romance Strings' },
    hero: {
      blessing_line: 'RUBY JUBILEE • 40 RADIANT YEARS',
      intro_line: 'Four decades glowing bright for',
      partner1_name: 'Arvind',
      partner2_name: 'Meenakshi',
      tagline: 'Forty years deeper in love — toasted with ruby velvet and candlelight',
      wedding_date: '2027-09-18',
      wedding_city: 'Guindy, Chennai',
      hashtag: '#RubyRomance40',
    },
    events: [
      { name: 'Ruby Toast & Gala Dinner', subtitle: 'Champagne Toast, Vintage Slideshow & Dinner', eventDate: '2027-09-18', startTime: '19:00', endTime: '22:30', venueName: 'The Red Velvet Pavilion', venueCity: 'Chennai', venueAddress: 'ITC Grand Chola, Guindy, Chennai' },
      { name: 'Midnight Dessert & Acoustic Waltz', subtitle: 'Tiered Cake Cutting & Live Strings', eventDate: '2027-09-18', startTime: '22:30', endTime: '23:55', venueName: 'The Rose Lounge', venueCity: 'Chennai', venueAddress: 'ITC Grand Chola, Guindy, Chennai' },
    ],
  },
  'boho-sunset-vows': {
    settings: { theme_color: 'boho-terracotta', music_title: 'Acoustic Sunset Guitar' },
    hero: {
      blessing_line: 'SOLSTICE VOW RENEWAL',
      intro_line: 'Ten golden years of adventure celebrated by',
      partner1_name: 'Kabir',
      partner2_name: 'Meera',
      tagline: 'Warm terracotta light, pampas plumes & barefoot desert vows',
      hashtag: '#TenYearsUnderTheSun',
    },
  },
  'monochrome-film-noir-anniversary': {
    settings: { theme_color: 'sterling-navy', music_title: 'Silver Screen Piano' },
    hero: {
      blessing_line: 'CINEMA NOIR EDITION • REEL XV',
      intro_line: 'A timeless love story starring',
      partner1_name: 'Alistair',
      partner2_name: 'Genevieve',
      tagline: 'Fifteen years framed in classic cinema glamour and midnight champagne',
      hashtag: '#NoirRomanceXV',
    },
  },
  'woodland-fable-shower': {
    settings: {
      theme_color: 'woodland-parchment',
      music_title: 'Forest Chimes & Whispering Breeze',
      share_image: BABY_SHOWER_HERO_IMAGES.woodland,
      share_description: 'Step beneath enchanted oak trees to celebrate Naina & Rohan’s Woodland Fable Baby Shower.',
    },
    hero: {
      blessing_line: 'A NEW CUB JOINS THE WOODLAND',
      intro_line: 'Gathering beneath forest canopies to celebrate',
      partner1_name: 'Naina',
      partner2_name: 'Rohan',
      partner1_full_name: 'Naina & Rohan Kapoor',
      partner2_full_name: 'Woodland Fable Baby Shower • Spring 2027',
      tagline: 'Acorn wishes, mossy sage parchment & storybook tales for Baby on the way',
      invite_line: 'Step inside the mossy oak clearing for afternoon high tea, baby trivia, and handmade storybook wishes.',
      hero_photo: BABY_SHOWER_HERO_IMAGES.woodland,
      hashtag: '#WoodlandMiracle',
    },
    welcome: {
      closing_note: 'Surrounded by forest love — Naina & Rohan',
    },
    footer: {
      footer_names: 'Naina & Rohan • Woodland Shower 2027',
    },
    story: {
      story_title: 'Bump to Cradle & Photo Gallery',
      story_text: 'Watercolor sketches for the woodland wall, woven acorn garlands, and quiet forest walks brought this chapter to life.\n\nCome gather under ancient boughs to bless our little fawn.',
    },
    gallery: {
      albums: [
        {
          id: makeUuid('1003', '22'),
          album_name: 'Woodland Keepsakes',
          caption: 'Storybook sketches & botanical details',
          cover_photo: BABY_SHOWER_HERO_IMAGES.woodland,
          photos: [
            { id: makeUuid('1003', '34'), image: BABY_SHOWER_HERO_IMAGES.woodland, caption: 'Woodland fawn & mossy storybook crest' },
            { id: makeUuid('1003', '35'), image: OCCASION_HERO_IMAGES.baby_shower, caption: 'Garden high tea & storybook corner' },
            { id: makeUuid('1003', '36'), image: OCCASION_HERO_IMAGES.housewarming, caption: 'Warm botanical nursery nook' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1003', '34'), image: BABY_SHOWER_HERO_IMAGES.woodland, caption: 'Woodland fawn & mossy storybook crest', album: 'Woodland Keepsakes' },
        { id: makeUuid('1003', '35'), image: OCCASION_HERO_IMAGES.baby_shower, caption: 'Garden high tea & storybook corner', album: 'Woodland Keepsakes' },
        { id: makeUuid('1003', '36'), image: OCCASION_HERO_IMAGES.housewarming, caption: 'Warm botanical nursery nook', album: 'Woodland Keepsakes' },
      ],
    },
  },
  'royal-little-prince-princess': {
    settings: {
      theme_color: 'royal-porcelain',
      music_title: 'Royal Nursery Harp',
      share_image: BABY_SHOWER_HERO_IMAGES.royal,
      share_description: 'You are invited to a sunlit conservatory high tea celebrating Simran & Harpreet’s Royal Nursery Crown Baby Shower.',
    },
    hero: {
      blessing_line: 'A ROYAL HEIR IS ON THE WAY',
      intro_line: 'Join the French conservatory tea court welcoming the baby of',
      partner1_name: 'Simran',
      partner2_name: 'Harpreet',
      partner1_full_name: 'Simran & Harpreet Saluja',
      partner2_full_name: 'Château Conservatory High Tea • 2027',
      tagline: 'French toile linen, porcelain ivory & gentle royal blessings before the tiny crown arrives',
      invite_line: 'Join us beneath the sunlit château arches for tiered French pastries, delicate blessings, and warm keepsakes.',
      hero_photo: BABY_SHOWER_HERO_IMAGES.royal,
      hashtag: '#RoyalNursery2027',
    },
    welcome: {
      closing_note: 'With courtly grace & full hearts — Simran & Harpreet',
    },
    footer: {
      footer_names: 'Simran & Harpreet • Royal Nursery 2027',
    },
    story: {
      story_title: 'Bump to Cradle & Photo Gallery',
      story_text: 'Silk ribbons around an antique gilded cradle, hand-lettered ivory menus, and generations of royal affection welcome our sweetest heir.\n\nWe are honored to celebrate this sunlit conservatory tea with you.',
    },
    gallery: {
      albums: [
        {
          id: makeUuid('1003', '23'),
          album_name: 'Château Nursery & Tea Court',
          caption: 'French toile, porcelain & heirloom details',
          cover_photo: BABY_SHOWER_HERO_IMAGES.royal,
          photos: [
            { id: makeUuid('1003', '37'), image: BABY_SHOWER_HERO_IMAGES.royal, caption: 'Powder-blue toile conservatory cradle' },
            { id: makeUuid('1003', '38'), image: OCCASION_HERO_IMAGES.baby_shower, caption: 'Pastel tea table & baby booties' },
            { id: makeUuid('1003', '39'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Grandparents & family keepsake moment' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1003', '37'), image: BABY_SHOWER_HERO_IMAGES.royal, caption: 'Powder-blue toile conservatory cradle', album: 'Château Nursery & Tea Court' },
        { id: makeUuid('1003', '38'), image: OCCASION_HERO_IMAGES.baby_shower, caption: 'Pastel tea table & baby booties', album: 'Château Nursery & Tea Court' },
        { id: makeUuid('1003', '39'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Grandparents & family keepsake moment', album: 'Château Nursery & Tea Court' },
      ],
    },
  },
  'sunshine-meadow-shower': {
    settings: {
      theme_color: 'sunshine-editorial',
      music_title: 'Morning Sunshine Acoustic',
      share_image: BABY_SHOWER_HERO_IMAGES.sunshine,
      share_description: 'Here comes our little sunshine! Join Ananya & Karan for a bright daisy meadow baby shower brunch.',
    },
    hero: {
      blessing_line: 'HERE COMES OUR LITTLE SUNSHINE',
      intro_line: 'Basking in chamomile warmth and morning daisy light with',
      partner1_name: 'Ananya',
      partner2_name: 'Karan',
      partner1_full_name: 'Ananya & Karan Mehta',
      partner2_full_name: 'Daisy Meadow Morning Brunch • Summer 2027',
      tagline: 'Crisp lemonade pitchers, buttercup gingham & bright morning joy for Baby',
      invite_line: 'Gather around our sunlit meadow picnic table for honeybee daisy cake, fresh lemonade, and radiant baby wishes.',
      hero_photo: BABY_SHOWER_HERO_IMAGES.sunshine,
      hashtag: '#HereComesTheSunBaby',
    },
    welcome: {
      closing_note: 'Shining bright with gratitude — Ananya & Karan',
    },
    footer: {
      footer_names: 'Ananya & Karan • Little Sunshine 2027',
    },
    story: {
      story_title: 'Bump to Cradle & Photo Gallery',
      story_text: 'Every kick feels like morning sunlight peeking through meadow daisies — bright, full of promise, and endlessly warm.\n\nBring your sunniest smiles for garden brunch and sweet baby wishes.',
    },
    gallery: {
      albums: [
        {
          id: makeUuid('1003', '24'),
          album_name: 'Daisy Meadow Brunch',
          caption: 'Morning sunshine & yellow gingham celebration frames',
          cover_photo: BABY_SHOWER_HERO_IMAGES.sunshine,
          photos: [
            { id: makeUuid('1003', '40'), image: BABY_SHOWER_HERO_IMAGES.sunshine, caption: 'Buttercup daisy cake & garden lemonade picnic' },
            { id: makeUuid('1003', '41'), image: OCCASION_HERO_IMAGES.baby_shower, caption: 'Sunlit conservatory wish station' },
            { id: makeUuid('1003', '42'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Warm family blessings under morning sun' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1003', '40'), image: BABY_SHOWER_HERO_IMAGES.sunshine, caption: 'Buttercup daisy cake & garden lemonade picnic', album: 'Daisy Meadow Brunch' },
        { id: makeUuid('1003', '41'), image: OCCASION_HERO_IMAGES.baby_shower, caption: 'Sunlit conservatory wish station', album: 'Daisy Meadow Brunch' },
        { id: makeUuid('1003', '42'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Warm family blessings under morning sun', album: 'Daisy Meadow Brunch' },
      ],
    },
  },
  'boho-rainbow-miracle': {
    settings: {
      theme_color: 'boho-terracotta-linen',
      music_title: 'Soft Lullaby Kalimba',
      share_image: BABY_SHOWER_HERO_IMAGES.boho,
      share_description: 'Worth every storm — join Tara & Dev for a warm clay-and-linen Boho Rainbow Baby Shower.',
    },
    hero: {
      blessing_line: 'RAINBOW AFTER EVERY STORM',
      intro_line: 'A tender sunlit circle celebrating our miracle with',
      partner1_name: 'Tara',
      partner2_name: 'Dev',
      partner1_full_name: 'Tara & Dev Nair',
      partner2_full_name: 'Terracotta Garden Circle • 2027',
      tagline: 'Woven macramé rainbows, oatmeal linen warmth & overflowing gratitude',
      invite_line: 'Come wrap our little rainbow baby in terracotta warmth, heartfelt prayers, and quiet golden afternoon joy.',
      hero_photo: BABY_SHOWER_HERO_IMAGES.boho,
      hashtag: '#RainbowMiracle',
    },
    welcome: {
      closing_note: 'In boundless gratitude — Tara & Dev',
    },
    footer: {
      footer_names: 'Tara & Dev • Rainbow Miracle 2027',
    },
    story: {
      story_title: 'Bump to Cradle & Photo Gallery',
      story_text: 'After every rainstorm waits a quiet golden afternoon of grace. Weaving macramé rainbows by sunlit windows reminded us how deeply loved this baby already is.\n\nGather with us in warm clay tones and full hearts.',
    },
    gallery: {
      albums: [
        {
          id: makeUuid('1003', '25'),
          album_name: 'Woven Linen & Rainbow Nook',
          caption: 'Sunbaked clay warmth & rattan bassinet details',
          cover_photo: BABY_SHOWER_HERO_IMAGES.boho,
          photos: [
            { id: makeUuid('1003', '43'), image: BABY_SHOWER_HERO_IMAGES.boho, caption: 'Rattan bassinet & handmade woven rainbow' },
            { id: makeUuid('1003', '44'), image: OCCASION_HERO_IMAGES.baby_shower, caption: 'Artisanal floral shower reception' },
            { id: makeUuid('1003', '45'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Blessing circle with our dearest village' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1003', '43'), image: BABY_SHOWER_HERO_IMAGES.boho, caption: 'Rattan bassinet & handmade woven rainbow', album: 'Woven Linen & Rainbow Nook' },
        { id: makeUuid('1003', '44'), image: OCCASION_HERO_IMAGES.baby_shower, caption: 'Artisanal floral shower reception', album: 'Woven Linen & Rainbow Nook' },
        { id: makeUuid('1003', '45'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Blessing circle with our dearest village', album: 'Woven Linen & Rainbow Nook' },
      ],
    },
  },
  'scandi-minimal-haven': {
    settings: { theme_color: 'nordic-olive', music_title: 'Warm Acoustic Hearth', share_image: HOUSEWARMING_HERO_IMAGES.scandi },
    hero: {
      blessing_line: 'MODERN NORDIC SANCTUARY • OPEN HOUSE',
      intro_line: 'Step inside our minimalist daylight sanctuary hosted by',
      partner1_name: 'Aarav & Maya',
      partner2_name: 'Olive Grove Residence',
      partner1_full_name: 'Aarav & Maya Nair',
      partner2_full_name: 'Villa 14, Olive Grove',
      tagline: 'White oak beams, sage linen & slow sunlit mornings together',
      invite_line: 'Unpack with us over artisan pour-over coffee, botanical brunch boards, and serene Nordic architecture.',
      wedding_city: 'Bengaluru',
      hero_photo: HOUSEWARMING_HERO_IMAGES.scandi,
      hashtag: '#ScandiSanctuary',
    },
    countdown: {
      countdown_label: 'Open House Begins In',
    },
    story: {
      story_title: 'Home Story & Photo Gallery',
      story_text: 'From quiet morning sunlight across pale oak floorboards to curated stoneware, our calm sanctuary is ready for slow conversations.',
    },
    events: [
      {
        name: 'Daylight Open House & Pour-Over Bar',
        venueName: 'Olive Grove Residence — Villa 14',
        venueAddress: 'Whitefield Oak Lane, Bengaluru',
        venueCity: 'Bengaluru',
        venueAreaPublic: 'Whitefield, Bengaluru',
        posterImageUrl: HOUSEWARMING_HERO_IMAGES.scandi,
      },
      {
        name: 'Botanical Brunch & Acoustic Courtyard',
        venueName: 'Olive Grove Timber Deck',
        venueAddress: 'Whitefield Oak Lane, Bengaluru',
        venueCity: 'Bengaluru',
        venueAreaPublic: 'Whitefield, Bengaluru',
        posterImageUrl: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet,
      },
    ],
    footer: { footer_names: 'Olive Grove Residence • Bengaluru' },
    gallery: {
      gallery_title: 'Home Story & Photo Gallery',
      albums: [
        {
          id: makeUuid('1004', '22'),
          album_name: 'Oak & Sage Living',
          caption: 'Light-filled modern Nordic corners',
          cover_photo: HOUSEWARMING_HERO_IMAGES.scandi,
          photos: [
            { id: makeUuid('1004', '34'), image: HOUSEWARMING_HERO_IMAGES.scandi, caption: 'Sunlit oak beams & travertine table' },
            { id: makeUuid('1004', '35'), image: OCCASION_HERO_IMAGES.housewarming, caption: 'Morning coffee corner & eucalyptus' },
            { id: makeUuid('1004', '36'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Dining room ready for brunch guests' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1004', '34'), image: HOUSEWARMING_HERO_IMAGES.scandi, caption: 'Sunlit oak beams & travertine table', album: 'Oak & Sage Living' },
        { id: makeUuid('1004', '35'), image: OCCASION_HERO_IMAGES.housewarming, caption: 'Morning coffee corner & eucalyptus', album: 'Oak & Sage Living' },
        { id: makeUuid('1004', '36'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Dining room ready for brunch guests', album: 'Oak & Sage Living' },
      ],
    },
  },
  'rajasthani-jharokha-griha': {
    settings: { theme_color: 'haveli-saffron', music_title: 'Morning Shehnai & Manganiyar', share_image: HOUSEWARMING_HERO_IMAGES.jharokha },
    hero: {
      blessing_line: 'शुभ गृह प्रवेश • HAVELI BLESSINGS',
      intro_line: 'With elders’ blessings, step beneath our carved sandstone arch with',
      partner1_name: 'The Rathore Family',
      partner2_name: 'Surya Niwas Haveli',
      partner1_full_name: 'Devendra & Gayatri Rathore',
      partner2_full_name: 'Plot 42, Civil Lines',
      tagline: 'Carved sandstone jharokhas, peacock lanterns & timeless Rajput hospitality',
      invite_line: 'Join us for Vastu Shanti chants beneath carved sandstone jharokhas followed by a traditional royal courtyard feast.',
      wedding_city: 'Jaipur',
      hero_photo: HOUSEWARMING_HERO_IMAGES.jharokha,
      hashtag: '#SuryaNiwasGriha',
    },
    countdown: {
      countdown_label: 'Auspicious Muhurat Countdown',
    },
    story: {
      story_title: 'Home Story & Photo Gallery',
      story_text: 'Hand-chiselled Agra sandstone arches, swinging teak jhula bolsters, and floating brass urli petals welcome our dearest loved ones.',
    },
    events: [
      {
        name: 'Vastu Havan & Haveli Threshold Puja',
        venueName: 'Surya Niwas Haveli — Main Arch',
        venueAddress: 'Plot 42, Civil Lines, Jaipur',
        venueCity: 'Jaipur',
        venueAreaPublic: 'Civil Lines, Jaipur',
        posterImageUrl: HOUSEWARMING_HERO_IMAGES.jharokha,
      },
      {
        name: 'Royal Courtyard Feast & Shehnai',
        venueName: 'Surya Niwas Courtyard',
        venueAddress: 'Plot 42, Civil Lines, Jaipur',
        venueCity: 'Jaipur',
        venueAreaPublic: 'Civil Lines, Jaipur',
        posterImageUrl: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet,
      },
    ],
    footer: { footer_names: 'Surya Niwas Haveli • Jaipur' },
    gallery: {
      gallery_title: 'Home Story & Photo Gallery',
      albums: [
        {
          id: makeUuid('1004', '23'),
          album_name: 'Jharokha Courtyard',
          caption: 'Twilight brass lanterns & sandstone arches',
          cover_photo: HOUSEWARMING_HERO_IMAGES.jharokha,
          photos: [
            { id: makeUuid('1004', '37'), image: HOUSEWARMING_HERO_IMAGES.jharokha, caption: 'Cusped sandstone jharokha & jasmine urli' },
            { id: makeUuid('1004', '38'), image: OCCASION_HERO_IMAGES.housewarming, caption: 'Ceremonial courtyard threshold' },
            { id: makeUuid('1004', '39'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Royal banquet table beneath arches' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1004', '37'), image: HOUSEWARMING_HERO_IMAGES.jharokha, caption: 'Cusped sandstone jharokha & jasmine urli', album: 'Jharokha Courtyard' },
        { id: makeUuid('1004', '38'), image: OCCASION_HERO_IMAGES.housewarming, caption: 'Ceremonial courtyard threshold', album: 'Jharokha Courtyard' },
        { id: makeUuid('1004', '39'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Royal banquet table beneath arches', album: 'Jharokha Courtyard' },
      ],
    },
  },
  'urban-terrace-soiree': {
    settings: { theme_color: 'urban-skyline', music_title: 'Skyline Dusk Chillhop', share_image: HOUSEWARMING_HERO_IMAGES.urban },
    hero: {
      blessing_line: 'SKYLINE LOFT • NEW HOUSE KEYS',
      intro_line: 'Raise a champagne coupe on the rooftop terrace with',
      partner1_name: 'Nikhil & Rhea',
      partner2_name: 'Penthouse 9B',
      partner1_full_name: 'Nikhil Rao & Rhea Kapoor',
      partner2_full_name: 'Skyline Tower, Bandra',
      tagline: 'Barefoot sunsets, architectural skyline views & vinyl records spinning in our new loft',
      invite_line: 'Step off the private lift for sunset aperitifs, architectural house tours, and evening chillhop sets above the city.',
      wedding_city: 'Mumbai',
      hero_photo: HOUSEWARMING_HERO_IMAGES.urban,
      hashtag: '#LoftHousewarming',
    },
    countdown: {
      countdown_label: 'Penthouse Doors Open In',
    },
    story: {
      story_title: 'Home Story & Photo Gallery',
      story_text: 'From blueprint concrete columns to our glass skyline terrace, we designed a home built for late-night vinyl sessions and lifelong friends.',
    },
    events: [
      {
        name: 'Private Loft Tour & Key Toast',
        venueName: 'Penthouse 9B — Skyline Tower',
        venueAddress: 'Bandra-Kurla Complex, Mumbai',
        venueCity: 'Mumbai',
        venueAreaPublic: 'BKC, Mumbai',
        posterImageUrl: HOUSEWARMING_HERO_IMAGES.urban,
      },
      {
        name: 'Rooftop Firepit & Sunset Bites',
        venueName: 'Penthouse 9B Sky Terrace',
        venueAddress: 'Bandra-Kurla Complex, Mumbai',
        venueCity: 'Mumbai',
        venueAreaPublic: 'BKC, Mumbai',
        posterImageUrl: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet,
      },
    ],
    footer: { footer_names: 'Penthouse 9B • Mumbai' },
    gallery: {
      gallery_title: 'Home Story & Photo Gallery',
      albums: [
        {
          id: makeUuid('1004', '24'),
          album_name: 'Skyline Penthouse 9B',
          caption: 'Blue hour glass terrace & firepit lounge',
          cover_photo: HOUSEWARMING_HERO_IMAGES.urban,
          photos: [
            { id: makeUuid('1004', '42'), image: HOUSEWARMING_HERO_IMAGES.urban, caption: 'Twilight skyline deck & sunken hearth' },
            { id: makeUuid('1004', '43'), image: OCCASION_HERO_IMAGES.housewarming, caption: 'Warm interior lounge bar' },
            { id: makeUuid('1004', '44'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Housewarming toast with close friends' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1004', '42'), image: HOUSEWARMING_HERO_IMAGES.urban, caption: 'Twilight skyline deck & sunken hearth', album: 'Skyline Penthouse 9B' },
        { id: makeUuid('1004', '43'), image: OCCASION_HERO_IMAGES.housewarming, caption: 'Warm interior lounge bar', album: 'Skyline Penthouse 9B' },
        { id: makeUuid('1004', '44'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Housewarming toast with close friends', album: 'Skyline Penthouse 9B' },
      ],
    },
  },
  'coastal-breeze-home': {
    settings: { theme_color: 'coastal-seaglass', music_title: 'Peaceful Coastal Hymns', share_image: HOUSEWARMING_HERO_IMAGES.coastal },
    hero: {
      blessing_line: 'CHRISTIAN HOME BLESSING • VILLA WELCOME',
      intro_line: 'Join us in prayer and coastal hospitality at our newly blessed home with',
      partner1_name: 'The D’Souza Family',
      partner2_name: 'Villa Grace, Goa',
      partner1_full_name: 'Mateus & Clara D’Souza',
      partner2_full_name: 'Baga Creek Sanctuary, North Goa',
      tagline: 'Let grace, warm hospitality, and coastal serenity bless every threshold of our new home',
      invite_line: 'Join us for our Christian home blessing prayer, acoustic hymns, and a warm Goan verandah lunch by the palms.',
      wedding_city: 'Goa',
      hero_photo: HOUSEWARMING_HERO_IMAGES.coastal,
      hashtag: '#VillaGraceBlessing',
    },
    countdown: {
      countdown_label: 'Home Blessing Starts In',
    },
    story: {
      story_title: 'Home Story & Photo Gallery',
      story_text: 'Whitewashed limestone arches, seafoam wooden shutters, and quiet prayers of thanksgiving turned our coastal house into a blessed sanctuary.',
    },
    events: [
      {
        name: 'Home Blessing Prayer & Hymn Circle',
        venueName: 'Villa Grace — Whitewashed Verandah',
        venueAddress: 'Baga Creek Road, North Goa',
        venueCity: 'Goa',
        venueAreaPublic: 'Baga Creek, North Goa',
        posterImageUrl: HOUSEWARMING_HERO_IMAGES.coastal,
      },
      {
        name: 'Coastal Family Lunch & Fellowship',
        venueName: 'Villa Grace Palm Verandah',
        venueAddress: 'Baga Creek Road, North Goa',
        venueCity: 'Goa',
        venueAreaPublic: 'Baga Creek, North Goa',
        posterImageUrl: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet,
      },
    ],
    footer: { footer_names: 'Villa Grace • North Goa' },
    gallery: {
      gallery_title: 'Home Story & Photo Gallery',
      albums: [
        {
          id: makeUuid('1004', '25'),
          album_name: 'Goan Verandah Blessing',
          caption: 'Sunlit arches, olive sprigs & ocean breezes',
          cover_photo: HOUSEWARMING_HERO_IMAGES.coastal,
          photos: [
            { id: makeUuid('1004', '45'), image: HOUSEWARMING_HERO_IMAGES.coastal, caption: 'Whitewashed verandah arches overlooking palms' },
            { id: makeUuid('1004', '46'), image: OCCASION_HERO_IMAGES.housewarming, caption: 'Candlelight blessing & olive wreath corner' },
            { id: makeUuid('1004', '47'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Goan coastal verandah lunch table' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1004', '45'), image: HOUSEWARMING_HERO_IMAGES.coastal, caption: 'Whitewashed verandah arches overlooking palms', album: 'Goan Verandah Blessing' },
        { id: makeUuid('1004', '46'), image: OCCASION_HERO_IMAGES.housewarming, caption: 'Candlelight blessing & olive wreath corner', album: 'Goan Verandah Blessing' },
        { id: makeUuid('1004', '47'), image: LEGACY_SHARED_GALLERY_PHOTOS.familyBanquet, caption: 'Goan coastal verandah lunch table', album: 'Goan Verandah Blessing' },
      ],
    },
  },
  'midnight-soiree': {
    settings: {
      theme_color: 'ultraviolet-night',
      music_title: 'Midnight Velvet Lounge Mix',
      share_image: PARTY_HERO_IMAGES.midnight,
      share_description: 'Your VIP pass to Midnight Velvet Soirée — rooftop cocktails, curated sets & skyline views.',
    },
    hero: {
      blessing_line: 'VIP ACCESS • ROOFTOP COCKTAIL EDITION',
      intro_line: 'Put on your sharpest evening look for',
      partner1_name: 'Midnight Velvet Soirée',
      partner2_name: 'Rooftop Cocktail Edition',
      partner1_full_name: 'Collectif 42 Entertainment',
      partner2_full_name: 'Skyline Sanctuary Level 19 • Bandra',
      tagline: 'Skyline lights, crystal coupes, deep house beats & pure midnight electricity',
      hero_photo: PARTY_HERO_IMAGES.midnight,
      wedding_city: 'Bandra, Mumbai',
      hashtag: '#MidnightSoiree27',
    },
    events: [
      {
        name: 'Skyline Cocktails, DJ Set & Midnight Toast',
        subtitle: 'VIP Doors, Signature Bar & Peak-Hour Music',
        venueName: 'The Amber Skydeck Lounge',
        venueAddress: '19th Floor, Pali Crest, Bandra West, Mumbai 400050',
        venueCity: 'Mumbai',
        venueAreaPublic: 'Pali Hill, Bandra West',
        dressCode: 'Noir Glam / Metallic Sparkle',
        posterImageUrl: PARTY_HERO_IMAGES.midnight,
      },
    ],
    footer: { footer_names: 'Midnight Velvet Soirée' },
    gallery: {
      gallery_title: 'Highlights & Photo Gallery',
      albums: [
        {
          id: makeUuid('1005', '21'),
          album_name: 'After Dark Moods',
          caption: 'Skyline lounge scenes & signature pours',
          cover_photo: PARTY_HERO_IMAGES.midnight,
          photos: [
            { id: makeUuid('1005', '31'), image: PARTY_HERO_IMAGES.midnight, caption: 'Rooftop coupe cocktails above city lights' },
            { id: makeUuid('1005', '32'), image: PARTY_HERO_IMAGES.gala, caption: 'Grand evening candlelit hospitality' },
            { id: makeUuid('1005', '33'), image: PARTY_HERO_IMAGES.speakeasy, caption: 'Velvet lounge booths & brass accents' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1005', '31'), image: PARTY_HERO_IMAGES.midnight, caption: 'Rooftop coupe cocktails above city lights', album: 'After Dark Moods' },
        { id: makeUuid('1005', '32'), image: PARTY_HERO_IMAGES.gala, caption: 'Grand evening candlelit hospitality', album: 'After Dark Moods' },
        { id: makeUuid('1005', '33'), image: PARTY_HERO_IMAGES.speakeasy, caption: 'Velvet lounge booths & brass accents', album: 'After Dark Moods' },
      ],
    },
  },
  'aura-grand-gala': {
    settings: {
      theme_color: 'sapphire-aura',
      music_title: 'Imperial Gala Chamber Quartet',
      share_image: PARTY_HERO_IMAGES.gala,
      share_description: 'You are cordially invited to The Aurora Annual Leadership & Honors Gala 2027.',
    },
    hero: {
      blessing_line: 'BLACK TIE • ANNUAL HONORS GALA',
      intro_line: 'Requesting the honor of your company at',
      partner1_name: 'The Aurora Honors Gala',
      partner2_name: 'Annual Corporate Edition',
      partner1_full_name: 'Aurora Capital & Leadership Guild',
      partner2_full_name: 'Imperial Ballroom • Lower Parel',
      tagline: 'Crystal chandeliers, keynote conferral & black-tie banquet',
      invite_line: 'Join executives, fellows, and patrons for an evening honoring excellence, innovation, and enduring leadership.',
      wedding_date: '2027-12-12',
      wedding_city: 'Mumbai, India',
      hero_photo: PARTY_HERO_IMAGES.gala,
      hashtag: '#AuroraHonorsGala',
    },
    countdown: {
      countdown_target: '2027-12-12T19:00',
      countdown_label: 'Red Carpet & Ballroom Doors Open In',
      after_event_message: 'Thank you for standing alongside remarkable leaders shaping tomorrow.',
    },
    welcome: {
      welcome_title: 'Chairman’s Protocol & Welcome',
      welcome_message:
        'Across forty chapters and fourteen countries, tonight gathers the leaders, fellows, and craftspeople shaping tomorrow.\n\nPlease join us in the Sapphire Crystal Ballroom for honors conferral and a candlelit four-course gala dinner.',
      closing_note: 'With highest regard — The Executive Organizing Committee',
    },
    story: {
      story_title: 'Gala Highlights & Photo Gallery',
      story_text: 'An evening choreographed from crystal champagne reception through keynote honors and chamber strings.',
      milestones: [
        {
          id: makeUuid('1005', '15'),
          label: '19:00 • Sapphire Foyer Reception',
          date: '19:00 PM',
          description: 'Badge collection, press backdrop portraits & string quartet aperitif.',
          photo: PARTY_HERO_IMAGES.gala,
        },
        {
          id: makeUuid('1005', '16'),
          label: '20:30 • Honors Conferral & Banquet',
          date: '20:30 PM',
          description: 'Leadership citations followed by four-course plated tasting dinner.',
          photo: PARTY_HERO_IMAGES.summit,
        },
      ],
    },
    events: [
      {
        name: 'Annual Honors Conferral & Plated Gala Banquet',
        subtitle: 'Red Carpet Aperitifs, Keynote & Four-Course Dinner',
        quote: 'Crystal chandeliers, keynote reflections & celebratory dinner',
        eventDate: '2027-12-12',
        startTime: '19:00',
        endTime: '23:30',
        timeNote: 'Sapphire foyer check-in opens at 6:45 PM',
        venueName: 'Imperial Ballroom, The St. Regis',
        venueAddress: '462 Senapati Bapat Marg, Lower Parel, Mumbai 400013',
        venueCity: 'Mumbai',
        venueAreaPublic: 'Lower Parel, Mumbai',
        dressCode: 'Black Tie / Evening Formal',
        posterImageUrl: PARTY_HERO_IMAGES.gala,
      },
    ],
    footer: { footer_names: 'The Aurora Honors Gala • 2027', footer_message: 'Excellence Honored • By Invitation Only' },
    gallery: {
      gallery_title: 'Highlights & Photo Gallery',
      albums: [
        {
          id: makeUuid('1005', '22'),
          album_name: 'Imperial Ballroom',
          caption: 'Crystal table settings & black-tie distinction',
          cover_photo: PARTY_HERO_IMAGES.gala,
          photos: [
            { id: makeUuid('1005', '34'), image: PARTY_HERO_IMAGES.gala, caption: 'Sapphire gala tablescape under crystal chandeliers' },
            { id: makeUuid('1005', '35'), image: PARTY_HERO_IMAGES.summit, caption: 'Executive leadership forum stage' },
            { id: makeUuid('1005', '36'), image: PARTY_HERO_IMAGES.midnight, caption: 'Post-banquet champagne lounge toast' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1005', '34'), image: PARTY_HERO_IMAGES.gala, caption: 'Sapphire gala tablescape under crystal chandeliers', album: 'Imperial Ballroom' },
        { id: makeUuid('1005', '35'), image: PARTY_HERO_IMAGES.summit, caption: 'Executive leadership forum stage', album: 'Imperial Ballroom' },
        { id: makeUuid('1005', '36'), image: PARTY_HERO_IMAGES.midnight, caption: 'Post-banquet champagne lounge toast', album: 'Imperial Ballroom' },
      ],
    },
  },
  'speakeasy-roaring-twenties': {
    settings: { theme_color: 'speakeasy-amber', music_title: '1920s Speakeasy Swing', share_image: PARTY_HERO_IMAGES.speakeasy },
    hero: {
      blessing_line: 'PASSWORD REQUIRED • 1927 CLUB',
      intro_line: 'Knock softly twice at the velvet door of',
      partner1_name: 'The Gilded Coupe Club',
      partner2_name: '1920s Speakeasy Night',
      partner1_full_name: 'Arthur & Clara Production',
      partner2_full_name: 'Brass Room Parlor • Ballard Estate',
      tagline: 'Art-deco brass, smoked coupes & Charleston rhythms until two AM',
      invite_line: 'Whisper the parlor code behind inlaid walnut doors for smoked bourbon infusions, velvet booths, and a live Jazz Age quintet.',
      wedding_city: 'Ballard Estate, Mumbai',
      hero_photo: PARTY_HERO_IMAGES.speakeasy,
      hashtag: '#GildedCoupeClub',
    },
    events: [
      {
        name: 'Jazz Quartet, Smoked Coupes & Midnight Charleston',
        subtitle: 'Secret Door Entry, Live Swing & Brass Bar',
        venueName: 'The Brass Room Speakeasy',
        venueAddress: '9 Mint Road, Ballard Estate, Mumbai 400001',
        venueCity: 'Mumbai',
        venueAreaPublic: 'Ballard Estate, Mumbai',
        dressCode: '1920s Black & Gold / Silk Fringe',
        posterImageUrl: PARTY_HERO_IMAGES.speakeasy,
      },
    ],
    footer: { footer_names: 'The Gilded Coupe Club • 1920s' },
    gallery: {
      gallery_title: 'Highlights & Photo Gallery',
      albums: [
        {
          id: makeUuid('1005', '23'),
          album_name: 'The Brass Room',
          caption: 'Candlelit jazz & prohibition glamour',
          cover_photo: PARTY_HERO_IMAGES.speakeasy,
          photos: [
            { id: makeUuid('1005', '37'), image: PARTY_HERO_IMAGES.speakeasy, caption: 'Smoked old-fashioneds & espresso wood paneling' },
            { id: makeUuid('1005', '38'), image: PARTY_HERO_IMAGES.gala, caption: 'Candlelit banquet hospitality' },
            { id: makeUuid('1005', '39'), image: PARTY_HERO_IMAGES.disco, caption: 'Late-night mirrorball encore' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1005', '37'), image: PARTY_HERO_IMAGES.speakeasy, caption: 'Smoked old-fashioneds & espresso wood paneling', album: 'The Brass Room' },
        { id: makeUuid('1005', '38'), image: PARTY_HERO_IMAGES.gala, caption: 'Candlelit banquet hospitality', album: 'The Brass Room' },
        { id: makeUuid('1005', '39'), image: PARTY_HERO_IMAGES.disco, caption: 'Late-night mirrorball encore', album: 'The Brass Room' },
      ],
    },
  },
  'tech-summit-future-vision': {
    settings: {
      theme_color: 'daylight-summit',
      music_title: 'Horizon Ambient Synth',
      share_image: PARTY_HERO_IMAGES.summit,
      share_description: 'Executive & Product Leaders convening at Nexus AI & Design Summit 2027.',
    },
    hero: {
      blessing_line: 'EXECUTIVE SUMMIT • DAYLIGHT FORUM',
      intro_line: 'Convene with founders, designers & systems architects at',
      partner1_name: 'Nexus Product Summit',
      partner2_name: '2027 Executive Forum',
      partner1_full_name: 'Nexus Ventures & Engineering Forum',
      partner2_full_name: 'Glass Atrium Pavilion • Bengaluru',
      tagline: 'Daylight keynotes, live product showcases & founder roundtable lunch',
      invite_line: 'Spend an energizing day with product leaders exchanging frontier playbooks inside our sunlit architectural atrium.',
      wedding_date: '2027-09-18',
      wedding_city: 'Bengaluru, India',
      hero_photo: PARTY_HERO_IMAGES.summit,
      hashtag: '#NexusSummit2027',
    },
    countdown: {
      countdown_target: '2027-09-18T09:30',
      countdown_label: 'Keynote Atrium Doors Open In',
      after_event_message: 'Thank you for building the next decade together at Nexus Summit!',
    },
    welcome: {
      welcome_title: 'Summit Mandate & Forum Brief',
      welcome_message:
        'Designed for candid architectural dialogue rather than crowded expo halls.\n\nTwo hundred founders and product leads gather under natural daylight for live demos, fireside conversations, and curated table lunches.',
      closing_note: 'See you in the Atrium — Nexus Program Chairs',
    },
    events: [
      {
        name: 'Opening Keynote, Product Salon & Founders Lunch',
        subtitle: 'Atrium Morning Check-In, Keynotes & Terrace Mixer',
        eventDate: '2027-09-18',
        startTime: '09:30',
        endTime: '17:30',
        timeNote: 'Badge pickup & espresso bar open from 9:00 AM',
        venueName: 'Glass Atrium Forum, UB City',
        venueAddress: '24 Vittal Mallya Road, Bengaluru 560001',
        venueCity: 'Bengaluru',
        venueAreaPublic: 'Vittal Mallya Rd, Bengaluru',
        dressCode: 'Smart Modern Executive / Crisp Linen',
        posterImageUrl: PARTY_HERO_IMAGES.summit,
      },
    ],
    footer: { footer_names: 'Nexus Product Summit • 2027', footer_message: 'Ideas Built Together • Bengaluru' },
    gallery: {
      gallery_title: 'Highlights & Photo Gallery',
      albums: [
        {
          id: makeUuid('1005', '24'),
          album_name: 'Sunlit Atrium',
          caption: 'Keynotes, prototypes & founder roundtables',
          cover_photo: PARTY_HERO_IMAGES.summit,
          photos: [
            { id: makeUuid('1005', '40'), image: PARTY_HERO_IMAGES.summit, caption: 'Sunlit marble keynote stage & espresso terrace' },
            { id: makeUuid('1005', '41'), image: PARTY_HERO_IMAGES.gala, caption: 'Evening fellows honours dinner' },
            { id: makeUuid('1005', '42'), image: PARTY_HERO_IMAGES.poolside, caption: 'Post-summit garden terrace mixer' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1005', '40'), image: PARTY_HERO_IMAGES.summit, caption: 'Sunlit marble keynote stage & espresso terrace', album: 'Sunlit Atrium' },
        { id: makeUuid('1005', '41'), image: PARTY_HERO_IMAGES.gala, caption: 'Evening fellows honours dinner', album: 'Sunlit Atrium' },
        { id: makeUuid('1005', '42'), image: PARTY_HERO_IMAGES.poolside, caption: 'Post-summit garden terrace mixer', album: 'Sunlit Atrium' },
      ],
    },
  },
  'tropical-sunset-luau': {
    settings: { theme_color: 'tropical-sunset', music_title: 'Island Sunset House', share_image: PARTY_HERO_IMAGES.luau },
    hero: {
      blessing_line: 'ALOHA SUNSET • COASTAL LUAU',
      intro_line: 'Kick off your sandals beneath tiki lanterns for',
      partner1_name: 'Solstice Beach Luau',
      partner2_name: 'Sunset Reef Edition',
      partner1_full_name: 'Chapora Cove Collective',
      partner2_full_name: 'Private Palm Strand • North Goa',
      tagline: 'Barefoot shoreline beats, grilled seafood & fiery golden-hour horizons',
      invite_line: 'Kick off your sandals as tiki torches flicker across the sand — join us for coconut shell punch, coastal fire grill, and golden-hour shoreline grooves.',
      wedding_city: 'Anjuna, North Goa',
      hero_photo: PARTY_HERO_IMAGES.luau,
      hashtag: '#SolsticeBeachLuau',
    },
    events: [
      {
        name: 'Sunset Bonfire, Tiki Bar & Barefoot Shoreline Set',
        subtitle: 'Golden Hour Cocktails & Oceanfront Grill',
        venueName: 'Cove Palm Strand',
        venueAddress: 'Cliffside Trail, Anjuna, North Goa 403509',
        venueCity: 'Goa',
        venueAreaPublic: 'Anjuna Cove, North Goa',
        dressCode: 'Resort Breezy Linen & Sunset Coral',
        posterImageUrl: PARTY_HERO_IMAGES.luau,
      },
    ],
    footer: { footer_names: 'Solstice Beach Luau • Goa' },
    gallery: {
      gallery_title: 'Highlights & Photo Gallery',
      albums: [
        {
          id: makeUuid('1005', '25'),
          album_name: 'Sunset Reef',
          caption: 'Palm torches & shoreline sets',
          cover_photo: PARTY_HERO_IMAGES.luau,
          photos: [
            { id: makeUuid('1005', '43'), image: PARTY_HERO_IMAGES.luau, caption: 'Fiery amber sunset cove & bamboo torches' },
            { id: makeUuid('1005', '44'), image: PARTY_HERO_IMAGES.poolside, caption: 'Daylight cabana citrus bar' },
            { id: makeUuid('1005', '45'), image: PARTY_HERO_IMAGES.midnight, caption: 'Late-night ocean terrace lounge' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1005', '43'), image: PARTY_HERO_IMAGES.luau, caption: 'Fiery amber sunset cove & bamboo torches', album: 'Sunset Reef' },
        { id: makeUuid('1005', '44'), image: PARTY_HERO_IMAGES.poolside, caption: 'Daylight cabana citrus bar', album: 'Sunset Reef' },
        { id: makeUuid('1005', '45'), image: PARTY_HERO_IMAGES.midnight, caption: 'Late-night ocean terrace lounge', album: 'Sunset Reef' },
      ],
    },
  },
  'poolside-sun-drenched-bash': {
    settings: { theme_color: 'riviera-daylight', music_title: 'Balearic Poolside Beats', share_image: PARTY_HERO_IMAGES.poolside },
    hero: {
      blessing_line: 'CABANA CLUB • SUNLIT POOL EDITION',
      intro_line: 'Slip on vintage sunglasses for afternoon spritzers at',
      partner1_name: 'Riviera Pool Club',
      partner2_name: 'Lemonade & Lounge Day',
      partner1_full_name: 'Casa Solis Weekend Hosts',
      partner2_full_name: 'Villa Solis Pool Deck • Alibaug',
      tagline: 'Turquoise water, frozen citrus sorbets & sunlit Balearic grooves',
      invite_line: 'Spend a bright Riviera afternoon lounging under striped parasols with Mediterranean aperitifs, sorbet carts, and easy infinity-pool music.',
      wedding_date: '2027-07-10',
      wedding_city: 'Alibaug, Maharashtra',
      hero_photo: PARTY_HERO_IMAGES.poolside,
      hashtag: '#RivieraPoolClub',
    },
    countdown: {
      countdown_target: '2027-07-10T13:00',
      countdown_label: 'Poolside Cabanas Open In',
    },
    events: [
      {
        name: 'Sunlit Cabana Brunch, Gelato Cart & Golden Hour Dip',
        subtitle: 'Mediterranean Aperitifs & Vinyl Poolside Set',
        eventDate: '2027-07-10',
        startTime: '13:00',
        endTime: '20:00',
        venueName: 'Villa Solis Infinity Pool',
        venueAddress: 'Mandwa Jetty Coast Road, Alibaug 402201',
        venueCity: 'Alibaug',
        venueAreaPublic: 'Mandwa, Alibaug',
        dressCode: 'Riviera Cabana White, Striped & Pastel Linen',
        posterImageUrl: PARTY_HERO_IMAGES.poolside,
      },
    ],
    footer: { footer_names: 'Riviera Pool Club • Alibaug' },
    gallery: {
      gallery_title: 'Highlights & Photo Gallery',
      albums: [
        {
          id: makeUuid('1005', '26'),
          album_name: 'Riviera Sun Deck',
          caption: 'Striped parasols, aperitifs & azure water',
          cover_photo: PARTY_HERO_IMAGES.poolside,
          photos: [
            { id: makeUuid('1005', '46'), image: PARTY_HERO_IMAGES.poolside, caption: 'Sunlit Mediterranean infinity pool & citrus cabanas' },
            { id: makeUuid('1005', '47'), image: PARTY_HERO_IMAGES.luau, caption: 'Sunset shoreline transition' },
            { id: makeUuid('1005', '48'), image: PARTY_HERO_IMAGES.summit, caption: 'Crisp marble espresso bar' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1005', '46'), image: PARTY_HERO_IMAGES.poolside, caption: 'Sunlit Mediterranean infinity pool & citrus cabanas', album: 'Riviera Sun Deck' },
        { id: makeUuid('1005', '47'), image: PARTY_HERO_IMAGES.luau, caption: 'Sunset shoreline transition', album: 'Riviera Sun Deck' },
        { id: makeUuid('1005', '48'), image: PARTY_HERO_IMAGES.summit, caption: 'Crisp marble espresso bar', album: 'Riviera Sun Deck' },
      ],
    },
  },
  'studio54-disco-glam': {
    settings: { theme_color: 'disco-chrome', music_title: 'Disco Funk Mirrorball Suite', share_image: PARTY_HERO_IMAGES.disco },
    hero: {
      blessing_line: 'DISCO FEVER • MIRRORBALL NIGHT',
      intro_line: 'Step onto the illuminated velvet dancefloor at',
      partner1_name: 'Mirrorball Fever Night',
      partner2_name: 'Studio 54 Edition',
      partner1_full_name: 'Bombay Vinyl Collective',
      partner2_full_name: 'Chrome Soundstage • Worli',
      tagline: 'Sequins catching prism light, funk basslines & unapologetic joy',
      invite_line: 'Bring your boldest metallic glamour beneath spinning silver mirrorballs, live horn sections, and vinyl disco classics until late.',
      wedding_city: 'Worli, Mumbai',
      hero_photo: PARTY_HERO_IMAGES.disco,
      hashtag: '#MirrorballFever',
    },
    events: [
      {
        name: 'Live Funk Horn Set, Disco Vinyls & Late Night Dancefloor',
        subtitle: 'Mirrorball Curtain Rise & Midnight Countdown',
        venueName: 'Chrome Mirrorball Stage',
        venueAddress: 'Shakti Mills Compound, Worli, Mumbai 400011',
        venueCity: 'Mumbai',
        venueAreaPublic: 'Worli, Mumbai',
        dressCode: 'Metallic Sequins, Satin & Disco Glam',
        posterImageUrl: PARTY_HERO_IMAGES.disco,
      },
    ],
    footer: { footer_names: 'Mirrorball Fever Night' },
    gallery: {
      gallery_title: 'Highlights & Photo Gallery',
      albums: [
        {
          id: makeUuid('1005', '27'),
          album_name: 'Mirrorball Lounge',
          caption: 'Silver prism flare & funk vinyls',
          cover_photo: PARTY_HERO_IMAGES.disco,
          photos: [
            { id: makeUuid('1005', '49'), image: PARTY_HERO_IMAGES.disco, caption: 'Faceted silver disco balls & magenta velvet' },
            { id: makeUuid('1005', '50'), image: PARTY_HERO_IMAGES.midnight, caption: 'Midnight skyline coupe cocktails' },
            { id: makeUuid('1005', '53'), image: PARTY_HERO_IMAGES.speakeasy, caption: 'Late-night brass cocktail bar' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1005', '49'), image: PARTY_HERO_IMAGES.disco, caption: 'Faceted silver disco balls & magenta velvet', album: 'Mirrorball Lounge' },
        { id: makeUuid('1005', '50'), image: PARTY_HERO_IMAGES.midnight, caption: 'Midnight skyline coupe cocktails', album: 'Mirrorball Lounge' },
        { id: makeUuid('1005', '53'), image: PARTY_HERO_IMAGES.speakeasy, caption: 'Late-night brass cocktail bar', album: 'Mirrorball Lounge' },
      ],
    },
  },
  'divya-mandap': {
    settings: {
      theme_color: 'sandstone-marigold',
      music_title: 'Sacred Flute & Bhajan Chimes',
      share_image: RELIGIOUS_HERO_IMAGES.mandap,
    },
    hero: {
      blessing_line: '॥ ॐ श्री गणेशाय नमः ॥',
      intro_line: 'With divine grace and elders’ blessings, you are invited to',
      partner1_name: 'The Gupta Family',
      partner2_name: 'Shree Satyanarayan Pooja',
      hero_photo: RELIGIOUS_HERO_IMAGES.mandap,
      hashtag: '#ShubhPooja2027',
    },
    events: [
      {
        name: 'Ganesh Puja, Satyanarayan Katha & Mahaprasad Feast',
        venueName: 'Shree Divya Mandap Sanctuary Hall',
        venueCity: 'Jaipur',
        posterImageUrl: RELIGIOUS_HERO_IMAGES.mandap,
      },
    ],
    footer: { footer_names: 'Divya Mandap • Shree Satyanarayan Pooja' },
    gallery: {
      gallery_title: 'Tradition, Seva & Photo Gallery',
      albums: [
        {
          id: makeUuid('1006', '22'),
          album_name: 'Sanctum Offerings',
          caption: 'Sandstone mandap, lamps & sacred flowers',
          cover_photo: RELIGIOUS_HERO_IMAGES.mandap,
          photos: [
            { id: makeUuid('1006', '34'), image: RELIGIOUS_HERO_IMAGES.mandap, caption: 'Sunlit sandstone mandap & marigold garlands' },
            { id: makeUuid('1006', '35'), image: RELIGIOUS_HERO_IMAGES.ganesh, caption: 'Sacred altar lamps & floral offerings' },
            { id: makeUuid('1006', '36'), image: RELIGIOUS_HERO_IMAGES.diwali, caption: 'Rows of golden earthen ghee diyas' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1006', '34'), image: RELIGIOUS_HERO_IMAGES.mandap, caption: 'Sunlit sandstone mandap & marigold garlands', album: 'Sanctum Offerings' },
        { id: makeUuid('1006', '35'), image: RELIGIOUS_HERO_IMAGES.ganesh, caption: 'Sacred altar lamps & floral offerings', album: 'Sanctum Offerings' },
        { id: makeUuid('1006', '36'), image: RELIGIOUS_HERO_IMAGES.diwali, caption: 'Rows of golden earthen ghee diyas', album: 'Sanctum Offerings' },
      ],
    },
  },
  'shree-ganesh-vandana': {
    settings: { theme_color: 'saffron-kumkum', music_title: 'Shree Ganesh Aarti & Shankh', share_image: RELIGIOUS_HERO_IMAGES.ganesh },
    hero: {
      blessing_line: '॥ वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ॥',
      intro_line: 'With auspicious devotion, join us to welcome Bappa home with',
      partner1_name: 'The Deshmukh Family',
      partner2_name: 'Ganesh Sthapana',
      partner1_full_name: 'Deshmukh Parivar & Elders',
      partner2_full_name: 'Prabhat Road Courtyard • Pune',
      tagline: 'Sacred modak offerings, dhol-tasha welcome & blissful evening Aarti',
      invite_line: 'With folded hands and joyful chants of Ganpati Bappa Morya, join our family for Shree Ganesh Sthapana, Maha Aarti, and Modak Mahaprasad.',
      wedding_city: 'Kothrud, Pune',
      hero_photo: RELIGIOUS_HERO_IMAGES.ganesh,
      hashtag: '#GanpatiBappaMorya',
    },
    countdown: {
      countdown_label: 'Sthapana & Maha Aarti Begins In',
    },
    events: [
      {
        name: 'Ganesh Sthapana, Maha Aarti & Modak Mahaprasad',
        subtitle: 'Sankalp Puja, Panchamrit Abhishek & Evening Bhajans',
        venueName: 'Deshmukh Wada Courtyard',
        venueAddress: '28 Prabhat Road, Deccan, Pune 411004',
        venueCity: 'Pune',
        venueAreaPublic: 'Prabhat Road, Pune',
        dressCode: 'Marigold, Paithani Silk & Traditional Kurta',
        posterImageUrl: RELIGIOUS_HERO_IMAGES.ganesh,
      },
    ],
    footer: { footer_names: 'Ganpati Bappa Morya • Deshmukh Family' },
    gallery: {
      gallery_title: 'Tradition, Seva & Photo Gallery',
      albums: [
        {
          id: makeUuid('1006', '23'),
          album_name: 'Ganesh Utsav Courtyard',
          caption: 'Saffron kumkum, hibiscus & evening aarti',
          cover_photo: RELIGIOUS_HERO_IMAGES.ganesh,
          photos: [
            { id: makeUuid('1006', '37'), image: RELIGIOUS_HERO_IMAGES.ganesh, caption: 'Carved sanctuary & red hibiscus offerings' },
            { id: makeUuid('1006', '38'), image: RELIGIOUS_HERO_IMAGES.mandap, caption: 'Marigold doorway toran welcome' },
            { id: makeUuid('1006', '39'), image: RELIGIOUS_HERO_IMAGES.diwali, caption: 'Rows of evening ghee diyas' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1006', '37'), image: RELIGIOUS_HERO_IMAGES.ganesh, caption: 'Carved sanctuary & red hibiscus offerings', album: 'Ganesh Utsav Courtyard' },
        { id: makeUuid('1006', '38'), image: RELIGIOUS_HERO_IMAGES.mandap, caption: 'Marigold doorway toran welcome', album: 'Ganesh Utsav Courtyard' },
        { id: makeUuid('1006', '39'), image: RELIGIOUS_HERO_IMAGES.diwali, caption: 'Rows of evening ghee diyas', album: 'Ganesh Utsav Courtyard' },
      ],
    },
  },
  'waheguru-anand-blessings': {
    settings: { theme_color: 'darbar-kesari', music_title: 'Gurbani Kirtan & Rabab', share_image: RELIGIOUS_HERO_IMAGES.kirtan },
    hero: {
      blessing_line: 'ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ ॥',
      intro_line: 'With folded hands, join our family for Akhand Path & Guru Ka Langar',
      partner1_name: 'S. Harjit Singh & Family',
      partner2_name: 'Kirtan Darbar',
      partner1_full_name: 'With All Elders & Sangat',
      partner2_full_name: 'Gurdwara Sahib Sector 8 • Chandigarh',
      tagline: 'Bhog Sri Akhand Path Sahib, soulful Raag Kirtan & blessed community Langar',
      invite_line: 'By Waheguru Ji’s infinite grace, join our family for Bhog Sri Akhand Path Sahib, soulful Shabad Kirtan, Ardas, and Guru Ka Langar.',
      wedding_city: 'Sector 8, Chandigarh',
      hero_photo: RELIGIOUS_HERO_IMAGES.kirtan,
      hashtag: '#WaheguruBlessings',
    },
    countdown: {
      countdown_label: 'Bhog Sri Akhand Path Begins In',
    },
    events: [
      {
        name: 'Bhog Sri Akhand Path, Shabad Kirtan & Guru Ka Langar',
        subtitle: 'Ardas Sahib, Karah Prasad & Pankat Langar Seva',
        venueName: 'Gurdwara Sahib Sector 8 Darbar',
        venueAddress: 'Sector 8-B, Chandigarh 160009',
        venueCity: 'Chandigarh',
        venueAreaPublic: 'Sector 8, Chandigarh',
        dressCode: 'Modest Ivory, Kesari & Covered Headwear',
        posterImageUrl: RELIGIOUS_HERO_IMAGES.kirtan,
      },
    ],
    footer: { footer_names: 'Waheguru Ji Ka Khalsa • Kirtan Darbar' },
    gallery: {
      gallery_title: 'Tradition, Seva & Photo Gallery',
      albums: [
        {
          id: makeUuid('1006', '24'),
          album_name: 'Darbar Sahib & Seva',
          caption: 'Morning Raag Kirtan & white marble Sarovar',
          cover_photo: RELIGIOUS_HERO_IMAGES.kirtan,
          photos: [
            { id: makeUuid('1006', '40'), image: RELIGIOUS_HERO_IMAGES.kirtan, caption: 'White marble dome & golden lotus Sarovar reflection' },
            { id: makeUuid('1006', '41'), image: RELIGIOUS_HERO_IMAGES.mandap, caption: 'Family prayer gathering' },
            { id: makeUuid('1006', '42'), image: RELIGIOUS_HERO_IMAGES.diwali, caption: 'Evening lamp lighting on Sarovar steps' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1006', '40'), image: RELIGIOUS_HERO_IMAGES.kirtan, caption: 'White marble dome & golden lotus Sarovar reflection', album: 'Darbar Sahib & Seva' },
        { id: makeUuid('1006', '41'), image: RELIGIOUS_HERO_IMAGES.mandap, caption: 'Family prayer gathering', album: 'Darbar Sahib & Seva' },
        { id: makeUuid('1006', '42'), image: RELIGIOUS_HERO_IMAGES.diwali, caption: 'Evening lamp lighting on Sarovar steps', album: 'Darbar Sahib & Seva' },
      ],
    },
  },
  'cathedral-grace-communion': {
    settings: { theme_color: 'cathedral-daylight', music_title: 'Cathedral Choir & Harp', share_image: RELIGIOUS_HERO_IMAGES.communion },
    hero: {
      blessing_line: 'IN GRACE & SACRED FELLOWSHIP',
      intro_line: 'Share in this blessed milestone of faith for',
      partner1_name: 'Ethan Fernandes',
      partner2_name: 'First Holy Communion',
      partner1_full_name: 'Parents: Rohan & Claire Fernandes',
      partner2_full_name: 'St. Peter’s Heritage Church • Bandra',
      tagline: 'Beneath stained glass radiance, hymns of gratitude & family fellowship brunch',
      invite_line: 'Join our family in prayer and thanksgiving as Ethan receives the Sacrament of First Holy Communion, followed by a joyful cloister fellowship brunch.',
      wedding_city: 'Bandra West, Mumbai',
      hero_photo: RELIGIOUS_HERO_IMAGES.communion,
      hashtag: '#BlessedCommunion',
    },
    countdown: {
      countdown_label: 'Holy Eucharist Mass Begins In',
    },
    events: [
      {
        name: 'Morning Eucharist Service & Cloister Fellowship Brunch',
        subtitle: 'Solemn Hymns, Choir Blessing & Family Garden Lunch',
        startTime: '10:00',
        endTime: '14:30',
        venueName: 'St. Peter’s Heritage Church & Cloister',
        venueAddress: 'Hill Road, Bandra West, Mumbai 400050',
        venueCity: 'Mumbai',
        venueAreaPublic: 'Hill Road, Bandra West',
        dressCode: 'Ivory Sunday Best & Powder Blue',
        posterImageUrl: RELIGIOUS_HERO_IMAGES.communion,
      },
    ],
    footer: { footer_names: 'Ethan’s First Holy Communion • 2027' },
    gallery: {
      gallery_title: 'Tradition, Seva & Photo Gallery',
      albums: [
        {
          id: makeUuid('1006', '25'),
          album_name: 'Sunlit Sanctuary',
          caption: 'Limestone arches, stained glass & white lilies',
          cover_photo: RELIGIOUS_HERO_IMAGES.communion,
          photos: [
            { id: makeUuid('1006', '43'), image: RELIGIOUS_HERO_IMAGES.communion, caption: 'Sunlit stone nave & white Easter lilies' },
            { id: makeUuid('1006', '44'), image: RELIGIOUS_HERO_IMAGES.noor, caption: 'Evening fellowship lantern courtyard' },
            { id: makeUuid('1006', '45'), image: RELIGIOUS_HERO_IMAGES.kirtan, caption: 'Reflective sanctuary calm' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1006', '43'), image: RELIGIOUS_HERO_IMAGES.communion, caption: 'Sunlit stone nave & white Easter lilies', album: 'Sunlit Sanctuary' },
        { id: makeUuid('1006', '44'), image: RELIGIOUS_HERO_IMAGES.noor, caption: 'Evening fellowship lantern courtyard', album: 'Sunlit Sanctuary' },
        { id: makeUuid('1006', '45'), image: RELIGIOUS_HERO_IMAGES.kirtan, caption: 'Reflective sanctuary calm', album: 'Sunlit Sanctuary' },
      ],
    },
  },
  'noor-e-mehfil-nikah-eid': {
    settings: { theme_color: 'noor-emerald', music_title: 'Sufi Rubab & Crescent Mehfil', share_image: RELIGIOUS_HERO_IMAGES.noor },
    hero: {
      blessing_line: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ • NOOR-E-MEHFIL',
      intro_line: 'With warmth and Salaams, join the blessed Dastarkhwan of',
      partner1_name: 'The Qureshi Family',
      partner2_name: 'Eid & Naat Mehfil',
      partner1_full_name: 'Zafar & Rukhsana Qureshi',
      partner2_full_name: 'Noor Mahal Courtyard • Banjara Hills',
      tagline: 'Crescent lantern glow, soulful Qawwali & regal Mughlai feast',
      invite_line: 'We humbly request the honor of your presence and heartfelt Duas at our blessed Naat-e-Sharif Mehfil followed by traditional Dastarkhwan dinner.',
      wedding_city: 'Banjara Hills, Hyderabad',
      hero_photo: RELIGIOUS_HERO_IMAGES.noor,
      hashtag: '#NoorEMehfil2027',
    },
    countdown: {
      countdown_label: 'Maghrib & Mehfil Begins In',
    },
    events: [
      {
        name: 'Naat-e-Sharif Mehfil, Dua & Royal Dastarkhwan Dinner',
        subtitle: 'Maghrib Prayers, Brass Lantern Courtyards & Feast',
        startTime: '18:30',
        endTime: '22:30',
        venueName: 'Noor Mahal Courtyard Pavilion',
        venueAddress: 'Road No. 12, Banjara Hills, Hyderabad 500034',
        venueCity: 'Hyderabad',
        venueAreaPublic: 'Banjara Hills, Hyderabad',
        dressCode: 'Emerald, Ivory Chikan & Brass Silk',
        posterImageUrl: RELIGIOUS_HERO_IMAGES.noor,
      },
    ],
    footer: { footer_names: 'Noor-e-Mehfil • The Qureshi Family' },
    gallery: {
      gallery_title: 'Tradition, Seva & Photo Gallery',
      albums: [
        {
          id: makeUuid('1006', '26'),
          album_name: 'Crescent Courtyard',
          caption: 'Filigree brass lanterns & white jasmine',
          cover_photo: RELIGIOUS_HERO_IMAGES.noor,
          photos: [
            { id: makeUuid('1006', '46'), image: RELIGIOUS_HERO_IMAGES.noor, caption: 'Crescent brass lanterns & white rose petals' },
            { id: makeUuid('1006', '47'), image: RELIGIOUS_HERO_IMAGES.diwali, caption: 'Evening lamp-lit courtyard warmth' },
            { id: makeUuid('1006', '48'), image: RELIGIOUS_HERO_IMAGES.communion, caption: 'Timeless stone arches' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1006', '46'), image: RELIGIOUS_HERO_IMAGES.noor, caption: 'Crescent brass lanterns & white rose petals', album: 'Crescent Courtyard' },
        { id: makeUuid('1006', '47'), image: RELIGIOUS_HERO_IMAGES.diwali, caption: 'Evening lamp-lit courtyard warmth', album: 'Crescent Courtyard' },
        { id: makeUuid('1006', '48'), image: RELIGIOUS_HERO_IMAGES.communion, caption: 'Timeless stone arches', album: 'Crescent Courtyard' },
      ],
    },
  },
  'festive-diwali-family-milan': {
    settings: {
      theme_color: 'diwali-plum-gold',
      music_title: 'Festive Sitar & Diya Glow',
      share_image: RELIGIOUS_HERO_IMAGES.diwali,
      share_description: 'Deepawali Sneh Milan & Lakshmi Puja hosted by The Agarwal Family.',
    },
    hero: {
      blessing_line: 'शुभ दीपावली • SNEH MILAN',
      intro_line: 'Lighting a thousand earthen diyas together with',
      partner1_name: 'The Agarwal Family',
      partner2_name: 'Diwali Milan',
      partner1_full_name: 'Alok & Sunita Agarwal',
      partner2_full_name: 'Shantiniketan Courtyard • Civil Lines',
      tagline: 'Ghee diyas, Lakshmi Puja Aarti, mithai thalis & luminous family bonds',
      invite_line: 'Come celebrate the festival of lights with evening Shubh Lakshmi Aarti, floral rangoli welcome, courtyard diyas, and a traditional festive dinner.',
      wedding_date: '2027-10-29',
      wedding_city: 'Civil Lines, Jaipur',
      hero_photo: RELIGIOUS_HERO_IMAGES.diwali,
      hashtag: '#DiwaliSnehMilan',
    },
    countdown: {
      countdown_target: '2027-10-29T18:30',
      countdown_label: 'Diyas & Lakshmi Aarti Begin In',
      after_event_message: 'Shubh Deepawali — may light and prosperity dwell in every home!',
    },
    events: [
      {
        name: 'Shubh Lakshmi Aarti, Courtyard Diya Lighting & Festive Feast',
        subtitle: 'Rangoli Welcome, Evening Puja & Traditional Rajasthani Mithai',
        eventDate: '2027-10-29',
        startTime: '18:30',
        endTime: '22:30',
        venueName: 'Shantiniketan Haveli Courtyard',
        venueAddress: '21 Civil Lines, Jaipur 302006',
        venueCity: 'Jaipur',
        venueAreaPublic: 'Civil Lines, Jaipur',
        dressCode: 'Plum Banarasi, Gold & Festive Silk',
        posterImageUrl: RELIGIOUS_HERO_IMAGES.diwali,
      },
    ],
    footer: { footer_names: 'Diwali Sneh Milan • The Agarwal Family' },
    gallery: {
      gallery_title: 'Tradition, Seva & Photo Gallery',
      albums: [
        {
          id: makeUuid('1006', '27'),
          album_name: 'Festival of Lights',
          caption: 'Rangoli, clay diyas & brass thalis',
          cover_photo: RELIGIOUS_HERO_IMAGES.diwali,
          photos: [
            { id: makeUuid('1006', '49'), image: RELIGIOUS_HERO_IMAGES.diwali, caption: 'Rows of terracotta ghee diyas & lotus petals' },
            { id: makeUuid('1006', '50'), image: RELIGIOUS_HERO_IMAGES.mandap, caption: 'Sandstone courtyard marigold welcome' },
            { id: makeUuid('1006', '53'), image: RELIGIOUS_HERO_IMAGES.ganesh, caption: 'Sacred Ganesh Aarti sanctum' },
          ],
        },
      ],
      photos: [
        { id: makeUuid('1006', '49'), image: RELIGIOUS_HERO_IMAGES.diwali, caption: 'Rows of terracotta ghee diyas & lotus petals', album: 'Festival of Lights' },
        { id: makeUuid('1006', '50'), image: RELIGIOUS_HERO_IMAGES.mandap, caption: 'Sandstone courtyard marigold welcome', album: 'Festival of Lights' },
        { id: makeUuid('1006', '53'), image: RELIGIOUS_HERO_IMAGES.ganesh, caption: 'Sacred Ganesh Aarti sanctum', album: 'Festival of Lights' },
      ],
    },
  },
};

/**
 * Returns complete, schema-valid sample dataset (`customFields`, `events`, `wishes`)
 * tailored to BOTH `occasionType` and optional `themeSlug`.
 */
export function getOccasionSampleData(
  occasionType?: string | null,
  themeSlug?: string | null
): OccasionSampleDataset {
  const key = normalizeOccasionKey(occasionType);
  const cleanSlug = (themeSlug || '').toLowerCase().trim();
  const assignedTrack = pickDefaultBackgroundMusic(cleanSlug || key);

  if (key === 'wedding') {
    const customFields = JSON.parse(JSON.stringify(MASTER_WEDDING_CUSTOM_FIELDS));
    if (!customFields.settings) customFields.settings = {};
    customFields.settings.music_url = assignedTrack.url;
    if (!customFields.settings.music_title) {
      customFields.settings.music_title = assignedTrack.title;
    }
    return {
      customFields,
      events: JSON.parse(JSON.stringify(MASTER_WEDDING_EVENTS)),
      wishes: JSON.parse(JSON.stringify(MASTER_WEDDING_WISHES)),
    };
  }

  const base = OCCASION_BASE_SAMPLES[key];
  const cloned: OccasionSampleDataset = JSON.parse(JSON.stringify(base));
  const patch = cleanSlug ? THEME_SAMPLE_PATCHES[cleanSlug] : undefined;

  if (patch) {
    if (patch.settings) cloned.customFields.settings = { ...cloned.customFields.settings, ...patch.settings };
    if (patch.hero) cloned.customFields.hero = { ...cloned.customFields.hero, ...patch.hero };
    if (patch.countdown) cloned.customFields.countdown = { ...cloned.customFields.countdown, ...patch.countdown };
    if (patch.cake) cloned.customFields.cake = { ...cloned.customFields.cake, ...patch.cake };
    if (patch.dress_code) cloned.customFields.dress_code = { ...cloned.customFields.dress_code, ...patch.dress_code };
    if (patch.welcome) cloned.customFields.welcome = { ...cloned.customFields.welcome, ...patch.welcome };
    if (patch.family) cloned.customFields.family = { ...cloned.customFields.family, ...patch.family };
    if (patch.story) cloned.customFields.story = { ...cloned.customFields.story, ...patch.story };
    if (patch.events_section) cloned.customFields.events_section = { ...cloned.customFields.events_section, ...patch.events_section };
    if (patch.gallery) cloned.customFields.gallery = { ...cloned.customFields.gallery, ...patch.gallery };
    if (patch.video) cloned.customFields.video = { ...cloned.customFields.video, ...patch.video };
    if (patch.rsvp) cloned.customFields.rsvp = { ...cloned.customFields.rsvp, ...patch.rsvp };
    if (patch.guest_info) cloned.customFields.guest_info = { ...cloned.customFields.guest_info, ...patch.guest_info };
    if (patch.contact) cloned.customFields.contact = { ...cloned.customFields.contact, ...patch.contact };
    if (patch.guestbook) cloned.customFields.guestbook = { ...cloned.customFields.guestbook, ...patch.guestbook };
    if (patch.footer) cloned.customFields.footer = { ...cloned.customFields.footer, ...patch.footer };
    if (patch.wishes) cloned.wishes = patch.wishes;
    if (patch.events) {
      patch.events.forEach((evPatch, idx) => {
        if (cloned.events[idx]) {
          cloned.events[idx] = { ...cloned.events[idx], ...evPatch };
        }
      });
    }
    const patchedHero = patch.hero?.hero_photo;
    if (patchedHero) {
      if (!patch.events) {
        cloned.events.forEach((ev) => {
          ev.posterImageUrl = patchedHero;
        });
      }
      if (cloned.customFields.gallery?.albums?.[0]) {
        cloned.customFields.gallery.albums[0].cover_photo = patchedHero;
        if (cloned.customFields.gallery.albums[0].photos?.[0]) {
          cloned.customFields.gallery.albums[0].photos[0].image = patchedHero;
        }
      }
    }
  }

  if (!cloned.customFields.settings) cloned.customFields.settings = {};
  if (
    !cloned.customFields.settings.music_url ||
    isLegacyDefaultAudioUrl(cloned.customFields.settings.music_url)
  ) {
    cloned.customFields.settings.music_url = assignedTrack.url;
  }
  if (!cloned.customFields.settings.music_title) {
    cloned.customFields.settings.music_title = assignedTrack.title;
  }

  return cloned;
}

const SECTION_LABEL_OVERRIDES: Partial<
  Record<OccasionCategoryKey, Partial<Record<InvitationSectionKey, { label: string; navLabel?: string }>>>
> = {
  engagement: {
    family: { label: 'Two Families Uniting', navLabel: 'Families' },
    story: { label: 'Our Story & Photo Gallery', navLabel: 'Our Story' },
    events: { label: 'Roka & Ring Ceremony', navLabel: 'Events' },
    video: { label: 'Proposal Story Film', navLabel: 'Film' },
    guestbook: { label: 'Engagement Blessings', navLabel: 'Wishes' },
  },
  birthday: {
    story: { label: 'Highlights & Photo Gallery', navLabel: 'Highlights' },
    events: { label: 'Party Program', navLabel: 'Program' },
    video: { label: 'Highlight Reels', navLabel: 'Reels' },
    rsvp: { label: 'RSVP', navLabel: 'RSVP' },
    contact: { label: 'Hospitality & Contacts', navLabel: 'Contacts' },
    guestbook: { label: 'Best Wishes', navLabel: 'Wishes' },
  },
  anniversary: {
    family: { label: 'Hosts & Children', navLabel: 'Family' },
    story: { label: 'Years Together & Photo Gallery', navLabel: 'Years Together' },
    events: { label: 'Events', navLabel: 'Events' },
    video: { label: 'Tribute Films', navLabel: 'Films' },
    guestbook: { label: 'Anniversary Wishes', navLabel: 'Wishes' },
  },
  baby_shower: {
    family: { label: 'Parents & Grandparents', navLabel: 'Village' },
    story: { label: 'Bump to Cradle & Photo Gallery', navLabel: 'Bump to Cradle' },
    events: { label: 'Shower & Games', navLabel: 'Program' },
    video: { label: 'Nursery Films', navLabel: 'Films' },
    guestbook: { label: 'Blessings for Baby', navLabel: 'Blessings' },
  },
  housewarming: {
    family: { label: 'Homeowners & Elders', navLabel: 'Hosts' },
    story: { label: 'Home Story & Photo Gallery', navLabel: 'Home Story' },
    events: { label: 'Puja & Open House', navLabel: 'Schedule' },
    guestbook: { label: 'Home Blessings', navLabel: 'Blessings' },
  },
  party: {
    family: { label: 'Hosts & Featured Talent', navLabel: 'Hosts' },
    story: { label: 'Highlights & Photo Gallery', navLabel: 'Highlights' },
    events: { label: 'Party Event', navLabel: 'Event' },
    video: { label: 'Teaser Reels', navLabel: 'Teasers' },
    guestbook: { label: 'Shoutouts & Tracks', navLabel: 'Shoutouts' },
  },
  religious: {
    family: { label: 'Host Family & Elders', navLabel: 'Hosts' },
    story: { label: 'Tradition, Seva & Photo Gallery', navLabel: 'Tradition' },
    events: { label: 'Festival & Puja Program', navLabel: 'Program' },
    guestbook: { label: 'Pranam & Prayers', navLabel: 'Prayers' },
  },
};

const ENGAGEMENT_EXCLUDED_SECTION_KEYS = new Set(['gallery']);
const BIRTHDAY_EXCLUDED_SECTION_KEYS = new Set(['welcome', 'family', 'gallery', 'guest_info']);
const ANNIVERSARY_EXCLUDED_SECTION_KEYS = new Set(['gallery']);
const BABY_SHOWER_EXCLUDED_SECTION_KEYS = new Set(['gallery']);
const HOUSEWARMING_EXCLUDED_SECTION_KEYS = new Set(['gallery']);
const PARTY_EXCLUDED_SECTION_KEYS = new Set(['gallery']);
const RELIGIOUS_EXCLUDED_SECTION_KEYS = new Set(['gallery']);

export function getOccasionSectionConfig(occasionType?: string | null): SectionRegistryConfig[] {
  const key = normalizeOccasionKey(occasionType);
  let baseList: SectionRegistryConfig[];
  if (key === 'engagement') {
    baseList = INVITATION_SECTION_CONFIG.filter((sec) => !ENGAGEMENT_EXCLUDED_SECTION_KEYS.has(sec.key));
  } else if (key === 'birthday') {
    const filtered = INVITATION_SECTION_CONFIG.filter((sec) => !BIRTHDAY_EXCLUDED_SECTION_KEYS.has(sec.key));
    const countdownIdx = filtered.findIndex((s) => s.key === 'countdown');
    baseList = [
      ...filtered.slice(0, countdownIdx + 1),
      ...BIRTHDAY_INTERACTIVE_SECTIONS,
      ...filtered.slice(countdownIdx + 1),
    ];
  } else if (key === 'anniversary') {
    baseList = INVITATION_SECTION_CONFIG.filter((sec) => !ANNIVERSARY_EXCLUDED_SECTION_KEYS.has(sec.key));
  } else if (key === 'baby_shower') {
    baseList = INVITATION_SECTION_CONFIG.filter((sec) => !BABY_SHOWER_EXCLUDED_SECTION_KEYS.has(sec.key));
  } else if (key === 'housewarming') {
    baseList = INVITATION_SECTION_CONFIG.filter((sec) => !HOUSEWARMING_EXCLUDED_SECTION_KEYS.has(sec.key));
  } else if (key === 'party') {
    baseList = INVITATION_SECTION_CONFIG.filter((sec) => !PARTY_EXCLUDED_SECTION_KEYS.has(sec.key));
  } else if (key === 'religious') {
    baseList = INVITATION_SECTION_CONFIG.filter((sec) => !RELIGIOUS_EXCLUDED_SECTION_KEYS.has(sec.key));
  } else {
    baseList = [...INVITATION_SECTION_CONFIG];
  }
  const overrides = SECTION_LABEL_OVERRIDES[key];
  if (!overrides) return baseList;
  return baseList.map((sec) => {
    const patch = overrides[sec.key];
    return patch
      ? {
          ...sec,
          label: patch.label,
          navLabelKey: patch.navLabel ?? sec.navLabelKey,
        }
      : sec;
  });
}

const FIELD_LABEL_OVERRIDES: Partial<
  Record<OccasionCategoryKey, Record<string, { label?: string; helpText?: string; required?: boolean }>>
> = {
  engagement: {
    'hero.wedding_date': { label: 'Engagement / Ring Ceremony Date' },
    'hero.hashtag': { label: 'Engagement Hashtag' },
    'countdown.after_event_message': { label: 'Post-Engagement Thank You Note' },
    'family.side1_heading': { label: 'Groom’s Family Heading' },
    'family.side2_heading': { label: 'Bride’s Family Heading' },
    'story.story_title': { label: 'Our Story & Gallery Title' },
    'story.story_text': { label: 'Our Story / Proposal Reflections' },
  },
  birthday: {
    'hero.blessing_line': { label: 'Celebration Crest / Eyebrow' },
    'hero.partner1_name': { label: 'Celebrant / Honoree Name' },
    'hero.partner2_name': { label: 'Milestone / Age Badge (Optional)', required: false },
    'hero.partner1_full_name': { label: 'Celebrant Subtitle / Full Name' },
    'hero.partner2_full_name': { label: 'Party Edition / Chapter Line' },
    'hero.wedding_date': { label: 'Birthday Party Date' },
    'hero.hashtag': { label: 'Party Hashtag' },
    'countdown.after_event_message': { label: 'Post-Party Thank You Note' },
    'family.family_section_title': { label: 'Hosts & Party Crew Heading' },
    'family.side1_heading': { label: 'Host Circle Heading' },
    'family.side2_heading': { label: 'Squad / Co-Host Heading' },
    'family.partner1_mother_name': { label: 'Co-Host 1 / Mother Name' },
    'family.partner1_father_name': { label: 'Co-Host 2 / Father Name' },
    'family.family_members': { label: 'Party Crew & Special Guests' },
    'story.story_title': { label: 'Highlights & Gallery Title' },
    'story.story_text': { label: 'Milestone Reflections / Bio' },
    'rsvp.ask_message_to_couple': { label: 'Ask Birthday Wish in RSVP' },
    'settings.celebration_age': { label: 'Milestone / Turning Age Badge' },
    'settings.sound_effects': { label: 'Interactive Celebration Sound Effects' },
  },
  anniversary: {
    'hero.wedding_date': { label: 'Anniversary Celebration Date' },
    'hero.hashtag': { label: 'Anniversary Hashtag' },
    'countdown.after_event_message': { label: 'Post-Celebration Thank You' },
    'family.side1_heading': { label: 'Children / Hosts Heading' },
    'family.side2_heading': { label: 'Extended Family Heading' },
    'story.story_title': { label: 'Years Together & Gallery Title' },
    'story.story_text': { label: 'Our Journey / Reflections' },
  },
  baby_shower: {
    'hero.partner1_name': { label: 'Expecting Parent 1 / Mother' },
    'hero.partner2_name': { label: 'Co-Parent / Baby Title (Optional)', required: false },
    'hero.wedding_date': { label: 'Baby Shower Date' },
    'hero.hashtag': { label: 'Baby Shower Hashtag' },
    'countdown.after_event_message': { label: 'Post-Shower Gratitude Note' },
    'family.side1_heading': { label: 'Host Circle Heading' },
    'family.side2_heading': { label: 'Grandparents Heading' },
    'story.story_title': { label: 'Bump to Cradle & Gallery Title' },
    'story.story_text': { label: 'Bump to Cradle Story / Reflections' },
    'rsvp.ask_message_to_couple': { label: 'Ask Note / Advice for Parents' },
  },
  housewarming: {
    'hero.partner1_name': { label: 'Host / Family Name' },
    'hero.partner2_name': { label: 'New Home Name (Optional)', required: false },
    'hero.wedding_date': { label: 'Housewarming / Griha Pravesh Date' },
    'hero.hashtag': { label: 'Housewarming Hashtag' },
    'story.story_title': { label: 'Home Story & Gallery Title' },
    'story.story_text': { label: 'Home Story / Journey' },
    'rsvp.ask_message_to_couple': { label: 'Ask Blessing Note for Home' },
  },
  party: {
    'hero.partner1_name': { label: 'Party / Event Title', required: true },
    'hero.partner2_name': { label: 'Edition / Hosted By Badge (Optional)', required: false },
    'hero.partner1_full_name': { label: 'Host / Organization Name (Optional)' },
    'hero.partner2_full_name': { label: 'Lounge / Venue Spotlight (Optional)' },
    'hero.wedding_date': { label: 'Party / Event Date' },
    'hero.hashtag': { label: 'Event Hashtag' },
    'story.story_title': { label: 'Highlights & Gallery Title' },
    'rsvp.ask_message_to_couple': { label: 'Ask Track Request / Guest Note' },
  },
  religious: {
    'hero.partner1_name': { label: 'Host Family / Devotee' },
    'hero.partner2_name': { label: 'Sacred Ceremony / Festival Title (Optional)', required: false },
    'hero.wedding_date': { label: 'Auspicious Ceremony Date' },
    'hero.hashtag': { label: 'Festival / Puja Hashtag' },
    'story.story_title': { label: 'Tradition, Seva & Gallery Title' },
    'rsvp.ask_message_to_couple': { label: 'Ask Prayer / Seating Note' },
  },
};

export function applyOccasionFieldOverrides(
  fields: readonly RegistryFieldSpec[],
  occasionType?: string | null
): RegistryFieldSpec[] {
  const key = normalizeOccasionKey(occasionType);
  const overrides = FIELD_LABEL_OVERRIDES[key];
  if (!overrides) return [...fields];
  return fields.map((f) => {
    const patch = overrides[f.key];
    return patch ? { ...f, ...patch } : f;
  });
}

export interface OccasionCategorySearchMeta {
  id: OccasionCategoryKey;
  label: string;
  aliases: readonly string[];
}

export const OCCASION_CATEGORY_SEARCH_META: readonly OccasionCategorySearchMeta[] = [
  {
    id: 'wedding',
    label: 'Weddings',
    aliases: ['wedding', 'weddings', 'shaadi', 'vivaah', 'marriage', 'matrimony', 'bridal', 'baraat', 'nikah'],
  },
  {
    id: 'engagement',
    label: 'Engagements',
    aliases: ['engagement', 'engagements', 'ring ceremony', 'sagai', 'roka', 'proposal', 'betrothal'],
  },
  {
    id: 'birthday',
    label: 'Birthdays',
    aliases: ['birthday', 'birthdays', 'bday', 'b-day', 'milestone birthday', 'cake party'],
  },
  {
    id: 'anniversary',
    label: 'Anniversaries',
    aliases: ['anniversary', 'anniversaries', 'jubilee', 'silver jubilee', 'golden jubilee', 'ruby jubilee', 'vow renewal'],
  },
  {
    id: 'baby_shower',
    label: 'Baby Showers',
    aliases: ['baby shower', 'baby showers', 'babyshower', 'godh bharai', 'cradle', 'newborn', 'stork', 'maternity'],
  },
  {
    id: 'housewarming',
    label: 'Housewarming',
    aliases: ['housewarming', 'house warming', 'housewarmings', 'griha pravesh', 'new home', 'open house', 'home blessing'],
  },
  {
    id: 'party',
    label: 'Parties & Events',
    aliases: [
      'party',
      'parties',
      'parties & events',
      'parties and events',
      'corporate',
      'corporate event',
      'corporate events',
      'gala',
      'summit',
      'cocktail',
      'soiree',
      'soirée',
      'bash',
      'poolside',
      'rooftop',
      'disco',
      'luau',
      'speakeasy',
    ],
  },
  {
    id: 'religious',
    label: 'Festivals & Puja',
    aliases: [
      'religious',
      'festival',
      'festivals',
      'festivals & puja',
      'festivals and puja',
      'puja',
      'pooja',
      'diwali',
      'deepawali',
      'ganesh',
      'kirtan',
      'satsang',
      'communion',
      'spiritual',
      'sacred',
      'mandir',
      'darbar',
      'eid',
    ],
  },
] as const;

const CATEGORY_META_BY_ID = new Map<OccasionCategoryKey, OccasionCategorySearchMeta>(
  OCCASION_CATEGORY_SEARCH_META.map((item) => [item.id, item])
);

function normalizeSearchPhrase(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function compactSearchPhrase(raw: string): string {
  return normalizeSearchPhrase(raw).replace(/[^a-z0-9]/g, '');
}

/** Return normalized search keywords (display label, slug words, compact form, and aliases) for a category. */
export function getCategorySearchKeywords(category?: string | null): string[] {
  const key = normalizeOccasionKey(category);
  const meta = CATEGORY_META_BY_ID.get(key);
  const rawSpaced = normalizeSearchPhrase(category || '');
  const terms = new Set<string>();
  if (rawSpaced) {
    terms.add(rawSpaced);
    terms.add(compactSearchPhrase(rawSpaced));
  }
  if (meta) {
    terms.add(normalizeSearchPhrase(meta.label));
    terms.add(compactSearchPhrase(meta.label));
    terms.add(normalizeSearchPhrase(meta.id));
    terms.add(compactSearchPhrase(meta.id));
    for (const alias of meta.aliases) {
      terms.add(normalizeSearchPhrase(alias));
      terms.add(compactSearchPhrase(alias));
    }
  }
  return Array.from(terms).filter(Boolean);
}

/**
 * Match a template against a search query by theme name, slug, description,
 * category display label, raw category slug, or occasion keywords.
 */
export function matchesOccasionTemplateSearch(
  template: { name?: string; slug?: string; description?: string; category?: string },
  rawQuery: string
): boolean {
  const normalized = normalizeSearchPhrase(rawQuery);
  if (!normalized) return true;

  const keywords = getCategorySearchKeywords(template.category);
  const haystackParts = [
    template.name || '',
    template.slug || '',
    template.description || '',
    ...keywords,
  ].map(normalizeSearchPhrase);
  const fullHaystack = haystackParts.join(' ');
  const compactHaystack = compactSearchPhrase(fullHaystack);
  const compactQuery = compactSearchPhrase(normalized);

  if (compactQuery && compactHaystack.includes(compactQuery)) {
    return true;
  }

  const tokens = normalized.split(' ').filter(Boolean);
  return tokens.length > 0 && tokens.every((tok) => fullHaystack.includes(tok));
}

/** Return matching occasion categories ordered by direct label/alias relevance for typeahead suggestions. */
export function findMatchingOccasionCategories(
  rawQuery: string
): Array<{ id: OccasionCategoryKey; label: string; score: number }> {
  const normalized = normalizeSearchPhrase(rawQuery);
  if (!normalized) return [];
  const compactQuery = compactSearchPhrase(normalized);
  const tokens = normalized.split(' ').filter(Boolean);

  const matches: Array<{ id: OccasionCategoryKey; label: string; score: number }> = [];
  for (const meta of OCCASION_CATEGORY_SEARCH_META) {
    const labelNorm = normalizeSearchPhrase(meta.label);
    const labelCompact = compactSearchPhrase(meta.label);
    const aliasTexts = meta.aliases.map(normalizeSearchPhrase);
    const aliasCompacts = meta.aliases.map(compactSearchPhrase);

    let score = 0;
    if (labelNorm === normalized || labelCompact === compactQuery) {
      score = 100;
    } else if (labelNorm.startsWith(normalized) || (compactQuery && labelCompact.startsWith(compactQuery))) {
      score = 85;
    } else if (aliasTexts.some((a) => a === normalized) || (compactQuery && aliasCompacts.some((a) => a === compactQuery))) {
      score = 75;
    } else if (labelNorm.includes(normalized) || (compactQuery && labelCompact.includes(compactQuery))) {
      score = 65;
    } else if (
      aliasTexts.some((a) => a.includes(normalized)) ||
      (compactQuery && aliasCompacts.some((a) => a.includes(compactQuery))) ||
      tokens.every((tok) => labelNorm.includes(tok) || aliasTexts.some((a) => a.includes(tok)))
    ) {
      score = 45;
    }

    if (score > 0) {
      matches.push({ id: meta.id, label: meta.label, score });
    }
  }

  return matches.sort((a, b) => b.score - a.score);
}
