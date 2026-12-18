export type ProductionType =
  | 'movie'
  | 'series'
  | 'special'
  | 'oneshot'
  | 'animated'
  | 'legacy';

export type McuPhase =
  | 'Phase 1'
  | 'Phase 2'
  | 'Phase 3'
  | 'Phase 4'
  | 'Phase 5'
  | 'Phase 6'
  | 'Marvel Television'
  | 'Legacy Multiverse';

export type McuSaga =
  | 'The Infinity Saga'
  | 'The Multiverse Saga'
  | 'Marvel Television & Adjacent'
  | 'Legacy Multiverse';

export type CanonStatus =
  | 'Official MCU Canon'
  | 'Alternate Universe'
  | 'Legacy Multiverse'
  | 'Disputed Continuity'
  | 'Cancelled / Discontinued';

export type DateConfidence =
  | 'Verified'
  | 'Approximate'
  | 'Disputed'
  | 'Cancelled';

export interface ProductionTheme {
  primary: string;
  secondary: string;
  surfaceGlow: string;
  label: string;
}

export interface Production {
  id: string;
  slug: string;
  title: string;
  type: ProductionType;
  phase: McuPhase;
  saga: McuSaga;
  canonStatus: CanonStatus;
  universeId: string;
  releaseDate: string;
  releaseYear: number | null;
  chronologicalOrder: number | null;
  chronologicalPeriod: string;
  dateConfidence: DateConfidence;
  runtimeMinutes: number | null;
  episodeCount?: number;
  seasons?: {
    seasonNumber: number;
    title: string;
    year: number;
    episodeCount: number;
    notableEpisodes: string[];
  }[];
  status: 'Released' | 'Upcoming' | 'Announced' | 'Cancelled';
  genres: string[];
  director: string[];
  writers: string[];
  cast: {
    actor: string;
    character: string;
    characterSlug?: string;
  }[];
  budget: string | null;
  boxOffice: string | null;
  ratings: {
    source: string;
    score: string;
  }[];
  trailerUrl: string | null;
  synopsis: string;
  detailedPlot: string;
  keyScenes: string[];
  characterIntroductions: string[];
  characterDeaths: string[];
  postCreditScenes: {
    order: string;
    description: string;
    significance: string;
  }[];
  easterEggs: string[];
  featuredArtifacts: string[];
  featuredLocations: string[];
  previousConnections: string[];
  nextConnections: string[];
  mcuImpact: string;
  comicInspirations: string[];
  theme: ProductionTheme;
  posterArtwork: {
    style:
      | 'armor'
      | 'cosmic'
      | 'mystic'
      | 'royal'
      | 'tactical'
      | 'scarlet'
      | 'tva'
      | 'retro';
    heroImage?: string;
    emblem: string;
    tagline: string;
  };
  sources: { name: string; url: string }[];
  lastVerified: string;
}

export type CharacterCategory =
  | 'Superhero'
  | 'Villain'
  | 'Antihero'
  | 'Supporting'
  | 'Cosmic Entity'
  | 'AI'
  | 'God'
  | 'Variant';

export type RelationshipType =
  | 'Family'
  | 'Friend'
  | 'Rivalry'
  | 'Alliance'
  | 'Teammate'
  | 'Creator';

export interface CharacterRelationship {
  targetSlug: string;
  targetName: string;
  type: RelationshipType;
  note: string;
}

export interface Character {
  id: string;
  slug: string;
  name: string;
  aliases: string[];
  category: CharacterCategory;
  actor: string;
  universeId: string;
  status: 'Alive' | 'Deceased' | 'Unknown' | 'Multiversal Variant' | 'Presumed Deceased';
  firstAppearanceSlug: string;
  latestAppearanceSlug: string;
  appearances: string[];
  origin: string;
  biography: string;
  characterDevelopment: string;
  powers: string[];
  powerStats: {
    intelligence: number;
    strength: number;
    speed: number;
    durability: number;
    energy: number;
    combat: number;
  };
  weaknesses: string[];
  equipment: string[];
  affiliations: string[];
  relationships: CharacterRelationship[];
  accomplishments: string[];
  importantBattles: string[];
  personalTimeline: { period: string; summary: string }[];
  variants: { name: string; universe: string; description: string }[];
  accentColor: string;
  sources: { name: string; url: string }[];
  lastVerified: string;
}

export type TimelineEra =
  | 'Cosmic Genesis'
  | 'Ancient & Medieval'
  | '20th Century'
  | 'The Infinity Era'
  | 'The Blip & Recovery'
  | 'The Multiverse Era';

export interface TimelineEvent {
  id: string;
  slug: string;
  title: string;
  inUniverseDate: string;
  sortYear: number;
  dateConfidence: DateConfidence;
  era: TimelineEra;
  universeId: string;
  branch: 'Sacred Timeline' | 'Time Heist Branch' | 'Multiverse Fracture' | 'Alternate Reality';
  locationSlug: string;
  locationName: string;
  participatingCharacters: string[];
  associatedProductions: string[];
  background: string;
  summary: string;
  consequences: string[];
  characterOutcomes: string[];
  impactOnFuture: string;
  causedByEventSlugs: string[];
  leadsToEventSlugs: string[];
  isMajorEncyclopediaEvent: boolean;
  accentColor: string;
}

export interface MultiverseNode {
  id: string;
  slug: string;
  name: string;
  designation: string;
  classification:
    | 'Universe'
    | 'Branching Timeline'
    | 'Dimension'
    | 'Realm'
    | 'Extratemporal Space';
  description: string;
  keyCharacters: string[];
  associatedProductions: string[];
  connections: { targetId: string; relationship: string }[];
  status: string;
  color: string;
  position3D: [number, number, number];
}

export interface Artifact {
  id: string;
  slug: string;
  name: string;
  category:
    | 'Infinity Stone'
    | 'Mystical Relic'
    | 'Weapons & Armor'
    | 'Cosmic Tech'
    | 'Temporal Tech';
  origin: string;
  owners: string[];
  abilities: string[];
  history: string;
  appearances: string[];
  currentStatus: string;
  importance: string;
  color: string;
  stoneProperties?: {
    stoneName: string;
    aspect: string;
    originalContainer: string;
    glowHex: string;
  };
}

export interface LocationOrOrg {
  id: string;
  slug: string;
  name: string;
  kind: 'Location' | 'Planet' | 'Civilization' | 'Dimension' | 'Organization' | 'Team';
  universeId: string;
  summary: string;
  history: string;
  associatedCharacters: string[];
  importantEvents: string[];
  appearances: string[];
  status: string;
  accentColor: string;
}

export interface UpcomingProject {
  id: string;
  slug: string;
  title: string;
  format: 'Film' | 'Series' | 'Animated Series' | 'Special Presentation';
  releaseDate: string;
  releaseTimestamp: string | null;
  productionStatus: string;
  phase: string;
  confirmedInfo: string[];
  credibleReporting: string[];
  rumorsAndTheories: string[];
  confirmedCast: { actor: string; character: string }[];
  trailerUrl: string | null;
  delayedOrRescheduledNote?: string;
  accentColor: string;
}

export interface WatchOrderGuide {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category:
    | 'Core'
    | 'Saga'
    | 'Phase'
    | 'Storyline'
    | 'Character'
    | 'Multiverse';
  productionSlugs: string[];
}

export interface TriviaQuestion {
  id: string;
  difficulty: 'Initiate' | 'Avenger' | 'Watcher';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  relatedProductionSlug: string;
}

export interface McuFact {
  id: string;
  title: string;
  fact: string;
  productionSlug: string;
  category: string;
}

export interface MysteryEntry {
  id: string;
  slug: string;
  title: string;
  category:
    | 'Cosmic & Multiverse'
    | 'Artifacts & Technology'
    | 'Character Fates'
    | 'Organizations & Geopolitics'
    | 'Post-Credit Tease';
  resolutionStatus: 'Unresolved' | 'Partially Addressed' | 'Resolved';
  firstAppearanceSlug: string;
  involvedCharacterSlugs: string[];
  relatedProductionSlugs: string[];
  background: string;
  latestDevelopment: string;
  verifiedFacts: string[];
  reasonableInterpretations: string[];
  fanSpeculation: string[];
  outstandingQuestions: string[];
  accentColor: string;
  lastVerified: string;
}

export interface ComicsComparison {
  id: string;
  slug: string;
  topic: string;
  category:
    | 'Character Origin'
    | 'Power Set'
    | 'Costume & Tech'
    | 'Relationship'
    | 'Storyline Arc'
    | 'Organization'
    | 'Event'
    | 'Artifact';
  mcuTitle: string;
  comicTitle: string;
  comicRunCitation: string;
  comicContinuity: string;
  mcuImplementation: string;
  comicOrigin: string;
  keyDivergences: string[];
  preservedThemes: string[];
  relatedProductionSlugs: string[];
  relatedCharacterSlugs: string[];
  accentColor: string;
}

export interface InfinityStonePlacement {
  stoneSlug: string;
  stoneName: string;
  color: string;
  container: string;
  holder: string;
  location: string;
  confidence: DateConfidence;
  note: string;
}

export interface InfinityStoneEraSnapshot {
  eraId: string;
  eraLabel: string;
  yearRange: string;
  summary: string;
  placements: InfinityStonePlacement[];
}

export interface TechEvolutionItem {
  id: string;
  family:
    | 'Iron Man Armor'
    | 'Arc Reactor'
    | 'Wakandan Vibranium'
    | 'Pym & Quantum'
    | 'TVA Temporal'
    | 'AI & Synthetic';
  designation: string;
  yearLabel: string;
  productionSlug: string;
  creator: string;
  keyBreakthroughs: string[];
  status: string;
}

export interface CharacterFamilyTree {
  id: string;
  lineageName: string;
  rootSlug: string;
  accentColor: string;
  summary: string;
  members: {
    slug?: string;
    name: string;
    relation: string;
    generation: number;
    note: string;
  }[];
}

export interface McuNewsItem {
  id: string;
  headline: string;
  publishedDate: string;
  category:
    | 'Official Announcement'
    | 'Credible Trade Report'
    | 'Production Update'
    | 'Rumored Development';
  reliabilityTier: 'Official' | 'Credible Reporting' | 'Rumor / Speculation';
  summary: string;
  sourceName: string;
  sourceUrl: string;
  relatedSlugs: string[];
  lastVerified: string;
}

