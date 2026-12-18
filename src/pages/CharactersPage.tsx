import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Cpu, GitFork, Search, Shield, Sparkles, Swords } from 'lucide-react';
import {
  CHARACTER_FAMILY_TREES,
  CHARACTERS,
  PRODUCTIONS,
  TECH_EVOLUTION_TIMELINE,
} from '../data/index';
import { useNexus } from '../context/NexusContext';
import type { Character, CharacterCategory, RelationshipType } from '../types/mcu';

const CATEGORIES: Array<CharacterCategory | 'All'> = [
  'All',
  'Superhero',
  'Villain',
  'Antihero',
  'God',
  'AI',
  'Cosmic Entity',
  'Variant',
  'Supporting',
];

const REL_COLORS: Record<RelationshipType, string> = {
  Family: '#EC4899',
  Friend: '#10B981',
  Rivalry: '#EF4444',
  Alliance: '#0284C7',
  Teammate: '#EAB308',
  Creator: '#8B5CF6',
};

function CharacterRelationshipGraph({
  character,
  onSelectCharacter,
}: {
  character: Character;
  onSelectCharacter: (slug: string) => void;
}) {
  const rels = character.relationships.slice(0, 8);
  const cx = 240;
  const cy = 175;
  const radius = 122;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-data text-zinc-500">
        {Object.entries(REL_COLORS).map(([type, color]) => (
          <span key={type} className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
            <span>{type}</span>
          </span>
        ))}
      </div>

      <div className="rounded-2xl bg-zinc-50 dark:bg-black/60 border border-zinc-200 dark:border-white/10 p-3 overflow-x-auto">
        <svg viewBox="0 0 480 350" className="w-full max-w-[560px] mx-auto h-auto">
          {rels.map((rel, idx) => {
            const angle = (idx / Math.max(1, rels.length)) * Math.PI * 2 - Math.PI / 2;
            const nx = cx + Math.cos(angle) * radius;
            const ny = cy + Math.sin(angle) * radius;
            const stroke = REL_COLORS[rel.type] ?? '#94A3B8';
            const exists = CHARACTERS.some((c) => c.slug === rel.targetSlug);

            return (
              <g
                key={`${rel.targetSlug}-${idx}`}
                className={exists ? 'cursor-pointer' : undefined}
                onClick={() => exists && onSelectCharacter(rel.targetSlug)}
              >
                <line
                  x1={cx}
                  y1={cy}
                  x2={nx}
                  y2={ny}
                  stroke={stroke}
                  strokeWidth="2"
                  strokeOpacity="0.65"
                />
                <circle
                  cx={nx}
                  cy={ny}
                  r="24"
                  fill="#09090b"
                  stroke={stroke}
                  strokeWidth="2.5"
                />
                <text
                  x={nx}
                  y={ny + 3}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="9"
                  fontWeight="700"
                >
                  {rel.targetName.split(' ')[0]}
                </text>
                <text
                  x={nx}
                  y={ny + 36}
                  textAnchor="middle"
                  fill={stroke}
                  fontSize="8.5"
                  fontWeight="600"
                >
                  {rel.type}
                </text>
              </g>
            );
          })}

          {/* Center Character Node */}
          <circle
            cx={cx}
            cy={cy}
            r="36"
            fill={character.accentColor}
            stroke="#ffffff"
            strokeWidth="2"
          />
          <text
            x={cx}
            y={cy + 4}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="11"
            fontWeight="700"
          >
            {character.name.split(' ')[0]}
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {character.relationships.map((rel, idx) => {
          const targetExists = CHARACTERS.some((c) => c.slug === rel.targetSlug);
          return (
            <button
              key={`${rel.targetSlug}-${idx}`}
              type="button"
              disabled={!targetExists}
              onClick={() => targetExists && onSelectCharacter(rel.targetSlug)}
              className={`rounded-xl p-3 text-left border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.03] ${
                targetExists ? 'hover:bg-zinc-100 dark:hover:bg-white/10' : 'opacity-80 cursor-default'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono-data">
                <span style={{ color: REL_COLORS[rel.type] }} className="font-semibold">
                  {rel.type}
                </span>
                {targetExists && <span className="text-zinc-500">Profile →</span>}
              </div>
              <div className="text-sm font-semibold text-zinc-950 dark:text-white mt-0.5">
                {rel.targetName}
              </div>
              <div className="text-xs text-zinc-500 mt-0.5">{rel.note}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function CharactersPage({ slug }: { slug?: string }) {
  const { navigate, setActiveTheme } = useNexus();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CharacterCategory | 'All'>('All');
  const [selectedFamilyId, setSelectedFamilyId] = useState<string>(CHARACTER_FAMILY_TREES[0].id);

  const selectedCharacter = useMemo(
    () => (slug ? CHARACTERS.find((c) => c.slug === slug) : undefined),
    [slug]
  );

  useEffect(() => {
    if (selectedCharacter) {
      setActiveTheme({
        primary: selectedCharacter.accentColor,
        secondary: '#E2E8F0',
        surfaceGlow: 'rgba(148, 163, 184, 0.22)',
        label: selectedCharacter.name,
      });
      document.title = `${selectedCharacter.name} — MCU NEXUS`;
    }
    return () => {
      setActiveTheme(null);
      document.title = 'MCU NEXUS — The Ultimate Marvel Cinematic Universe Encyclopedia';
    };
  }, [selectedCharacter, setActiveTheme]);

  const filteredCharacters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CHARACTERS.filter((c) => {
      if (category !== 'All' && c.category !== category) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.actor.toLowerCase().includes(q) ||
        c.aliases.some((a) => a.toLowerCase().includes(q)) ||
        c.affiliations.some((af) => af.toLowerCase().includes(q))
      );
    });
  }, [search, category]);

  if (selectedCharacter) {
    const firstProd = PRODUCTIONS.find((p) => p.slug === selectedCharacter.firstAppearanceSlug);
    const latestProd = PRODUCTIONS.find((p) => p.slug === selectedCharacter.latestAppearanceSlug);
    const statEntries = Object.entries(selectedCharacter.powerStats) as Array<[string, number]>;

    return (
      <div className="mx-auto max-w-[1420px] px-4 sm:px-6 pt-24 pb-20 space-y-8">
        <button
          type="button"
          onClick={() => navigate('/characters')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Characters</span>
        </button>

        {/* Character Hero */}
        <section className="liquid-glass rounded-3xl p-6 sm:p-10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
                {selectedCharacter.category} · {selectedCharacter.universeId} · Status:{' '}
                {selectedCharacter.status}
              </div>
              <h1
                className="font-display font-bold text-4xl sm:text-5xl mt-1"
                style={{ color: selectedCharacter.accentColor }}
              >
                {selectedCharacter.name}
              </h1>
              <div className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                {selectedCharacter.aliases.join(' · ')} — Portrayed by{' '}
                <span className="font-semibold text-zinc-950 dark:text-white">
                  {selectedCharacter.actor}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate(
                  `/nexus-ai?q=${encodeURIComponent(`Trace the full MCU arc and key relationships of ${selectedCharacter.name}`)}`
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white"
              style={{ backgroundColor: selectedCharacter.accentColor }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Analyze in NEXUS AI</span>
            </button>
          </div>

          <p className="text-base text-zinc-700 dark:text-zinc-200 max-w-4xl leading-relaxed">
            {selectedCharacter.biography}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-zinc-200 dark:border-white/10 text-xs">
            <div>
              <div className="text-zinc-500">First MCU Appearance</div>
              <button
                type="button"
                onClick={() => firstProd && navigate(`/productions/${firstProd.slug}`)}
                className="font-semibold hover:underline text-left mt-1"
                style={{ color: selectedCharacter.accentColor }}
              >
                {firstProd?.title ?? selectedCharacter.firstAppearanceSlug}
              </button>
            </div>
            <div>
              <div className="text-zinc-500">Latest Appearance</div>
              <button
                type="button"
                onClick={() => latestProd && navigate(`/productions/${latestProd.slug}`)}
                className="font-semibold hover:underline text-left mt-1"
                style={{ color: selectedCharacter.accentColor }}
              >
                {latestProd?.title ?? selectedCharacter.latestAppearanceSlug}
              </button>
            </div>
            <div>
              <div className="text-zinc-500">Total MCU Appearances</div>
              <div className="font-mono-data font-semibold text-zinc-950 dark:text-white mt-1">
                {selectedCharacter.appearances.length} Titles
              </div>
            </div>
            <div>
              <div className="text-zinc-500">Last Verified</div>
              <div className="font-mono-data font-semibold text-zinc-950 dark:text-white mt-1">
                {selectedCharacter.lastVerified}
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            {/* Origin & Character Development */}
            <section className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-4">
              <h2 className="font-display font-bold text-xl text-zinc-950 dark:text-white">
                Origin & Character Evolution
              </h2>
              <div className="space-y-3 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                <p>
                  <strong className="text-zinc-950 dark:text-white">Origin: </strong>
                  {selectedCharacter.origin}
                </p>
                <p>
                  <strong className="text-zinc-950 dark:text-white">Arc: </strong>
                  {selectedCharacter.characterDevelopment}
                </p>
              </div>
            </section>

            {/* Interactive Relationship Graph */}
            <section className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-4">
              <h2 className="font-display font-bold text-xl text-zinc-950 dark:text-white">
                Interactive Relationship Graph
              </h2>
              <CharacterRelationshipGraph
                character={selectedCharacter}
                onSelectCharacter={(target) => navigate(`/characters/${target}`)}
              />
            </section>

            {/* Personal Timeline & Variants */}
            <section className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-5">
              <h2 className="font-display font-bold text-xl text-zinc-950 dark:text-white">
                Personal Timeline & Multiverse Variants
              </h2>
              <div className="space-y-3">
                {selectedCharacter.personalTimeline.map((pt) => (
                  <div
                    key={pt.period}
                    className="rounded-2xl p-3.5 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10"
                  >
                    <div
                      className="text-xs font-mono-data font-semibold"
                      style={{ color: selectedCharacter.accentColor }}
                    >
                      {pt.period}
                    </div>
                    <p className="text-xs text-zinc-700 dark:text-zinc-300 mt-1">{pt.summary}</p>
                  </div>
                ))}
              </div>

              {selectedCharacter.variants.length > 0 && (
                <div className="pt-2 space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Known Multiverse Variants
                  </h3>
                  {selectedCharacter.variants.map((v) => (
                    <div
                      key={v.name}
                      className="rounded-2xl p-3.5 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10"
                    >
                      <div className="text-xs font-mono-data text-zinc-500">{v.universe}</div>
                      <div className="text-sm font-semibold text-zinc-950 dark:text-white">
                        {v.name}
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                        {v.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Matching Family Lineage Tree & Tech Evolution */}
            {(() => {
              const matchingTree = CHARACTER_FAMILY_TREES.find(
                (t) =>
                  t.rootSlug === selectedCharacter.slug ||
                  t.members.some((m) => m.slug === selectedCharacter.slug)
              );
              const matchingTech = TECH_EVOLUTION_TIMELINE.filter((tech) =>
                tech.creator.toLowerCase().includes(selectedCharacter.name.split(' ')[0].toLowerCase())
              );

              return (
                <>
                  {matchingTree && (
                    <section className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-4">
                      <div className="flex items-center gap-2">
                        <GitFork className="w-4 h-4" style={{ color: matchingTree.accentColor }} />
                        <h2 className="font-display font-bold text-xl text-zinc-950 dark:text-white">
                          Family Tree: {matchingTree.lineageName}
                        </h2>
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400">
                        {matchingTree.summary}
                      </p>
                      <div className="space-y-3">
                        {[1, 2, 3, 4].map((gen) => {
                          const genMembers = matchingTree.members.filter((m) => m.generation === gen);
                          if (genMembers.length === 0) return null;
                          return (
                            <div key={gen} className="space-y-1.5">
                              <div className="text-[10px] font-mono-data uppercase text-zinc-500">
                                Generation {gen}
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {genMembers.map((m) => (
                                  <button
                                    key={m.name}
                                    type="button"
                                    disabled={!m.slug}
                                    onClick={() => m.slug && navigate(`/characters/${m.slug}`)}
                                    className={`rounded-2xl p-3 text-left border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.03] ${
                                      m.slug ? 'hover:bg-zinc-100 dark:hover:bg-white/10' : 'cursor-default'
                                    }`}
                                  >
                                    <div className="text-[11px] font-mono-data" style={{ color: matchingTree.accentColor }}>
                                      {m.relation}
                                    </div>
                                    <div className="font-semibold text-sm text-zinc-950 dark:text-white">
                                      {m.name}
                                    </div>
                                    <div className="text-xs text-zinc-500 mt-0.5">{m.note}</div>
                                  </button>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {matchingTech.length > 0 && (
                    <section className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-4">
                      <div className="flex items-center gap-2">
                        <Cpu className="w-4 h-4" style={{ color: selectedCharacter.accentColor }} />
                        <h2 className="font-display font-bold text-xl text-zinc-950 dark:text-white">
                          Suit, Armor & Tech Evolution
                        </h2>
                      </div>
                      <div className="space-y-2.5">
                        {matchingTech.map((tech) => (
                          <div
                            key={tech.id}
                            className="rounded-2xl p-4 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 space-y-1.5"
                          >
                            <div className="flex items-center justify-between text-[11px] font-mono-data text-zinc-500">
                              <span>{tech.family}</span>
                              <span>{tech.yearLabel}</span>
                            </div>
                            <div className="font-semibold text-sm text-zinc-950 dark:text-white">
                              {tech.designation}
                            </div>
                            <div className="text-xs text-zinc-600 dark:text-zinc-400">
                              {tech.keyBreakthroughs.join(' · ')}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </>
              );
            })()}
          </div>

          {/* Right Sidebar: Power Stats, Equipment, Affiliations, Appearances */}
          <aside className="lg:col-span-5 space-y-6">
            <section className="liquid-glass rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Swords className="w-4 h-4" style={{ color: selectedCharacter.accentColor }} />
                <h3 className="font-display font-bold text-lg text-zinc-950 dark:text-white">
                  Powers, Weaknesses & Combat Metrics
                </h3>
              </div>

              <div className="space-y-2.5">
                {statEntries.map(([stat, val]) => (
                  <div key={stat}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="capitalize text-zinc-600 dark:text-zinc-300">{stat}</span>
                      <span className="font-mono-data font-semibold text-zinc-950 dark:text-white">
                        {val} / 100
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${val}%`,
                          backgroundColor: selectedCharacter.accentColor,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 space-y-3 text-xs">
                <div>
                  <div className="text-zinc-500 uppercase tracking-wider text-[10px] mb-1">
                    Abilities
                  </div>
                  <p className="text-zinc-800 dark:text-zinc-200">
                    {selectedCharacter.powers.join(' · ')}
                  </p>
                </div>
                <div>
                  <div className="text-zinc-500 uppercase tracking-wider text-[10px] mb-1">
                    Weaknesses
                  </div>
                  <p className="text-zinc-800 dark:text-zinc-200">
                    {selectedCharacter.weaknesses.join(' · ')}
                  </p>
                </div>
                <div>
                  <div className="text-zinc-500 uppercase tracking-wider text-[10px] mb-1">
                    Signature Equipment
                  </div>
                  <p className="text-zinc-800 dark:text-zinc-200">
                    {selectedCharacter.equipment.join(' · ')}
                  </p>
                </div>
                <div>
                  <div className="text-zinc-500 uppercase tracking-wider text-[10px] mb-1">
                    Affiliations
                  </div>
                  <p className="text-zinc-800 dark:text-zinc-200">
                    {selectedCharacter.affiliations.join(' · ')}
                  </p>
                </div>
              </div>
            </section>

            <section className="liquid-glass rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" style={{ color: selectedCharacter.accentColor }} />
                <h3 className="font-display font-bold text-lg text-zinc-950 dark:text-white">
                  Complete Appearance History
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedCharacter.appearances.map((pSlug) => {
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

              <div className="pt-2 border-t border-zinc-200 dark:border-white/10 space-y-2 text-xs">
                <div className="text-zinc-500 uppercase tracking-wider text-[10px]">
                  Key Battles & Milestones
                </div>
                <ul className="list-disc pl-4 space-y-1 text-zinc-700 dark:text-zinc-300">
                  {selectedCharacter.importantBattles.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            </section>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1420px] px-4 sm:px-6 pt-24 pb-20 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-200 dark:border-white/10 pb-6">
        <div>
          <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
            Hero, Villain & Variant Dossiers · {filteredCharacters.length} Profiles
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-5xl text-zinc-950 dark:text-white mt-1">
            Character Encyclopedia
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 max-w-2xl">
            Explore powers, weaknesses, equipment, interactive relationship graphs, personal
            timelines, and multiversal variants across the MCU.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="liquid-glass rounded-3xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search character, alias ('Scarlet Witch'), actor, or affiliation..."
              className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                category === cat
                  ? 'text-white'
                  : 'text-zinc-600 dark:text-zinc-300 hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              style={category === cat ? { backgroundColor: 'var(--accent-primary)' } : undefined}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Character Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredCharacters.map((ch) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => navigate(`/characters/${ch.slug}`)}
            className="liquid-glass liquid-glass-interactive rounded-3xl p-6 text-left flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono-data text-zinc-500">
                <span>
                  {ch.category} · {ch.universeId}
                </span>
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: ch.accentColor }}
                />
              </div>
              <h2 className="font-display font-bold text-2xl text-zinc-950 dark:text-white">
                {ch.name}
              </h2>
              <div className="text-xs text-zinc-500">
                {ch.aliases[0] ?? ch.category} · {ch.actor}
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 line-clamp-3 leading-relaxed">
                {ch.biography}
              </p>
            </div>

            <div className="pt-3 border-t border-zinc-200 dark:border-white/10 flex items-center justify-between text-[11px] font-mono-data text-zinc-500">
              <span>{ch.appearances.length} Appearances</span>
              <span style={{ color: ch.accentColor }} className="font-semibold">
                Open Dossier →
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* INTERACTIVE MCU FAMILY TREES */}
      <section className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-zinc-200 dark:border-white/10 pb-5">
          <div>
            <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500 flex items-center gap-1.5">
              <GitFork className="w-3.5 h-3.5" />
              <span>Multi-Generation Character Lineages</span>
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-zinc-950 dark:text-white mt-1">
              MCU Family Trees
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CHARACTER_FAMILY_TREES.map((tree) => (
              <button
                key={tree.id}
                type="button"
                onClick={() => setSelectedFamilyId(tree.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  selectedFamilyId === tree.id
                    ? 'text-white'
                    : 'bg-zinc-100 dark:bg-white/5 text-zinc-700 dark:text-zinc-300'
                }`}
                style={
                  selectedFamilyId === tree.id
                    ? { backgroundColor: tree.accentColor }
                    : undefined
                }
              >
                {tree.lineageName}
              </button>
            ))}
          </div>
        </div>

        {(() => {
          const tree =
            CHARACTER_FAMILY_TREES.find((t) => t.id === selectedFamilyId) ??
            CHARACTER_FAMILY_TREES[0];
          return (
            <div className="space-y-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-300">{tree.summary}</p>
              <div className="space-y-4">
                {[1, 2, 3, 4].map((gen) => {
                  const members = tree.members.filter((m) => m.generation === gen);
                  if (members.length === 0) return null;
                  return (
                    <div key={gen} className="space-y-2">
                      <div className="text-[11px] font-mono-data uppercase text-zinc-500">
                        Generation {gen}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {members.map((m) => (
                          <button
                            key={m.name}
                            type="button"
                            disabled={!m.slug}
                            onClick={() => m.slug && navigate(`/characters/${m.slug}`)}
                            className={`rounded-2xl p-4 text-left border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.03] ${
                              m.slug ? 'hover:bg-zinc-100 dark:hover:bg-white/10' : 'cursor-default'
                            }`}
                          >
                            <div className="text-[11px] font-mono-data font-semibold" style={{ color: tree.accentColor }}>
                              {m.relation}
                            </div>
                            <div className="font-display font-bold text-base text-zinc-950 dark:text-white mt-0.5">
                              {m.name}
                            </div>
                            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">{m.note}</p>
                            {m.slug && (
                              <span className="inline-block text-[11px] font-semibold mt-2" style={{ color: tree.accentColor }}>
                                Open Character Profile →
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </section>
    </div>
  );
}
