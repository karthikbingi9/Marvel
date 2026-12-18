import React, { useMemo, useState } from 'react';
import { Clapperboard, Eye, Search, ShieldAlert } from 'lucide-react';
import { MCU_MYSTERIES, PRODUCTIONS } from '../data/index';
import { useNexus } from '../context/NexusContext';
import { buildPostCreditIndex } from '../utils/mcuLogic';

export function PostCreditsPage() {
  const { navigate, isSlugSpoiled, setActiveTheme } = useNexus();
  const [query, setQuery] = useState('');
  const [phaseFilter, setPhaseFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sceneTypeFilter, setSceneTypeFilter] = useState('All');
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() => new Set());

  const allEntries = useMemo(
    () => buildPostCreditIndex(PRODUCTIONS, MCU_MYSTERIES),
    []
  );

  const phases = useMemo(
    () => ['All', ...Array.from(new Set(allEntries.map((e) => e.phase)))],
    [allEntries]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEntries.filter((e) => {
      if (phaseFilter !== 'All' && e.phase !== phaseFilter) return false;
      if (statusFilter !== 'All' && e.resolutionStatus !== statusFilter) return false;
      if (sceneTypeFilter !== 'All' && e.sceneType !== sceneTypeFilter) return false;
      if (
        q &&
        !e.productionTitle.toLowerCase().includes(q) &&
        !e.description.toLowerCase().includes(q) &&
        !e.significance.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allEntries, query, phaseFilter, statusFilter, sceneTypeFilter]);

  return (
    <div className="mx-auto max-w-[1400px] px-4 sm:px-6 pt-24 pb-20 space-y-8">
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 font-mono-data text-xs uppercase tracking-widest text-zinc-500">
          <Clapperboard className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
          <span>Complete Tag Archive · {allEntries.length} Verified Scenes</span>
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-5xl text-zinc-950 dark:text-white">
          Post-Credit Scene Library
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-3xl">
          Searchable chronological archive of MCU mid-credit, post-credit, and finale stingers,
          tracking narrative payoff status under active spoiler protection.
        </p>
      </header>

      <section className="liquid-glass rounded-2xl p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search post-credit scenes"
            placeholder="Search Fury, Thanos, Clea, Doom..."
            className="w-full pl-9 pr-3 py-2 rounded-xl text-sm bg-black/5 dark:bg-white/5 border border-zinc-300/60 dark:border-white/10"
          />
        </div>

        <select
          aria-label="Filter by Phase"
          value={phaseFilter}
          onChange={(e) => setPhaseFilter(e.target.value)}
          className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-zinc-300/60 dark:border-white/10"
        >
          {phases.map((p) => (
            <option key={p} value={p}>
              Phase: {p}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Scene Type"
          value={sceneTypeFilter}
          onChange={(e) => setSceneTypeFilter(e.target.value)}
          className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-zinc-300/60 dark:border-white/10"
        >
          <option value="All">Scene Type: All</option>
          <option value="Mid-Credits">Mid-Credits</option>
          <option value="Post-Credits">Post-Credits</option>
          <option value="Teaser / Finale Tag">Teaser / Finale Tag</option>
        </select>

        <select
          aria-label="Filter by Resolution Status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-zinc-300/60 dark:border-white/10"
        >
          <option value="All">Resolution: All</option>
          <option value="Paid Off">Paid Off</option>
          <option value="Pending Payoff">Pending Payoff</option>
          <option value="Comedic / Self-Contained">Comedic / Self-Contained</option>
        </select>
      </section>

      <div className="space-y-4">
        {filtered.map((item) => {
          const masked = !revealedIds.has(item.id) && isSlugSpoiled(item.productionSlug);

          return (
            <article
              key={item.id}
              onMouseEnter={() =>
                setActiveTheme({
                  primary: item.accentColor,
                  secondary: '#D4AF37',
                  surfaceGlow: 'rgba(200,16,46,0.2)',
                  label: item.productionTitle,
                })
              }
              onMouseLeave={() => setActiveTheme(null)}
              className="liquid-glass rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-start justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono-data text-zinc-500">
                  <span>{item.releaseDate}</span>
                  <span>·</span>
                  <span>{item.phase}</span>
                  <span>·</span>
                  <span>{item.sceneOrder}</span>
                  <span>·</span>
                  <span
                    className={
                      item.resolutionStatus === 'Pending Payoff'
                        ? 'text-amber-500 font-semibold'
                        : item.resolutionStatus === 'Paid Off'
                          ? 'text-emerald-500 font-semibold'
                          : 'text-zinc-400'
                    }
                  >
                    {item.resolutionStatus}
                  </span>
                </div>

                <h2 className="font-display font-bold text-xl text-zinc-950 dark:text-white">
                  <button
                    type="button"
                    onClick={() => navigate(`/productions/${item.productionSlug}`)}
                    className="hover:underline text-left"
                  >
                    {item.productionTitle}
                  </button>
                </h2>

                {masked ? (
                  <div className="rounded-xl p-4 bg-black/5 dark:bg-white/5 border border-zinc-300/60 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                      <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
                      <span>Post-credit twist hidden by your active spoiler setting.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRevealedIds((prev) => new Set(prev).add(item.id))}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                      style={{ backgroundColor: item.accentColor }}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Reveal Tag</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-zinc-700 dark:text-zinc-300">{item.description}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      <strong className="text-zinc-800 dark:text-zinc-200">Significance: </strong>
                      {item.significance}
                    </p>
                  </>
                )}
              </div>

              <div className="flex flex-wrap md:flex-col items-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate(`/productions/${item.productionSlug}`)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-zinc-300/70 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10"
                >
                  Open Title
                </button>
                {item.linkedMysteries.length > 0 && (
                  <button
                    type="button"
                    onClick={() => navigate('/mysteries')}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline"
                  >
                    Linked Mystery ({item.linkedMysteries.length})
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
