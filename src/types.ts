// Shared contracts. Change only with the orchestrator's agreement: every slice depends on these.

export type Scrap = { id: string; text: string; at: number };

export type Egg = {
  id: string;
  label: string;
  scrapIds: string[];
  /** set when the user picks this egg to act on */
  move?: string;
  /** optional Flipside kind line the user wrote */
  flipside?: string;
  /** how many days in a row this egg's theme has come back (drives the human bridge at 3) */
  streak?: number;
};

export type Outcome = 'didnt' | 'handled' | 'happened' | 'open' | 'skip';

export type Screen =
  | 'setup' // nickname + Worry Time
  | 'flick' // home: bird + 3-word input
  | 'nudge' // "nest is full (13)" · open / later
  | 'cough' // curtain → cough-up → scraps snap into eggs (the wow)
  | 'eggs' // fix labels: rename / move scrap between eggs
  | 'move' // pick one egg + write one move for tomorrow; others go to nest
  | 'flipside' // optional self-distancing card
  | 'nextday' // "did it hatch?" outcome taps
  | 'tally' // "9 of 11 never hatched" + proud strut + sticker
  | 'bridge'; // talk to a friend / counsellor / mindline

export type BirdPose =
  | 'empty' // morning, slim
  | 'idle' // neutral, fullness drives belly size
  | 'gulp' // one-shot swallow
  | 'cough' // heaving, scrunched eyes
  | 'proud' // strut
  | 'still' // safety: grey, no animation, no expression
  | 'sleep';

export type SafetyLevel = 'none' | 'ambiguous' | 'clear';

export type ClusterResult = {
  eggs: { label: string; scrapIds: string[] }[];
  source: 'llm' | 'demo';
};
