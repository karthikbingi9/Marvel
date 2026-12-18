import React, { useEffect, useMemo, useState } from 'react';
import { Clock, Cpu, Gem, Shield } from 'lucide-react';
import {
  ARTIFACTS,
  INFINITY_STONE_ERAS,
  PRODUCTIONS,
  TECH_EVOLUTION_TIMELINE,
} from '../data/index';
import { useNexus } from '../context/NexusContext';
import { hexToRgba } from '../utils/mcuLogic';

export function ArtifactsPage({ slug }: { slug?: string }) {
  const { navigate, setActiveTheme } = useNexus();
  const [selectedSlug, setSelectedSlug] = useState<string>(slug || ARTIFACTS[0].slug);
  const [stoneEraId, setStoneEraId] = useState<string>(INFINITY_STONE_ERAS[0].eraId);
  const [techFamily, setTechFamily] = useState<string>('All');

  useEffect(() => {
    if (slug) setSelectedSlug(slug);
  }, [slug]);

  const activeArtifact = useMemo(
    () => ARTIFACTS.find((a) => a.slug === selectedSlug) ?? ARTIFACTS[0],
    [selectedSlug]
  );

  const infinityStones = useMemo(
    () => ARTIFACTS.filter((a) => a.category === 'Infinity Stone'),
    []
  );
  const otherArtifacts = useMemo(
    () => ARTIFACTS.filter((a) => a.category !== 'Infinity Stone'),
    []
  );

  useEffect(() => {
    setActiveTheme({
      primary: activeArtifact.color,
      secondary: '#FACC15',
      surfaceGlow: hexToRgba(activeArtifact.color, 0.24),
      label: activeArtifact.name,
    });
    return () => setActiveTheme(null);
  }, [activeArtifact, setActiveTheme]);

  return (
    <div className="mx-auto max-w-[1420px] px-4 sm:px-6 pt-24 pb-20 space-y-12">
      <div className="border-b border-zinc-200 dark:border-white/10 pb-6">
        <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
          Cosmic Singularities, Relics & Tech · {ARTIFACTS.length} Entries
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-5xl text-zinc-950 dark:text-white mt-1">
          Artifacts & Technology
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 max-w-2xl">
          Inspect all six Infinity Stones, Asgardian weapons, Wakandan Vibranium tech, TVA
          temporal instruments, and mystical relics across Earth-199999.
        </p>
      </div>

      {/* INTERACTIVE INFINITY STONES VAULT */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 relative rounded-3xl overflow-hidden border border-zinc-200 dark:border-white/10 bg-black min-h-[300px] flex flex-col justify-end p-6">
          <img
            src="/src/assets/images/artifact_infinity_stones_1797569277405.jpg"
            alt="The Six Infinity Stones"
            className="absolute inset-0 w-full h-full object-cover opacity-70"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at 50% 45%, ${hexToRgba(activeArtifact.color, 0.35)} 0%, transparent 62%), linear-gradient(to top, #000 10%, rgba(0,0,0,0.45) 70%)`,
            }}
          />
          <div className="relative z-10 space-y-2">
            <div className="text-[11px] font-mono-data uppercase tracking-widest text-amber-400">
              Six Singularities Collection
            </div>
            <h2 className="font-display font-bold text-2xl text-white">
              The Infinity Stones
            </h2>
            <p className="text-xs text-zinc-300">
              Select any stone below to inspect its cosmic aspect, original containment vessel, and
              timeline fate.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {infinityStones.map((stone) => {
            const isSelected = stone.slug === activeArtifact.slug;
            return (
              <button
                key={stone.id}
                type="button"
                onClick={() => navigate(`/artifacts/${stone.slug}`)}
                className={`liquid-glass liquid-glass-interactive rounded-2xl p-4 text-left flex flex-col justify-between transition-all ${
                  isSelected ? 'ring-2' : ''
                }`}
                style={{
                  borderColor: isSelected ? stone.color : undefined,
                  boxShadow: isSelected
                    ? `0 0 28px ${hexToRgba(stone.color, 0.35)}`
                    : undefined,
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white"
                    style={{
                      background: `radial-gradient(circle at 30% 30%, #ffffff, ${stone.color})`,
                      boxShadow: `0 0 18px ${hexToRgba(stone.color, 0.65)}`,
                    }}
                  >
                    <Gem className="w-4 h-4" />
                  </span>
                  <span className="text-[10px] font-mono-data text-zinc-500">
                    {stone.stoneProperties?.aspect}
                  </span>
                </div>
                <div className="mt-4">
                  <div className="font-display font-bold text-base text-zinc-950 dark:text-white">
                    {stone.name}
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-0.5">
                    {stone.stoneProperties?.originalContainer}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ACTIVE ARTIFACT DOSSIER + INDEX */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-4 space-y-2">
          <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500 mb-3">
            Weapons, Armor & Cosmic Relics
          </div>
          {otherArtifacts.map((art) => {
            const isSelected = art.slug === activeArtifact.slug;
            return (
              <button
                key={art.id}
                type="button"
                onClick={() => navigate(`/artifacts/${art.slug}`)}
                className={`w-full text-left rounded-2xl p-3.5 transition-colors border ${
                  isSelected
                    ? 'liquid-glass border-zinc-900 dark:border-white/40'
                    : 'bg-zinc-50/70 dark:bg-white/[0.03] border-zinc-200/80 dark:border-white/10 hover:bg-zinc-100 dark:hover:bg-white/[0.07]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono-data text-zinc-500">
                  <span>{art.category}</span>
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: art.color }}
                  />
                </div>
                <div className="font-display font-bold text-sm text-zinc-950 dark:text-white mt-0.5">
                  {art.name}
                </div>
              </button>
            );
          })}
        </aside>

        <main className="lg:col-span-8 liquid-glass rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
                {activeArtifact.category} · Origin: {activeArtifact.origin}
              </div>
              <h2
                className="font-display font-bold text-3xl sm:text-4xl mt-1"
                style={{ color: activeArtifact.color }}
              >
                {activeArtifact.name}
              </h2>
            </div>
            <Shield className="w-6 h-6 shrink-0" style={{ color: activeArtifact.color }} />
          </div>

          <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-200 leading-relaxed">
            {activeArtifact.history}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl p-4 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10">
              <div className="text-[11px] font-mono-data uppercase text-zinc-500 mb-2">
                Documented Abilities
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs text-zinc-700 dark:text-zinc-300">
                {activeArtifact.abilities.map((ab) => (
                  <li key={ab}>{ab}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl p-4 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 space-y-3">
              <div>
                <div className="text-[11px] font-mono-data uppercase text-zinc-500 mb-1">
                  Notable Wielders / Owners
                </div>
                <p className="text-xs text-zinc-800 dark:text-zinc-200">
                  {activeArtifact.owners.join(' · ')}
                </p>
              </div>
              <div>
                <div className="text-[11px] font-mono-data uppercase text-zinc-500 mb-1">
                  Current Continuity Status
                </div>
                <p className="text-xs text-zinc-800 dark:text-zinc-200">
                  {activeArtifact.currentStatus}
                </p>
              </div>
            </div>
          </div>

          <div className="text-xs text-zinc-600 dark:text-zinc-400">
            <strong className="text-zinc-950 dark:text-white">MCU Importance: </strong>
            {activeArtifact.importance}
          </div>

          <div>
            <div className="text-[11px] font-mono-data uppercase text-zinc-500 mb-2">
              Key Appearances
            </div>
            <div className="flex flex-wrap gap-2">
              {activeArtifact.appearances.map((pSlug) => {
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

      {/* CHRONOLOGICAL INFINITY STONE ERA TRACKER */}
      <section className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-zinc-200 dark:border-white/10 pb-5">
          <div>
            <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>Chronological Provenance Ledger</span>
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-zinc-950 dark:text-white mt-1">
              Infinity Stone Era Tracker
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {INFINITY_STONE_ERAS.map((eraItem) => (
              <button
                key={eraItem.eraId}
                type="button"
                onClick={() => setStoneEraId(eraItem.eraId)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  stoneEraId === eraItem.eraId
                    ? 'text-white'
                    : 'bg-zinc-100 dark:bg-white/5 text-zinc-700 dark:text-zinc-300'
                }`}
                style={
                  stoneEraId === eraItem.eraId
                    ? { backgroundColor: 'var(--accent-primary)' }
                    : undefined
                }
              >
                {eraItem.eraLabel} ({eraItem.yearRange})
              </button>
            ))}
          </div>
        </div>

        {(() => {
          const activeEra =
            INFINITY_STONE_ERAS.find((e) => e.eraId === stoneEraId) ?? INFINITY_STONE_ERAS[0];
          return (
            <div className="space-y-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-300">{activeEra.summary}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeEra.placements.map((pl) => (
                  <button
                    key={`${activeEra.eraId}-${pl.stoneSlug}`}
                    type="button"
                    onClick={() => navigate(`/artifacts/${pl.stoneSlug}`)}
                    className="rounded-2xl p-4 text-left bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 hover:bg-zinc-100 dark:hover:bg-white/[0.07] space-y-2"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono-data">
                      <span className="font-bold flex items-center gap-1.5" style={{ color: pl.color }}>
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: pl.color }} />
                        {pl.stoneName}
                      </span>
                      <span className="text-zinc-500">{pl.confidence}</span>
                    </div>
                    <div className="text-xs text-zinc-900 dark:text-white font-semibold">
                      Vessel: {pl.container}
                    </div>
                    <div className="text-xs text-zinc-600 dark:text-zinc-300">
                      Holder: {pl.holder}
                    </div>
                    <div className="text-[11px] font-mono-data text-zinc-500">
                      Location: {pl.location}
                    </div>
                    <p className="text-[11px] text-zinc-500 leading-relaxed">{pl.note}</p>
                  </button>
                ))}
              </div>
            </div>
          );
        })()}
      </section>

      {/* TECH & ARMOR EVOLUTION TIMELINE */}
      <section className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-zinc-200 dark:border-white/10 pb-5">
          <div>
            <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5" />
              <span>Stark, Wakanda, Pym & TVA Engineering</span>
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-zinc-950 dark:text-white mt-1">
              Technology & Armor Evolution
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['All', ...Array.from(new Set(TECH_EVOLUTION_TIMELINE.map((t) => t.family)))].map((fam) => (
              <button
                key={fam}
                type="button"
                onClick={() => setTechFamily(fam)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  techFamily === fam
                    ? 'text-white'
                    : 'bg-zinc-100 dark:bg-white/5 text-zinc-700 dark:text-zinc-300'
                }`}
                style={
                  techFamily === fam ? { backgroundColor: 'var(--accent-primary)' } : undefined
                }
              >
                {fam}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {TECH_EVOLUTION_TIMELINE.filter((t) => techFamily === 'All' || t.family === techFamily).map(
            (tech) => {
              const prod = PRODUCTIONS.find((p) => p.slug === tech.productionSlug);
              return (
                <div
                  key={tech.id}
                  className="rounded-2xl p-5 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono-data text-zinc-500">
                      <span>{tech.family}</span>
                      <span>{tech.yearLabel}</span>
                    </div>
                    <h3 className="font-display font-bold text-base text-zinc-950 dark:text-white">
                      {tech.designation}
                    </h3>
                    <div className="text-xs text-zinc-500">Creator: {tech.creator}</div>
                    <ul className="list-disc pl-4 space-y-1 text-xs text-zinc-700 dark:text-zinc-300">
                      {tech.keyBreakthroughs.map((kb) => (
                        <li key={kb}>{kb}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-zinc-200 dark:border-white/10 flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-zinc-500 truncate">{tech.status}</span>
                    {prod && (
                      <button
                        type="button"
                        onClick={() => navigate(`/productions/${prod.slug}`)}
                        className="font-semibold hover:underline shrink-0"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        {prod.title} →
                      </button>
                    )}
                  </div>
                </div>
              );
            }
          )}
        </div>
      </section>
    </div>
  );
}
