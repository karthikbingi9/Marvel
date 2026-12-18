import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Columns3,
  GitBranch,
  Rows3,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CHARACTERS, PRODUCTIONS, TIMELINE_EVENTS } from '../data/index';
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

export function TimelinePage() {
  const { navigate } = useNexus();
  const [layout, setLayout] = useState<'vertical' | 'horizontal'>('vertical');
  const [era, setEra] = useState<TimelineEra | 'All'>('All');
  const [universeFilter, setUniverseFilter] = useState<string>('all');
  const [characterFilter, setCharacterFilter] = useState<string>('all');
  const [productionFilter, setProductionFilter] = useState<string>('all');
  const [zoom, setZoom] = useState<number>(1);
  const [showReleaseCompare, setShowReleaseCompare] = useState(true);

  const universes = useMemo(
    () => Array.from(new Set(TIMELINE_EVENTS.map((e) => e.universeId))),
    []
  );

  const filteredEvents = useMemo(() => {
    return [...TIMELINE_EVENTS]
      .filter((e) => {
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
        return true;
      })
      .sort((a, b) => a.sortYear - b.sortYear);
  }, [era, universeFilter, characterFilter, productionFilter]);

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

      {/* Era Bar + Filters */}
      <div className="liquid-glass rounded-3xl p-5 space-y-4">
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-zinc-200 dark:border-white/10">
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
        </div>

        {/* Color-Coded Branch Legend */}
        <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono-data text-zinc-500 pt-1">
          {Object.entries(BRANCH_COLORS).map(([branch, hex]) => (
            <span key={branch} className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: hex }} />
              <span>{branch}</span>
            </span>
          ))}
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
              return (
                <div
                  key={ev.id}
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
                        {ev.summary}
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
            return (
              <div key={ev.id} className="relative">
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
                      {ev.summary}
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
