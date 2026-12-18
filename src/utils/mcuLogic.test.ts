import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  PRODUCTIONS,
  CHARACTERS,
  TIMELINE_EVENTS,
  MULTIVERSE_NODES,
  ARTIFACTS,
  LOCATIONS_ORGS,
  UPCOMING_PROJECTS,
  WATCH_ORDER_GUIDES,
  MCU_MYSTERIES,
  COMICS_COMPARISONS,
  INFINITY_STONE_ERAS,
  TECH_EVOLUTION_TIMELINE,
  CHARACTER_FAMILY_TREES,
} from '../data/index';
import {
  DEFAULT_DIRECTORY_FILTERS,
  filterAndSortProductions,
  generateWatchPlan,
  searchEncyclopedia,
  validateMcuDatabase,
  getAccessibleAccentOnSurface,
  formatRuntime,
  isProductionSpoiledByPolicy,
  buildPostCreditIndex,
  generateDatabaseCoverageReport,
} from './mcuLogic';
import {
  buildNexusKnowledgeGraph,
  findShortestKnowledgePath,
  GRAPH_RELATIONSHIP_TYPES,
} from './nexusGraphLogic';
import {
  createDefaultLibraryState,
  parseImportedUserLibrary,
} from './indexedDbStorage';

const dataset = {
  productions: PRODUCTIONS,
  characters: CHARACTERS,
  events: TIMELINE_EVENTS,
  multiverseNodes: MULTIVERSE_NODES,
  artifacts: ARTIFACTS,
  locations: LOCATIONS_ORGS,
  upcoming: UPCOMING_PROJECTS,
};

describe('MCU NEXUS Database Integrity', () => {
  it('passes zero-error cross-reference and uniqueness validation', () => {
    const report = validateMcuDatabase(dataset);
    assert.deepEqual(report.errors, [], `Database validation errors: ${report.errors.join(' | ')}`);
    assert.equal(report.valid, true);
    assert.ok(report.counts.productions >= 45, 'Expected rich production catalog');
    assert.ok(report.counts.characters >= 20, 'Expected rich character catalog');
    assert.ok(report.counts.events >= 15, 'Expected rich event catalog');
  });

  it('has valid productionSlugs in every watch order guide and valid mystery/comics cross-links', () => {
    const slugSet = new Set(PRODUCTIONS.map((p) => p.slug));
    const charSet = new Set(CHARACTERS.map((c) => c.slug));

    for (const guide of WATCH_ORDER_GUIDES) {
      assert.ok(guide.productionSlugs.length > 0, `Guide ${guide.id} should not be empty`);
      for (const slug of guide.productionSlugs) {
        assert.ok(slugSet.has(slug), `Watch guide "${guide.id}" references missing production slug "${slug}"`);
      }
    }

    for (const m of MCU_MYSTERIES) {
      assert.ok(slugSet.has(m.firstAppearanceSlug), `Mystery "${m.slug}" missing firstAppearanceSlug`);
      for (const ps of m.relatedProductionSlugs) {
        assert.ok(slugSet.has(ps), `Mystery "${m.slug}" references missing production "${ps}"`);
      }
      for (const cs of m.involvedCharacterSlugs) {
        assert.ok(charSet.has(cs), `Mystery "${m.slug}" references missing character "${cs}"`);
      }
    }

    for (const cmp of COMICS_COMPARISONS) {
      for (const ps of cmp.relatedProductionSlugs) {
        assert.ok(slugSet.has(ps), `Comparison "${cmp.slug}" references missing production "${ps}"`);
      }
      for (const cs of cmp.relatedCharacterSlugs) {
        assert.ok(charSet.has(cs), `Comparison "${cmp.slug}" references missing character "${cs}"`);
      }
    }

    assert.ok(INFINITY_STONE_ERAS.length >= 5);
    assert.ok(TECH_EVOLUTION_TIMELINE.length >= 10);
    assert.ok(CHARACTER_FAMILY_TREES.length >= 5);
  });
});

describe('Search Engine & Typo Tolerance', () => {
  it('resolves character aliases like God of Mischief', () => {
    const res = searchEncyclopedia('God of Mischief', dataset);
    assert.ok(res.some((r) => r.category === 'Character' && r.slug === 'loki'));
  });

  it('handles typos cleanly (e.g., Thanso -> Thanos, Wandavisin -> WandaVision)', () => {
    const res1 = searchEncyclopedia('Thanso', dataset);
    assert.ok(res1.some((r) => r.slug === 'thanos'), 'Expected Thanos match for typo "Thanso"');

    const res2 = searchEncyclopedia('Wandavisin', dataset);
    assert.ok(res2.some((r) => r.slug === 'wandavision'), 'Expected WandaVision match for typo "Wandavisin"');
  });

  it('answers natural-language chronological query "before Infinity War"', () => {
    const res = searchEncyclopedia('movies before Infinity War', dataset);
    assert.ok(res.length > 0);
    assert.ok(res.some((r) => r.slug === 'thor-ragnarok'));
  });
});

describe('Directory Filtering & Watch Planner', () => {
  it('filters by phase, watched status, and chronological sort', () => {
    const phase1 = filterAndSortProductions(
      PRODUCTIONS,
      { ...DEFAULT_DIRECTORY_FILTERS, phase: 'Phase 1', sort: 'chrono-asc' },
      ['prod-iron-man']
    );
    assert.equal(phase1[0].slug, 'captain-america-the-first-avenger');

    const unwatchedPhase1 = filterAndSortProductions(
      PRODUCTIONS,
      { ...DEFAULT_DIRECTORY_FILTERS, phase: 'Phase 1', watched: 'unwatched' },
      ['prod-iron-man']
    );
    assert.ok(!unwatchedPhase1.some((p) => p.id === 'prod-iron-man'));
  });

  it('calculates remaining time, completion %, and budget fit accurately', () => {
    const infinityGuide = WATCH_ORDER_GUIDES.find((g) => g.id === 'essential-avengers') ?? WATCH_ORDER_GUIDES[0];
    const firstProd = PRODUCTIONS.find((p) => p.slug === infinityGuide.productionSlugs[0]);
    assert.ok(firstProd);

    const plan = generateWatchPlan(infinityGuide, PRODUCTIONS, 5, [firstProd.id]);
    assert.equal(plan.watchedItems, 1);
    assert.ok(plan.completionPercent > 0 && plan.completionPercent < 100);
    assert.ok(plan.remainingMinutes < plan.totalMinutes);
    assert.ok(plan.budgetFitProductions.length >= 1);
    assert.ok(plan.nextRecommended && plan.nextRecommended.id !== firstProd.id);
  });

  it('preserves high-contrast fallback colors and runtime formatting', () => {
    assert.equal(getAccessibleAccentOnSurface('#0D0D0D', 'dark'), '#E5E7EB');
    assert.equal(getAccessibleAccentOnSurface('#FFFFFF', 'light'), '#18181B');
    assert.equal(formatRuntime(149), '2h 29m');
  });
});

describe('3-Mode Spoiler Protection & Post-Credit Index', () => {
  it('enforces spoiler-free, watched-only with boundary, and all-spoilers accurately', () => {
    const ironMan = PRODUCTIONS.find((p) => p.slug === 'iron-man')!;
    const endgame = PRODUCTIONS.find((p) => p.slug === 'avengers-endgame')!;

    assert.equal(
      isProductionSpoiledByPolicy(ironMan, {
        mode: 'spoiler-free',
        watchedIds: [ironMan.id],
        boundarySlug: null,
        productions: PRODUCTIONS,
      }),
      true
    );

    assert.equal(
      isProductionSpoiledByPolicy(endgame, {
        mode: 'all-spoilers',
        watchedIds: [],
        boundarySlug: null,
        productions: PRODUCTIONS,
      }),
      false
    );

    assert.equal(
      isProductionSpoiledByPolicy(ironMan, {
        mode: 'watched-only',
        watchedIds: [],
        boundarySlug: 'the-avengers',
        productions: PRODUCTIONS,
      }),
      false
    );

    assert.equal(
      isProductionSpoiledByPolicy(endgame, {
        mode: 'watched-only',
        watchedIds: [ironMan.id],
        boundarySlug: 'the-avengers',
        productions: PRODUCTIONS,
      }),
      true
    );
  });

  it('indexes post-credit scenes and generates non-empty coverage audit', () => {
    const pcs = buildPostCreditIndex(PRODUCTIONS, MCU_MYSTERIES);
    assert.ok(pcs.length >= 25, 'Expected rich post-credit archive');
    assert.ok(pcs.some((item) => item.resolutionStatus === 'Pending Payoff'));

    const audit = generateDatabaseCoverageReport(dataset, MCU_MYSTERIES, COMICS_COMPARISONS);
    assert.equal(audit.validation.valid, true);
    assert.equal(audit.counts.mysteries, MCU_MYSTERIES.length);
    assert.equal(audit.counts.comicsComparisons, COMICS_COMPARISONS.length);
  });
});

describe('Nexus Knowledge Graph & Shortest Path Finder', () => {
  it('constructs connected graph with all 11 relationship labels and finds shortest path', () => {
    const graph = buildNexusKnowledgeGraph(dataset);
    assert.ok(graph.nodes.length >= 100);
    assert.ok(graph.edges.length >= 200);
    assert.equal(GRAPH_RELATIONSHIP_TYPES.length, 11);

    const path = findShortestKnowledgePath(graph, 'char:tony-stark', 'art:infinity-gauntlet');
    assert.ok(path && path.length >= 2, 'Expected valid connection path between Tony Stark and Infinity Gauntlet');
    assert.equal(path[0].node.id, 'char:tony-stark');
    assert.equal(path[path.length - 1].node.id, 'art:infinity-gauntlet');
  });

  it('validates imported user library JSON safely', () => {
    const base = createDefaultLibraryState(['prod-iron-man']);
    const bad = parseImportedUserLibrary('{not-json', base);
    assert.equal(bad.ok, false);

    const good = parseImportedUserLibrary(
      JSON.stringify({
        spoilerMode: 'watched-only',
        watchedIds: ['prod-iron-man', 'prod-endgame'],
        weeklyHoursGoal: 8,
        lowPerfMode: true,
      }),
      base
    );
    assert.equal(good.ok, true);
    if (good.ok) {
      assert.equal(good.data.spoilerMode, 'watched-only');
      assert.equal(good.data.weeklyHoursGoal, 8);
      assert.equal(good.data.lowPerfMode, true);
    }
  });
});
