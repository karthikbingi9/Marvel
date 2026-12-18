import React, { useEffect, useMemo, useRef, useState } from 'react';
import cytoscape, { type Core } from 'cytoscape';
import {
  ArrowRight,
  Compass,
  Focus,
  Maximize2,
  Network,
  Route,
  Search,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ARTIFACTS,
  CHARACTERS,
  LOCATIONS_ORGS,
  MULTIVERSE_NODES,
  PRODUCTIONS,
  TIMELINE_EVENTS,
  UPCOMING_PROJECTS,
} from '../data/index';
import { useNexus } from '../context/NexusContext';
import {
  buildNexusKnowledgeGraph,
  findShortestKnowledgePath,
  GRAPH_RELATIONSHIP_TYPES,
  type GraphRelationshipType,
  type KnowledgeNode,
  type KnowledgeNodeType,
} from '../utils/nexusGraphLogic';

const ALL_NODE_TYPES: KnowledgeNodeType[] = [
  'Production',
  'Character',
  'Event',
  'Artifact',
  'Location',
  'Organization',
  'Multiverse',
];

export function NexusExplorerPage() {
  const { navigate, colorMode, setActiveTheme, isSlugSpoiled } = useNexus();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cyRef = useRef<Core | null>(null);

  const graph = useMemo(
    () =>
      buildNexusKnowledgeGraph({
        productions: PRODUCTIONS,
        characters: CHARACTERS,
        events: TIMELINE_EVENTS,
        multiverseNodes: MULTIVERSE_NODES,
        artifacts: ARTIFACTS,
        locations: LOCATIONS_ORGS,
        upcoming: UPCOMING_PROJECTS,
      }),
    []
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<Set<KnowledgeNodeType>>(
    () => new Set(ALL_NODE_TYPES)
  );
  const [selectedRelations, setSelectedRelations] = useState<Set<GraphRelationshipType>>(
    () => new Set(GRAPH_RELATIONSHIP_TYPES)
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string>('char:tony-stark');
  const [focusNeighborhood, setFocusNeighborhood] = useState<boolean>(true);
  const [pathStartId, setPathStartId] = useState<string>('char:tony-stark');
  const [pathEndId, setPathEndId] = useState<string>('art:infinity-gauntlet');

  const selectedNode = graph.nodeById.get(selectedNodeId) ?? graph.nodes[0];

  useEffect(() => {
    if (selectedNode) {
      setActiveTheme({
        primary: selectedNode.color,
        secondary: '#D4AF37',
        surfaceGlow: 'rgba(200, 16, 46, 0.22)',
        label: selectedNode.label,
      });
    }
    return () => setActiveTheme(null);
  }, [selectedNode, setActiveTheme]);

  const shortestPath = useMemo(() => {
    return findShortestKnowledgePath(graph, pathStartId, pathEndId, selectedRelations);
  }, [graph, pathStartId, pathEndId, selectedRelations]);

  const pathNodeIds = useMemo(
    () => new Set(shortestPath ? shortestPath.map((s) => s.node.id) : []),
    [shortestPath]
  );

  const pathEdgeIds = useMemo(
    () =>
      new Set(
        shortestPath
          ? shortestPath.map((s) => s.viaEdge?.id).filter((id): id is string => Boolean(id))
          : []
      ),
    [shortestPath]
  );

  const visibleSubgraph = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    let allowedNodeIds: Set<string> | null = null;
    if (focusNeighborhood && selectedNodeId) {
      allowedNodeIds = new Set([selectedNodeId, ...pathNodeIds]);
      for (const edge of graph.edges) {
        if (!selectedRelations.has(edge.relationship)) continue;
        if (edge.source === selectedNodeId) allowedNodeIds.add(edge.target);
        if (edge.target === selectedNodeId) allowedNodeIds.add(edge.source);
      }
    }

    const filteredNodes = graph.nodes.filter((n) => {
      if (pathNodeIds.has(n.id) || n.id === selectedNodeId) return true;
      if (!selectedTypes.has(n.type)) return false;
      if (allowedNodeIds && !allowedNodeIds.has(n.id)) return false;
      if (q && !n.label.toLowerCase().includes(q) && !n.subtitle.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    const nodeSet = new Set(filteredNodes.map((n) => n.id));
    const filteredEdges = graph.edges.filter(
      (e) =>
        (pathEdgeIds.has(e.id) || selectedRelations.has(e.relationship)) &&
        nodeSet.has(e.source) &&
        nodeSet.has(e.target)
    );

    return { nodes: filteredNodes, edges: filteredEdges };
  }, [
    graph,
    searchQuery,
    selectedTypes,
    selectedRelations,
    selectedNodeId,
    focusNeighborhood,
    pathNodeIds,
    pathEdgeIds,
  ]);

  // Render Cytoscape 2D Knowledge Graph
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const elements = [
      ...visibleSubgraph.nodes.map((n) => ({
        data: {
          id: n.id,
          label: n.label,
          nodeType: n.type,
          color: n.color,
          isSelected: n.id === selectedNodeId ? 1 : 0,
          inPath: pathNodeIds.has(n.id) ? 1 : 0,
        },
      })),
      ...visibleSubgraph.edges.map((e) => ({
        data: {
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.relationship,
          inPath: pathEdgeIds.has(e.id) ? 1 : 0,
        },
      })),
    ];

    const labelColor = colorMode === 'dark' ? '#FAFAFA' : '#09090B';
    const edgeColor = colorMode === 'dark' ? 'rgba(255,255,255,0.22)' : 'rgba(9,9,11,0.22)';

    const cy = cytoscape({
      container: el,
      elements,
      style: [
        {
          selector: 'node',
          style: {
            'background-color': 'data(color)',
            label: 'data(label)',
            color: labelColor,
            'font-size': 10,
            'font-family': 'Plus Jakarta Sans, sans-serif',
            'text-valign': 'bottom',
            'text-margin-y': 6,
            'text-wrap': 'ellipsis',
            'text-max-width': '110px',
            width: 24,
            height: 24,
            'border-width': 2,
            'border-color': '#FFFFFF',
            'border-opacity': 0.55,
          },
        },
        {
          selector: 'node[inPath = 1]',
          style: {
            width: 34,
            height: 34,
            'border-width': 3,
            'border-color': '#D4AF37',
            'border-opacity': 1,
          },
        },
        {
          selector: 'node[isSelected = 1]',
          style: {
            width: 40,
            height: 40,
            'border-width': 3.5,
            'border-color': '#C8102E',
            'border-opacity': 1,
            'font-weight': 'bold',
            'font-size': 12,
          },
        },
        {
          selector: 'edge',
          style: {
            width: 1.4,
            'line-color': edgeColor,
            'target-arrow-color': edgeColor,
            'target-arrow-shape': 'triangle',
            'curve-style': 'bezier',
            label: 'data(label)',
            'font-size': 8,
            color: colorMode === 'dark' ? '#A1A1AA' : '#52525B',
            'text-rotation': 'autorotate',
          },
        },
        {
          selector: 'edge[inPath = 1]',
          style: {
            width: 3,
            'line-color': '#D4AF37',
            'target-arrow-color': '#D4AF37',
            color: '#D4AF37',
            'font-weight': 'bold',
          },
        },
      ],
      layout:
        visibleSubgraph.nodes.length <= 55
          ? {
              name: 'concentric',
              animate: false,
              padding: 44,
              minNodeSpacing: 46,
              concentric: (node: { id: () => string }) =>
                node.id() === selectedNodeId ? 100 : pathNodeIds.has(node.id()) ? 50 : 10,
              levelWidth: () => 25,
            }
          : {
              name: 'cose',
              animate: false,
              padding: 36,
              nodeRepulsion: 18000,
              idealEdgeLength: 130,
            },
    });

    cy.on('tap', 'node', (evt) => {
      const tappedId = evt.target.id();
      if (tappedId) setSelectedNodeId(tappedId);
    });

    cyRef.current = cy;

    return () => {
      cy.destroy();
      cyRef.current = null;
    };
  }, [visibleSubgraph, colorMode, selectedNodeId, pathNodeIds, pathEdgeIds]);

  const selectedNodeEdges = useMemo(() => {
    if (!selectedNode) return [];
    return graph.edges
      .filter((e) => e.source === selectedNode.id || e.target === selectedNode.id)
      .slice(0, 24)
      .map((e) => {
        const otherId = e.source === selectedNode.id ? e.target : e.source;
        const other = graph.nodeById.get(otherId);
        return { edge: e, other };
      })
      .filter((item): item is { edge: typeof item.edge; other: KnowledgeNode } => Boolean(item.other));
  }, [graph, selectedNode]);

  const toggleNodeType = (t: KnowledgeNodeType) => {
    setSelectedTypes((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });
  };

  const toggleRelation = (rel: GraphRelationshipType) => {
    setSelectedRelations((prev) => {
      const next = new Set(prev);
      if (next.has(rel)) next.delete(rel);
      else next.add(rel);
      return next;
    });
  };

  const sortedAllNodes = useMemo(
    () => [...graph.nodes].sort((a, b) => a.label.localeCompare(b.label)),
    [graph.nodes]
  );

  const searchSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return graph.nodes
      .filter((n) => n.label.toLowerCase().includes(q) || n.type.toLowerCase().includes(q))
      .slice(0, 8);
  }, [graph.nodes, searchQuery]);

  const selectedSpoiled = selectedNode?.productionSlug
    ? isSlugSpoiled(selectedNode.productionSlug)
    : false;

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-24 pb-20 space-y-6">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 font-mono-data text-xs uppercase tracking-widest text-zinc-500">
            <Network className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
            <span>Interactive Knowledge Graph · {graph.nodes.length} Entities · {graph.edges.length} Edges</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-zinc-950 dark:text-white">
            Nexus Explorer
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
            Trace causal chains across Marvel Studios productions, characters, historical events,
            artifacts, locations, organizations, and multiverse dimensions—plus compute shortest verified connection paths.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFocusNeighborhood((v) => !v)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border ${
              focusNeighborhood
                ? 'text-white border-transparent'
                : 'liquid-glass text-zinc-800 dark:text-zinc-200'
            }`}
            style={focusNeighborhood ? { backgroundColor: 'var(--accent-primary)' } : undefined}
          >
            <Focus className="w-3.5 h-3.5" />
            <span>{focusNeighborhood ? 'Focus Mode: 1-Hop' : 'Full Graph Mode'}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/multiverse')}
            className="liquid-glass px-3 py-2 rounded-xl text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5"
          >
            <Compass className="w-3.5 h-3.5" style={{ color: 'var(--accent-secondary)' }} />
            <span>Open 3D Multiverse</span>
          </button>
        </div>
      </header>

      {/* Path Finder & Search Controls */}
      <section className="liquid-glass rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-4 space-y-1.5 relative">
            <label
              htmlFor="explorer-search"
              className="block font-mono-data text-[11px] uppercase tracking-wider text-zinc-500"
            >
              Find Entity in Graph
            </label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                id="explorer-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Tony Stark, Darkhold, Sokovia..."
                className="w-full pl-9 pr-3 py-2 rounded-xl text-sm bg-black/5 dark:bg-white/5 border border-zinc-300/60 dark:border-white/10 text-zinc-950 dark:text-white"
              />
            </div>
            {searchSuggestions.length > 0 && (
              <div className="absolute z-20 left-0 right-0 mt-1 liquid-glass rounded-xl p-1.5 max-h-56 overflow-y-auto space-y-1">
                {searchSuggestions.map((node) => (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => {
                      setSelectedNodeId(node.id);
                      setSearchQuery('');
                    }}
                    className="w-full text-left px-3 py-1.5 rounded-lg text-xs hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-between"
                  >
                    <span className="font-semibold text-zinc-900 dark:text-white">{node.label}</span>
                    <span className="font-mono-data text-[10px] text-zinc-500">{node.type}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-3 space-y-1.5">
            <label
              htmlFor="path-start-select"
              className="block font-mono-data text-[11px] uppercase tracking-wider text-zinc-500"
            >
              Connection Path: Source
            </label>
            <select
              id="path-start-select"
              value={pathStartId}
              onChange={(e) => setPathStartId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-zinc-300/60 dark:border-white/10 text-zinc-950 dark:text-white"
            >
              {sortedAllNodes.map((n) => (
                <option key={n.id} value={n.id}>
                  [{n.type}] {n.label}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3 space-y-1.5">
            <label
              htmlFor="path-end-select"
              className="block font-mono-data text-[11px] uppercase tracking-wider text-zinc-500"
            >
              Connection Path: Target
            </label>
            <select
              id="path-end-select"
              value={pathEndId}
              onChange={(e) => setPathEndId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-zinc-300/60 dark:border-white/10 text-zinc-950 dark:text-white"
            >
              {sortedAllNodes.map((n) => (
                <option key={n.id} value={n.id}>
                  [{n.type}] {n.label}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedNodeId(pathStartId)}
              className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-1.5"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Route className="w-3.5 h-3.5" />
              <span>Trace Path</span>
            </button>
          </div>
        </div>

        {/* Shortest Path Result Strip */}
        <div className="pt-2 border-t border-zinc-200/70 dark:border-white/10">
          <div className="font-mono-data text-[11px] uppercase tracking-wider text-zinc-500 mb-2">
            Verified Shortest Connection Path ({shortestPath ? `${shortestPath.length - 1} hops` : 'No path under current filters'})
          </div>
          {shortestPath ? (
            <div className="flex flex-wrap items-center gap-2">
              {shortestPath.map((step, i) => (
                <React.Fragment key={step.node.id}>
                  {i > 0 && step.viaEdge && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono-data px-2 py-0.5 rounded bg-black/5 dark:bg-white/5 text-zinc-500">
                      <ArrowRight className="w-3 h-3" />
                      {step.viaEdge.relationship}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedNodeId(step.node.id)}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-zinc-300/70 dark:border-white/15 text-zinc-900 dark:text-white hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    {step.node.label}
                  </button>
                </React.Fragment>
              ))}
            </div>
          ) : (
            <p className="text-xs text-amber-500">
              Enable additional relationship filters to connect these two entities.
            </p>
          )}
        </div>
      </section>

      {/* Main Graph Canvas + Side Inspector */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-3">
          <div className="liquid-glass rounded-2xl p-3 relative overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-zinc-200/60 dark:border-white/10">
              <div className="text-xs font-mono-data text-zinc-500">
                Showing {visibleSubgraph.nodes.length} nodes · {visibleSubgraph.edges.length} connections
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Zoom In Graph"
                  onClick={() => cyRef.current?.zoom(cyRef.current.zoom() * 1.25)}
                  className="p-1.5 rounded-lg border border-zinc-300/60 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Zoom Out Graph"
                  onClick={() => cyRef.current?.zoom(cyRef.current.zoom() * 0.8)}
                  className="p-1.5 rounded-lg border border-zinc-300/60 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Fit Graph to View"
                  onClick={() => cyRef.current?.fit(undefined, 32)}
                  className="p-1.5 rounded-lg border border-zinc-300/60 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div
              ref={containerRef}
              data-testid="nexus-explorer-canvas"
              className="w-full h-[500px] sm:h-[560px] rounded-xl bg-zinc-50 dark:bg-zinc-950/70"
            />
          </div>

          {/* Entity & Relationship Filters */}
          <div className="liquid-glass rounded-2xl p-4 space-y-3">
            <div>
              <div className="font-mono-data text-[11px] uppercase tracking-wider text-zinc-500 mb-2">
                Node Categories
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ALL_NODE_TYPES.map((t) => {
                  const active = selectedTypes.has(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleNodeType(t)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                        active
                          ? 'text-white border-transparent'
                          : 'border-zinc-300/60 dark:border-white/10 text-zinc-600 dark:text-zinc-400'
                      }`}
                      style={active ? { backgroundColor: 'var(--accent-primary)' } : undefined}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="font-mono-data text-[11px] uppercase tracking-wider text-zinc-500 mb-2">
                Relationship Types ({selectedRelations.size}/11 active)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {GRAPH_RELATIONSHIP_TYPES.map((rel) => {
                  const active = selectedRelations.has(rel);
                  return (
                    <button
                      key={rel}
                      type="button"
                      onClick={() => toggleRelation(rel)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-data border transition-colors ${
                        active
                          ? 'bg-zinc-900 text-white dark:bg-white dark:text-black border-transparent'
                          : 'border-zinc-300/60 dark:border-white/10 text-zinc-500'
                      }`}
                    >
                      {rel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Contextual Side Panel */}
        <aside className="lg:col-span-4 space-y-4">
          {selectedNode && (
            <div className="liquid-glass rounded-2xl p-5 space-y-4 sticky top-24">
              <div className="space-y-1">
                <div className="font-mono-data text-[11px] uppercase tracking-widest text-zinc-500">
                  {selectedNode.type}
                </div>
                <h2 className="font-display font-bold text-2xl text-zinc-950 dark:text-white">
                  {selectedNode.label}
                </h2>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  {selectedSpoiled
                    ? 'Details partially masked by active spoiler protection.'
                    : selectedNode.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigate(selectedNode.route)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                >
                  Open Full Dossier
                </button>
                <button
                  type="button"
                  onClick={() => setPathStartId(selectedNode.id)}
                  className="px-3 py-2 rounded-xl text-xs font-medium border border-zinc-300/70 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10"
                >
                  Set as Path Start
                </button>
                <button
                  type="button"
                  onClick={() => setPathEndId(selectedNode.id)}
                  className="px-3 py-2 rounded-xl text-xs font-medium border border-zinc-300/70 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10"
                >
                  Set as Path Target
                </button>
              </div>

              <div className="pt-3 border-t border-zinc-200/70 dark:border-white/10 space-y-2">
                <div className="font-mono-data text-[11px] uppercase tracking-wider text-zinc-500">
                  Direct Graph Connections ({selectedNodeEdges.length})
                </div>
                <div className="max-h-80 overflow-y-auto space-y-1.5 pr-1">
                  {selectedNodeEdges.map(({ edge, other }) => (
                    <button
                      key={`${edge.id}-${other.id}`}
                      type="button"
                      onClick={() => setSelectedNodeId(other.id)}
                      className="w-full text-left p-2.5 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-between gap-2 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
                          {other.label}
                        </div>
                        <div className="text-[11px] font-mono-data text-zinc-500 truncate">
                          {edge.relationship} · {other.type}
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
