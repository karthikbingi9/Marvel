import React, { useMemo, useState } from 'react';
import { Eye, HelpCircle, Search, ShieldAlert } from 'lucide-react';
import { MCU_MYSTERIES, PRODUCTIONS } from '../data/index';
import { useNexus } from '../context/NexusContext';

const CATEGORIES = [
  'All',
  'Cosmic & Multiverse',
  'Artifacts & Technology',
  'Character Fates',
  'Organizations & Geopolitics',
  'Post-Credit Tease',
] as const;

export function MysteriesPage() {
  const { navigate, isSlugSpoiled, setActiveTheme } = useNexus();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() => new Set());

  const prodMap = useMemo(() => new Map(PRODUCTIONS.map((p) => [p.slug, p])), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MCU_MYSTERIES.filter((m) => {
      if (category !== 'All' && m.category !== category) return false;
      if (statusFilter !== 'All' && m.resolutionStatus !== statusFilter) return false;
      if (
        q &&
        !m.title.toLowerCase().includes(q) &&
        !m.background.toLowerCase().includes(q) &&
        !m.latestDevelopment.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [query, category, statusFilter]);

  const revealMystery = (id: string) => {
    setRevealedIds((prev) => new Set(prev).add(id));
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 sm:px-6 pt-24 pb-20 space-y-8">
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 font-mono-data text-xs uppercase tracking-widest text-zinc-500">
          <HelpCircle className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
          <span>Unresolved Storylines & Continuity Mysteries</span>
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-5xl text-zinc-950 dark:text-white">
          MCU Mysteries Dossier
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-3xl">
          Every lingering thread across Phases 3–6, rigorously separating Verified Canon Facts from
          Reasonable Interpretation and Fan Speculation.
        </p>
      </header>

      {/* Filters */}
      <section className="liquid-glass rounded-2xl p-4 space-y-3">
        <div className="grid md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Ten Rings, Clea, White Vision, Tiamut..."
              aria-label="Search MCU Mysteries"
              className="w-full pl-9 pr-3 py-2 rounded-xl text-sm bg-black/5 dark:bg-white/5 border border-zinc-300/60 dark:border-white/10"
            />
          </div>

          <select
            aria-label="Filter by mystery category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-zinc-300/60 dark:border-white/10"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by resolution status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-zinc-300/60 dark:border-white/10"
          >
            <option value="All">Status: All</option>
            <option value="Unresolved">Unresolved</option>
            <option value="Partially Addressed">Partially Addressed</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </section>

      {/* Mystery Cards */}
      <div className="grid lg:grid-cols-2 gap-6">
        {filtered.map((m) => {
          const maskedByPolicy =
            !revealedIds.has(m.id) &&
            m.relatedProductionSlugs.some((slug) => isSlugSpoiled(slug));

          return (
            <article
              key={m.id}
              onMouseEnter={() =>
                setActiveTheme({
                  primary: m.accentColor,
                  secondary: '#D4AF37',
                  surfaceGlow: 'rgba(212, 175, 55, 0.2)',
                  label: m.title,
                })
              }
              onMouseLeave={() => setActiveTheme(null)}
              className="liquid-glass liquid-glass-interactive rounded-2xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="font-mono-data text-[11px] uppercase tracking-wider text-zinc-500">
                    {m.category}
                  </div>
                  <h2 className="font-display font-bold text-xl text-zinc-950 dark:text-white">
                    {m.title}
                  </h2>
                </div>
                <span
                  className={`font-mono-data text-[11px] px-2.5 py-1 rounded-lg border ${
                    m.resolutionStatus === 'Unresolved'
                      ? 'border-amber-500/40 text-amber-500 bg-amber-500/10'
                      : 'border-emerald-500/40 text-emerald-500 bg-emerald-500/10'
                  }`}
                >
                  {m.resolutionStatus}
                </span>
              </div>

              {maskedByPolicy ? (
                <div className="rounded-xl p-5 bg-black/5 dark:bg-white/5 border border-zinc-300/60 dark:border-white/10 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                    <ShieldAlert className="w-4 h-4 text-amber-500" />
                    <span>Spoiler Protection Active</span>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    This mystery references events from titles masked by your current spoiler filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => revealMystery(m.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                    style={{ backgroundColor: m.accentColor }}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Reveal Mystery Details</span>
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
                    <p>{m.background}</p>
                    <p className="text-zinc-600 dark:text-zinc-400">{m.latestDevelopment}</p>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-zinc-200/70 dark:border-white/10 text-xs">
                    <div>
                      <div className="font-mono-data uppercase text-emerald-600 dark:text-emerald-400 font-semibold mb-1">
                        Verified Canon Evidence
                      </div>
                      <ul className="list-disc pl-4 space-y-1 text-zinc-700 dark:text-zinc-300">
                        {m.verifiedFacts.map((fact) => (
                          <li key={fact}>{fact}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="font-mono-data uppercase text-sky-600 dark:text-sky-400 font-semibold mb-1">
                        Reasonable Interpretation
                      </div>
                      <ul className="list-disc pl-4 space-y-1 text-zinc-600 dark:text-zinc-400">
                        {m.reasonableInterpretations.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="font-mono-data uppercase text-amber-600 dark:text-amber-400 font-semibold mb-1">
                        Unconfirmed Speculation & Open Questions
                      </div>
                      <ul className="list-disc pl-4 space-y-1 text-zinc-600 dark:text-zinc-400">
                        {m.fanSpeculation.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                        {m.outstandingQuestions.map((q) => (
                          <li key={q} className="font-medium text-zinc-800 dark:text-zinc-200">
                            {q}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-200/60 dark:border-white/10">
                {m.relatedProductionSlugs.map((slug) => {
                  const prod = prodMap.get(slug);
                  return (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => navigate(`/productions/${slug}`)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10"
                    >
                      {prod?.title ?? slug}
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
