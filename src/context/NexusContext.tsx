import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTIONS } from '../data/index';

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

export interface CustomWatchlist {
  id: string;
  name: string;
  productionIds: string[];
}

export interface NexusContextValue {
  route: string;
  navigate: (to: string) => void;
  colorMode: 'dark' | 'light';
  toggleColorMode: () => void;
  activeTheme: ActiveThemeTokens;
  setActiveTheme: (theme: ActiveThemeTokens | null) => void;
  spoilerProtection: boolean;
  setSpoilerProtection: (enabled: boolean) => void;
  watchedIds: string[];
  toggleWatched: (id: string) => void;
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
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
}

const NexusContext = createContext<NexusContextValue | null>(null);

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key: string, val: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage quota failures
  }
}

export function NexusProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<string>(() => {
    return window.location.pathname + window.location.search;
  });

  const [colorMode, setColorMode] = useState<'dark' | 'light'>(() => {
    const saved = readJsonStorage<'dark' | 'light'>('mcu-nexus-color-mode', 'dark');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [activeTheme, setActiveThemeState] = useState<ActiveThemeTokens>(DEFAULT_NEXUS_THEME);
  const [spoilerProtection, setSpoilerProtectionState] = useState<boolean>(() =>
    readJsonStorage<boolean>('mcu-nexus-spoiler-guard', true)
  );
  const [watchedIds, setWatchedIds] = useState<string[]>(() =>
    readJsonStorage<string[]>('mcu-nexus-watched', ['prod-iron-man', 'prod-the-avengers'])
  );
  const [watchlistIds, setWatchlistIds] = useState<string[]>(() =>
    readJsonStorage<string[]>('mcu-nexus-watchlist', ['prod-thunderbolts', 'prod-fantastic-four'])
  );
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readJsonStorage<string[]>('mcu-nexus-favorites', ['prod-endgame', 'prod-infinity-war'])
  );
  const [customRankings, setCustomRankingsState] = useState<string[]>(() =>
    readJsonStorage<string[]>(
      'mcu-nexus-rankings',
      PRODUCTIONS.filter((p) => p.type === 'movie').slice(0, 12).map((p) => p.id)
    )
  );
  const [customWatchlists, setCustomWatchlists] = useState<CustomWatchlist[]>(() =>
    readJsonStorage<CustomWatchlist[]>('mcu-nexus-custom-lists', [
      {
        id: 'list-essential-rewatch',
        name: 'Weekend Endgame Rewatch',
        productionIds: ['prod-cap-winter-soldier', 'prod-infinity-war', 'prod-endgame'],
      },
    ])
  );
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    readJsonStorage<string[]>('mcu-nexus-recent-searches', ['Infinity Stones', 'Loki', 'Earth-828'])
  );
  const [recentlyViewedSlugs, setRecentlyViewedSlugs] = useState<string[]>(() =>
    readJsonStorage<string[]>('mcu-nexus-recently-viewed', ['iron-man', 'avengers-endgame', 'the-fantastic-four-first-steps'])
  );
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Sync dark/light class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (colorMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    writeJsonStorage('mcu-nexus-color-mode', colorMode);
  }, [colorMode]);

  // Sync dynamic movie/series/character CSS variables
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--accent-primary', activeTheme.primary);
    root.style.setProperty('--accent-secondary', activeTheme.secondary);
    root.style.setProperty('--accent-glow', activeTheme.surfaceGlow);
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
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const toggleColorMode = useCallback(() => {
    setColorMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setActiveTheme = useCallback((theme: ActiveThemeTokens | null) => {
    setActiveThemeState(theme ?? DEFAULT_NEXUS_THEME);
  }, []);

  const setSpoilerProtection = useCallback((enabled: boolean) => {
    setSpoilerProtectionState(enabled);
    writeJsonStorage('mcu-nexus-spoiler-guard', enabled);
  }, []);

  const toggleWatched = useCallback((id: string) => {
    setWatchedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      writeJsonStorage('mcu-nexus-watched', next);
      return next;
    });
  }, []);

  const toggleWatchlist = useCallback((id: string) => {
    setWatchlistIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      writeJsonStorage('mcu-nexus-watchlist', next);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      writeJsonStorage('mcu-nexus-favorites', next);
      return next;
    });
  }, []);

  const setCustomRankings = useCallback((ids: string[]) => {
    setCustomRankingsState(ids);
    writeJsonStorage('mcu-nexus-rankings', ids);
  }, []);

  const addCustomWatchlist = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setCustomWatchlists((prev) => {
      const next = [
        ...prev,
        { id: `list-${Date.now()}`, name: trimmed, productionIds: [] },
      ];
      writeJsonStorage('mcu-nexus-custom-lists', next);
      return next;
    });
  }, []);

  const toggleProductionInCustomWatchlist = useCallback((listId: string, prodId: string) => {
    setCustomWatchlists((prev) => {
      const next = prev.map((list) => {
        if (list.id !== listId) return list;
        const exists = list.productionIds.includes(prodId);
        return {
          ...list,
          productionIds: exists
            ? list.productionIds.filter((x) => x !== prodId)
            : [...list.productionIds, prodId],
        };
      });
      writeJsonStorage('mcu-nexus-custom-lists', next);
      return next;
    });
  }, []);

  const addRecentSearch = useCallback((q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
      writeJsonStorage('mcu-nexus-recent-searches', next);
      return next;
    });
  }, []);

  const recordViewedSlug = useCallback((slug: string) => {
    setRecentlyViewedSlugs((prev) => {
      const next = [slug, ...prev.filter((s) => s !== slug)].slice(0, 8);
      writeJsonStorage('mcu-nexus-recently-viewed', next);
      return next;
    });
  }, []);

  const value = useMemo<NexusContextValue>(
    () => ({
      route,
      navigate,
      colorMode,
      toggleColorMode,
      activeTheme,
      setActiveTheme,
      spoilerProtection,
      setSpoilerProtection,
      watchedIds,
      toggleWatched,
      watchlistIds,
      toggleWatchlist,
      favoriteIds,
      toggleFavorite,
      customRankings,
      setCustomRankings,
      customWatchlists,
      addCustomWatchlist,
      toggleProductionInCustomWatchlist,
      recentSearches,
      addRecentSearch,
      recentlyViewedSlugs,
      recordViewedSlug,
      isSearchOpen,
      setIsSearchOpen,
    }),
    [
      route,
      navigate,
      colorMode,
      toggleColorMode,
      activeTheme,
      setActiveTheme,
      spoilerProtection,
      setSpoilerProtection,
      watchedIds,
      toggleWatched,
      watchlistIds,
      toggleWatchlist,
      favoriteIds,
      toggleFavorite,
      customRankings,
      setCustomRankings,
      customWatchlists,
      addCustomWatchlist,
      toggleProductionInCustomWatchlist,
      recentSearches,
      addRecentSearch,
      recentlyViewedSlugs,
      recordViewedSlug,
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
