import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeTaxInclusiveSplit,
  computeTaxExclusiveSplit,
  toMinorUnits,
  validateSlug,
  normalizeSlug,
  isAdminRole,
  signupSchema,
  createInvitationSchema,
  normalizeArchetypeTokens,
  normalizeSectionConfig,
  FIELD_REGISTRY,
  BIRTHDAY_MAX_DRESS_CODES,
  DEFAULT_INVITATION_QUOTAS,
  getEffectiveQuotasForOccasion,
  UI_STRING_REVIEW_CATALOG,
  buildUiStringsReviewCsv,
  MASTER_WEDDING_CUSTOM_FIELDS,
  MASTER_WEDDING_EVENTS,
  buildInvitationContentSchema,
  registryEventSchema,
  getOccasionSampleData,
  getOccasionThemePresets,
  getOccasionSectionConfig,
  applyOccasionFieldOverrides,
  findMatchingOccasionCategories,
  matchesOccasionTemplateSearch,
  buildWhatsAppChatUrl,
  DEFAULT_SUPPORT_WHATSAPP_NUMBER,
  normalizeWhatsAppDigits,
  validateWhatsAppNumberInput,
  PARTNER_ROLE_KEY,
  isPartnerRole,
  isHostRole,
  isValidUpiId,
  upiIdSchema,
  promoCodeSchema,
  suggestPartnerPromoCode,
  DEFAULT_BACKGROUND_MUSIC_TRACKS,
  pickDefaultBackgroundMusic,
  resolveMusicUrlWithDefault,
} from '../dist/cjs/index.js';

test('@invitehub/shared currency & GST integer arithmetic', () => {
  assert.equal(toMinorUnits(399), 39900);
  assert.deepEqual(computeTaxInclusiveSplit(39900, 1800), {
    taxableMinor: 33814,
    taxInvoiceMinor: 6086,
    taxAddedMinor: 0,
    totalMinor: 39900,
  });
  assert.deepEqual(computeTaxInclusiveSplit(60000, 1800), {
    taxableMinor: 50847,
    taxInvoiceMinor: 9153,
    taxAddedMinor: 0,
    totalMinor: 60000,
  });
  assert.deepEqual(computeTaxExclusiveSplit(10000, 1800), {
    taxableMinor: 10000,
    taxInvoiceMinor: 1800,
    taxAddedMinor: 1800,
    totalMinor: 11800,
  });
});

test('@invitehub/shared slug normalization & reserved-path guards', () => {
  assert.equal(normalizeSlug('  Aarav & Meera 2027!! '), 'aarav-meera-2027');
  assert.equal(validateSlug('aarav-meera-2027').valid, true);
  assert.equal(validateSlug('admin').valid, false);
  assert.equal(validateSlug('ab').valid, false);
  assert.equal(validateSlug('aarav--meera').valid, false);
});

test('@invitehub/shared admin role & Zod validation schemas', () => {
  assert.equal(isAdminRole('admin'), true);
  assert.equal(isAdminRole('SUPER_ADMIN'), true);
  assert.equal(isAdminRole('host'), false);
  assert.equal(isAdminRole(undefined), false);

  assert.equal(
    signupSchema.safeParse({ email: 'host@example.com', password: 'Password1', name: 'Host' }).success,
    true
  );
  assert.equal(
    signupSchema.safeParse({ email: 'host@example.com', password: 'weak', name: 'Host' }).success,
    false
  );
  assert.equal(
    createInvitationSchema.safeParse({ title: 'Royal Wedding', occasionType: 'WEDDING' }).success,
    true
  );
});

test('@invitehub/shared backward-compatible versioned normalizers', () => {
  const tokens = normalizeArchetypeTokens({ colors: { primary: '#7f1d1d' }, customBorder: 'gold' }, 2);
  assert.equal(tokens.schemaVersion, 2);
  assert.equal(tokens.motionPreset, 'subtle');
  assert.deepEqual(tokens.extra, { customBorder: 'gold' });

  const sec = normalizeSectionConfig('RSVP_FORM', { title: 'RSVP' }, 1);
  assert.equal(sec.enabled, true);
  assert.equal(sec.sectionKey, 'RSVP_FORM');
});


test('@invitehub/shared P4 timezone field registry & P6 native review catalog + CSV', () => {
  const tzField = FIELD_REGISTRY.find((f: any) => f.key === 'settings.timezone');
  assert.ok(tzField, 'FIELD_REGISTRY must include settings.timezone');
  assert.equal(tzField.defaultValue, 'Asia/Kolkata');

  assert.ok(UI_STRING_REVIEW_CATALOG.length >= 90);
  for (const row of UI_STRING_REVIEW_CATALOG) {
    assert.equal(row.hi.needsNativeReview, true);
    assert.equal(row.pa.needsNativeReview, true);
    assert.ok(row.en.length > 0 && row.hi.text.length > 0 && row.pa.text.length > 0);
  }

  const csv = buildUiStringsReviewCsv();
  const lines = csv.trim().split('\n');
  assert.equal(lines[0], 'key,en,hi,pa,needsNativeReview');
  assert.equal(lines.length, UI_STRING_REVIEW_CATALOG.length + 1);
});

test('@invitehub/shared Master Wedding sample validates cleanly against registry schemas', () => {
  const parsedContent = buildInvitationContentSchema().parse(MASTER_WEDDING_CUSTOM_FIELDS);
  assert.equal(parsedContent.hero?.partner1_name, 'Aarav');
  assert.equal(parsedContent.hero?.partner2_name, 'Meera');
  assert.ok((parsedContent.family?.family_members?.length || 0) > 0);
  assert.ok((parsedContent.story?.milestones?.length || 0) > 0);
  assert.ok((parsedContent.gallery?.albums?.length || 0) > 0);
  assert.ok((parsedContent.gallery?.photos?.length || 0) > 0);
  assert.ok((parsedContent.video?.videos?.length || 0) > 0);
  assert.ok((parsedContent.guest_info?.info_blocks?.length || 0) > 0);
  assert.ok((parsedContent.contact?.contacts?.length || 0) > 0);

  const tzSpec = FIELD_REGISTRY.find((f: any) => f.key === 'settings.timezone');
  assert.equal(tzSpec?.type, 'iana_timezone');
  assert.equal(tzSpec?.defaultValue, 'Asia/Kolkata');

  const albumAndFocalParsed = buildInvitationContentSchema().parse({
    family: { family_members: [] },
    guest_info: { info_blocks: [] },
    gallery: {
      albums: [
        {
          album_name: 'Haldi',
          caption: 'Morning marigolds',
          photos: [{ image: 'https://cdn.example.com/haldi-1.jpg', caption: 'First shot' }],
        },
      ],
    },
    image_positions: { 'hero.hero_photo': '50% 20%' },
  });
  assert.deepEqual(albumAndFocalParsed.family?.family_members, []);
  assert.deepEqual(albumAndFocalParsed.guest_info?.info_blocks, []);
  assert.equal(albumAndFocalParsed.gallery?.albums?.[0]?.caption, 'Morning marigolds');
  assert.equal(albumAndFocalParsed.gallery?.albums?.[0]?.photos?.length, 1);
  assert.equal(albumAndFocalParsed.image_positions?.['hero.hero_photo'], '50% 20%');

  assert.ok(MASTER_WEDDING_EVENTS.length >= 1);
  for (const ev of MASTER_WEDDING_EVENTS) {
    const parsedEvent = registryEventSchema.parse({
      event_name: ev.name,
      event_subtitle: ev.subtitle,
      event_quote: ev.quote,
      event_description: ev.description,
      event_date: ev.eventDate,
      start_time: ev.startTime,
      end_time: ev.endTime,
      time_note: ev.timeNote,
      timezone: ev.timezone,
      venue_name: ev.venueName,
      venue_address: ev.venueAddress,
      venue_city: ev.venueCity,
      venue_area_public: ev.venueAreaPublic,
      hide_full_address_until_rsvp: ev.hideFullAddressUntilRsvp,
      google_maps_link: ev.mapLink,
      dress_code: ev.dressCode,
      event_artwork: ev.eventArtwork,
      rsvp_required_for_event: ev.rsvpRequiredForEvent,
      show_event: ev.showEvent,
      sort_order: ev.orderIndex,
    });
    assert.ok(parsedEvent.event_name.length > 0);
  }
});

test('@invitehub/shared all non-wedding category & theme sample datasets validate cleanly', () => {
  const categories = [
    ['engagement', 'velvet-ring-exchange'],
    ['engagement', 'roka-marigold-courtyard'],
    ['engagement', 'starlight-rooftop-soiree'],
    ['engagement', 'botanical-promise-garden'],
    ['engagement', 'emerald-pearl-sagai'],
    ['birthday', 'retro-synth-arcade'],
    ['birthday', 'enchanted-storybook-birthday'],
    ['birthday', 'safari-wild-one'],
    ['birthday', 'toddler-cloud-bounce'],
    ['birthday', 'cosmic-quest-kids'],
    ['birthday', 'vintage-distillery-milestone'],
    ['birthday', 'emerald-heirloom-jubilee'],
    ['birthday', 'golden-milestone'],
    ['birthday', 'little-astronaut-boy'],
    ['birthday', 'fairy-petal-baby-girl'],
    ['birthday', 'comic-superhero-hq'],
    ['birthday', 'mermaid-lagoon-girls'],
    ['birthday', 'velvet-festival-pass'],
    ['birthday', 'couture-botanical-women'],
    ['birthday', 'royal-express-giftbox'],
    ['birthday', 'birthday-mela-carnival'],
    ['birthday', 'royal-wax-seal-keepsake'],
    ['anniversary', 'silver-jubilee'],
    ['anniversary', 'golden-jubilee-50th'],
    ['anniversary', 'ruby-romance-40th'],
    ['anniversary', 'boho-sunset-vows'],
    ['anniversary', 'monochrome-film-noir-anniversary'],
    ['baby_shower', 'celestial-lullaby'],
    ['baby_shower', 'woodland-fable-shower'],
    ['baby_shower', 'royal-little-prince-princess'],
    ['baby_shower', 'sunshine-meadow-shower'],
    ['baby_shower', 'boho-rainbow-miracle'],
    ['housewarming', 'hearth-heritage'],
    ['housewarming', 'scandi-minimal-haven'],
    ['housewarming', 'rajasthani-jharokha-griha'],
    ['housewarming', 'urban-terrace-soiree'],
    ['housewarming', 'coastal-breeze-home'],
    ['party', 'midnight-soiree'],
    ['party', 'aura-grand-gala'],
    ['party', 'speakeasy-roaring-twenties'],
    ['party', 'tech-summit-future-vision'],
    ['party', 'tropical-sunset-luau'],
    ['party', 'poolside-sun-drenched-bash'],
    ['party', 'studio54-disco-glam'],
    ['religious', 'divya-mandap'],
    ['religious', 'shree-ganesh-vandana'],
    ['religious', 'waheguru-anand-blessings'],
    ['religious', 'cathedral-grace-communion'],
    ['religious', 'noor-e-mehfil-nikah-eid'],
    ['religious', 'festive-diwali-family-milan'],
  ] as const;

  const contentSchema = buildInvitationContentSchema();
  for (const [cat, slug] of categories) {
    const dataset = getOccasionSampleData(cat, slug);
    const parsedContent = contentSchema.parse(dataset.customFields);
    assert.ok(parsedContent.hero?.partner1_name, `${slug} hero partner1_name required`);
    const minEvents = cat === 'party' || cat === 'religious' ? 1 : 2;
    assert.ok((dataset.events?.length || 0) >= minEvents, `${slug} needs >=${minEvents} sample events`);
    for (const ev of dataset.events) {
      registryEventSchema.parse({
        event_name: ev.name,
        event_subtitle: ev.subtitle,
        event_quote: ev.quote,
        event_description: ev.description,
        event_date: ev.eventDate,
        start_time: ev.startTime,
        end_time: ev.endTime,
        time_note: ev.timeNote,
        timezone: ev.timezone,
        venue_name: ev.venueName,
        venue_address: ev.venueAddress,
        venue_city: ev.venueCity,
        venue_area_public: ev.venueAreaPublic,
        hide_full_address_until_rsvp: ev.hideFullAddressUntilRsvp,
        google_maps_link: ev.mapLink,
        dress_code: ev.dressCode,
        event_artwork: ev.eventArtwork,
        poster_image_url: undefined,
        event_poster_image: ev.posterImageUrl,
        rsvp_required_for_event: ev.rsvpRequiredForEvent,
        show_event: ev.showEvent,
        sort_order: ev.orderIndex,
      });
    }
    const presets = getOccasionThemePresets(cat, slug);
    assert.ok(presets.length >= 2 && presets.length <= 5, `${slug} preset count`);
    assert.ok(
      presets.some((p: any) => p.id === parsedContent.settings?.theme_color),
      `${slug} default theme_color ${parsedContent.settings?.theme_color} must match category presets`
    );
    const sections = getOccasionSectionConfig(cat);
    if (cat === 'birthday') {
      assert.deepEqual(
        sections.map((s: any) => s.key),
        [
          'settings',
          'hero',
          'countdown',
          'cake',
          'dress_code',
          'story',
          'events',
          'video',
          'rsvp',
          'contact',
          'guestbook',
          'footer',
        ],
        `${slug} birthday sections must match streamlined list`
      );
      assert.ok(parsedContent.cake, `${slug} birthday sample requires cake config`);
      assert.ok(parsedContent.dress_code?.attire_summary, `${slug} birthday sample requires dress_code`);
      assert.ok(
        (parsedContent.dress_code?.swatches?.length || 0) <= BIRTHDAY_MAX_DRESS_CODES,
        `${slug} dress_code swatches must be <= ${BIRTHDAY_MAX_DRESS_CODES}`
      );
      assert.ok((dataset.events?.length || 0) <= 2, `${slug} birthday sample events must be <= 2`);
      assert.equal(getEffectiveQuotasForOccasion(DEFAULT_INVITATION_QUOTAS, cat).maxEvents, 2);
    } else if (cat === 'engagement') {
      assert.ok(
        !sections.some((s: any) => s.key === 'gallery'),
        `${slug} engagement sections must merge gallery into story and exclude standalone gallery tab`
      );
      assert.equal(
        sections.find((s: any) => s.key === 'story')?.label,
        'Our Story & Photo Gallery',
        `${slug} engagement story tab must be Our Story & Photo Gallery`
      );
      assert.ok((dataset.events?.length || 0) <= 2, `${slug} engagement sample events must be <= 2`);
      assert.equal(getEffectiveQuotasForOccasion(DEFAULT_INVITATION_QUOTAS, cat).maxEvents, 2);
    } else if (cat === 'anniversary') {
      assert.ok(
        !sections.some((s: any) => s.key === 'gallery'),
        `${slug} anniversary sections must merge gallery into story and exclude standalone gallery tab`
      );
      assert.equal(
        sections.find((s: any) => s.key === 'story')?.label,
        'Years Together & Photo Gallery',
        `${slug} anniversary story tab must be Years Together & Photo Gallery`
      );
      assert.equal(
        sections.find((s: any) => s.key === 'events')?.label,
        'Events',
        `${slug} anniversary events tab must be Events`
      );
      assert.ok((dataset.events?.length || 0) <= 2, `${slug} anniversary sample events must be <= 2`);
      assert.equal(getEffectiveQuotasForOccasion(DEFAULT_INVITATION_QUOTAS, cat).maxEvents, 2);
    } else if (cat === 'baby_shower') {
      assert.ok(
        !sections.some((s: any) => s.key === 'gallery'),
        `${slug} baby_shower sections must merge gallery into story and exclude standalone gallery tab`
      );
      assert.equal(
        sections.find((s: any) => s.key === 'story')?.label,
        'Bump to Cradle & Photo Gallery',
        `${slug} baby_shower story tab must be Bump to Cradle & Photo Gallery`
      );
      assert.ok((dataset.events?.length || 0) <= 2, `${slug} baby_shower sample events must be <= 2`);
      assert.equal(getEffectiveQuotasForOccasion(DEFAULT_INVITATION_QUOTAS, cat).maxEvents, 2);
    } else if (cat === 'housewarming') {
      assert.ok(
        !sections.some((s: any) => s.key === 'gallery'),
        `${slug} housewarming sections must merge gallery into story and exclude standalone gallery tab`
      );
      assert.equal(
        sections.find((s: any) => s.key === 'story')?.label,
        'Home Story & Photo Gallery',
        `${slug} housewarming story tab must be Home Story & Photo Gallery`
      );
      assert.ok((dataset.events?.length || 0) <= 2, `${slug} housewarming sample events must be <= 2`);
      assert.equal(getEffectiveQuotasForOccasion(DEFAULT_INVITATION_QUOTAS, cat).maxEvents, 2);
    } else if (cat === 'party' || cat === 'religious') {
      assert.ok(
        !sections.some((s: any) => s.key === 'gallery'),
        `${slug} ${cat} sections must merge gallery into story and exclude standalone gallery tab`
      );
      assert.equal(
        sections.find((s: any) => s.key === 'story')?.label,
        cat === 'party' ? 'Highlights & Photo Gallery' : 'Tradition, Seva & Photo Gallery',
        `${slug} ${cat} story tab must use merged gallery label`
      );
      assert.equal(dataset.events?.length, 1, `${slug} ${cat} sample events must be capped at 1`);
      assert.equal(getEffectiveQuotasForOccasion(DEFAULT_INVITATION_QUOTAS, cat).maxEvents, 1);
      assert.equal(parsedContent.rsvp?.ask_guest_count, true, `${slug} ${cat} keeps full RSVP options`);
    } else {
      assert.ok(sections.length >= 14);
      assert.equal(getEffectiveQuotasForOccasion(DEFAULT_INVITATION_QUOTAS, cat).maxEvents, 8);
    }
    const fields = applyOccasionFieldOverrides(FIELD_REGISTRY, cat);
    if (cat === 'party') {
      assert.equal(
        fields.find((f: any) => f.key === 'hero.partner1_name')?.label,
        'Party / Event Title',
        `${slug} party primary hero field must be Party / Event Title`
      );
    }
    const dateField = fields.find((f: any) => f.key === 'hero.wedding_date');
    assert.notEqual(dateField?.label, 'Primary Wedding Date', `${cat} should customize wedding date label`);
  }
});

test('WhatsApp helpers normalize default 10-digit & international numbers cleanly', () => {
  assert.equal(normalizeWhatsAppDigits(undefined), `91${DEFAULT_SUPPORT_WHATSAPP_NUMBER}`);
  assert.equal(normalizeWhatsAppDigits('6284716328'), '916284716328');
  assert.equal(normalizeWhatsAppDigits('+91 62847-16328'), '916284716328');
  assert.equal(normalizeWhatsAppDigits('14155551234'), '14155551234');

  assert.equal(validateWhatsAppNumberInput('6284716328').ok, true);
  assert.equal(validateWhatsAppNumberInput('12345').ok, false);
  assert.equal(validateWhatsAppNumberInput(6284716328).ok, false);

  const url = buildWhatsAppChatUrl({
    number: '6284716328',
    templateName: 'Royal Jaipur',
    categoryLabel: 'Wedding',
    priceText: '₹499',
  });
  assert.ok(url.startsWith('https://wa.me/916284716328?text='));
  assert.ok(decodeURIComponent(url).includes('Royal Jaipur'));
});

test('@invitehub/shared partner role isolation & UPI/promo helpers', () => {
  assert.equal(isPartnerRole(PARTNER_ROLE_KEY), true);
  assert.equal(isPartnerRole('partner'), true);
  assert.equal(isPartnerRole('HOST'), false);
  assert.equal(isPartnerRole('ADMIN'), false);

  assert.equal(isHostRole('HOST'), true);
  assert.equal(isHostRole('PARTNER'), false);
  assert.equal(isHostRole('SUPER_ADMIN'), false);
  assert.equal(isHostRole('admin'), false);

  assert.equal(isValidUpiId('ansh.verma@okaxis'), true);
  assert.equal(isValidUpiId('9876543210@ybl'), true);
  assert.equal(isValidUpiId('not-a-upi'), false);
  assert.equal(upiIdSchema.safeParse('ansh@okicici').success, true);
  assert.equal(upiIdSchema.safeParse('bad upi').success, false);

  assert.equal(promoCodeSchema.safeParse('ANSH20').success, true);
  assert.equal(promoCodeSchema.safeParse('an').success, false);
  assert.equal(suggestPartnerPromoCode('Ansh Verma', 20), 'ANSH20');
  assert.equal(suggestPartnerPromoCode('Priya Sharma', 15), 'PRIYA15');
});

test('@invitehub/shared randomized default background MP3 picker & resolver', () => {
  assert.equal(DEFAULT_BACKGROUND_MUSIC_TRACKS.length, 4);
  const sampleSlugs = [
    'gulab-mahal',
    'royal-jaipur',
    'udaipur-editorial',
    'bhangra-mela',
    'temple-kanjeevaram',
    'mughal-charbagh',
    'kalamkari-atelier',
    'velvet-ring-exchange',
    'roka-marigold-courtyard',
    'starlight-rooftop-soiree',
    'botanical-promise-garden',
    'emerald-pearl-sagai',
    'art-deco-noir',
    'imperial-burgundy',
    'coastal-pearl',
    'phulkari-celebration',
    'golden-milestone',
    'silver-jubilee',
  ];
  const pickedUrls = new Set(sampleSlugs.map((s) => pickDefaultBackgroundMusic(s).url));
  assert.equal(pickedUrls.size, 4, 'All 4 background MP3 tracks must be distributed across templates');
  assert.equal(pickDefaultBackgroundMusic('gulab-mahal').url, pickDefaultBackgroundMusic('gulab-mahal').url);
  assert.equal(
    resolveMusicUrlWithDefault('https://cdn.example.com/custom.mp3', 'gulab-mahal'),
    'https://cdn.example.com/custom.mp3'
  );
  assert.equal(resolveMusicUrlWithDefault('', 'gulab-mahal'), '');
  assert.equal(
    resolveMusicUrlWithDefault('/audio/gulab-mahal-ambient.wav', 'gulab-mahal'),
    pickDefaultBackgroundMusic('gulab-mahal').url
  );
  const wedSample = getOccasionSampleData('wedding', 'gulab-mahal');
  assert.ok(wedSample.customFields.settings?.music_url?.startsWith('/audio/atlasaudio-wedding-'));
  const engSample = getOccasionSampleData('engagement', 'velvet-ring-exchange');
  assert.ok(engSample.customFields.settings?.music_url?.startsWith('/audio/atlasaudio-wedding-'));
});

test('@invitehub/shared category search helpers match display labels, compacted forms, and aliases', () => {
  const babyTemplate = {
    name: 'Celestial Lullaby',
    slug: 'celestial-lullaby',
    description: 'Moonlit starlight lullaby',
    category: 'baby_shower',
  };
  const bdayTemplate = {
    name: 'Golden Milestone',
    slug: 'golden-milestone',
    description: 'Warm gold celebration',
    category: 'birthday',
  };
  const houseTemplate = {
    name: 'Hearth & Heritage',
    slug: 'hearth-heritage',
    description: 'Warm courtyard celebration',
    category: 'housewarming',
  };

  assert.equal(matchesOccasionTemplateSearch(babyTemplate, 'baby shower'), true);
  assert.equal(matchesOccasionTemplateSearch(babyTemplate, 'babyshower'), true);
  assert.equal(matchesOccasionTemplateSearch(babyTemplate, 'baby-shower'), true);
  assert.equal(matchesOccasionTemplateSearch(babyTemplate, 'godh bharai'), true);
  assert.equal(matchesOccasionTemplateSearch(babyTemplate, 'birthday'), false);

  assert.equal(matchesOccasionTemplateSearch(bdayTemplate, 'birthdays'), true);
  assert.equal(matchesOccasionTemplateSearch(bdayTemplate, 'bday'), true);
  assert.equal(matchesOccasionTemplateSearch(houseTemplate, 'griha pravesh'), true);

  const cats = findMatchingOccasionCategories('babyshower');
  assert.equal(cats[0]?.id, 'baby_shower');
  assert.equal(cats[0]?.label, 'Baby Showers');

  const corpCats = findMatchingOccasionCategories('corporate');
  assert.equal(corpCats[0]?.id, 'party');
  assert.equal(corpCats[0]?.label, 'Parties & Events');

  const festCats = findMatchingOccasionCategories('diwali');
  assert.equal(festCats[0]?.id, 'religious');
  assert.equal(festCats[0]?.label, 'Festivals & Puja');
});
