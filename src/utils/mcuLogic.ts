import type {
  Artifact,
  Character,
  ComicsComparison,
  LocationOrOrg,
  MultiverseNode,
  MysteryEntry,
  Production,
  ProductionType,
  TimelineEvent,
  UpcomingProject,
  WatchOrderGuide,
} from '../types/mcu';
import type { SpoilerMode } from './indexedDbStorage';

export interface McuDataset {
  productions: Production[];
  characters: Character[];
  events: TimelineEvent[];
  multiverseNodes: MultiverseNode[];
  artifacts: Artifact[];
  locations: LocationOrOrg[];
  upcoming: UpcomingProject[];
}

export interface DirectoryFilters {
  search: string;
  year: string;
  phase: string;
  saga: string;
  sort: 'release-asc' | 'release-desc' | 'chrono-asc' | 'chrono-desc' | 'title-asc';
  type: 'all' | ProductionType;
  universe: string;
  character: string;
  genre: string;
  watched: 'all' | 'watched' | 'unwatched';
  releaseStatus: 'all' | 'released' | 'upcoming';
}

export const DEFAULT_DIRECTORY_FILTERS: DirectoryFilters = {
  search: '',
  year: 'all',
  phase: 'all',
  saga: 'all',
  sort: 'release-asc',
  type: 'all',
  universe: 'all',
  character: 'all',
  genre: 'all',
  watched: 'all',
  releaseStatus: 'all',
};

export interface SearchResultItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category:
    | 'Production'
    | 'Character'
    | 'Event'
    | 'Artifact'
    | 'Location'
    | 'Multiverse'
    | 'Upcoming';
  route: string;
  accentColor: string;
  score: number;
}

export interface WatchPlanSummary {
  guideId: string;
  guideTitle: string;
  totalItems: number;
  watchedItems: number;
  completionPercent: number;
  totalMinutes: number;
  remainingMinutes: number;
  nextRecommended: Production | null;
  budgetFitProductions: Production[];
  budgetTotalMinutes: number;
}

export interface DatabaseValidationReport {
  valid: boolean;
  errors: string[];
  warnings: string[];
  counts: {
    productions: number;
    characters: number;
    events: number;
    multiverseNodes: number;
    artifacts: number;
    locations: number;
    upcoming: number;
  };
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getRelativeLuminance(hex: string): number {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const channels = [0, 2, 4].map((idx) => {
    const v = (parseInt(full.slice(idx, idx + 2), 16) || 0) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function getAccessibleAccentOnSurface(
  hex: string,
  surface: 'dark' | 'light'
): string {
  const lum = getRelativeLuminance(hex);
  if (surface === 'dark' && lum < 0.2) {
    return '#E5E7EB';
  }
  if (surface === 'light' && lum > 0.65) {
    return '#18181B';
  }
  return hex;
}

export function formatRuntime(minutes: number | null | undefined): string {
  if (!minutes || minutes <= 0) return 'TBD';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function levenshteinDistance(a: string, b: string): number {
  const s = a.toLowerCase();
  const t = b.toLowerCase();
  if (s === t) return 0;
  if (s.length === 0) return t.length;
  if (t.length === 0) return s.length;

  const dp: number[] = Array.from({ length: t.length + 1 }, (_, i) => i);
  for (let i = 1; i <= s.length; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= t.length; j++) {
      const temp = dp[j];
      if (s[i - 1] === t[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = Math.min(prev, dp[j], dp[j - 1]) + 1;
      }
      prev = temp;
    }
  }
  return dp[t.length];
}

export function computeFuzzyMatchScore(query: string, targets: string[]): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;

  let best = 0;
  const queryTokens = q.split(/\s+/).filter(Boolean);

  for (const rawTarget of targets) {
    if (!rawTarget) continue;
    const target = rawTarget.toLowerCase();
    if (target === q) return 100;
    if (target.startsWith(q)) best = Math.max(best, 92);
    else if (target.includes(q)) best = Math.max(best, 78);

    // Token-based and typo-tolerant matching
    const targetWords = target.split(/[\s\-:.,/()]+/).filter(Boolean);
    let tokenScoreSum = 0;
    let matchedTokens = 0;

    for (const qt of queryTokens) {
      if (qt.length < 2) continue;
      if (target.includes(qt)) {
        matchedTokens += 1;
        tokenScoreSum += 22;
        continue;
      }
      // Check typo tolerance (distance <= 2 for longer words)
      const maxDist = qt.length >= 6 ? 2 : qt.length >= 4 ? 1 : 0;
      if (maxDist > 0) {
        let closest = Infinity;
        for (const tw of targetWords) {
          if (Math.abs(tw.length - qt.length) > maxDist) continue;
          const d = levenshteinDistance(qt, tw);
          if (d < closest) closest = d;
        }
        if (closest <= maxDist) {
          matchedTokens += 1;
          tokenScoreSum += closest === 1 ? 16 : 11;
        }
      }
    }

    if (matchedTokens > 0) {
      const ratioBonus =
        queryTokens.length > 0 ? Math.round((matchedTokens / queryTokens.length) * 40) : 0;
      best = Math.max(best, Math.min(89, tokenScoreSum + ratioBonus));
    }
  }

  return best;
}

export function searchEncyclopedia(
  query: string,
  dataset: McuDataset,
  categoryFilter: SearchResultItem['category'] | 'All' = 'All'
): SearchResultItem[] {
  const q = query.trim();
  if (!q) return [];

  const lower = q.toLowerCase();
  const results: SearchResultItem[] = [];

  // Natural-language helper: "before <title>"
  const beforeMatch = lower.match(/^(?:movies?|watch|what comes)?\s*before\s+(.+)$/);
  if (beforeMatch) {
    const targetQuery = beforeMatch[1].trim();
    const matchedProd = dataset.productions.find((p) =>
      p.title.toLowerCase().includes(targetQuery)
    );
    if (matchedProd && matchedProd.chronologicalOrder !== null) {
      const prereqs = dataset.productions
        .filter(
          (p) =>
            p.chronologicalOrder !== null &&
            p.chronologicalOrder < matchedProd.chronologicalOrder!
        )
        .sort((a, b) => (b.chronologicalOrder ?? 0) - (a.chronologicalOrder ?? 0))
        .slice(0, 6);

      for (const p of prereqs) {
        results.push({
          id: p.id,
          slug: p.slug,
          title: p.title,
          subtitle: `Chronological #${p.chronologicalOrder} · Before ${matchedProd.title}`,
          category: 'Production',
          route: `/productions/${p.slug}`,
          accentColor: p.theme.primary,
          score: 95,
        });
      }
    }
  }

  if (categoryFilter === 'All' || categoryFilter === 'Production') {
    for (const p of dataset.productions) {
      const targets = [
        p.title,
        p.phase,
        p.saga,
        p.universeId,
        p.chronologicalPeriod,
        ...p.genres,
        ...p.cast.map((c) => `${c.actor} ${c.character}`),
        ...p.featuredArtifacts,
        ...p.featuredLocations,
      ];
      const score = computeFuzzyMatchScore(q, targets);
      if (score >= 30) {
        results.push({
          id: p.id,
          slug: p.slug,
          title: p.title,
          subtitle: `${p.phase} · ${p.releaseYear ?? 'TBD'} · ${p.canonStatus}`,
          category: 'Production',
          route: `/productions/${p.slug}`,
          accentColor: p.theme.primary,
          score,
        });
      }
    }
  }

  if (categoryFilter === 'All' || categoryFilter === 'Character') {
    for (const c of dataset.characters) {
      const targets = [
        c.name,
        ...c.aliases,
        c.actor,
        c.category,
        ...c.affiliations,
        ...c.equipment,
      ];
      const score = computeFuzzyMatchScore(q, targets);
      if (score >= 30) {
        results.push({
          id: c.id,
          slug: c.slug,
          title: c.name,
          subtitle: `${c.aliases[0] ?? c.category} · ${c.actor}`,
          category: 'Character',
          route: `/characters/${c.slug}`,
          accentColor: c.accentColor,
          score,
        });
      }
    }
  }

  if (categoryFilter === 'All' || categoryFilter === 'Event') {
    for (const e of dataset.events) {
      const score = computeFuzzyMatchScore(q, [
        e.title,
        e.era,
        e.inUniverseDate,
        e.locationName,
        e.summary,
      ]);
      if (score >= 32) {
        results.push({
          id: e.id,
          slug: e.slug,
          title: e.title,
          subtitle: `${e.inUniverseDate} · ${e.era}`,
          category: 'Event',
          route: `/events/${e.slug}`,
          accentColor: e.accentColor,
          score,
        });
      }
    }
  }

  if (categoryFilter === 'All' || categoryFilter === 'Artifact') {
    for (const a of dataset.artifacts) {
      const score = computeFuzzyMatchScore(q, [
        a.name,
        a.category,
        a.origin,
        ...a.owners,
      ]);
      if (score >= 32) {
        results.push({
          id: a.id,
          slug: a.slug,
          title: a.name,
          subtitle: `${a.category} · ${a.origin}`,
          category: 'Artifact',
          route: `/artifacts/${a.slug}`,
          accentColor: a.color,
          score,
        });
      }
    }
  }

  if (categoryFilter === 'All' || categoryFilter === 'Location') {
    for (const l of dataset.locations) {
      const score = computeFuzzyMatchScore(q, [
        l.name,
        l.kind,
        l.universeId,
        l.summary,
      ]);
      if (score >= 32) {
        results.push({
          id: l.id,
          slug: l.slug,
          title: l.name,
          subtitle: `${l.kind} · ${l.universeId}`,
          category: 'Location',
          route: `/locations/${l.slug}`,
          accentColor: l.accentColor,
          score,
        });
      }
    }
  }

  if (categoryFilter === 'All' || categoryFilter === 'Multiverse') {
    for (const m of dataset.multiverseNodes) {
      const score = computeFuzzyMatchScore(q, [
        m.name,
        m.designation,
        m.classification,
        m.description,
      ]);
      if (score >= 32) {
        results.push({
          id: m.id,
          slug: m.slug,
          title: m.name,
          subtitle: `${m.designation} · ${m.classification}`,
          category: 'Multiverse',
          route: `/multiverse?node=${m.slug}`,
          accentColor: m.color,
          score,
        });
      }
    }
  }

  if (categoryFilter === 'All' || categoryFilter === 'Upcoming') {
    for (const u of dataset.upcoming) {
      const score = computeFuzzyMatchScore(q, [
        u.title,
        u.format,
        u.phase,
        ...u.confirmedCast.map((c) => `${c.actor} ${c.character}`),
      ]);
      if (score >= 32) {
        results.push({
          id: u.id,
          slug: u.slug,
          title: u.title,
          subtitle: `${u.format} · ${u.releaseDate}`,
          category: 'Upcoming',
          route: `/upcoming#${u.slug}`,
          accentColor: u.accentColor,
          score,
        });
      }
    }
  }

  // Deduplicate by category+slug keeping highest score
  const deduped = new Map<string, SearchResultItem>();
  for (const item of results) {
    const key = `${item.category}:${item.slug}`;
    const existing = deduped.get(key);
    if (!existing || item.score > existing.score) {
      deduped.set(key, item);
    }
  }

  return Array.from(deduped.values()).sort((a, b) => b.score - a.score);
}

export function filterAndSortProductions(
  productions: Production[],
  filters: DirectoryFilters,
  watchedIds: string[]
): Production[] {
  const watchedSet = new Set(watchedIds);

  const filtered = productions.filter((p) => {
    if (filters.type !== 'all' && p.type !== filters.type) return false;
    if (filters.phase !== 'all' && p.phase !== filters.phase) return false;
    if (filters.saga !== 'all' && p.saga !== filters.saga) return false;
    if (filters.universe !== 'all' && p.universeId !== filters.universe) return false;
    if (filters.year !== 'all' && String(p.releaseYear ?? '') !== filters.year) {
      return false;
    }
    if (filters.genre !== 'all' && !p.genres.includes(filters.genre)) return false;
    if (
      filters.character !== 'all' &&
      !p.cast.some((c) => c.characterSlug === filters.character)
    ) {
      return false;
    }
    if (filters.watched === 'watched' && !watchedSet.has(p.id)) return false;
    if (filters.watched === 'unwatched' && watchedSet.has(p.id)) return false;

    if (filters.releaseStatus === 'released' && p.status !== 'Released') return false;
    if (
      filters.releaseStatus === 'upcoming' &&
      p.status !== 'Upcoming' &&
      p.status !== 'Announced'
    ) {
      return false;
    }

    if (filters.search.trim()) {
      const score = computeFuzzyMatchScore(filters.search, [
        p.title,
        p.synopsis,
        p.phase,
        p.saga,
        ...p.genres,
        ...p.cast.map((c) => `${c.actor} ${c.character}`),
      ]);
      if (score < 30) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (filters.sort) {
      case 'release-asc':
        return (a.releaseDate || '9999').localeCompare(b.releaseDate || '9999');
      case 'release-desc':
        return (b.releaseDate || '0000').localeCompare(a.releaseDate || '0000');
      case 'chrono-asc':
        return (a.chronologicalOrder ?? 9999) - (b.chronologicalOrder ?? 9999);
      case 'chrono-desc':
        return (b.chronologicalOrder ?? -1) - (a.chronologicalOrder ?? -1);
      case 'title-asc':
        return a.title.localeCompare(b.title);
      default:
        return 0;
    }
  });

  return sorted;
}

export function generateWatchPlan(
  guide: WatchOrderGuide,
  productions: Production[],
  hoursAvailable: number,
  watchedIds: string[]
): WatchPlanSummary {
  const bySlug = new Map(productions.map((p) => [p.slug, p]));
  const watchedSet = new Set(watchedIds);

  const orderedProductions = guide.productionSlugs
    .map((slug) => bySlug.get(slug))
    .filter((p): p is Production => Boolean(p));

  const totalItems = orderedProductions.length;
  const watchedItems = orderedProductions.filter((p) => watchedSet.has(p.id)).length;
  const completionPercent =
    totalItems > 0 ? Math.round((watchedItems / totalItems) * 100) : 0;

  let totalMinutes = 0;
  let remainingMinutes = 0;
  let nextRecommended: Production | null = null;

  for (const p of orderedProductions) {
    const mins = p.runtimeMinutes ?? 120;
    totalMinutes += mins;
    if (!watchedSet.has(p.id)) {
      remainingMinutes += mins;
      if (!nextRecommended) {
        nextRecommended = p;
      }
    }
  }

  const budgetMinutes = Math.max(0, Math.round(hoursAvailable * 60));
  const budgetFitProductions: Production[] = [];
  let budgetTotalMinutes = 0;

  for (const p of orderedProductions) {
    if (watchedSet.has(p.id)) continue;
    const mins = p.runtimeMinutes ?? 120;
    if (budgetTotalMinutes + mins <= budgetMinutes || budgetFitProductions.length === 0 && mins <= budgetMinutes) {
      budgetFitProductions.push(p);
      budgetTotalMinutes += mins;
    }
  }

  return {
    guideId: guide.id,
    guideTitle: guide.title,
    totalItems,
    watchedItems,
    completionPercent,
    totalMinutes,
    remainingMinutes,
    nextRecommended,
    budgetFitProductions,
    budgetTotalMinutes,
  };
}

export function buildGroundingContext(question: string, dataset: McuDataset): string {
  const hits = searchEncyclopedia(question, dataset).slice(0, 8);
  if (hits.length === 0) {
    return `MCU NEXUS Archive Summary: ${dataset.productions.length} productions across Phases 1-6, ${dataset.characters.length} character dossiers, ${dataset.events.length} historical timeline events, ${dataset.artifacts.length} artifacts, ${dataset.multiverseNodes.length} multiverse nodes.`;
  }

  const prodMap = new Map(dataset.productions.map((p) => [p.slug, p]));
  const charMap = new Map(dataset.characters.map((c) => [c.slug, c]));
  const eventMap = new Map(dataset.events.map((e) => [e.slug, e]));
  const artifactMap = new Map(dataset.artifacts.map((a) => [a.slug, a]));

  const lines: string[] = [];
  for (const hit of hits) {
    if (hit.category === 'Production') {
      const p = prodMap.get(hit.slug);
      if (p) {
        lines.push(
          `[Production: ${p.title}] Phase: ${p.phase} | Saga: ${p.saga} | Canon: ${p.canonStatus} | Release: ${p.releaseDate} | Chrono #${p.chronologicalOrder ?? 'N/A'} (${p.chronologicalPeriod}) | Synopsis: ${p.synopsis} | Impact: ${p.mcuImpact}`
        );
      }
    } else if (hit.category === 'Character') {
      const c = charMap.get(hit.slug);
      if (c) {
        lines.push(
          `[Character: ${c.name}] Aliases: ${c.aliases.join(', ')} | Universe: ${c.universeId} | Status: ${c.status} | Origin: ${c.origin} | Bio: ${c.biography}`
        );
      }
    } else if (hit.category === 'Event') {
      const e = eventMap.get(hit.slug);
      if (e) {
        lines.push(
          `[Timeline Event: ${e.title}] Date: ${e.inUniverseDate} (${e.dateConfidence}) | Era: ${e.era} | Summary: ${e.summary} | Consequences: ${e.consequences.join('; ')}`
        );
      }
    } else if (hit.category === 'Artifact') {
      const a = artifactMap.get(hit.slug);
      if (a) {
        lines.push(
          `[Artifact: ${a.name}] Category: ${a.category} | Origin: ${a.origin} | Status: ${a.currentStatus} | History: ${a.history}`
        );
      }
    } else {
      lines.push(`[${hit.category}: ${hit.title}] ${hit.subtitle}`);
    }
  }

  return lines.join('\n');
}

export function validateMcuDatabase(dataset: McuDataset): DatabaseValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  const checkUnique = <T extends { id: string; slug: string }>(
    label: string,
    items: T[]
  ) => {
    const ids = new Set<string>();
    const slugs = new Set<string>();
    for (const item of items) {
      if (ids.has(item.id)) errors.push(`Duplicate ${label} id: ${item.id}`);
      if (slugs.has(item.slug)) errors.push(`Duplicate ${label} slug: ${item.slug}`);
      ids.add(item.id);
      slugs.add(item.slug);
    }
  };

  checkUnique('production', dataset.productions);
  checkUnique('character', dataset.characters);
  checkUnique('event', dataset.events);
  checkUnique('multiverseNode', dataset.multiverseNodes);
  checkUnique('artifact', dataset.artifacts);
  checkUnique('location', dataset.locations);
  checkUnique('upcoming', dataset.upcoming);

  const prodSlugs = new Set(dataset.productions.map((p) => p.slug));
  const upcomingSlugs = new Set(dataset.upcoming.map((u) => u.slug));
  const charSlugs = new Set(dataset.characters.map((c) => c.slug));
  const eventSlugs = new Set(dataset.events.map((e) => e.slug));
  const nodeIds = new Set(dataset.multiverseNodes.map((n) => n.id));
  const nodeSlugs = new Set(dataset.multiverseNodes.map((n) => n.slug));
  const artifactSlugs = new Set(dataset.artifacts.map((a) => a.slug));
  const locationSlugs = new Set(dataset.locations.map((l) => l.slug));

  for (const p of dataset.productions) {
    for (const c of p.cast) {
      if (c.characterSlug && !charSlugs.has(c.characterSlug)) {
        errors.push(`Production "${p.slug}" references missing characterSlug "${c.characterSlug}"`);
      }
    }
    for (const prev of p.previousConnections) {
      if (!prodSlugs.has(prev) && !upcomingSlugs.has(prev)) {
        errors.push(`Production "${p.slug}" previousConnection "${prev}" does not exist`);
      }
    }
    for (const next of p.nextConnections) {
      if (!prodSlugs.has(next) && !upcomingSlugs.has(next)) {
        errors.push(`Production "${p.slug}" nextConnection "${next}" does not exist`);
      }
    }
    for (const art of p.featuredArtifacts) {
      if (!artifactSlugs.has(art)) {
        warnings.push(`Production "${p.slug}" references unindexed artifact "${art}"`);
      }
    }
    for (const loc of p.featuredLocations) {
      if (!locationSlugs.has(loc) && !nodeSlugs.has(loc)) {
        warnings.push(`Production "${p.slug}" references unindexed location "${loc}"`);
      }
    }
  }

  for (const ch of dataset.characters) {
    if (!prodSlugs.has(ch.firstAppearanceSlug)) {
      errors.push(`Character "${ch.slug}" missing firstAppearanceSlug "${ch.firstAppearanceSlug}"`);
    }
    if (!prodSlugs.has(ch.latestAppearanceSlug)) {
      errors.push(`Character "${ch.slug}" missing latestAppearanceSlug "${ch.latestAppearanceSlug}"`);
    }
    for (const app of ch.appearances) {
      if (!prodSlugs.has(app)) {
        errors.push(`Character "${ch.slug}" references missing production "${app}"`);
      }
    }
    for (const rel of ch.relationships) {
      if (!charSlugs.has(rel.targetSlug)) {
        warnings.push(`Character "${ch.slug}" relationship targets unindexed character "${rel.targetSlug}"`);
      }
    }
  }

  for (const ev of dataset.events) {
    for (const cause of ev.causedByEventSlugs) {
      if (!eventSlugs.has(cause)) {
        errors.push(`Event "${ev.slug}" causedByEventSlug "${cause}" does not exist`);
      }
    }
    for (const lead of ev.leadsToEventSlugs) {
      if (!eventSlugs.has(lead)) {
        errors.push(`Event "${ev.slug}" leadsToEventSlug "${lead}" does not exist`);
      }
    }
    for (const prod of ev.associatedProductions) {
      if (!prodSlugs.has(prod)) {
        errors.push(`Event "${ev.slug}" references missing production "${prod}"`);
      }
    }
  }

  for (const node of dataset.multiverseNodes) {
    for (const conn of node.connections) {
      if (!nodeIds.has(conn.targetId)) {
        errors.push(`Multiverse node "${node.id}" references missing targetId "${conn.targetId}"`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    counts: {
      productions: dataset.productions.length,
      characters: dataset.characters.length,
      events: dataset.events.length,
      multiverseNodes: dataset.multiverseNodes.length,
      artifacts: dataset.artifacts.length,
      locations: dataset.locations.length,
      upcoming: dataset.upcoming.length,
    },
  };
}

export interface SpoilerEvaluationPolicy {
  mode: SpoilerMode;
  watchedIds: string[];
  boundarySlug: string | null;
  productions: Production[];
}

/**
 * Evaluates whether a production's plot/twist/post-credit spoilers should be masked.
 * - 'all-spoilers': always unmasked (returns false)
 * - 'spoiler-free': always masked unless user explicitly wants spoilers (returns true)
 * - 'watched-only': unmasked if watched OR if at/before selected viewing boundary
 */
export function isProductionSpoiledByPolicy(
  prod: Production,
  policy: SpoilerEvaluationPolicy
): boolean {
  if (policy.mode === 'all-spoilers') return false;
  if (policy.mode === 'spoiler-free') return true;

  if (policy.watchedIds.includes(prod.id)) return false;

  if (policy.boundarySlug) {
    const boundary = policy.productions.find((p) => p.slug === policy.boundarySlug);
    if (boundary) {
      if (
        boundary.chronologicalOrder !== null &&
        prod.chronologicalOrder !== null &&
        prod.chronologicalOrder <= boundary.chronologicalOrder
      ) {
        return false;
      }
      if (
        boundary.releaseDate &&
        prod.releaseDate &&
        prod.releaseDate <= boundary.releaseDate
      ) {
        return false;
      }
    }
  }

  return true;
}

export interface PostCreditEntry {
  id: string;
  productionId: string;
  productionSlug: string;
  productionTitle: string;
  phase: string;
  releaseDate: string;
  releaseYear: number | null;
  chronologicalOrder: number | null;
  sceneOrder: string;
  sceneType: 'Mid-Credits' | 'Post-Credits' | 'Teaser / Finale Tag';
  description: string;
  significance: string;
  resolutionStatus: 'Paid Off' | 'Pending Payoff' | 'Comedic / Self-Contained';
  accentColor: string;
  linkedMysteries: string[];
}

export function buildPostCreditIndex(
  productions: Production[],
  mysteries: MysteryEntry[] = []
): PostCreditEntry[] {
  const entries: PostCreditEntry[] = [];

  for (const p of productions) {
    p.postCreditScenes.forEach((pcs, idx) => {
      const lowerOrder = pcs.order.toLowerCase();
      const sceneType: PostCreditEntry['sceneType'] = lowerOrder.includes('mid')
        ? 'Mid-Credits'
        : lowerOrder.includes('post') || lowerOrder.includes('end')
          ? 'Post-Credits'
          : 'Teaser / Finale Tag';

      const sigLower = `${pcs.description} ${pcs.significance}`.toLowerCase();
      const matchingMysteries = mysteries
        .filter((m) => m.relatedProductionSlugs.includes(p.slug))
        .map((m) => m.slug);

      let resolutionStatus: PostCreditEntry['resolutionStatus'] = 'Paid Off';
      if (
        sigLower.includes('comedic') ||
        sigLower.includes('humor') ||
        sigLower.includes('shawarma') ||
        sigLower.includes('patience') ||
        sigLower.includes('musical') ||
        sigLower.includes('ant playing')
      ) {
        resolutionStatus = 'Comedic / Self-Contained';
      } else if (
        matchingMysteries.some((ms) => {
          const mysteryObj = mysteries.find((m) => m.slug === ms);
          return mysteryObj?.resolutionStatus === 'Unresolved';
        }) ||
        p.releaseYear === null ||
        (p.releaseYear >= 2021 &&
          (sigLower.includes('incursion') ||
            sigLower.includes('beacon') ||
            sigLower.includes('doom') ||
            sigLower.includes('franklin') ||
            sigLower.includes('monica') ||
            sigLower.includes('symbiote') ||
            sigLower.includes('doomsday') ||
            sigLower.includes('power broker') ||
            sigLower.includes('starfox')))
      ) {
        resolutionStatus = 'Pending Payoff';
      }

      entries.push({
        id: `${p.id}-pcs-${idx}`,
        productionId: p.id,
        productionSlug: p.slug,
        productionTitle: p.title,
        phase: p.phase,
        releaseDate: p.releaseDate,
        releaseYear: p.releaseYear,
        chronologicalOrder: p.chronologicalOrder,
        sceneOrder: pcs.order,
        sceneType,
        description: pcs.description,
        significance: pcs.significance,
        resolutionStatus,
        accentColor: p.theme.primary,
        linkedMysteries: matchingMysteries,
      });
    });
  }

  return entries.sort((a, b) => (a.releaseDate || '9999').localeCompare(b.releaseDate || '9999'));
}

export interface DatabaseCoverageReport {
  generatedAt: string;
  validation: DatabaseValidationReport;
  counts: {
    productions: number;
    characters: number;
    events: number;
    multiverseNodes: number;
    artifacts: number;
    locations: number;
    upcoming: number;
    postCreditScenes: number;
    mysteries: number;
    comicsComparisons: number;
  };
  completeness: {
    productionsWithPlot: number;
    productionsWithSources: number;
    productionsWithSeasonsOrRuntime: number;
    charactersWithStats: number;
    charactersWithTimeline: number;
    resolvedMysteries: number;
    unresolvedMysteries: number;
  };
  researchGaps: string[];
}

export function generateDatabaseCoverageReport(
  dataset: McuDataset,
  mysteries: MysteryEntry[],
  comparisons: ComicsComparison[]
): DatabaseCoverageReport {
  const validation = validateMcuDatabase(dataset);
  const postCredits = buildPostCreditIndex(dataset.productions, mysteries);
  const researchGaps: string[] = [];

  for (const p of dataset.productions) {
    if (p.status === 'Released' && !p.boxOffice && p.type === 'movie') {
      researchGaps.push(`Movie "${p.title}" is missing boxOffice revenue entry.`);
    }
    if (p.sources.length === 0) {
      researchGaps.push(`Production "${p.title}" has no cited reference source.`);
    }
  }

  for (const ch of dataset.characters) {
    if (ch.personalTimeline.length === 0) {
      researchGaps.push(`Character "${ch.name}" has an empty personalTimeline.`);
    }
  }

  for (const u of dataset.upcoming) {
    if (!u.releaseTimestamp) {
      researchGaps.push(`Upcoming title "${u.title}" lacks a locked releaseTimestamp (${u.releaseDate}).`);
    }
  }

  return {
    generatedAt: new Date().toISOString(),
    validation,
    counts: {
      productions: dataset.productions.length,
      characters: dataset.characters.length,
      events: dataset.events.length,
      multiverseNodes: dataset.multiverseNodes.length,
      artifacts: dataset.artifacts.length,
      locations: dataset.locations.length,
      upcoming: dataset.upcoming.length,
      postCreditScenes: postCredits.length,
      mysteries: mysteries.length,
      comicsComparisons: comparisons.length,
    },
    completeness: {
      productionsWithPlot: dataset.productions.filter((p) => p.detailedPlot.trim().length > 40).length,
      productionsWithSources: dataset.productions.filter((p) => p.sources.length > 0).length,
      productionsWithSeasonsOrRuntime: dataset.productions.filter(
        (p) => (p.runtimeMinutes ?? 0) > 0 || (p.seasons?.length ?? 0) > 0
      ).length,
      charactersWithStats: dataset.characters.filter((c) => c.powerStats.intelligence > 0).length,
      charactersWithTimeline: dataset.characters.filter((c) => c.personalTimeline.length > 0).length,
      resolvedMysteries: mysteries.filter((m) => m.resolutionStatus !== 'Unresolved').length,
      unresolvedMysteries: mysteries.filter((m) => m.resolutionStatus === 'Unresolved').length,
    },
    researchGaps,
  };
}

