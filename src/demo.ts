// OWNER: LLM slice. Scripted demo data for the storyboard (PACK.md). Deterministic.
import type { Scrap } from './types';

const T0 = Date.UTC(2026, 11, 8, 1, 0); // illustrative day

/** 12 worries already flicked during the day; the 13th is flicked live in the demo. */
export const DEMO_SCRAPS: Scrap[] = [
  'ch 7 mechanisms',
  'let mum down',
  'fail prelims',
  'mum\'s face',
  'forgot ch 7',
  'blank out',
  'oversleep',
  'disappoint mum again',
  'esters vs ethers',
  'mum compares cousin',
  'sneeze in hall',
  'not good enough',
].map((text, i) => ({ id: `s${i + 1}`, text, at: T0 + i * 45 * 60_000 }));

export const DEMO_THIRTEENTH = 'nucleophile again??';
