import React, { useMemo, useState } from 'react';
import { BookOpen, GitCompare, Search } from 'lucide-react';
import { CHARACTERS, COMICS_COMPARISONS, PRODUCTIONS } from '../data/index';
import { useNexus } from '../context/NexusContext';

const CATEGORIES = [
  'All',
  'Character Origin',
  'Power Set',
  'Costume & Tech',
  'Relationship',
  'Storyline Arc',
  'Organization',
  'Event',
  'Artifact',
] as const;

export function ComicsComparisonPage() {
  const { navigate, setActiveTheme } = useNexus();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const prodMap = useMemo(() => new Map(PRODUCTIONS.map((p) => [p.slug, p])), []);
  const charMap = useMemo(() => new Map(CHARACTERS.map((c) => [c.slug, c])), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMICS_COMPARISONS.filter((c) => {
      if (category !== 'All' && c.category !== category) return false;
      if (
        q &&
        !c.topic.toLowerCase().includes(q) &&
        !c.mcuTitle.toLowerCase().includes(q) &&
        !c.comicTitle.toLowerCase().includes(q) &&
        !c.comicRunCitation.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [query, category]);

  return (
    <div className="mx-auto max-w-[1400px] px-4 sm:px-6 pt-24 pb-20 space-y-8">
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 font-mono-data text-xs uppercase tracking-widest text-zinc-500">
          <GitCompare className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
          <span>Earth-199999 vs Earth-616 / Earth-1610</span>
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-5xl text-zinc-950 dark:text-white">
          Comics vs. MCU Archive
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-3xl">
          Side-by-side adaptation analysis comparing Marvel Studios storytelling against original
          Marvel Comics continuities, citing exact comic runs and shared thematic DNA.
        </p>
      </header>

      <section className="liquid-glass rounded-2xl p-4 grid md:grid-cols-2 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search comics vs MCU topics"
            placeholder="Search Civil War, Infinity Gauntlet, Ultron, Galactus..."
            className="w-full pl-9 pr-3 py-2 rounded-xl text-sm bg-black/5 dark:bg-white/5 border border-zinc-300/60 dark:border-white/10"
          />
        </div>
        <select
          aria-label="Filter comparison category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-zinc-300/60 dark:border-white/10"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              Category: {cat}
            </option>
          ))}
        </select>
      </section>

      <div className="space-y-6">
        {filtered.map((item) => (
          <article
            key={item.id}
            onMouseEnter={() =>
              setActiveTheme({
                primary: item.accentColor,
                secondary: '#D4AF37',
                surfaceGlow: 'rgba(200,16,46,0.2)',
                label: item.topic,
              })
            }
            onMouseLeave={() => setActiveTheme(null)}
            className="liquid-glass rounded-2xl p-6 space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-mono-data text-[11px] uppercase tracking-wider text-zinc-500">
                  {item.category} · {item.comicContinuity}
                </div>
                <h2 className="font-display font-bold text-2xl text-zinc-950 dark:text-white mt-1">
                  {item.topic}
                </h2>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono-data px-3 py-1.5 rounded-xl bg-black/5 dark:bg-white/5 border border-zinc-300/60 dark:border-white/10">
                <BookOpen className="w-3.5 h-3.5" style={{ color: item.accentColor }} />
                <span>{item.comicRunCitation}</span>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="rounded-xl p-4 bg-black/5 dark:bg-white/5 border border-zinc-300/50 dark:border-white/10 space-y-1.5">
                <div className="font-mono-data text-[11px] uppercase tracking-wider text-zinc-500">
                  MCU Adaptation · {item.mcuTitle}
                </div>
                <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                  {item.mcuImplementation}
                </p>
              </div>
              <div className="rounded-xl p-4 bg-black/5 dark:bg-white/5 border border-zinc-300/50 dark:border-white/10 space-y-1.5">
                <div className="font-mono-data text-[11px] uppercase tracking-wider text-zinc-500">
                  Comic Source · {item.comicTitle}
                </div>
                <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                  {item.comicOrigin}
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 text-xs">
              <div>
                <div className="font-mono-data uppercase text-amber-600 dark:text-amber-400 font-semibold mb-1.5">
                  Major Adaptational Divergences
                </div>
                <ul className="list-disc pl-4 space-y-1 text-zinc-700 dark:text-zinc-300">
                  {item.keyDivergences.map((div) => (
                    <li key={div}>{div}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-mono-data uppercase text-emerald-600 dark:text-emerald-400 font-semibold mb-1.5">
                  Preserved Comic DNA & Themes
                </div>
                <ul className="list-disc pl-4 space-y-1 text-zinc-700 dark:text-zinc-300">
                  {item.preservedThemes.map((th) => (
                    <li key={th}>{th}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-3 border-t border-zinc-200/70 dark:border-white/10">
              {item.relatedProductionSlugs.map((slug) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => navigate(`/productions/${slug}`)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10"
                >
                  {prodMap.get(slug)?.title ?? slug}
                </button>
              ))}
              {item.relatedCharacterSlugs.map((slug) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => navigate(`/characters/${slug}`)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-mono-data border border-zinc-300/60 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10"
                >
                  {charMap.get(slug)?.name ?? slug}
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
