export type Role = 'survivor' | 'killer';

export type MetaTier = 'S' | 'A' | 'B' | 'C' | 'Niche';

export type DataClassification = 'statistical_official' | 'statistical_community' | 'editorial';

export type BuildCategory =
  | 'survivor'
  | 'killer'
  | 'solo_queue'
  | 'swf'
  | 'competitive'
  | 'beginner'
  | 'specialized';

export interface PerkHistoryItem {
  patch: string;
  date: string;
  summary: string;
  sourceUrl: string;
  sourceName: string;
}

export interface PerkRecord {
  id: string;
  name: string;
  role: Role;
  characterId: string | null;
  characterName: string;
  categories: string[];
  descriptionHtml: string;
  descriptionText: string;
  tunables: Record<string, (string | number)[]>;
  teachableLevel: number | null;
  iconUrl: string;
  fallbackIconUrl: string;
  metaTier: MetaTier;
  tierSource: DataClassification;
  usageNote: string | null;
  nightlightUsageTier: string | null;
  bhvrRegionalTopPick: string[];
  synergyPerkIds: string[];
  synergyNotes: string;
  tags: string[];
  isExhaustion: boolean;
  isHex: boolean;
  isScourgeHook: boolean;
  isBoon: boolean;
  isTeamwork: boolean;
  isInvocation: boolean;
  history: PerkHistoryItem[];
  updatedAt: string;
}

export interface AddonRecord {
  id: string;
  name: string;
  role: Role;
  powerItemId: string | null;
  itemType: string | null;
  rarity: 'common' | 'uncommon' | 'rare' | 'veryrare' | 'visceral' | string;
  descriptionHtml: string;
  descriptionText: string;
  iconUrl: string;
  inBloodweb: boolean;
}

export interface KillerRecord {
  id: string;
  internalKey: string;
  name: string;
  difficulty: 'easy' | 'intermediate' | 'hard' | 'very_hard' | string;
  speedMs: number | null;
  terrorRadiusM: number | null;
  height: string;
  bioText: string;
  loreText: string;
  portraitUrl: string;
  powerId: string | null;
  powerName: string;
  powerDescriptionHtml: string;
  powerDescriptionText: string;
  teachablePerkIds: string[];
  bestPerkIds: string[];
  recommendedAddonIds: string[];
  addonNotes: string;
  strategies: string[];
  strengths: string[];
  weaknesses: string[];
  playstyleTags: string[];
  officialPickRateHighMmr: number | null;
  officialPickRateBroadMmr: number | null;
  officialKillRateHighMmr: number | null;
  officialKillRateBroadMmr: number | null;
  officialStatsPeriod: string | null;
}

export interface SurvivorRecord {
  id: string;
  internalKey: string;
  name: string;
  difficulty: string;
  gender: string;
  bioText: string;
  loreText: string;
  portraitUrl: string;
  teachablePerkIds: string[];
  soloQueueGuidance: string;
  swfGuidance: string;
  roleArchetype: string;
  officialPickRateHighMmr: number | null;
  officialPickRateBroadMmr: number | null;
  officialEscapeRateHighMmr: number | null;
  officialEscapeRateBroadMmr: number | null;
  officialStatsPeriod: string | null;
}

export interface MetaBuild {
  id: string;
  name: string;
  role: Role;
  categories: BuildCategory[];
  perkIds: [string, string, string, string];
  recommendedCharacterIds: string[];
  recommendedAddonIds?: string[];
  playstyle: string;
  objective: string;
  rating: number; // 1.0 - 5.0 editorial effectiveness index
  tier: MetaTier;
  synergyBreakdown: string;
  perkRoles: [string, string, string, string];
  sourceName: string;
  sourceUrl?: string;
  classification: DataClassification;
  patchTarget: string;
  updatedAt: string;
  isUserCreated?: boolean;
}

export interface ShrinePerkEntry {
  id: number;
  perkId: string | null;
  name: string;
  character: string;
  shards: number;
  bloodpoints: number;
  usageTier: string;
  iconUrl: string;
}

export interface ShrineState {
  week: number;
  start: string;
  end: string;
  perks: ShrinePerkEntry[];
  sourceName: string;
  fetchedAt: string;
}

export interface PatchNoteRecord {
  gid: string;
  title: string;
  version: string | null;
  publishedAt: string;
  url: string;
  summary: string;
  mentionedPerkIds: string[];
  mentionedCharacterIds: string[];
  isBalanceUpdate: boolean;
}

export interface RankedStatEntry {
  rank: number;
  entityId: string;
  name: string;
  role: Role;
  metricValue: number;
  previousValue?: number | null;
  unit: '%';
  portraitOrIconUrl: string;
  note?: string;
}

export interface PartyEscapeRateEntry {
  partyLabel: string;
  overallEscapeRate: number;
  highMmrEscapeRate: number;
}

export interface RegionalSnapshotEntry {
  region: string;
  topSurvivorPerkName: string;
  topSurvivorPerkId: string;
  topKillerPerkName: string;
  topKillerPerkId: string;
  mostPickedKillerName: string;
  highestKillRateKillerName: string;
  highestKillRatePercent: number;
  mostPickedSurvivorName: string;
  highestEscapeSurvivorName: string;
  highestEscapePercent: number;
  caveat: string;
}

export interface OfficialStatsPeriod {
  id: string;
  label: string;
  windowLabel: string;
  publishedAt: string;
  sourceName: string;
  sourceUrl: string;
  highMmrDefinition: string;
  globalKillRateBroadMmr?: number | null;
  globalKillRateHighMmr?: number | null;
  globalEscapeRateBroadMmr?: number | null;
  globalEscapeRateHighMmr?: number | null;
  killerPickHighMmr: RankedStatEntry[];
  killerPickBroadMmr: RankedStatEntry[];
  killerKillHighMmr: RankedStatEntry[];
  killerKillBroadMmr: RankedStatEntry[];
  survivorPickHighMmr: RankedStatEntry[];
  survivorPickBroadMmr: RankedStatEntry[];
  survivorEscapeHighMmr: RankedStatEntry[];
  survivorEscapeBroadMmr: RankedStatEntry[];
  partyEscapeRates?: PartyEscapeRateEntry[];
  regionalHighlights?: RegionalSnapshotEntry[];
  methodologyNotes: string[];
}

export interface SourceHealthItem {
  id: string;
  name: string;
  endpointLabel: string;
  classification: DataClassification | 'catalog_api' | 'compliance_blocked';
  status: 'online' | 'cached' | 'restricted_by_robots' | 'error';
  lastCheckedAt: string | null;
  latencyMs: number | null;
  itemsSynced: number;
  notes: string;
}

export interface SyncSummary {
  isSyncing: boolean;
  lastSyncAt: string | null;
  latestPatchVersion: string;
  perksCount: number;
  killersCount: number;
  survivorsCount: number;
  addonsCount: number;
  newPerksDetected: string[];
  recentBalanceChangesCount: number;
  notifications: string[];
  sources: SourceHealthItem[];
}

export interface OverlaySettings {
  alwaysOnTop: boolean;
  compactMode: boolean;
  lockedPosition: boolean;
  clickThroughWhenLocked: boolean;
  opacity: number;
  toggleShortcut: string;
  compactShortcut: string;
  lockShortcut: string;
  autoSyncIntervalMinutes: number;
  activeHudBuildId: string | null;
  activeHudKillerId: string | null;
}

export interface BuildGeneratorInput {
  role: Role;
  characterId?: string | null;
  playstyle: string;
  objective: string;
  onlyAvailablePerkIds?: string[] | null;
  excludePerkIds?: string[];
  seedOffset?: number;
}

export interface GeneratedBuildSynergyLink {
  fromIndex: number;
  toIndex: number;
  label: string;
}

export interface GeneratedBuildResult {
  name: string;
  role: Role;
  characterId: string | null;
  playstyle: string;
  objective: string;
  perks: [PerkRecord, PerkRecord, PerkRecord, PerkRecord];
  perkRoles: [string, string, string, string];
  coherenceScore: number;
  overallExplanation: string;
  synergyLinks: GeneratedBuildSynergyLink[];
}

export interface FavoriteRecord {
  id: string;
  itemType: 'build' | 'perk' | 'killer' | 'survivor';
  targetId: string;
  createdAt: string;
  note?: string;
}

export interface GlobalSearchResult {
  perks: PerkRecord[];
  killers: KillerRecord[];
  survivors: SurvivorRecord[];
  builds: MetaBuild[];
  addons: AddonRecord[];
}

export interface InitialBootstrapPayload {
  perks: PerkRecord[];
  killers: KillerRecord[];
  survivors: SurvivorRecord[];
  addons: AddonRecord[];
  builds: MetaBuild[];
  shrine: ShrineState | null;
  patches: PatchNoteRecord[];
  statsPeriods: OfficialStatsPeriod[];
  favorites: FavoriteRecord[];
  syncSummary: SyncSummary;
  overlaySettings: OverlaySettings;
}

export type AppRoute =
  | 'home'
  | 'builds'
  | 'perks'
  | 'killers'
  | 'survivors'
  | 'statistics'
  | 'generator'
  | 'favorites'
  | 'settings';

export interface EntityIpcApi {
  bootstrap: () => Promise<InitialBootstrapPayload>;
  triggerSync: () => Promise<InitialBootstrapPayload>;
  generateBuild: (input: BuildGeneratorInput) => Promise<GeneratedBuildResult>;
  saveCustomBuild: (build: Omit<MetaBuild, 'id' | 'updatedAt' | 'isUserCreated'>) => Promise<MetaBuild>;
  deleteCustomBuild: (buildId: string) => Promise<boolean>;
  toggleFavorite: (itemType: FavoriteRecord['itemType'], targetId: string) => Promise<FavoriteRecord[]>;
  globalSearch: (query: string) => Promise<GlobalSearchResult>;
  updateOverlaySettings: (patch: Partial<OverlaySettings>) => Promise<OverlaySettings>;
  windowControl: (action: 'minimize' | 'maximize' | 'close' | 'center') => Promise<void>;
  openExternalUrl: (url: string) => Promise<void>;
  onOverlayStateChanged: (cb: (settings: OverlaySettings) => void) => () => void;
  onSyncCompleted: (cb: (summary: SyncSummary) => void) => () => void;
}
