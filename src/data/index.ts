import { PHASE_1_AND_2_PRODUCTIONS } from './productions_p1_p2';
import { PHASE_3_PRODUCTIONS } from './productions_p3';
import { PHASE_4_PRODUCTIONS } from './productions_p4';
import { PHASE_5_6_AND_ADJACENT_PRODUCTIONS } from './productions_p5_p6';
import { CHARACTERS } from './characters';
import { TIMELINE_EVENTS } from './timeline_events';
import { MULTIVERSE_NODES, ARTIFACTS, LOCATIONS_ORGS } from './world_lore';
import {
  UPCOMING_PROJECTS,
  WATCH_ORDER_GUIDES,
  TRIVIA_QUESTIONS,
  MCU_FACTS,
} from './guides_interactive';
import type { Production } from '../types/mcu';

export const PRODUCTIONS: Production[] = [
  ...PHASE_1_AND_2_PRODUCTIONS,
  ...PHASE_3_PRODUCTIONS,
  ...PHASE_4_PRODUCTIONS,
  ...PHASE_5_6_AND_ADJACENT_PRODUCTIONS,
];

export {
  CHARACTERS,
  TIMELINE_EVENTS,
  MULTIVERSE_NODES,
  ARTIFACTS,
  LOCATIONS_ORGS,
  UPCOMING_PROJECTS,
  WATCH_ORDER_GUIDES,
  TRIVIA_QUESTIONS,
  MCU_FACTS,
};
