import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Columns3,
  GitBranch,
  Rows3,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ARTIFACTS, CHARACTERS, PRODUCTIONS, TIMELINE_EVENTS } from '../data/index';
import { useNexus } from '../context/NexusContext';
import type { TimelineEra } from '../types/mcu';

const ERAS: Array<TimelineEra | 'All'> = [
  'All',
  'Cosmic Genesis',
  'Ancient & Medieval',
  '20th Century',
  'The Infinity Era',
  'The Blip & Recovery',
  'The Multiverse Era',
];

const BRANCH_COLORS: Record<string, string> = {
  'Sacred Timeline': '#EAB308',
  'Time Heist Branch': '#0284C7',
  'Multiverse Fracture': '#10B981',
  'Alternate Reality': '#EC4899',
};

type TimelineViewMode = 'chronological' | 'release' | 'phase' | 'saga' | 'artifact';

export function TimelinePage() {
  const { navigate, isSlugSpoiled } = useNexus();
  const [layout, setLayout] = useState<'vertical' | 'horizontal'>('vertical');
  const [viewMode, setViewMode] = useState<TimelineViewMode>('chronological');
  const [era, setEra] = useState<TimelineEra | 'All'>('All');
  const [universeFilter, setUniverseFilter] = useState<string>('all');
  const [characterFilter, setCharacterFilter] = useState<string>('all');
  const [productionFilter, setProductionFilter] = useState<string>('all');
  const [artifactFilter, setArtifactFilter] = useState<string>('all');
  const [phaseFilter, setPhaseFilter] = useState<string>('all');
  const [sagaFilter, setSagaFilter] = useState<string>('all');
  const [zoom, setZoom] = useState<number>(1);
  const [showReleaseCompare, setShowReleaseCompare] = useState(true);

  const universes = useMemo(
    () => Array.from(new Set(TIMELINE_EVENTS.map((e) => e.universeId))),
    []
  );

  const prodBySlug = useMemo(() => new Map(PRODUCTIONS.map((p) => [p.slug, p])), []);

  const filteredEvents = useMemo(() => {
    const items = [...TIMELINE_EVENTS].filter((e) => {
      if (era !== 'All' && e.era !== era) return false;
      if (universeFilter !== 'all' && e.universeId !== universeFilter) return false;
      if (
        characterFilter !== 'all' &&
        !e.participatingCharacters.includes(characterFilter)
      ) {
        return false;
      }
      if (
        productionFilter !== 'all' &&
        !e.associatedProductions.includes(productionFilter)
      ) {
        return false;
      }
      if (phaseFilter !== 'all') {
        const matchesPhase = e.associatedProductions.some(
          (slug) => prodBySlug.get(slug)?.phase === phaseFilter
        );
        if (!matchesPhase) return false;
      }
      if (sagaFilter !== 'all') {
        const matchesSaga = e.associatedProductions.some(
          (slug) => prodBySlug.get(slug)?.saga === sagaFilter
        );
        if (!matchesSaga) return false;
      }
      if (artifactFilter !== 'all') {
        const art = ARTIFACTS.find((a) => a.slug === artifactFilter);
        if (art) {
          const matchesArt = e.associatedProductions.some((slug) =>
            art.appearances.includes(slug)
          );
          if (!matchesArt) return false;
        }
      }
      return true;
    });

    if (viewMode === 'release') {
      return items.sort((a, b) => {
        const minRelease = (slugs: string[]) => {
          const yrs = slugs
            .map((s) => prodBySlug.get(s)?.releaseYear ?? 9999)
            .filter((n) => n < 9999);
          return yrs.length > 0 ? Math.min(...yrs) : a.sortYear;
        };
        return minRelease(a.associatedProductions) - minRelease(b.associatedProductions);
      });
    }

    return items.sort((a, b) => a.sortYear - b.sortYear);
  }, [
    era,
    universeFilter,
    characterFilter,
    productionFilter,
    phaseFilter,
    sagaFilter,
    artifactFilter,
    viewMode,
    prodBySlug,
  ]);

  const getReleaseSpan = (prodSlugs: string[]) => {
    const years = prodSlugs
      .map((s) => PRODUCTIONS.find((p) => p.slug === s)?.releaseYear)
      .filter((y): y is number => Boolean(y));
    if (years.length === 0) return 'N/A';
    const min = Math.min(...years);
    const max = Math.max(...years);
    return min === max ? String(min) : `${min}–${max}`;
  };

  return (
    <div className="mx-auto max-w-[1420px] px-4 sm:px-6 pt-24 pb-20 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-zinc-200 dark:border-white/10 pb-6">
        <div>
          <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
            Sacred Timeline & Branch Explorer · {filteredEvents.length} Historical Nodes
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-5xl text-zinc-950 dark:text-white mt-1">
            Interactive MCU Timeline
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 max-w-2xl">
            Navigate Marvel history from Cosmic Genesis through Earth-828, comparing in-universe
            chronology against theatrical release order and tracking branched realities.
          </p>
        </div>

        {/* Layout & Zoom Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="liquid-glass rounded-xl p-1 flex items-center gap-1">
            <button
              type="button"
              onClick={() => setLayout('vertical')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                layout === 'vertical'
                  ? 'text-white'
                  : 'text-zinc-600 dark:text-zinc-300'
              }`}
              style={layout === 'vertical' ? { backgroundColor: 'var(--accent-primary)' } : undefined}
            >
              <Rows3 className="w-3.5 h-3.5" />
              <span>Vertical</span>
            </button>
            <button
              type="button"
              onClick={() => setLayout('horizontal')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                layout === 'horizontal'
                  ? 'text-white'
                  : 'text-zinc-600 dark:text-zinc-300'
              }`}
              style={layout === 'horizontal' ? { backgroundColor: 'var(--accent-primary)' } : undefined}
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>Horizontal</span>
            </button>
          </div>

          <div className="liquid-glass rounded-xl px-2.5 py-1.5 flex items-center gap-2">
            <button
              type="button"
              aria-label="Zoom out timeline"
              onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
              className="text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono-data text-zinc-500 w-10 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              aria-label="Zoom in timeline"
              onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.15).toFixed(2))))}
              className="text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowReleaseCompare((v) => !v)}
            className="px-3 py-2 rounded-xl text-xs font-semibold liquid-glass"
          >
            {showReleaseCompare ? 'Release Compare: On' : 'Release Compare: Off'}
          </button>
        </div>
      </div>

      {/* Era Bar, View Mode Switcher & Minimap */}
      <div className="liquid-glass rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['chronological', 'Chronological'],
                ['release', 'Release Order'],
                ['phase', 'Phase Filter'],
                ['saga', 'Saga Filter'],
                ['artifact', 'Artifact Trail'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  viewMode === mode
                    ? 'text-white'
                    : 'bg-zinc-100 dark:bg-white/5 text-zinc-700 dark:text-zinc-300'
                }`}
                style={viewMode === mode ? { backgroundColor: 'var(--accent-primary)' } : undefined}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-[11px] font-mono-data text-zinc-500">
            Active Lens: {viewMode.toUpperCase()}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {ERAS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setEra(item)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                era === item
                  ? 'text-white'
                  : 'text-zinc-600 dark:text-zinc-300 hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              style={era === item ? { backgroundColor: 'var(--accent-primary)' } : undefined}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-zinc-200 dark:border-white/10">
          <select
            aria-label="Filter timeline by universe"
            value={universeFilter}
            onChange={(e) => setUniverseFilter(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
          >
            <option value="all">All Universes & Branches</option>
            {universes.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter timeline by character"
            value={characterFilter}
            onChange={(e) => setCharacterFilter(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
          >
            <option value="all">All Characters</option>
            {CHARACTERS.map((ch) => (
              <option key={ch.slug} value={ch.slug}>
                {ch.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter timeline by production"
            value={productionFilter}
            onChange={(e) => setProductionFilter(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
          >
            <option value="all">All Productions</option>
            {PRODUCTIONS.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.title}
              </option>
            ))}
          </select>

          {viewMode === 'artifact' ? (
            <select
              aria-label="Filter timeline by artifact"
              value={artifactFilter}
              onChange={(e) => setArtifactFilter(e.target.value)}
              className="px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
            >
              <option value="all">All Artifacts</option>
              {ARTIFACTS.map((a) => (
                <option key={a.slug} value={a.slug}>
                  {a.name}
                </option>
              ))}
            </select>
          ) : viewMode === 'saga' ? (
            <select
              aria-label="Filter timeline by saga"
              value={sagaFilter}
              onChange={(e) => setSagaFilter(e.target.value)}
              className="px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
            >
              <option value="all">All Sagas</option>
              <option value="The Infinity Saga">The Infinity Saga</option>
              <option value="The Multiverse Saga">The Multiverse Saga</option>
              <option value="Legacy Multiverse">Legacy Multiverse</option>
            </select>
          ) : (
            <select
              aria-label="Filter timeline by phase"
              value={phaseFilter}
              onChange={(e) => setPhaseFilter(e.target.value)}
              className="px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
            >
              <option value="all">All Phases</option>
              {['Phase 1', 'Phase 2', 'Phase 3', 'Phase 4', 'Phase 5', 'Phase 6'].map((ph) => (
                <option key={ph} value={ph}>
                  {ph}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Minimap Jump Bar + Color Legend */}
        <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-white/10">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            <span className="text-[10px] font-mono-data uppercase text-zinc-500 shrink-0 mr-1">
              Minimap:
            </span>
            {filteredEvents.map((ev) => (
              <button
                key={`mini-${ev.id}`}
                type="button"
                onClick={() => {
                  const el = document.getElementById(`event-node-${ev.slug}`);
                  el?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
                }}
                className="px-2 py-0.5 rounded-md text-[10px] font-mono-data whitespace-nowrap bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/15 text-zinc-700 dark:text-zinc-300"
              >
                {ev.inUniverseDate.split(' ')[0]} · {ev.title.split(' ').slice(0, 2).join(' ')}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono-data text-zinc-500">
            {Object.entries(BRANCH_COLORS).map(([branch, hex]) => (
              <span key={branch} className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: hex }} />
                <span>{branch}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline View */}
      {filteredEvents.length === 0 ? (
        <div className="liquid-glass rounded-3xl p-10 text-center space-y-3">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            No timeline events match these filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setEra('All');
              setUniverseFilter('all');
              setCharacterFilter('all');
              setProductionFilter('all');
              setArtifactFilter('all');
              setPhaseFilter('all');
              setSagaFilter('all');
            }}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            Reset Timeline Filters
          </button>
        </div>
      ) : layout === 'horizontal' ? (
        <div className="overflow-x-auto pb-4">
          <div className="flex items-stretch gap-5 min-w-max py-4">
            {filteredEvents.map((ev) => {
              const branchColor = BRANCH_COLORS[ev.branch] ?? ev.accentColor;
              const widthPx = Math.round(330 * zoom);
              const isSpoiled =
                ev.associatedProductions.length > 0 &&
                ev.associatedProductions.every((slug) => isSlugSpoiled(slug));
              return (
                <div
                  key={ev.id}
                  id={`event-node-${ev.slug}`}
                  style={{ width: `${widthPx}px` }}
                  className="shrink-0 flex flex-col"
                >
                  {/* Branch connector bar */}
                  <div className="flex items-center gap-2 mb-3">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: branchColor }}
                    />
                    <div
                      className="h-0.5 flex-1 rounded-full opacity-60"
                      style={{ backgroundColor: branchColor }}
                    />
                  </div>

                  <div className="liquid-glass liquid-glass-interactive rounded-3xl p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono-data text-zinc-500">
                        <span>{ev.inUniverseDate}</span>
                        <span>{ev.dateConfidence}</span>
                      </div>
                      <h3 className="font-display font-bold text-lg text-zinc-950 dark:text-white leading-snug">
                        {ev.title}
                      </h3>
                      <div className="text-[11px] font-mono-data text-zinc-500">
                        {ev.branch} · {ev.universeId}
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                        {isSpoiled
                          ? 'Event summary concealed under active Spoiler Protection.'
                          : ev.summary}
                      </p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-zinc-200 dark:border-white/10">
                      {showReleaseCompare && (
                        <div className="text-[11px] font-mono-data text-zinc-500">
                          Real-World Release: {getReleaseSpan(ev.associatedProductions)}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => navigate(`/events/${ev.slug}`)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
                        style={{ color: ev.accentColor }}
                      >
                        <span>Open Event Dossier</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div
          className="relative pl-6 sm:pl-10 space-y-6 before:content-[''] before:absolute before:left-2.5 sm:before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-zinc-200 dark:before:bg-white/15"
          style={{ gap: `${Math.round(20 * zoom)}px` }}
        >
          {filteredEvents.map((ev) => {
            const branchColor = BRANCH_COLORS[ev.branch] ?? ev.accentColor;
            const isSpoiled =
              ev.associatedProductions.length > 0 &&
              ev.associatedProductions.every((slug) => isSlugSpoiled(slug));
            return (
              <div key={ev.id} id={`event-node-${ev.slug}`} className="relative">
                <span
                  className="absolute -left-[23px] sm:-left-[31px] top-6 w-4 h-4 rounded-full border-2 border-white dark:border-black"
                  style={{ backgroundColor: branchColor }}
                />
                <div
                  className="liquid-glass liquid-glass-interactive rounded-3xl p-5 sm:p-7 space-y-4"
                  style={{ padding: `${Math.round(20 * zoom)}px` }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono-data">
                      <span
                        className="font-semibold"
                        style={{ color: branchColor }}
                      >
                        {ev.inUniverseDate}
                      </span>
                      <span className="text-zinc-400">·</span>
                      <span className="text-zinc-500">{ev.era}</span>
                      <span className="text-zinc-400">·</span>
                      <span className="text-zinc-500 flex items-center gap-1">
                        <GitBranch className="w-3 h-3" />
                        {ev.branch} ({ev.universeId})
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] font-mono-data text-zinc-500">
                      <span>Date Confidence: {ev.dateConfidence}</span>
                      {showReleaseCompare && (
                        <span>Release Era: {getReleaseSpan(ev.associatedProductions)}</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h2 className="font-display font-bold text-xl sm:text-2xl text-zinc-950 dark:text-white">
                      {ev.title}
                    </h2>
                    <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-2 leading-relaxed max-w-4xl">
                      {isSpoiled
                        ? 'Summary masked by your active Spoiler Policy. Open My Library or adjust spoilers to unlock full event details.'
                        : ev.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-zinc-200 dark:border-white/10">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {ev.associatedProductions.map((pSlug) => {
                        const p = PRODUCTIONS.find((item) => item.slug === pSlug);
                        if (!p) return null;
                        return (
                          <button
                            key={pSlug}
                            type="button"
                            onClick={() => navigate(`/productions/${p.slug}`)}
                            className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/15 text-zinc-800 dark:text-zinc-200 font-medium"
                          >
                            {p.title}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(`/events/${ev.slug}`)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
                      style={{ color: ev.accentColor }}
                    >
                      <span>Cause & Effect Dossier</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
