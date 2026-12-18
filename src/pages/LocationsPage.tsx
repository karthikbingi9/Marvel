import React, { useEffect, useMemo, useState } from 'react';
import { Globe2 } from 'lucide-react';
import { CHARACTERS, LOCATIONS_ORGS, PRODUCTIONS } from '../data/index';
import { useNexus } from '../context/NexusContext';

const KINDS = ['All', 'Location', 'Planet', 'Civilization', 'Dimension', 'Organization', 'Team'] as const;

export function LocationsPage({ slug }: { slug?: string }) {
  const { navigate, setActiveTheme } = useNexus();
  const [kindFilter, setKindFilter] = useState<string>('All');
  const [selectedSlug, setSelectedSlug] = useState<string>(slug || LOCATIONS_ORGS[0].slug);

  useEffect(() => {
    if (slug) setSelectedSlug(slug);
  }, [slug]);

  const filtered = useMemo(
    () => LOCATIONS_ORGS.filter((l) => kindFilter === 'All' || l.kind === kindFilter),
    [kindFilter]
  );

  const activeItem = useMemo(
    () => LOCATIONS_ORGS.find((l) => l.slug === selectedSlug) ?? filtered[0] ?? LOCATIONS_ORGS[0],
    [selectedSlug, filtered]
  );

  useEffect(() => {
    if (activeItem) {
      setActiveTheme({
        primary: activeItem.accentColor,
        secondary: '#E2E8F0',
        surfaceGlow: 'rgba(148, 163, 184, 0.2)',
        label: activeItem.name,
      });
    }
    return () => setActiveTheme(null);
  }, [activeItem, setActiveTheme]);

  return (
    <div className="mx-auto max-w-[1420px] px-4 sm:px-6 pt-24 pb-20 space-y-8">
      <div className="border-b border-zinc-200 dark:border-white/10 pb-6">
        <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
          Worlds, Realms, Dimensions & Factions · {LOCATIONS_ORGS.length} Entries
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-5xl text-zinc-950 dark:text-white mt-1">
          Locations, Planets & Organizations
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 max-w-2xl">
          Explore Wakanda, Asgard, Kamar-Taj, Knowhere, Titan, S.H.I.E.L.D., HYDRA, and the
          Guardians of the Galaxy across Earth-199999 and Earth-828.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-1.5">
        {KINDS.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKindFilter(k)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              kindFilter === k
                ? 'text-white'
                : 'liquid-glass text-zinc-600 dark:text-zinc-300'
            }`}
            style={kindFilter === k ? { backgroundColor: 'var(--accent-primary)' } : undefined}
          >
            {k}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-4 space-y-2.5">
          {filtered.map((loc) => {
            const active = loc.slug === activeItem.slug;
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => navigate(`/locations/${loc.slug}`)}
                className={`w-full text-left rounded-2xl p-4 transition-all border ${
                  active
                    ? 'liquid-glass border-zinc-900 dark:border-white/40'
                    : 'bg-zinc-50/70 dark:bg-white/[0.03] border-zinc-200/80 dark:border-white/10 hover:bg-zinc-100 dark:hover:bg-white/[0.07]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono-data text-zinc-500">
                  <span>
                    {loc.kind} · {loc.universeId}
                  </span>
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: loc.accentColor }}
                  />
                </div>
                <div className="font-display font-bold text-base text-zinc-950 dark:text-white mt-0.5">
                  {loc.name}
                </div>
              </button>
            );
          })}
        </aside>

        <main className="lg:col-span-8 liquid-glass rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
                {activeItem.kind} · {activeItem.universeId} · Status: {activeItem.status}
              </div>
              <h2
                className="font-display font-bold text-3xl sm:text-4xl mt-1"
                style={{ color: activeItem.accentColor }}
              >
                {activeItem.name}
              </h2>
            </div>
            <Globe2 className="w-6 h-6 shrink-0" style={{ color: activeItem.accentColor }} />
          </div>

          <p className="text-base text-zinc-800 dark:text-zinc-200 leading-relaxed">
            {activeItem.summary}
          </p>

          <div className="rounded-2xl p-5 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Historical Record
            </div>
            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
              {activeItem.history}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="text-[11px] font-mono-data uppercase text-zinc-500 mb-2">
                Associated Figures
              </div>
              <div className="flex flex-wrap gap-2">
                {activeItem.associatedCharacters.map((cSlug) => {
                  const ch = CHARACTERS.find((c) => c.slug === cSlug);
                  if (!ch) return null;
                  return (
                    <button
                      key={cSlug}
                      type="button"
                      onClick={() => navigate(`/characters/${ch.slug}`)}
                      className="px-3 py-1.5 rounded-xl text-xs font-medium bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/15 text-zinc-900 dark:text-white"
                    >
                      {ch.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-mono-data uppercase text-zinc-500 mb-2">
                Important Milestones
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs text-zinc-700 dark:text-zinc-300">
                {activeItem.importantEvents.map((ev) => (
                  <li key={ev}>{ev}</li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <div className="text-[11px] font-mono-data uppercase text-zinc-500 mb-2">
              Featured Productions
            </div>
            <div className="flex flex-wrap gap-2">
              {activeItem.appearances.map((pSlug) => {
                const p = PRODUCTIONS.find((item) => item.slug === pSlug);
                if (!p) return null;
                return (
                  <button
                    key={pSlug}
                    type="button"
                    onClick={() => navigate(`/productions/${p.slug}`)}
                    className="px-3 py-1.5 rounded-xl text-xs font-medium bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/15 text-zinc-900 dark:text-white"
                  >
                    {p.title}
                  </button>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
