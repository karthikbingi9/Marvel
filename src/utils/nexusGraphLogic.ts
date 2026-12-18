import type { McuDataset } from './mcuLogic';

export type KnowledgeNodeType =
  | 'Production'
  | 'Character'
  | 'Event'
  | 'Artifact'
  | 'Location'
  | 'Organization'
  | 'Multiverse';

export type GraphRelationshipType =
  | 'Appears in'
  | 'Related to'
  | 'Member of'
  | 'Caused by'
  | 'Leads to'
  | 'Located in'
  | 'Owns'
  | 'Created by'
  | 'Variant of'
  | 'Fought against'
  | 'Allied with';

export const GRAPH_RELATIONSHIP_TYPES: GraphRelationshipType[] = [
  'Appears in',
  'Related to',
  'Member of',
  'Caused by',
  'Leads to',
  'Located in',
  'Owns',
  'Created by',
  'Variant of',
  'Fought against',
  'Allied with',
];

export interface KnowledgeNode {
  id: string;
  slug: string;
  label: string;
  type: KnowledgeNodeType;
  subtitle: string;
  route: string;
  color: string;
  productionSlug?: string;
}

export interface KnowledgeEdge {
  id: string;
  source: string;
  target: string;
  relationship: GraphRelationshipType;
  note?: string;
}

export interface NexusKnowledgeGraph {
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
  nodeById: Map<string, KnowledgeNode>;
}

export interface KnowledgePathStep {
  node: KnowledgeNode;
  viaEdge: KnowledgeEdge | null;
}

export function buildNexusKnowledgeGraph(dataset: McuDataset): NexusKnowledgeGraph {
  const nodes: KnowledgeNode[] = [];
  const nodeById = new Map<string, KnowledgeNode>();
  const edges: KnowledgeEdge[] = [];
  const edgeKeys = new Set<string>();

  const addNode = (node: KnowledgeNode) => {
    if (nodeById.has(node.id)) return;
    nodes.push(node);
    nodeById.set(node.id, node);
  };

  const addEdge = (
    source: string,
    target: string,
    relationship: GraphRelationshipType,
    note?: string
  ) => {
    if (source === target) return;
    if (!nodeById.has(source) || !nodeById.has(target)) return;
    const key = `${source}->${target}:${relationship}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);
    edges.push({
      id: `edge-${edges.length + 1}`,
      source,
      target,
      relationship,
      note,
    });
  };

  const prodNodeId = (slug: string) => `prod:${slug}`;
  const charNodeId = (slug: string) => `char:${slug}`;
  const eventNodeId = (slug: string) => `event:${slug}`;
  const artNodeId = (slug: string) => `art:${slug}`;
  const locNodeId = (slug: string) => `loc:${slug}`;
  const mvNodeId = (slug: string) => `mv:${slug}`;

  for (const p of dataset.productions) {
    addNode({
      id: prodNodeId(p.slug),
      slug: p.slug,
      label: p.title,
      type: 'Production',
      subtitle: `${p.phase} · ${p.releaseYear ?? 'Upcoming'}`,
      route: `/productions/${p.slug}`,
      color: p.theme.primary,
      productionSlug: p.slug,
    });
  }

  for (const c of dataset.characters) {
    addNode({
      id: charNodeId(c.slug),
      slug: c.slug,
      label: c.name,
      type: 'Character',
      subtitle: `${c.category} · ${c.actor}`,
      route: `/characters/${c.slug}`,
      color: c.accentColor,
      productionSlug: c.firstAppearanceSlug,
    });
  }

  for (const e of dataset.events) {
    addNode({
      id: eventNodeId(e.slug),
      slug: e.slug,
      label: e.title,
      type: 'Event',
      subtitle: `${e.inUniverseDate} · ${e.era}`,
      route: `/events/${e.slug}`,
      color: e.accentColor,
      productionSlug: e.associatedProductions[0],
    });
  }

  for (const a of dataset.artifacts) {
    addNode({
      id: artNodeId(a.slug),
      slug: a.slug,
      label: a.name,
      type: 'Artifact',
      subtitle: a.category,
      route: `/artifacts/${a.slug}`,
      color: a.color,
      productionSlug: a.appearances[0],
    });
  }

  for (const l of dataset.locations) {
    const isOrg = l.kind === 'Organization' || l.kind === 'Team';
    addNode({
      id: locNodeId(l.slug),
      slug: l.slug,
      label: l.name,
      type: isOrg ? 'Organization' : 'Location',
      subtitle: `${l.kind} · ${l.universeId}`,
      route: `/locations/${l.slug}`,
      color: l.accentColor,
      productionSlug: l.appearances[0],
    });
  }

  for (const m of dataset.multiverseNodes) {
    addNode({
      id: mvNodeId(m.slug),
      slug: m.slug,
      label: m.name,
      type: 'Multiverse',
      subtitle: `${m.designation} · ${m.classification}`,
      route: `/multiverse?node=${m.slug}`,
      color: m.color,
      productionSlug: m.associatedProductions[0],
    });
  }

  // Name lookup maps for loose string references in arrays
  const charByName = new Map(dataset.characters.map((c) => [c.name.toLowerCase(), c.slug]));
  const locByName = new Map(dataset.locations.map((l) => [l.name.toLowerCase(), l.slug]));
  const mvById = new Map(dataset.multiverseNodes.map((m) => [m.id, m.slug]));
  const mvByName = new Map(dataset.multiverseNodes.map((m) => [m.name.toLowerCase(), m.slug]));
  const mvByDesignation = new Map(
    dataset.multiverseNodes.map((m) => [m.designation.toLowerCase(), m.slug])
  );

  // Production -> Continuity, Artifacts, Locations, Universes
  for (const p of dataset.productions) {
    const src = prodNodeId(p.slug);
    for (const nextSlug of p.nextConnections) {
      addEdge(src, prodNodeId(nextSlug), 'Leads to', 'Storyline continuation');
    }
    for (const prevSlug of p.previousConnections) {
      addEdge(src, prodNodeId(prevSlug), 'Caused by', 'Narrative prerequisite');
    }
    for (const artSlug of p.featuredArtifacts) {
      addEdge(artNodeId(artSlug), src, 'Appears in');
    }
    for (const locSlug of p.featuredLocations) {
      if (nodeById.has(locNodeId(locSlug))) {
        addEdge(src, locNodeId(locSlug), 'Located in');
      } else if (nodeById.has(mvNodeId(locSlug))) {
        addEdge(src, mvNodeId(locSlug), 'Located in');
      }
    }
    const mvSlug = mvByDesignation.get(p.universeId.toLowerCase());
    if (mvSlug) {
      addEdge(src, mvNodeId(mvSlug), 'Located in', p.universeId);
    }
  }

  // Character -> Productions, Relationships, Affiliations, Variants
  for (const c of dataset.characters) {
    const src = charNodeId(c.slug);
    for (const appSlug of c.appearances) {
      addEdge(src, prodNodeId(appSlug), 'Appears in');
    }
    for (const rel of c.relationships) {
      const dst = charNodeId(rel.targetSlug);
      if (rel.type === 'Rivalry') {
        addEdge(src, dst, 'Fought against', rel.note);
      } else if (rel.type === 'Alliance' || rel.type === 'Teammate' || rel.type === 'Friend') {
        addEdge(src, dst, 'Allied with', rel.note);
      } else if (rel.type === 'Creator') {
        addEdge(src, dst, 'Created by', rel.note);
      } else {
        addEdge(src, dst, 'Related to', rel.note);
      }
    }
    for (const aff of c.affiliations) {
      const affSlug = locByName.get(aff.toLowerCase());
      if (affSlug) {
        addEdge(src, locNodeId(affSlug), 'Member of', aff);
      }
    }
    if (c.variants.length > 0 && c.category === 'Variant') {
      addEdge(src, mvNodeId('branching-timelines-yggdrasil'), 'Variant of');
    }
  }

  // Specific iconic multiversal & creator/ownership anchors
  addEdge(charNodeId('tony-stark'), artNodeId('iron-man-armor'), 'Created by', 'Engineered Mark I–LXXXV');
  addEdge(charNodeId('tony-stark'), artNodeId('arc-reactor'), 'Created by', 'Synthesized clean reactor core');
  addEdge(charNodeId('ultron'), charNodeId('tony-stark'), 'Created by', 'Mind Stone AI neural network');
  addEdge(charNodeId('vision'), charNodeId('tony-stark'), 'Created by', 'J.A.R.V.I.S. & Vibranium synthesis');
  addEdge(charNodeId('loki'), mvNodeId('branching-timelines-yggdrasil'), 'Variant of', 'God of Stories');
  addEdge(charNodeId('steve-rogers'), artNodeId('captain-america-shield'), 'Owns');
  addEdge(charNodeId('sam-wilson'), artNodeId('captain-america-shield'), 'Owns');
  addEdge(charNodeId('thor'), artNodeId('mjolnir'), 'Owns');
  addEdge(charNodeId('thor'), artNodeId('stormbreaker'), 'Owns');
  addEdge(charNodeId('thanos'), artNodeId('infinity-gauntlet'), 'Owns');
  addEdge(charNodeId('kamala-khan'), artNodeId('quantum-bands'), 'Owns');
  addEdge(charNodeId('shang-chi'), artNodeId('ten-rings'), 'Owns');
  addEdge(charNodeId('wanda-maximoff'), artNodeId('darkhold'), 'Owns');

  // Artifact -> Owners & Appearances
  for (const a of dataset.artifacts) {
    const src = artNodeId(a.slug);
    for (const appSlug of a.appearances) {
      addEdge(src, prodNodeId(appSlug), 'Appears in');
    }
    for (const ownerName of a.owners) {
      const slugMatch = charByName.get(ownerName.toLowerCase());
      if (slugMatch) {
        addEdge(charNodeId(slugMatch), src, 'Owns');
      } else {
        for (const [nameLower, charSlug] of charByName.entries()) {
          if (ownerName.toLowerCase().includes(nameLower)) {
            addEdge(charNodeId(charSlug), src, 'Owns', ownerName);
          }
        }
      }
    }
  }

  // Events -> Causality, Characters, Locations, Productions
  for (const ev of dataset.events) {
    const src = eventNodeId(ev.slug);
    for (const cause of ev.causedByEventSlugs) {
      addEdge(src, eventNodeId(cause), 'Caused by');
    }
    for (const lead of ev.leadsToEventSlugs) {
      addEdge(src, eventNodeId(lead), 'Leads to');
    }
    for (const pSlug of ev.associatedProductions) {
      addEdge(src, prodNodeId(pSlug), 'Appears in');
    }
    if (nodeById.has(locNodeId(ev.locationSlug))) {
      addEdge(src, locNodeId(ev.locationSlug), 'Located in');
    }
    for (const charSlug of ev.participatingCharacters) {
      if (nodeById.has(charNodeId(charSlug))) {
        addEdge(charNodeId(charSlug), src, 'Appears in');
      }
    }
  }

  // Multiverse connections
  for (const mv of dataset.multiverseNodes) {
    const src = mvNodeId(mv.slug);
    for (const conn of mv.connections) {
      const targetSlug = mvById.get(conn.targetId);
      if (targetSlug) {
        addEdge(src, mvNodeId(targetSlug), 'Related to', conn.relationship);
      }
    }
    for (const charName of mv.keyCharacters) {
      const charSlug = charByName.get(charName.toLowerCase());
      if (charSlug) {
        addEdge(charNodeId(charSlug), src, 'Located in');
      }
    }
  }

  // Locations/Orgs -> Characters & Appearances
  for (const loc of dataset.locations) {
    const src = locNodeId(loc.slug);
    const isOrg = loc.kind === 'Organization' || loc.kind === 'Team';
    for (const cSlug of loc.associatedCharacters) {
      if (nodeById.has(charNodeId(cSlug))) {
        addEdge(charNodeId(cSlug), src, isOrg ? 'Member of' : 'Located in');
      }
    }
    for (const pSlug of loc.appearances) {
      addEdge(src, prodNodeId(pSlug), 'Appears in');
    }
    const mvSlug = mvByName.get(loc.universeId.toLowerCase()) || mvByDesignation.get(loc.universeId.toLowerCase());
    if (mvSlug) {
      addEdge(src, mvNodeId(mvSlug), 'Located in');
    }
  }

  return { nodes, edges, nodeById };
}

export function findShortestKnowledgePath(
  graph: NexusKnowledgeGraph,
  startNodeId: string,
  targetNodeId: string,
  allowedRelations?: Set<GraphRelationshipType>
): KnowledgePathStep[] | null {
  if (!graph.nodeById.has(startNodeId) || !graph.nodeById.has(targetNodeId)) {
    return null;
  }
  if (startNodeId === targetNodeId) {
    return [{ node: graph.nodeById.get(startNodeId)!, viaEdge: null }];
  }

  const adj = new Map<string, { neighborId: string; edge: KnowledgeEdge }[]>();
  for (const edge of graph.edges) {
    if (allowedRelations && !allowedRelations.has(edge.relationship)) continue;
    const listA = adj.get(edge.source) ?? [];
    listA.push({ neighborId: edge.target, edge });
    adj.set(edge.source, listA);

    const listB = adj.get(edge.target) ?? [];
    listB.push({ neighborId: edge.source, edge });
    adj.set(edge.target, listB);
  }

  const visited = new Set<string>([startNodeId]);
  const parent = new Map<string, { prevId: string; edge: KnowledgeEdge }>();
  const queue: string[] = [startNodeId];
  let head = 0;

  while (head < queue.length) {
    const curr = queue[head++];
    if (curr === targetNodeId) break;

    for (const { neighborId, edge } of adj.get(curr) ?? []) {
      if (visited.has(neighborId)) continue;
      visited.add(neighborId);
      parent.set(neighborId, { prevId: curr, edge });
      queue.push(neighborId);
    }
  }

  if (!visited.has(targetNodeId)) return null;

  const steps: KnowledgePathStep[] = [];
  let cursor: string | undefined = targetNodeId;
  while (cursor) {
    const link = parent.get(cursor);
    steps.push({
      node: graph.nodeById.get(cursor)!,
      viaEdge: link ? link.edge : null,
    });
    cursor = link?.prevId;
  }

  return steps.reverse();
}
