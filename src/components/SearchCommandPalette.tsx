import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Clock, Search, Sparkles, X } from 'lucide-react';
import {
  ARTIFACTS,
  CHARACTERS,
  LOCATIONS_ORGS,
  MULTIVERSE_NODES,
  PRODUCTIONS,
  TIMELINE_EVENTS,
  UPCOMING_PROJECTS,
} from '../data/index';
import { useNexus } from '../context/NexusContext';
import { searchEncyclopedia, type SearchResultItem } from '../utils/mcuLogic';

const CATEGORIES: Array<SearchResultItem['category'] | 'All'> = [
  'All',
  'Production',
  'Character',
  'Event',
  'Artifact',
  'Location',
  'Multiverse',
  'Upcoming',
];

const QUICK_PROMPTS = [
  'movies before Infinity War',
  'God of Mischief',
  'Infinity Stones',
  'Earth-828',
  'Tony Stark',
  'WandaVision',
];

export function SearchCommandPalette() {
  const {
    isSearchOpen,
    setIsSearchOpen,
    navigate,
    recentSearches,
    addRecentSearch,
    isSlugSpoiled,
  } = useNexus();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SearchResultItem['category'] | 'All'>('All');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isSearchOpen, setIsSearchOpen]);

  const dataset = useMemo(
    () => ({
      productions: PRODUCTIONS,
      characters: CHARACTERS,
      events: TIMELINE_EVENTS,
      multiverseNodes: MULTIVERSE_NODES,
      artifacts: ARTIFACTS,
      locations: LOCATIONS_ORGS,
      upcoming: UPCOMING_PROJECTS,
    }),
    []
  );

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchEncyclopedia(query, dataset, category).slice(0, 14);
  }, [query, dataset, category]);

  if (!isSearchOpen) return null;

  const handleSelect = (item: SearchResultItem) => {
    addRecentSearch(query.trim() || item.title);
    setIsSearchOpen(false);
    setQuery('');
    navigate(item.route);
  };

  const handleAskNexusAi = () => {
    const clean = query.trim();
    if (clean) addRecentSearch(clean);
    setIsSearchOpen(false);
    navigate(`/nexus-ai${clean ? `?q=${encodeURIComponent(clean)}` : ''}`);
    setQuery('');
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/65 backdrop-blur-md"
      onClick={() => setIsSearchOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Universal Encyclopedia Search"
    >
      <div
        className="w-full max-w-2xl liquid-glass rounded-3xl overflow-hidden bg-white/90 dark:bg-zinc-950/90"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Input Row */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-zinc-200/80 dark:border-white/10">
          <Search className="w-5 h-5 text-zinc-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies, aliases ('God of Mischief'), typos ('Thanso'), or 'movies before Infinity War'..."
            className="w-full bg-transparent text-sm sm:text-base text-zinc-950 dark:text-white placeholder:text-zinc-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            aria-label="Close Search"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-500 hover:text-zinc-950 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filter Strip */}
        <div className="flex items-center gap-1.5 px-5 py-2.5 overflow-x-auto no-scrollbar border-b border-zinc-200/60 dark:border-white/10">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                category === cat
                  ? 'text-white'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              style={category === cat ? { backgroundColor: 'var(--accent-primary)' } : undefined}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="max-h-[60vh] overflow-y-auto p-3 sm:p-4 space-y-3">
          {!query.trim() ? (
            <div className="space-y-4 p-2">
              {recentSearches.length > 0 && (
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Recent Searches</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setQuery(item)}
                        className="px-3 py-1.5 rounded-xl text-xs font-medium bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 text-zinc-800 dark:text-zinc-200 transition-colors"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                  Try Alias, Typo, or Natural-Language Queries
                </div>
                <div className="flex flex-wrap gap-2">
                  {QUICK_PROMPTS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setQuery(item)}
                      className="px-3 py-1.5 rounded-xl text-xs font-medium border border-zinc-200 dark:border-white/10 hover:border-zinc-400 dark:hover:border-white/30 text-zinc-700 dark:text-zinc-300 transition-colors"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                  Encyclopedia Sections
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'Nexus Explorer (2D Graph)', to: '/explorer' },
                    { label: 'MCU Mysteries', to: '/mysteries' },
                    { label: 'Post-Credit Scenes', to: '/post-credits' },
                    { label: 'Comics vs. MCU', to: '/comics-vs-mcu' },
                    { label: 'My Library & Spoilers', to: '/library' },
                  ].map((dest) => (
                    <button
                      key={dest.to}
                      type="button"
                      onClick={() => {
                        setIsSearchOpen(false);
                        navigate(dest.to);
                      }}
                      className="px-3 py-1.5 rounded-xl text-xs font-medium bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 text-zinc-800 dark:text-zinc-200 transition-colors"
                    >
                      {dest.label} →
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-1">
              {results.map((item) => {
                const spoiled =
                  (item.category === 'Production' || item.category === 'Upcoming') &&
                  isSlugSpoiled(item.slug);
                return (
                  <button
                    key={`${item.category}-${item.slug}`}
                    type="button"
                    onClick={() => handleSelect(item)}
                    className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left hover:bg-black/5 dark:hover:bg-white/10 transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.accentColor }}
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-zinc-950 dark:text-white truncate">
                          {item.title}
                        </div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                          {item.category} · {spoiled ? 'Spoiler-guarded entry' : item.subtitle}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="py-8 text-center space-y-3">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                No direct encyclopedia matches for “{query}”.
              </p>
              <button
                type="button"
                onClick={handleAskNexusAi}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ask NEXUS AI with Deep Thinking</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer Action */}
        <div className="px-5 py-3 border-t border-zinc-200/80 dark:border-white/10 flex items-center justify-between text-xs text-zinc-500">
          <span>Supports typo correction, hero aliases & chronological queries</span>
          <button
            type="button"
            onClick={handleAskNexusAi}
            className="inline-flex items-center gap-1.5 font-semibold hover:underline"
            style={{ color: 'var(--accent-primary)' }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Query NEXUS AI</span>
          </button>
        </div>
      </div>
    </div>
  );
}
