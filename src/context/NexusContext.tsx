import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { PRODUCTIONS } from '../data/index';
import type { Production } from '../types/mcu';
import {
  clearLibraryIndexedDB,
  createDefaultLibraryState,
  loadLibraryFromIndexedDB,
  parseImportedUserLibrary,
  saveLibraryToIndexedDB,
  type CustomWatchlist,
  type NexusUserLibraryState,
  type SpoilerMode,
  type ThemePreference,
} from '../utils/indexedDbStorage';
import { hexToRgba, isProductionSpoiledByPolicy } from '../utils/mcuLogic';

export type { CustomWatchlist, SpoilerMode, ThemePreference };

export interface ActiveThemeTokens {
  primary: string;
  secondary: string;
  surfaceGlow: string;
  label: string;
}

export const DEFAULT_NEXUS_THEME: ActiveThemeTokens = {
  primary: '#C8102E',
  secondary: '#D4AF37',
  surfaceGlow: 'rgba(200, 16, 46, 0.22)',
  label: 'MCU Nexus Crimson & Gold',
};

export interface NexusContextValue {
  route: string;
  navigate: (to: string) => void;
  colorMode: 'dark' | 'light';
  themePreference: ThemePreference;
  setThemePreference: (pref: ThemePreference) => void;
  toggleColorMode: () => void;
  lowPerfMode: boolean;
  setLowPerfMode: (enabled: boolean) => void;
  cinematicEffectsEnabled: boolean;
  setCinematicEffectsEnabled: (enabled: boolean) => void;
  activeTheme: ActiveThemeTokens;
  setActiveTheme: (theme: ActiveThemeTokens | null) => void;
  spoilerMode: SpoilerMode;
  setSpoilerMode: (mode: SpoilerMode) => void;
  viewingBoundarySlug: string | null;
  setViewingBoundarySlug: (slug: string | null) => void;
  spoilerProtection: boolean;
  setSpoilerProtection: (enabled: boolean) => void;
  isProductionSpoiled: (prod: Production) => boolean;
  isSlugSpoiled: (slug: string) => boolean;
  watchedIds: string[];
  toggleWatched: (id: string) => void;
  watchedEpisodes: Record<string, string[]>;
  toggleWatchedEpisode: (prodId: string, episodeKey: string) => void;
  markAllEpisodesWatched: (prodId: string, episodeKeys: string[]) => void;
  watchlistIds: string[];
  toggleWatchlist: (id: string) => void;
  favoriteIds: string[];
  toggleFavorite: (id: string) => void;
  customRankings: string[];
  setCustomRankings: (ids: string[]) => void;
  customWatchlists: CustomWatchlist[];
  addCustomWatchlist: (name: string) => void;
  toggleProductionInCustomWatchlist: (listId: string, prodId: string) => void;
  recentSearches: string[];
  addRecentSearch: (q: string) => void;
  recentlyViewedSlugs: string[];
  recordViewedSlug: (slug: string) => void;
  weeklyHoursGoal: number;
  setWeeklyHoursGoal: (hours: number) => void;
  lastActivityRoute: string | null;
  storageBackend: 'IndexedDB' | 'Fallback';
  exportLibraryJson: () => string;
  importLibraryJson: (raw: string) => { ok: true } | { ok: false; error: string };
  clearUserLibrary: () => Promise<void>;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
}

const NexusContext = createContext<NexusContextValue | null>(null);

const DEFAULT_RANKING_IDS = PRODUCTIONS.filter((p) => p.type === 'movie')
  .slice(0, 12)
  .map((p) => p.id);

export function NexusProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<string>(() => {
    return window.location.pathname + window.location.search;
  });

  const [library, setLibrary] = useState<NexusUserLibraryState>(() =>
    createDefaultLibraryState(DEFAULT_RANKING_IDS)
  );
  const [hydrated, setHydrated] = useState(false);
  const [storageBackend, setStorageBackend] = useState<'IndexedDB' | 'Fallback'>('IndexedDB');
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: light)').matches
      ? false
      : true
  );
  const [activeTheme, setActiveThemeState] = useState<ActiveThemeTokens>(DEFAULT_NEXUS_THEME);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Hydrate from IndexedDB on mount (local-first without registration)
  useEffect(() => {
    let cancelled = false;
    const initial = createDefaultLibraryState(DEFAULT_RANKING_IDS);
    loadLibraryFromIndexedDB(initial).then(({ state, backend }) => {
      if (cancelled) return;
      setLibrary(state);
      setStorageBackend(backend);
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist to IndexedDB whenever library changes after hydration
  useEffect(() => {
    if (!hydrated) return;
    void saveLibraryToIndexedDB(library);
  }, [library, hydrated]);

  // System color-scheme listener
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemDark(mq.matches);
    const listener = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  const colorMode: 'dark' | 'light' = useMemo(() => {
    if (library.themePreference === 'system') return systemDark ? 'dark' : 'light';
    return library.themePreference;
  }, [library.themePreference, systemDark]);

  // Sync dark/light + low-perf-mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (colorMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    if (library.lowPerfMode) {
      root.classList.add('low-perf-mode');
    } else {
      root.classList.remove('low-perf-mode');
    }
  }, [colorMode, library.lowPerfMode]);

  // Sync dynamic movie/series/character CSS tokens
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--accent-primary', activeTheme.primary);
    root.style.setProperty('--accent-secondary', activeTheme.secondary);
    root.style.setProperty('--accent-glow', activeTheme.surfaceGlow);
    root.style.setProperty('--accent-border', hexToRgba(activeTheme.primary, 0.42));
    root.style.setProperty('--accent-timeline', hexToRgba(activeTheme.secondary, 0.56));
    root.style.setProperty('--accent-highlight', hexToRgba(activeTheme.primary, 0.16));
  }, [activeTheme]);

  // Browser history popstate + global Ctrl/Cmd+K shortcut
  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname + window.location.search);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const navigate = useCallback((to: string) => {
    const current = window.location.pathname + window.location.search;
    if (current !== to) {
      window.history.pushState({}, '', to);
      setRoute(to);
    }
    setLibrary((prev) => ({ ...prev, lastActivityRoute: to }));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const setThemePreference = useCallback((themePreference: ThemePreference) => {
    setLibrary((prev) => ({ ...prev, themePreference }));
  }, []);

  const toggleColorMode = useCallback(() => {
    setLibrary((prev) => {
      const currentEffective =
        prev.themePreference === 'system' ? (systemDark ? 'dark' : 'light') : prev.themePreference;
      return { ...prev, themePreference: currentEffective === 'dark' ? 'light' : 'dark' };
    });
  }, [systemDark]);

  const setLowPerfMode = useCallback((lowPerfMode: boolean) => {
    setLibrary((prev) => ({ ...prev, lowPerfMode }));
  }, []);

  const setCinematicEffectsEnabled = useCallback((cinematicEffectsEnabled: boolean) => {
    setLibrary((prev) => ({ ...prev, cinematicEffectsEnabled }));
  }, []);

  const setActiveTheme = useCallback((theme: ActiveThemeTokens | null) => {
    setActiveThemeState(theme ?? DEFAULT_NEXUS_THEME);
  }, []);

  const setSpoilerMode = useCallback((spoilerMode: SpoilerMode) => {
    setLibrary((prev) => ({ ...prev, spoilerMode }));
  }, []);

  const setViewingBoundarySlug = useCallback((viewingBoundarySlug: string | null) => {
    setLibrary((prev) => ({ ...prev, viewingBoundarySlug }));
  }, []);

  const setSpoilerProtection = useCallback((enabled: boolean) => {
    setLibrary((prev) => ({
      ...prev,
      spoilerMode: enabled ? 'spoiler-free' : 'all-spoilers',
    }));
  }, []);

  const prodBySlug = useMemo(() => new Map(PRODUCTIONS.map((p) => [p.slug, p])), []);

  const isProductionSpoiled = useCallback(
    (prod: Production) =>
      isProductionSpoiledByPolicy(prod, {
        mode: library.spoilerMode,
        watchedIds: library.watchedIds,
        boundarySlug: library.viewingBoundarySlug,
        productions: PRODUCTIONS,
      }),
    [library.spoilerMode, library.watchedIds, library.viewingBoundarySlug]
  );

  const isSlugSpoiled = useCallback(
    (slug: string) => {
      const prod = prodBySlug.get(slug);
      if (!prod) return library.spoilerMode === 'spoiler-free';
      return isProductionSpoiled(prod);
    },
    [prodBySlug, library.spoilerMode, isProductionSpoiled]
  );

  const toggleWatched = useCallback((id: string) => {
    setLibrary((prev) => ({
      ...prev,
      watchedIds: prev.watchedIds.includes(id)
        ? prev.watchedIds.filter((x) => x !== id)
        : [...prev.watchedIds, id],
    }));
  }, []);

  const toggleWatchedEpisode = useCallback((prodId: string, episodeKey: string) => {
    setLibrary((prev) => {
      const current = prev.watchedEpisodes[prodId] ?? [];
      const nextList = current.includes(episodeKey)
        ? current.filter((x) => x !== episodeKey)
        : [...current, episodeKey];
      return {
        ...prev,
        watchedEpisodes: {
          ...prev.watchedEpisodes,
          [prodId]: nextList,
        },
      };
    });
  }, []);

  const markAllEpisodesWatched = useCallback((prodId: string, episodeKeys: string[]) => {
    setLibrary((prev) => ({
      ...prev,
      watchedEpisodes: {
        ...prev.watchedEpisodes,
        [prodId]: episodeKeys,
      },
      watchedIds:
        episodeKeys.length > 0 && !prev.watchedIds.includes(prodId)
          ? [...prev.watchedIds, prodId]
          : prev.watchedIds,
    }));
  }, []);

  const toggleWatchlist = useCallback((id: string) => {
    setLibrary((prev) => ({
      ...prev,
      watchlistIds: prev.watchlistIds.includes(id)
        ? prev.watchlistIds.filter((x) => x !== id)
        : [...prev.watchlistIds, id],
    }));
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setLibrary((prev) => ({
      ...prev,
      favoriteIds: prev.favoriteIds.includes(id)
        ? prev.favoriteIds.filter((x) => x !== id)
        : [...prev.favoriteIds, id],
    }));
  }, []);

  const setCustomRankings = useCallback((customRankings: string[]) => {
    setLibrary((prev) => ({ ...prev, customRankings }));
  }, []);

  const addCustomWatchlist = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setLibrary((prev) => ({
      ...prev,
      customWatchlists: [
        ...prev.customWatchlists,
        { id: `list-${Date.now()}`, name: trimmed, productionIds: [] },
      ],
    }));
  }, []);

  const toggleProductionInCustomWatchlist = useCallback((listId: string, prodId: string) => {
    setLibrary((prev) => ({
      ...prev,
      customWatchlists: prev.customWatchlists.map((list) => {
        if (list.id !== listId) return list;
        const exists = list.productionIds.includes(prodId);
        return {
          ...list,
          productionIds: exists
            ? list.productionIds.filter((x) => x !== prodId)
            : [...list.productionIds, prodId],
        };
      }),
    }));
  }, []);

  const addRecentSearch = useCallback((q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setLibrary((prev) => ({
      ...prev,
      recentSearches: [
        clean,
        ...prev.recentSearches.filter((item) => item.toLowerCase() !== clean.toLowerCase()),
      ].slice(0, 6),
    }));
  }, []);

  const recordViewedSlug = useCallback((slug: string) => {
    setLibrary((prev) => ({
      ...prev,
      recentlyViewedSlugs: [
        slug,
        ...prev.recentlyViewedSlugs.filter((s) => s !== slug),
      ].slice(0, 8),
    }));
  }, []);

  const setWeeklyHoursGoal = useCallback((weeklyHoursGoal: number) => {
    setLibrary((prev) => ({
      ...prev,
      weeklyHoursGoal: Math.max(1, Math.min(60, Math.round(weeklyHoursGoal))),
    }));
  }, []);

  const exportLibraryJson = useCallback(() => {
    return JSON.stringify(library, null, 2);
  }, [library]);

  const importLibraryJson = useCallback((raw: string): { ok: true } | { ok: false; error: string } => {
    const result = parseImportedUserLibrary(raw, createDefaultLibraryState(DEFAULT_RANKING_IDS));
    if (result.ok === false) return { ok: false, error: result.error };
    setLibrary(result.data);
    return { ok: true };
  }, []);

  const clearUserLibrary = useCallback(async () => {
    await clearLibraryIndexedDB();
    const fresh: NexusUserLibraryState = {
      schemaVersion: 2,
      themePreference: 'system',
      lowPerfMode: false,
      cinematicEffectsEnabled: true,
      spoilerMode: 'spoiler-free',
      viewingBoundarySlug: null,
      watchedIds: [],
      watchedEpisodes: {},
      watchlistIds: [],
      favoriteIds: [],
      customRankings: DEFAULT_RANKING_IDS,
      customWatchlists: [],
      recentSearches: [],
      recentlyViewedSlugs: [],
      weeklyHoursGoal: 4,
      lastActivityRoute: null,
      lastUpdatedAt: new Date().toISOString(),
    };
    setLibrary(fresh);
    await saveLibraryToIndexedDB(fresh);
  }, []);

  const value = useMemo<NexusContextValue>(
    () => ({
      route,
      navigate,
      colorMode,
      themePreference: library.themePreference,
      setThemePreference,
      toggleColorMode,
      lowPerfMode: library.lowPerfMode,
      setLowPerfMode,
      cinematicEffectsEnabled: library.cinematicEffectsEnabled,
      setCinematicEffectsEnabled,
      activeTheme,
      setActiveTheme,
      spoilerMode: library.spoilerMode,
      setSpoilerMode,
      viewingBoundarySlug: library.viewingBoundarySlug,
      setViewingBoundarySlug,
      spoilerProtection: library.spoilerMode !== 'all-spoilers',
      setSpoilerProtection,
      isProductionSpoiled,
      isSlugSpoiled,
      watchedIds: library.watchedIds,
      toggleWatched,
      watchedEpisodes: library.watchedEpisodes,
      toggleWatchedEpisode,
      markAllEpisodesWatched,
      watchlistIds: library.watchlistIds,
      toggleWatchlist,
      favoriteIds: library.favoriteIds,
      toggleFavorite,
      customRankings: library.customRankings,
      setCustomRankings,
      customWatchlists: library.customWatchlists,
      addCustomWatchlist,
      toggleProductionInCustomWatchlist,
      recentSearches: library.recentSearches,
      addRecentSearch,
      recentlyViewedSlugs: library.recentlyViewedSlugs,
      recordViewedSlug,
      weeklyHoursGoal: library.weeklyHoursGoal,
      setWeeklyHoursGoal,
      lastActivityRoute: library.lastActivityRoute,
      storageBackend,
      exportLibraryJson,
      importLibraryJson,
      clearUserLibrary,
      isSearchOpen,
      setIsSearchOpen,
    }),
    [
      route,
      navigate,
      colorMode,
      library,
      setThemePreference,
      toggleColorMode,
      setLowPerfMode,
      setCinematicEffectsEnabled,
      activeTheme,
      setActiveTheme,
      setSpoilerMode,
      setViewingBoundarySlug,
      setSpoilerProtection,
      isProductionSpoiled,
      isSlugSpoiled,
      toggleWatched,
      toggleWatchedEpisode,
      markAllEpisodesWatched,
      toggleWatchlist,
      toggleFavorite,
      setCustomRankings,
      addCustomWatchlist,
      toggleProductionInCustomWatchlist,
      addRecentSearch,
      recordViewedSlug,
      setWeeklyHoursGoal,
      storageBackend,
      exportLibraryJson,
      importLibraryJson,
      clearUserLibrary,
      isSearchOpen,
      setIsSearchOpen,
    ]
  );

  return <NexusContext.Provider value={value}>{children}</NexusContext.Provider>;
}

export function useNexus(): NexusContextValue {
  const ctx = useContext(NexusContext);
  if (!ctx) throw new Error('useNexus must be used within NexusProvider');
  return ctx;
}
