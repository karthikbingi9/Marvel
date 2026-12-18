export type ThemePreference = 'system' | 'dark' | 'light';
export type SpoilerMode = 'spoiler-free' | 'watched-only' | 'all-spoilers';

export interface CustomWatchlist {
  id: string;
  name: string;
  productionIds: string[];
}

export interface NexusUserLibraryState {
  schemaVersion: number;
  themePreference: ThemePreference;
  lowPerfMode: boolean;
  cinematicEffectsEnabled: boolean;
  spoilerMode: SpoilerMode;
  viewingBoundarySlug: string | null;
  watchedIds: string[];
  watchedEpisodes: Record<string, string[]>;
  watchlistIds: string[];
  favoriteIds: string[];
  customRankings: string[];
  customWatchlists: CustomWatchlist[];
  recentSearches: string[];
  recentlyViewedSlugs: string[];
  weeklyHoursGoal: number;
  lastActivityRoute: string | null;
  lastUpdatedAt: string;
}

const DB_NAME = 'mcu-nexus-archive-db';
const DB_VERSION = 1;
const STORE_NAME = 'userLibrary';
const RECORD_KEY = 'primary-profile';

function readLegacyJson<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined') return fallback;
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function createDefaultLibraryState(defaultRankingIds: string[]): NexusUserLibraryState {
  const legacyColor = readLegacyJson<'dark' | 'light' | null>('mcu-nexus-color-mode', null);
  const legacySpoiler = readLegacyJson<boolean>('mcu-nexus-spoiler-guard', true);

  return {
    schemaVersion: 2,
    themePreference: legacyColor === 'light' || legacyColor === 'dark' ? legacyColor : 'system',
    lowPerfMode: false,
    cinematicEffectsEnabled: true,
    spoilerMode: legacySpoiler ? 'spoiler-free' : 'all-spoilers',
    viewingBoundarySlug: null,
    watchedIds: readLegacyJson<string[]>('mcu-nexus-watched', [
      'prod-iron-man',
      'prod-the-avengers',
    ]),
    watchedEpisodes: {},
    watchlistIds: readLegacyJson<string[]>('mcu-nexus-watchlist', [
      'prod-thunderbolts',
      'prod-fantastic-four',
    ]),
    favoriteIds: readLegacyJson<string[]>('mcu-nexus-favorites', [
      'prod-endgame',
      'prod-infinity-war',
    ]),
    customRankings: readLegacyJson<string[]>('mcu-nexus-rankings', defaultRankingIds),
    customWatchlists: readLegacyJson<CustomWatchlist[]>('mcu-nexus-custom-lists', [
      {
        id: 'list-essential-rewatch',
        name: 'Weekend Endgame Rewatch',
        productionIds: ['prod-cap-winter-soldier', 'prod-infinity-war', 'prod-endgame'],
      },
    ]),
    recentSearches: readLegacyJson<string[]>('mcu-nexus-recent-searches', [
      'Infinity Stones',
      'Loki',
      'Earth-828',
    ]),
    recentlyViewedSlugs: readLegacyJson<string[]>('mcu-nexus-recently-viewed', [
      'iron-man',
      'avengers-endgame',
      'the-fantastic-four-first-steps',
    ]),
    weeklyHoursGoal: 4,
    lastActivityRoute: null,
    lastUpdatedAt: new Date().toISOString(),
  };
}

function openLibraryDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function loadLibraryFromIndexedDB(
  fallback: NexusUserLibraryState
): Promise<{ state: NexusUserLibraryState; backend: 'IndexedDB' | 'Fallback' }> {
  try {
    const db = await openLibraryDb();
    const record = await new Promise<NexusUserLibraryState | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(RECORD_KEY);
      req.onsuccess = () => resolve(req.result as NexusUserLibraryState | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();

    if (record && typeof record === 'object') {
      return {
        state: { ...fallback, ...record, schemaVersion: 2 },
        backend: 'IndexedDB',
      };
    }

    await saveLibraryToIndexedDB(fallback);
    return { state: fallback, backend: 'IndexedDB' };
  } catch {
    return { state: fallback, backend: 'Fallback' };
  }
}

export async function saveLibraryToIndexedDB(state: NexusUserLibraryState): Promise<boolean> {
  try {
    const db = await openLibraryDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put({ ...state, lastUpdatedAt: new Date().toISOString() }, RECORD_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
    return true;
  } catch {
    return false;
  }
}

export async function clearLibraryIndexedDB(): Promise<void> {
  try {
    const db = await openLibraryDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(RECORD_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
  } catch {
    // ignore in fallback environment
  }
  try {
    if (typeof window !== 'undefined') {
      const legacyKeys = [
        'mcu-nexus-color-mode',
        'mcu-nexus-spoiler-guard',
        'mcu-nexus-watched',
        'mcu-nexus-watchlist',
        'mcu-nexus-favorites',
        'mcu-nexus-rankings',
        'mcu-nexus-custom-lists',
        'mcu-nexus-recent-searches',
        'mcu-nexus-recently-viewed',
      ];
      legacyKeys.forEach((k) => window.localStorage.removeItem(k));
    }
  } catch {
    // ignore
  }
}

export function parseImportedUserLibrary(
  rawJson: string,
  fallback: NexusUserLibraryState
): { ok: true; data: NexusUserLibraryState } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Library backup must be a valid JSON object.' };
    }

    const stringArray = (val: unknown, def: string[]): string[] =>
      Array.isArray(val) ? val.filter((x): x is string => typeof x === 'string') : def;

    const spoilerMode: SpoilerMode =
      parsed.spoilerMode === 'spoiler-free' ||
      parsed.spoilerMode === 'watched-only' ||
      parsed.spoilerMode === 'all-spoilers'
        ? parsed.spoilerMode
        : fallback.spoilerMode;

    const themePreference: ThemePreference =
      parsed.themePreference === 'system' ||
      parsed.themePreference === 'dark' ||
      parsed.themePreference === 'light'
        ? parsed.themePreference
        : fallback.themePreference;

    const watchedEpisodes: Record<string, string[]> = {};
    if (parsed.watchedEpisodes && typeof parsed.watchedEpisodes === 'object' && !Array.isArray(parsed.watchedEpisodes)) {
      for (const [k, v] of Object.entries(parsed.watchedEpisodes as Record<string, unknown>)) {
        if (Array.isArray(v)) {
          watchedEpisodes[k] = v.filter((ep): ep is string => typeof ep === 'string');
        }
      }
    }

    const customWatchlists: CustomWatchlist[] = Array.isArray(parsed.customWatchlists)
      ? parsed.customWatchlists
          .filter(
            (w): w is CustomWatchlist =>
              Boolean(w) &&
              typeof w === 'object' &&
              typeof (w as CustomWatchlist).id === 'string' &&
              typeof (w as CustomWatchlist).name === 'string' &&
              Array.isArray((w as CustomWatchlist).productionIds)
          )
          .map((w) => ({
            id: w.id,
            name: w.name.slice(0, 80),
            productionIds: w.productionIds.filter((p): p is string => typeof p === 'string'),
          }))
      : fallback.customWatchlists;

    const merged: NexusUserLibraryState = {
      schemaVersion: 2,
      themePreference,
      lowPerfMode: typeof parsed.lowPerfMode === 'boolean' ? parsed.lowPerfMode : fallback.lowPerfMode,
      cinematicEffectsEnabled:
        typeof parsed.cinematicEffectsEnabled === 'boolean'
          ? parsed.cinematicEffectsEnabled
          : fallback.cinematicEffectsEnabled,
      spoilerMode,
      viewingBoundarySlug:
        typeof parsed.viewingBoundarySlug === 'string' ? parsed.viewingBoundarySlug : null,
      watchedIds: stringArray(parsed.watchedIds, fallback.watchedIds),
      watchedEpisodes,
      watchlistIds: stringArray(parsed.watchlistIds, fallback.watchlistIds),
      favoriteIds: stringArray(parsed.favoriteIds, fallback.favoriteIds),
      customRankings: stringArray(parsed.customRankings, fallback.customRankings),
      customWatchlists,
      recentSearches: stringArray(parsed.recentSearches, fallback.recentSearches).slice(0, 8),
      recentlyViewedSlugs: stringArray(
        parsed.recentlyViewedSlugs,
        fallback.recentlyViewedSlugs
      ).slice(0, 10),
      weeklyHoursGoal:
        typeof parsed.weeklyHoursGoal === 'number' &&
        parsed.weeklyHoursGoal >= 1 &&
        parsed.weeklyHoursGoal <= 60
          ? parsed.weeklyHoursGoal
          : fallback.weeklyHoursGoal,
      lastActivityRoute:
        typeof parsed.lastActivityRoute === 'string' ? parsed.lastActivityRoute : null,
      lastUpdatedAt: new Date().toISOString(),
    };

    return { ok: true, data: merged };
  } catch {
    return { ok: false, error: 'Failed to parse JSON backup file.' };
  }
}
