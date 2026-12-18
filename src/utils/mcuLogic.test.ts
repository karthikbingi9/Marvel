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
} from '../data/index';
import {
  DEFAULT_DIRECTORY_FILTERS,
  filterAndSortProductions,
  generateWatchPlan,
  searchEncyclopedia,
  validateMcuDatabase,
  getAccessibleAccentOnSurface,
  formatRuntime,
} from './mcuLogic';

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

  it('has valid productionSlugs in every watch order guide', () => {
    const slugSet = new Set(PRODUCTIONS.map((p) => p.slug));
    for (const guide of WATCH_ORDER_GUIDES) {
      assert.ok(guide.productionSlugs.length > 0, `Guide ${guide.id} should not be empty`);
      for (const slug of guide.productionSlugs) {
        assert.ok(slugSet.has(slug), `Watch guide "${guide.id}" references missing production slug "${slug}"`);
      }
    }
  });
});

describe('Search Engine & Typo Tolerance', () => {
  it('resolves character aliases like Sorcerer Supreme or God of Thunder', () => {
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
