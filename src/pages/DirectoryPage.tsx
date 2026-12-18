import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Filter,
  GitCommitHorizontal,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
} from 'lucide-react';
import { CHARACTERS, PRODUCTIONS } from '../data/index';
import { useNexus } from '../context/NexusContext';
import { PosterArtwork } from '../components/PosterArtwork';
import {
  DEFAULT_DIRECTORY_FILTERS,
  filterAndSortProductions,
  formatRuntime,
  type DirectoryFilters,
} from '../utils/mcuLogic';
import type { ProductionType } from '../types/mcu';

type ViewMode = 'grid' | 'list' | 'timeline';

export function DirectoryPage() {
  const { route, navigate, watchedIds, toggleWatched } = useNexus();
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [showFilters, setShowFilters] = useState(true);

  const [filters, setFilters] = useState<DirectoryFilters>(DEFAULT_DIRECTORY_FILTERS);

  // Sync URL query params on route change
  useEffect(() => {
    const idx = route.indexOf('?');
    const searchStr = idx >= 0 ? route.slice(idx) : '';
    const params = new URLSearchParams(searchStr);
    setFilters({
      ...DEFAULT_DIRECTORY_FILTERS,
      type: (params.get('type') as DirectoryFilters['type']) || 'all',
      phase: params.get('phase') || 'all',
      saga: params.get('saga') || 'all',
      sort: (params.get('sort') as DirectoryFilters['sort']) || 'release-asc',
      universe: params.get('universe') || 'all',
      character: params.get('character') || 'all',
      genre: params.get('genre') || 'all',
      year: params.get('year') || 'all',
      watched: (params.get('watched') as DirectoryFilters['watched']) || 'all',
      releaseStatus:
        (params.get('status') as DirectoryFilters['releaseStatus']) || 'all',
      search: params.get('q') || '',
    });
  }, [route]);

  const filterOptions = useMemo(() => {
    const years = Array.from(
      new Set(PRODUCTIONS.map((p) => p.releaseYear).filter((y): y is number => Boolean(y)))
    ).sort((a, b) => b - a);
    const phases = Array.from(new Set(PRODUCTIONS.map((p) => p.phase)));
    const sagas = Array.from(new Set(PRODUCTIONS.map((p) => p.saga)));
    const universes = Array.from(new Set(PRODUCTIONS.map((p) => p.universeId)));
    const genres = Array.from(new Set(PRODUCTIONS.flatMap((p) => p.genres))).sort();
    return { years, phases, sagas, universes, genres };
  }, []);

  const results = useMemo(() => {
    const effectiveFilters =
      viewMode === 'timeline'
        ? { ...filters, sort: 'chrono-asc' as const }
        : filters;
    return filterAndSortProductions(PRODUCTIONS, effectiveFilters, watchedIds);
  }, [filters, watchedIds, viewMode]);

  const updateFilter = <K extends keyof DirectoryFilters>(
    key: K,
    val: DirectoryFilters[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: val }));
  };

  const resetFilters = () => {
    setFilters(DEFAULT_DIRECTORY_FILTERS);
    navigate('/directory');
  };

  return (
    <div className="mx-auto max-w-[1420px] px-4 sm:px-6 pt-24 pb-16 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-200 dark:border-white/10 pb-6">
        <div>
          <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
            Master Archive · {results.length} of {PRODUCTIONS.length} Entries
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-5xl text-zinc-950 dark:text-white mt-1">
            Movies & Series Directory
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 max-w-2xl">
            Filter every official Marvel Studios film, Disney+ series, Special Presentation, One-Shot,
            Marvel Television entry, and legacy multiverse film.
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold liquid-glass"
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{showFilters ? 'Hide Filters' : 'Filters'}</span>
          </button>

          <div className="liquid-glass rounded-xl p-1 flex items-center gap-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid View"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                viewMode === 'grid'
                  ? 'text-white'
                  : 'text-zinc-600 dark:text-zinc-300'
              }`}
              style={viewMode === 'grid' ? { backgroundColor: 'var(--accent-primary)' } : undefined}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List View"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                viewMode === 'list'
                  ? 'text-white'
                  : 'text-zinc-600 dark:text-zinc-300'
              }`}
              style={viewMode === 'list' ? { backgroundColor: 'var(--accent-primary)' } : undefined}
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">List</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('timeline')}
              aria-label="Chronological Timeline View"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                viewMode === 'timeline'
                  ? 'text-white'
                  : 'text-zinc-600 dark:text-zinc-300'
              }`}
              style={viewMode === 'timeline' ? { backgroundColor: 'var(--accent-primary)' } : undefined}
            >
              <GitCommitHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Chronological</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="liquid-glass rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                placeholder="Search title, actor, or character..."
                className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white placeholder:text-zinc-500"
              />
            </div>

            {/* Sort Order */}
            <select
              aria-label="Sort Order"
              value={filters.sort}
              onChange={(e) => updateFilter('sort', e.target.value as DirectoryFilters['sort'])}
              className="px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
            >
              <option value="release-asc">Release Order (Oldest First)</option>
              <option value="release-desc">Release Order (Newest First)</option>
              <option value="chrono-asc">Chronological Order (In-Universe)</option>
              <option value="chrono-desc">Chronological (Latest Era First)</option>
              <option value="title-asc">Alphabetical (A–Z)</option>
            </select>

            {/* Format / Type */}
            <select
              aria-label="Format"
              value={filters.type}
              onChange={(e) => updateFilter('type', e.target.value as 'all' | ProductionType)}
              className="px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
            >
              <option value="all">All Formats</option>
              <option value="movie">Movies</option>
              <option value="series">Disney+ / TV Series</option>
              <option value="special">Special Presentations</option>
              <option value="oneshot">Marvel One-Shots</option>
              <option value="animated">Animated Series</option>
              <option value="legacy">Legacy Multiverse Films</option>
            </select>

            {/* Phase */}
            <select
              aria-label="MCU Phase"
              value={filters.phase}
              onChange={(e) => updateFilter('phase', e.target.value)}
              className="px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
            >
              <option value="all">All Phases</option>
              {filterOptions.phases.map((ph) => (
                <option key={ph} value={ph}>
                  {ph}
                </option>
              ))}
            </select>

            {/* Saga */}
            <select
              aria-label="MCU Saga"
              value={filters.saga}
              onChange={(e) => updateFilter('saga', e.target.value)}
              className="px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
            >
              <option value="all">All Sagas</option>
              {filterOptions.sagas.map((sg) => (
                <option key={sg} value={sg}>
                  {sg}
                </option>
              ))}
            </select>

            {/* Year */}
            <select
              aria-label="Release Year"
              value={filters.year}
              onChange={(e) => updateFilter('year', e.target.value)}
              className="px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
            >
              <option value="all">All Release Years</option>
              {filterOptions.years.map((yr) => (
                <option key={yr} value={String(yr)}>
                  {yr}
                </option>
              ))}
            </select>

            {/* Universe */}
            <select
              aria-label="Universe"
              value={filters.universe}
              onChange={(e) => updateFilter('universe', e.target.value)}
              className="px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
            >
              <option value="all">All Universes</option>
              {filterOptions.universes.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>

            {/* Character */}
            <select
              aria-label="Character"
              value={filters.character}
              onChange={(e) => updateFilter('character', e.target.value)}
              className="px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
            >
              <option value="all">All Characters</option>
              {CHARACTERS.map((ch) => (
                <option key={ch.slug} value={ch.slug}>
                  {ch.name}
                </option>
              ))}
            </select>

            {/* Genre */}
            <select
              aria-label="Genre"
              value={filters.genre}
              onChange={(e) => updateFilter('genre', e.target.value)}
              className="px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
            >
              <option value="all">All Genres</option>
              {filterOptions.genres.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>

            {/* Watched Filter */}
            <select
              aria-label="Watch Progress"
              value={filters.watched}
              onChange={(e) =>
                updateFilter('watched', e.target.value as DirectoryFilters['watched'])
              }
              className="px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
            >
              <option value="all">Watched & Unwatched</option>
              <option value="watched">Watched Only</option>
              <option value="unwatched">Unwatched Only</option>
            </select>

            {/* Released / Upcoming */}
            <select
              aria-label="Release Status"
              value={filters.releaseStatus}
              onChange={(e) =>
                updateFilter(
                  'releaseStatus',
                  e.target.value as DirectoryFilters['releaseStatus']
                )
              }
              className="px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
            >
              <option value="all">All Statuses</option>
              <option value="released">Released Only</option>
              <option value="upcoming">Upcoming / Announced</option>
            </select>

            {/* Reset */}
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-zinc-300 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10 text-zinc-800 dark:text-zinc-200"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {results.length === 0 ? (
        <div className="liquid-glass rounded-3xl p-12 text-center space-y-4">
          <p className="font-display font-semibold text-xl text-zinc-950 dark:text-white">
            No productions match your current filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            Reset Directory Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
          {results.map((prod) => {
            const isWatched = watchedIds.includes(prod.id);
            return (
              <div key={prod.id} className="group flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`/productions/${prod.slug}`)}
                  className="text-left focus:outline-none"
                >
                  <PosterArtwork production={prod} />
                </button>
                <div className="flex items-center justify-between px-1 text-[11px] font-mono-data text-zinc-500">
                  <span>{prod.canonStatus === 'Official MCU Canon' ? 'MCU Canon' : prod.canonStatus}</span>
                  <button
                    type="button"
                    onClick={() => toggleWatched(prod.id)}
                    className={`inline-flex items-center gap-1 font-semibold transition-colors ${
                      isWatched
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    <span>{isWatched ? 'Watched' : 'Mark'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : viewMode === 'list' ? (
        <div className="space-y-3">
          {results.map((prod) => {
            const isWatched = watchedIds.includes(prod.id);
            return (
              <div
                key={prod.id}
                className="liquid-glass liquid-glass-interactive rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/productions/${prod.slug}`)}
                  className="text-left flex items-start gap-4 min-w-0 flex-1"
                >
                  <span
                    className="w-3 h-12 rounded-full shrink-0 mt-1"
                    style={{ backgroundColor: prod.theme.primary }}
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono-data text-zinc-500">
                      {prod.phase} · {prod.releaseDate} · {prod.canonStatus}
                    </div>
                    <h3 className="font-display font-bold text-lg text-zinc-950 dark:text-white mt-0.5">
                      {prod.title}
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 line-clamp-2 max-w-3xl">
                      {prod.synopsis}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-mono-data text-zinc-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {formatRuntime(prod.runtimeMinutes)}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleWatched(prod.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      isWatched
                        ? 'bg-emerald-600 text-white border-transparent'
                        : 'border-zinc-300 dark:border-white/15 text-zinc-700 dark:text-zinc-200'
                    }`}
                  >
                    {isWatched ? 'Watched' : 'Mark Watched'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Chronological Timeline View */
        <div className="relative pl-6 sm:pl-10 space-y-6 before:content-[''] before:absolute before:left-2.5 sm:before:left-4 before:top-2 before:bottom-2 before:w-px before:bg-zinc-300 dark:before:bg-white/15">
          {results.map((prod, idx) => (
            <div key={prod.id} className="relative">
              <span
                className="absolute -left-[22px] sm:-left-[30px] top-5 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-black"
                style={{ backgroundColor: prod.theme.primary }}
              />
              <button
                type="button"
                onClick={() => navigate(`/productions/${prod.slug}`)}
                className="w-full liquid-glass liquid-glass-interactive rounded-2xl p-5 text-left"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-data text-zinc-500">
                  <span>
                    Chrono #{prod.chronologicalOrder ?? idx + 1} · {prod.chronologicalPeriod}
                  </span>
                  <span>
                    {prod.dateConfidence} · {prod.universeId}
                  </span>
                </div>
                <h3 className="font-display font-bold text-xl text-zinc-950 dark:text-white mt-1">
                  {prod.title}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">{prod.synopsis}</p>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
