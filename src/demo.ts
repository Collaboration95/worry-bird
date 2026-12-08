// Scripted demo data for the storyboard (docs/brief/PACK.md). Deterministic. Shared by flow + llm slices.
import type { Scrap } from './types';

const T0 = Date.UTC(2026, 11, 8, 0, 30); // illustrative day, 8:30 am SGT

export const DEMO_NAME = 'Kai';
export const DEMO_WORRY_TIME = '21:00';

/** 12 worries already flicked during the day. The 13th is flicked live in the demo. */
const TEXTS = [
  'ch 7 mechanisms',
  'let mum down',
  'fail prelims',
  "mum's face",
  'forgot ch 7',
  'blank out',
  'oversleep',
  'disappoint mum again',
  'esters vs ethers',
  'sneeze in hall',
  'mum compares cousin',
  'not good enough',
];
export const DEMO_SCRAPS: Scrap[] = TEXTS.map((text, i) => ({ id: `s${i + 1}`, text, at: T0 + i * 50 * 60_000 }));

/** Typed live as scrap #13. Its id will be whatever the flow assigns; clustering matches on text. */
export const DEMO_THIRTEENTH = 'SN1 or SN2??';

/**
 * The scripted clustering: 13 → 2 eggs. "oversleep" is deliberately in the wrong egg so the user can fix it
 * (PACK.md wow shot 4: "AI proposes. You fix it.").
 */
export const DEMO_CLUSTERS: { label: string; texts: string[] }[] = [
  {
    label: 'letting mum down',
    texts: ['let mum down', 'fail prelims', "mum's face", 'blank out', 'oversleep', 'disappoint mum again', 'mum compares cousin', 'not good enough'],
  },
  {
    label: 'Ch. 7 organic',
    texts: ['ch 7 mechanisms', 'forgot ch 7', 'esters vs ethers', 'sneeze in hall', DEMO_THIRTEENTH],
  },
];

/** The move Kai writes for the picked egg. */
export const DEMO_MOVE = '7:15 am: 1 past-year Q';

/** Optional Flipside: the kind line Kai writes for "not good enough". */
export const DEMO_FLIPSIDE = 'you did the work. one paper is not you.';

/** Prior days in Kai's fictional demo week: resolved predictions before today's check. Today's "didn't happen" → 9 of 11. */
export const DEMO_PRIOR = { resolved: 10, neverHatched: 8 };

/** The egg that has come back 3 days running (drives the human bridge). */
export const DEMO_STREAK_LABEL = 'letting mum down';
