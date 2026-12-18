import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Compass, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { MULTIVERSE_NODES, PRODUCTIONS } from '../data/index';
import { useNexus } from '../context/NexusContext';
import { MultiverseCanvas3D } from '../components/MultiverseCanvas3D';

const CLASSIFICATION_GUIDES = [
  {
    title: 'Universe',
    example: 'Earth-199999 (616), Earth-828, Earth-838',
    detail:
      'Self-contained cosmic continuities with distinct physical laws, history, and Anchor Beings.',
  },
  {
    title: 'Branching Timeline',
    example: '2012 Loki L1130, 2014 Thanos Departure',
    detail:
      'Divergent realities splitting off from a Sacred Timeline Nexus Event—woven into Yggdrasil by Loki.',
  },
  {
    title: 'Dimension',
    example: 'Dark Dimension, Mirror Dimension, Quantum Realm',
    detail:
      'Adjacent planes of existence coexisting alongside a single universe, accessible via Sling Rings or Pym Particles.',
  },
  {
    title: 'Realm',
    example: 'Asgard, Sakaar, Nine Realms',
    detail:
      'Cosmic worlds connected by Yggdrasil’s spatial energy conduits and the Bifrost within Earth-199999.',
  },
];

export function MultiversePage() {
  const { route, navigate, setActiveTheme } = useNexus();
  const [selectedId, setSelectedId] = useState<string>(MULTIVERSE_NODES[0].id);
  const [zoomSignal, setZoomSignal] = useState(0);
  const [resetTrigger, setResetTrigger] = useState(0);

  useEffect(() => {
    const idx = route.indexOf('?');
    if (idx >= 0) {
      const params = new URLSearchParams(route.slice(idx));
      const slug = params.get('node');
      if (slug) {
        const match = MULTIVERSE_NODES.find((n) => n.slug === slug);
        if (match) setSelectedId(match.id);
      }
    }
  }, [route]);

  const activeNode = useMemo(
    () => MULTIVERSE_NODES.find((n) => n.id === selectedId) ?? MULTIVERSE_NODES[0],
    [selectedId]
  );

  useEffect(() => {
    setActiveTheme({
      primary: activeNode.color,
      secondary: '#E2E8F0',
      surfaceGlow: 'rgba(16, 185, 129, 0.2)',
      label: activeNode.name,
    });
    return () => setActiveTheme(null);
  }, [activeNode, setActiveTheme]);

  return (
    <div className="mx-auto max-w-[1420px] px-4 sm:px-6 pt-24 pb-20 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-200 dark:border-white/10 pb-6">
        <div>
          <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
            Interactive 3D Spatial Atlas · {MULTIVERSE_NODES.length} Mapped Realities
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-5xl text-zinc-950 dark:text-white mt-1">
            Multiverse Explorer
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 max-w-2xl">
            Orbit, zoom, and click realities across the Multiverse—from Earth-199999 and the TVA to
            Earth-828, Earth-838, Earth-10005, and the Quantum Realm.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setZoomSignal((v) => (v > 0 ? v + 1 : 1))}
            className="px-3 py-2 rounded-xl text-xs font-semibold liquid-glass flex items-center gap-1.5"
          >
            <ZoomIn className="w-3.5 h-3.5" />
            <span>Zoom In</span>
          </button>
          <button
            type="button"
            onClick={() => setZoomSignal((v) => (v < 0 ? v - 1 : -1))}
            className="px-3 py-2 rounded-xl text-xs font-semibold liquid-glass flex items-center gap-1.5"
          >
            <ZoomOut className="w-3.5 h-3.5" />
            <span>Zoom Out</span>
          </button>
          <button
            type="button"
            onClick={() => setResetTrigger((v) => v + 1)}
            className="px-3 py-2 rounded-xl text-xs font-semibold liquid-glass flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset View</span>
          </button>
        </div>
      </div>

      {/* 3D Canvas + Details Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 rounded-3xl overflow-hidden border border-zinc-200 dark:border-white/10 bg-[#030306] flex flex-col">
          {/* Isolated WebGL container (no backdrop-blur on top) */}
          <div className="h-[440px] sm:h-[520px] w-full">
            <MultiverseCanvas3D
              nodes={MULTIVERSE_NODES}
              selectedId={activeNode.id}
              onSelectNode={setSelectedId}
              zoomSignal={zoomSignal}
              resetTrigger={resetTrigger}
            />
          </div>

          {/* Solid Quick Node Strip below canvas */}
          <div className="bg-zinc-950 border-t border-white/10 px-4 py-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono-data uppercase text-zinc-400 shrink-0 mr-1">
              Realities:
            </span>
            {MULTIVERSE_NODES.map((node) => {
              const shortLabel = node.name.split('(')[0].replace('The ', '').trim();
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors ${
                    node.id === activeNode.id
                      ? 'text-black bg-white font-semibold'
                      : 'text-zinc-300 bg-white/5 hover:bg-white/15'
                  }`}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Node Inspector */}
        <aside className="lg:col-span-4 liquid-glass rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-mono-data text-zinc-500">
              <span>{activeNode.classification}</span>
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: activeNode.color }}
              />
            </div>

            <div>
              <div
                className="text-xs font-mono-data font-semibold"
                style={{ color: activeNode.color }}
              >
                {activeNode.designation}
              </div>
              <h2 className="font-display font-bold text-2xl text-zinc-950 dark:text-white mt-0.5">
                {activeNode.name}
              </h2>
            </div>

            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
              {activeNode.description}
            </p>

            <div className="text-xs">
              <span className="text-zinc-500">Status: </span>
              <span className="font-semibold text-zinc-950 dark:text-white">
                {activeNode.status}
              </span>
            </div>

            {activeNode.connections.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-white/10">
                <div className="text-[11px] font-mono-data uppercase text-zinc-500">
                  Direct Multiverse Connections
                </div>
                {activeNode.connections.map((conn) => {
                  const target = MULTIVERSE_NODES.find((n) => n.id === conn.targetId);
                  if (!target) return null;
                  return (
                    <button
                      key={`${conn.targetId}-${conn.relationship}`}
                      type="button"
                      onClick={() => setSelectedId(target.id)}
                      className="w-full px-3 py-2 rounded-xl text-left text-xs bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-semibold text-zinc-950 dark:text-white">
                          {target.name}
                        </div>
                        <div className="text-[11px] text-zinc-500">{conn.relationship}</div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-2 pt-4 border-t border-zinc-200 dark:border-white/10">
            <div className="text-[11px] font-mono-data uppercase text-zinc-500">
              Key Productions
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeNode.associatedProductions.map((pSlug) => {
                const p = PRODUCTIONS.find((item) => item.slug === pSlug);
                if (!p) return null;
                return (
                  <button
                    key={pSlug}
                    type="button"
                    onClick={() => navigate(`/productions/${p.slug}`)}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/15 text-zinc-900 dark:text-white"
                  >
                    {p.title}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Classification Reference */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-mono-data uppercase tracking-widest text-zinc-500">
          <Compass className="w-4 h-4" />
          <span>Cosmological Taxonomy</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CLASSIFICATION_GUIDES.map((item) => (
            <div key={item.title} className="liquid-glass rounded-2xl p-5 space-y-2">
              <h3 className="font-display font-bold text-lg text-zinc-950 dark:text-white">
                {item.title}
              </h3>
              <div className="text-[11px] font-mono-data text-zinc-500">{item.example}</div>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
