import {
  PRODUCTIONS,
  CHARACTERS,
  TIMELINE_EVENTS,
  MULTIVERSE_NODES,
  ARTIFACTS,
  LOCATIONS_ORGS,
  UPCOMING_PROJECTS,
  MCU_MYSTERIES,
  COMICS_COMPARISONS,
  MCU_NEWS_UPDATES,
} from '../src/data/index';
import { generateDatabaseCoverageReport } from '../src/utils/mcuLogic';

const report = generateDatabaseCoverageReport(
  {
    productions: PRODUCTIONS,
    characters: CHARACTERS,
    events: TIMELINE_EVENTS,
    multiverseNodes: MULTIVERSE_NODES,
    artifacts: ARTIFACTS,
    locations: LOCATIONS_ORGS,
    upcoming: UPCOMING_PROJECTS,
  },
  MCU_MYSTERIES,
  COMICS_COMPARISONS
);

const now = Date.now();
const staleThresholdMs = 180 * 24 * 60 * 60 * 1000;
const staleEntries: string[] = [];

for (const p of PRODUCTIONS) {
  const ts = Date.parse(p.lastVerified);
  if (Number.isNaN(ts) || now - ts > staleThresholdMs) {
    staleEntries.push(`Production ${p.slug} (${p.lastVerified})`);
  }
}

for (const n of MCU_NEWS_UPDATES) {
  const ts = Date.parse(n.lastVerified);
  if (Number.isNaN(ts) || now - ts > staleThresholdMs) {
    staleEntries.push(`News ${n.id} (${n.lastVerified})`);
  }
}

console.log(
  JSON.stringify(
    {
      ...report,
      staleEntriesCount: staleEntries.length,
      staleEntries,
    },
    null,
    2
  )
);

if (!report.validation.valid) {
  process.exit(1);
}
