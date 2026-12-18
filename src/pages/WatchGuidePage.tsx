import React, { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Check, ChevronDown, ChevronUp, Clock, PlayCircle } from 'lucide-react';
import { PRODUCTIONS, WATCH_ORDER_GUIDES } from '../data/index';
import { useNexus } from '../context/NexusContext';
import { formatRuntime, generateWatchPlan } from '../utils/mcuLogic';

export function WatchGuidePage() {
  const { navigate, watchedIds, toggleWatched, watchedEpisodes, toggleWatchedEpisode } = useNexus();
  const [selectedGuideId, setSelectedGuideId] = useState<string>(WATCH_ORDER_GUIDES[0].id);
  const [hoursBudget, setHoursBudget] = useState<number>(8);
  const [expandedSeries, setExpandedSeries] = useState<Record<string, boolean>>({});

  const activeGuide = useMemo(
    () => WATCH_ORDER_GUIDES.find((g) => g.id === selectedGuideId) ?? WATCH_ORDER_GUIDES[0],
    [selectedGuideId]
  );

  const plan = useMemo(
    () => generateWatchPlan(activeGuide, PRODUCTIONS, hoursBudget, watchedIds),
    [activeGuide, hoursBudget, watchedIds]
  );

  const orderedProductions = useMemo(() => {
    const map = new Map(PRODUCTIONS.map((p) => [p.slug, p]));
    return activeGuide.productionSlugs
      .map((s) => map.get(s))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [activeGuide]);

  const budgetFitIds = useMemo(
    () => new Set(plan.budgetFitProductions.map((p) => p.id)),
    [plan]
  );

  return (
    <div className="mx-auto max-w-[1420px] px-4 sm:px-6 pt-24 pb-20 space-y-8">
      <div className="border-b border-zinc-200 dark:border-white/10 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
            {WATCH_ORDER_GUIDES.length} Curated Viewing Paths & Time-Budget Planner
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-5xl text-zinc-950 dark:text-white mt-1">
            MCU Watch Guide & Progress Tracker
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 max-w-2xl">
            Choose from 12 viewing orders—including release, chronological, character arcs, and
            multiverse prerequisites—or track individual TV episodes and manage local backups.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/library')}
          className="px-4 py-2 rounded-xl text-xs font-semibold liquid-glass flex items-center gap-1.5 shrink-0"
        >
          <Bookmark className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
          <span>My Library, Weekly Goal & Export</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Guide Selector */}
        <aside className="lg:col-span-4 space-y-2.5">
          {WATCH_ORDER_GUIDES.map((g) => {
            const active = g.id === activeGuide.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelectedGuideId(g.id)}
                className={`w-full text-left rounded-2xl p-4 transition-all border ${
                  active
                    ? 'liquid-glass border-zinc-900 dark:border-white/40'
                    : 'bg-zinc-50/70 dark:bg-white/[0.03] border-zinc-200/80 dark:border-white/10 hover:bg-zinc-100 dark:hover:bg-white/[0.07]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono-data text-zinc-500">
                  <span>{g.category}</span>
                  <span>{g.productionSlugs.length} entries</span>
                </div>
                <div className="font-display font-bold text-sm text-zinc-950 dark:text-white mt-1">
                  {g.title}
                </div>
                <div className="text-xs text-zinc-500 mt-0.5 line-clamp-1">{g.subtitle}</div>
              </button>
            );
          })}
        </aside>

        {/* Active Plan + Time Budget Generator */}
        <main className="lg:col-span-8 space-y-6">
          {/* Stats & Budget Planner */}
          <section className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-6">
            <div>
              <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
                {activeGuide.category} Guide
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-zinc-950 dark:text-white mt-1">
                {activeGuide.title}
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-1">
                {activeGuide.description}
              </p>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-zinc-200 dark:border-white/10">
              <div>
                <div className="text-[11px] font-mono-data text-zinc-500">Completion</div>
                <div className="font-display font-bold text-2xl font-mono-data text-zinc-950 dark:text-white mt-0.5">
                  {plan.completionPercent}%
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono-data text-zinc-500">Watched</div>
                <div className="font-display font-bold text-2xl font-mono-data text-zinc-950 dark:text-white mt-0.5">
                  {plan.watchedItems}/{plan.totalItems}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono-data text-zinc-500">Total Runtime</div>
                <div className="font-display font-bold text-2xl font-mono-data text-zinc-950 dark:text-white mt-0.5">
                  {formatRuntime(plan.totalMinutes)}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono-data text-zinc-500">Remaining</div>
                <div className="font-display font-bold text-2xl font-mono-data text-zinc-950 dark:text-white mt-0.5">
                  {formatRuntime(plan.remainingMinutes)}
                </div>
              </div>
            </div>

            {/* Personalized Time-Budget Generator */}
            <div className="rounded-2xl p-5 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="hours-budget-slider"
                  className="text-xs font-semibold text-zinc-950 dark:text-white flex items-center gap-1.5"
                >
                  <Clock className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                  <span>Available Viewing Time Budget: {hoursBudget} Hours</span>
                </label>
                <span className="text-xs font-mono-data text-zinc-500">
                  Fits {plan.budgetFitProductions.length} next unwatched titles (
                  {formatRuntime(plan.budgetTotalMinutes)})
                </span>
              </div>
              <input
                id="hours-budget-slider"
                type="range"
                min={2}
                max={40}
                step={1}
                value={hoursBudget}
                onChange={(e) => setHoursBudget(Number(e.target.value))}
                className="w-full accent-[var(--accent-primary)]"
              />
              {plan.nextRecommended && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="text-xs text-zinc-600 dark:text-zinc-300">
                    Recommended Next Up:{' '}
                    <strong className="text-zinc-950 dark:text-white">
                      {plan.nextRecommended.title}
                    </strong>{' '}
                    ({formatRuntime(plan.nextRecommended.runtimeMinutes)})
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/productions/${plan.nextRecommended!.slug}`)}
                    className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    <PlayCircle className="w-3.5 h-3.5" />
                    <span>Open Dossier</span>
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Checklist */}
          <section className="space-y-2.5">
            {orderedProductions.map((prod, idx) => {
              const watched = watchedIds.includes(prod.id);
              const inBudget = budgetFitIds.has(prod.id);
              const hasSeasons = Boolean(prod.seasons && prod.seasons.length > 0);
              const isExpanded = Boolean(expandedSeries[prod.id]);
              const loggedEps = watchedEpisodes[prod.id] ?? [];

              return (
                <div
                  key={`${activeGuide.id}-${prod.id}`}
                  className={`liquid-glass rounded-2xl p-4 space-y-3 ${
                    inBudget ? 'border-emerald-500/40' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleWatched(prod.id)}
                        aria-label={`Toggle watched for ${prod.title}`}
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                          watched
                            ? 'bg-emerald-600 border-transparent text-white'
                            : 'border-zinc-300 dark:border-white/20 text-transparent hover:border-zinc-500'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                      </button>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-[11px] font-mono-data text-zinc-500">
                          <span>#{idx + 1}</span>
                          <span>·</span>
                          <span>{prod.phase}</span>
                          <span>·</span>
                          <span>{formatRuntime(prod.runtimeMinutes)}</span>
                          {hasSeasons && (
                            <>
                              <span>·</span>
                              <span>{loggedEps.length}/{prod.episodeCount ?? 0} eps</span>
                            </>
                          )}
                          {inBudget && !watched && (
                            <>
                              <span>·</span>
                              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                                Fits {hoursBudget}h Session
                              </span>
                            </>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate(`/productions/${prod.slug}`)}
                          className={`font-display font-bold text-base text-left hover:underline truncate block ${
                            watched
                              ? 'text-zinc-400 line-through'
                              : 'text-zinc-950 dark:text-white'
                          }`}
                        >
                          {prod.title}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {hasSeasons && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSeries((prev) => ({
                              ...prev,
                              [prod.id]: !prev[prod.id],
                            }))
                          }
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-zinc-100 dark:bg-white/10 text-zinc-700 dark:text-zinc-300 flex items-center gap-1"
                        >
                          <span>Episodes</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => navigate(`/productions/${prod.slug}`)}
                        className="text-xs font-semibold text-zinc-500 hover:text-zinc-950 dark:hover:text-white flex items-center gap-1"
                      >
                        <span className="hidden sm:inline">Dossier</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {hasSeasons && isExpanded && (
                    <div className="pt-2 border-t border-zinc-200 dark:border-white/10 space-y-2">
                      {prod.seasons!.map((season) => (
                        <div key={season.seasonNumber} className="space-y-1">
                          <div className="text-[10px] font-mono-data text-zinc-500">
                            {season.title} ({season.year})
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {Array.from(
                              { length: season.episodeCount },
                              (_, i) => `S${season.seasonNumber}E${i + 1}`
                            ).map((epKey) => {
                              const done = loggedEps.includes(epKey);
                              return (
                                <button
                                  key={epKey}
                                  type="button"
                                  onClick={() => toggleWatchedEpisode(prod.id, epKey)}
                                  className={`px-2 py-0.5 rounded text-[11px] font-mono-data border ${
                                    done
                                      ? 'bg-emerald-600 border-transparent text-white'
                                      : 'border-zinc-200 dark:border-white/15 text-zinc-600 dark:text-zinc-400'
                                  }`}
                                >
                                  {epKey}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        </main>
      </div>
    </div>
  );
}
