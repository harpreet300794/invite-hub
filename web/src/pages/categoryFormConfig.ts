export interface CategoryFormConfig {
  badgeLabel: string;
  badgeEmoji: string;
  tabDetailsTitle: string;
  tabStoryTitle: string;
  titleLabel: string;
  titlePlaceholder: string;
  titleHelp: string;
  primaryNameLabel: string;
  primaryNamePlaceholder: string;
  primaryNameHelp?: string;
  secondaryNameLabel: string;
  secondaryNamePlaceholder: string;
  secondaryNameHelp?: string;
  showSecondaryName: boolean;
  taglineLabel: string;
  taglinePlaceholder: string;
  welcomeLabel: string;
  welcomePlaceholder: string;
  storyLabel: string;
  storyPlaceholder: string;
  familyLabel: string;
  familyPlaceholder: string;
  eventsHeader: string;
  eventsSubheader: string;
  addEventButton: string;
  defaultEventName: string;
  defaultDressCode: string;
  defaultVenuePlaceholder: string;
}

export const CATEGORY_FORM_CONFIG: Record<string, CategoryFormConfig> = {
  wedding: {
    badgeLabel: 'Wedding Celebration',
    badgeEmoji: '💒',
    tabDetailsTitle: 'Wedding & Couple Information',
    tabStoryTitle: 'Our Love Story & Family Details',
    titleLabel: 'Wedding Invitation Title *',
    titlePlaceholder: 'e.g., Harpreet & Simran Wedding',
    titleHelp: 'Main heading displayed across all invitation covers and headers.',
    primaryNameLabel: "Groom's Name *",
    primaryNamePlaceholder: 'e.g., Harpreet Singh',
    secondaryNameLabel: "Bride's Name *",
    secondaryNamePlaceholder: 'e.g., Simran Kaur',
    showSecondaryName: true,
    taglineLabel: 'Couple Tagline / Subheading',
    taglinePlaceholder: 'e.g., Two hearts, one soul in eternal union',
    welcomeLabel: 'Wedding Welcome Message',
    welcomePlaceholder: 'Write a warm personal message inviting your guests to celebrate your sacred union...',
    storyLabel: 'Our Story Narrative',
    storyPlaceholder: 'Share how you first met, the romantic proposal, or a special memory together...',
    familyLabel: 'Family & Host Blessings',
    familyPlaceholder: 'e.g., Cordially invited by S. Harpreet Singh & Family, and Mr. & Mrs. Sharma...',
    eventsHeader: 'Wedding Celebration Itinerary',
    eventsSubheader: 'Add ceremonies, sangeet, mehendi, pheras, and reception functions.',
    addEventButton: '➕ Add Function',
    defaultEventName: 'The Wedding Ceremony & Reception',
    defaultDressCode: 'Traditional Indian Festive / Royal Pastels',
    defaultVenuePlaceholder: 'e.g., The Taj Palace Ballroom',
  },

  engagement: {
    badgeLabel: 'Engagement Celebration',
    badgeEmoji: '💍',
    tabDetailsTitle: 'Couple & Engagement Details',
    tabStoryTitle: 'Proposal Story & Two Families',
    titleLabel: 'Engagement Invitation Title *',
    titlePlaceholder: 'e.g., Aarav & Meera Ring Ceremony',
    titleHelp: 'Main heading displayed across engagement covers and invitation headers.',
    primaryNameLabel: 'Partner 1 / Groom Name *',
    primaryNamePlaceholder: 'e.g., Aarav Malhotra',
    secondaryNameLabel: 'Partner 2 / Bride Name *',
    secondaryNamePlaceholder: 'e.g., Meera Kapoor',
    showSecondaryName: true,
    taglineLabel: 'Couple Tagline / Announcement',
    taglinePlaceholder: 'e.g., She said yes! Now celebrating our Ring Ceremony',
    welcomeLabel: 'Engagement Welcome Message',
    welcomePlaceholder: 'Join our families as we exchange rings, celebrate Roka traditions, and toast to forever...',
    storyLabel: 'Our Story & Proposal Note',
    storyPlaceholder: 'Share how you met and the unforgettable proposal moment...',
    familyLabel: 'Family Hosts & Elders’ Blessings',
    familyPlaceholder: 'e.g., Cordially invited by The Malhotra & Kapoor Families...',
    eventsHeader: 'Engagement, Roka & Ring Itinerary',
    eventsSubheader: 'Add Roka blessings, Tilak/Chunni tea, Ring Exchange, and cocktail gala details.',
    addEventButton: '➕ Add Ceremony / Function',
    defaultEventName: 'Ring Exchange & Sagai Soirée',
    defaultDressCode: 'Pastel Indian Festive / Evening Cocktail',
    defaultVenuePlaceholder: 'e.g., Rambagh Heritage Pavilion',
  },

  birthday: {
    badgeLabel: 'Birthday Celebration',
    badgeEmoji: '🎂',
    tabDetailsTitle: 'Birthday Celebrant & Party Details',
    tabStoryTitle: 'Celebrant Bio & Gift / Registry Note',
    titleLabel: 'Birthday Celebration Title *',
    titlePlaceholder: "e.g., Aryan's 30th Neon Synth Arcade Blast",
    titleHelp: 'Main heading displayed on the invitation cover and party page.',
    primaryNameLabel: "Birthday Person / Celebrant's Name *",
    primaryNamePlaceholder: 'e.g., Aryan Malhotra',
    primaryNameHelp: 'The star of the birthday celebration.',
    secondaryNameLabel: 'Milestone / Age Turning (Optional)',
    secondaryNamePlaceholder: 'e.g., Turning 30 / 1st Birthday / Sweet 16 / 50th Jubilee',
    secondaryNameHelp: 'Highlighted on party badges and headlines.',
    showSecondaryName: true,
    taglineLabel: 'Party Theme / Birthday Slogan',
    taglinePlaceholder: 'e.g., Leveling up to 30! Ready Player One',
    welcomeLabel: 'Birthday Welcome Note',
    welcomePlaceholder: 'Join us for an epic evening of retro arcade battles, craft cocktails, and birthday cake!',
    storyLabel: 'About the Celebrant / Year in Review',
    storyPlaceholder: 'Reflecting on three decades of adventures, unforgettable memories, and future dreams...',
    familyLabel: 'Party Host & Gift / Registry Note',
    familyPlaceholder: 'e.g., Hosted with love by Friends & Family. Your presence is the best gift!',
    eventsHeader: 'Party Schedule & Highlights',
    eventsSubheader: 'Add party entry, cocktail hour, cake cutting, and midnight dancing.',
    addEventButton: '➕ Add Party Activity',
    defaultEventName: 'Birthday Toast & Cake Cutting',
    defaultDressCode: '80s Retro Glam / Smart Casual',
    defaultVenuePlaceholder: 'e.g., Neon Arcade Bar & Lounge',
  },

  anniversary: {
    badgeLabel: 'Anniversary Celebration',
    badgeEmoji: '💝',
    tabDetailsTitle: 'Anniversary Couple & Milestone',
    tabStoryTitle: 'Love Journey & Family Hosts',
    titleLabel: 'Anniversary Celebration Title *',
    titlePlaceholder: "e.g., Rajesh & Sunita's 25th Silver Jubilee",
    titleHelp: 'Main heading for the anniversary celebration.',
    primaryNameLabel: 'Partner 1 Name *',
    primaryNamePlaceholder: 'e.g., Rajesh Sharma',
    secondaryNameLabel: 'Partner 2 Name *',
    secondaryNamePlaceholder: 'e.g., Sunita Sharma',
    showSecondaryName: true,
    taglineLabel: 'Anniversary Milestone & Slogan',
    taglinePlaceholder: 'e.g., Celebrating 25 Years of Unconditional Love & Shared Dreams',
    welcomeLabel: 'Welcome & Anniversary Message',
    welcomePlaceholder: 'We invite our dearest friends and family to raise a toast to a quarter-century of shared joys and devotion...',
    storyLabel: 'Our Journey Together Through the Years',
    storyPlaceholder: 'From our first days together to building our home and family, here are the chapters of our journey...',
    familyLabel: 'Hosted by (Children & Family)',
    familyPlaceholder: 'e.g., Cordially hosted by Rohan, Priya, and the entire family...',
    eventsHeader: 'Anniversary Schedule & Banquet',
    eventsSubheader: 'Add vow renewal, champagne toast, banquet, and dancing.',
    addEventButton: '➕ Add Function',
    defaultEventName: 'Silver Jubilee Vow Renewal & Gala Dinner',
    defaultDressCode: 'Formal Evening Attire / Silver & Black Tie',
    defaultVenuePlaceholder: 'e.g., The Grand Starlight Ballroom',
  },

  baby_shower: {
    badgeLabel: 'Baby Shower Celebration',
    badgeEmoji: '👶',
    tabDetailsTitle: 'Expecting Parents & Baby Details',
    tabStoryTitle: 'Journey to Parenthood & Registry',
    titleLabel: 'Baby Shower Title *',
    titlePlaceholder: "e.g., Priya & Aarav's Woodland Baby Shower",
    titleHelp: 'Main heading for the baby shower invitation.',
    primaryNameLabel: 'Expecting Parent / Mother *',
    primaryNamePlaceholder: 'e.g., Priya Sharma',
    secondaryNameLabel: "Partner / Co-Parent or Baby's Name",
    secondaryNamePlaceholder: 'e.g., Aarav (or Baby Boy Olivia)',
    showSecondaryName: true,
    taglineLabel: 'Baby Shower Tagline',
    taglinePlaceholder: 'e.g., A sweet little miracle is on the way!',
    welcomeLabel: 'Shower Welcome Note',
    welcomePlaceholder: 'Join us to celebrate and shower the parents-to-be with love, laughter, and blessings before baby arrives!',
    storyLabel: 'Our Journey to Parenthood',
    storyPlaceholder: 'We are overjoyed to welcome our newest blessing and share this exciting chapter with you...',
    familyLabel: 'Baby Registry & Diaper Raffle Note',
    familyPlaceholder: 'e.g., Registered at Amazon & Target. Bring a pack of diapers for the diaper raffle prize!',
    eventsHeader: 'Baby Shower Schedule & Games',
    eventsSubheader: 'Add brunch, shower games, gift unwrapping, and cake cutting.',
    addEventButton: '➕ Add Activity',
    defaultEventName: 'Baby Shower Brunch & Games',
    defaultDressCode: 'Garden Pastels / Floral Chic',
    defaultVenuePlaceholder: 'e.g., Rosewood Conservatory Garden',
  },

  housewarming: {
    badgeLabel: 'Housewarming & Griha Pravesh',
    badgeEmoji: '🏠',
    tabDetailsTitle: 'Host Family & New Home Details',
    tabStoryTitle: 'Home Journey & Directions',
    titleLabel: 'Housewarming Celebration Title *',
    titlePlaceholder: 'e.g., The Sharma Family Griha Pravesh',
    titleHelp: 'Main heading for the housewarming celebration.',
    primaryNameLabel: 'Host Family Name *',
    primaryNamePlaceholder: 'e.g., The Sharma Family',
    secondaryNameLabel: 'Home Name / Subtitle (Optional)',
    secondaryNamePlaceholder: 'e.g., Villa 42, Palm Meadows',
    showSecondaryName: true,
    taglineLabel: 'Home Blessing & Tagline',
    taglinePlaceholder: 'e.g., New Beginnings, New Memories, Same Warm Hearts',
    welcomeLabel: 'Welcome to Our New Abode',
    welcomePlaceholder: 'We warmly invite you to bless our new home with your presence during the Griha Pravesh puja followed by dinner and house tour...',
    storyLabel: 'Our New Home Journey',
    storyPlaceholder: 'After months of design and dedication, our dream home is complete and ready to welcome our dearest loved ones...',
    familyLabel: 'Parking, Directions & Blessings Note',
    familyPlaceholder: 'e.g., Visitor parking available at Clubhouse. Please bring only your blessings and smiles!',
    eventsHeader: 'Griha Pravesh & Housewarming Schedule',
    eventsSubheader: 'Add Vastu Shanti puja, house tour, cocktails, and dinner timings.',
    addEventButton: '➕ Add Ceremony / Phase',
    defaultEventName: 'Vastu Shanti Puja & Housewarming Dinner',
    defaultDressCode: 'Traditional Indian Festive / Smart Casual',
    defaultVenuePlaceholder: 'e.g., Our New Home: Villa 42, Palm Meadows',
  },

  party: {
    badgeLabel: 'Parties & Events',
    badgeEmoji: '🎉',
    tabDetailsTitle: 'Event Title & Theme Details',
    tabStoryTitle: 'Highlights, Vibe & Gallery',
    titleLabel: 'Party / Event Title *',
    titlePlaceholder: 'e.g., Midnight Velvet Soirée or Nexus Product Summit',
    titleHelp: 'Displayed prominently as the main heading across your invitation and opening reveal.',
    primaryNameLabel: 'Party / Event Title *',
    primaryNamePlaceholder: 'e.g., Midnight Velvet Soirée',
    secondaryNameLabel: 'Edition / Hosted By Badge (Optional)',
    secondaryNamePlaceholder: 'e.g., Rooftop Cocktail Edition',
    showSecondaryName: true,
    taglineLabel: 'Event Catchphrase / Subtitle',
    taglinePlaceholder: 'e.g., Skyline lights, artisanal mixology & deep house beats',
    welcomeLabel: 'Event Welcome Note',
    welcomePlaceholder: 'Share what guests should look forward to, dress code inspiration, and arrival notes...',
    storyLabel: 'Highlights & What to Expect',
    storyPlaceholder: 'Keynote highlights, music sets, artisanal bar, or celebration highlights...',
    familyLabel: 'Hosts & Featured Talent',
    familyPlaceholder: 'e.g., Hosted by Collectif 42. Valet parking & express check-in available.',
    eventsHeader: 'Party Event',
    eventsSubheader: 'Single curated main event (1 event max).',
    addEventButton: '➕ Set Party Event',
    defaultEventName: 'Signature Party & Celebration',
    defaultDressCode: 'Cocktail Chic / Evening Formal / Resort Smart',
    defaultVenuePlaceholder: 'e.g., The Amber Skydeck Lounge',
  },

  religious: {
    badgeLabel: 'Festivals & Puja',
    badgeEmoji: '🙏',
    tabDetailsTitle: 'Festival / Puja & Host Family',
    tabStoryTitle: 'Tradition Significance & Gallery',
    titleLabel: 'Festival / Puja Title *',
    titlePlaceholder: 'e.g., Shree Satyanarayan Pooja or Diwali Sneh Milan',
    titleHelp: 'Main heading for the festival or sacred celebration.',
    primaryNameLabel: 'Host Family / Devotee *',
    primaryNamePlaceholder: 'e.g., The Agarwal Family',
    secondaryNameLabel: 'Festival / Ceremony Title (Optional)',
    secondaryNamePlaceholder: 'e.g., Diwali Milan / Akhand Path / Ganesh Sthapana',
    showSecondaryName: true,
    taglineLabel: 'Auspicious Shloka / Blessing / Verse',
    taglinePlaceholder: 'e.g., Vakratunda Mahakaya Suryakoti Samaprabha',
    welcomeLabel: 'Sacred Invitation Message',
    welcomePlaceholder: 'With divine grace, we cordially invite you with family to join us for sacred prayers, aarti, and festive prasad...',
    storyLabel: 'Tradition Significance & Rituals',
    storyPlaceholder: 'Share the auspicious muhurat, cultural significance, and community seva...',
    familyLabel: 'Prasad Seva & Host Blessings',
    familyPlaceholder: 'e.g., Mahaprasad / Guru Ka Langar / Festive dinner will follow the evening Aarti...',
    eventsHeader: 'Festival & Puja Program',
    eventsSubheader: 'Single curated sacred program (1 event max).',
    addEventButton: '➕ Set Program',
    defaultEventName: 'Sacred Puja, Aarti & Festive Prasad',
    defaultDressCode: 'Modest Traditional Festive Attire',
    defaultVenuePlaceholder: 'e.g., Shantiniketan Courtyard / Mandir Hall',
  },
};

export function getCategoryFormConfig(category?: string | null): CategoryFormConfig {
  const normalized = (category || 'wedding').toLowerCase().trim();
  if (normalized === 'corporate' || normalized === 'other') {
    return CATEGORY_FORM_CONFIG.party;
  }
  if (normalized === 'festival' || normalized === 'puja' || normalized === 'family_celebration') {
    return CATEGORY_FORM_CONFIG.religious;
  }
  return CATEGORY_FORM_CONFIG[normalized] || CATEGORY_FORM_CONFIG.wedding;
}

