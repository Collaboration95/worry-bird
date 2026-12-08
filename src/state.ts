import type { Egg, Outcome, Scrap, Screen } from './types';
import {
  DEMO_CLUSTERS,
  DEMO_NAME,
  DEMO_PRIOR,
  DEMO_SCRAPS,
  DEMO_STREAK_LABEL,
  DEMO_THIRTEENTH,
  DEMO_WORRY_TIME,
} from './demo';

export type State = {
  screen: Screen;
  name: string;
  time: string;
  scraps: Scrap[];
  eggs: Egg[];
  picked: string | null;
  outcomes: Outcome[];
  asleep: boolean;
  demo: boolean;
};
export type Action = { type: 'patch'; value: Partial<State> };
const key = 'worrybird.v1';
const screens: Screen[] = [
  'setup',
  'flick',
  'nudge',
  'cough',
  'eggs',
  'move',
  'flipside',
  'nextday',
  'tally',
  'bridge',
];
export function initialState(): State {
  const params = new URLSearchParams(location.search);
  const demo = params.get('demo') === '1';
  let state: State = {
    screen: 'setup',
    name: demo ? DEMO_NAME : '',
    time: DEMO_WORRY_TIME,
    scraps: demo ? DEMO_SCRAPS.map((s) => ({ ...s, at: Date.now() })) : [],
    eggs: [],
    picked: null,
    outcomes: [],
    asleep: false,
    demo,
  };
  if (!demo) {
    try {
      const saved = localStorage.getItem(key);
      if (saved) state = { ...state, ...JSON.parse(saved), demo: false };
    } catch {
      /* storage is optional */
    }
    const valid = new Set(state.scraps.filter((s) => s.at > Date.now() - 7 * 86400000).map((s) => s.id));
    state.scraps = state.scraps.filter((s) => valid.has(s.id));
    state.eggs = state.eggs
      .map((e) => ({ ...e, scrapIds: e.scrapIds.filter((id) => valid.has(id)) }))
      .filter((e) => e.scrapIds.length);
  }
  const requested = params.get('screen') as Screen | null;
  if (demo && requested && screens.includes(requested)) {
    if (requested !== 'setup' && requested !== 'flick') {
      const extra: Scrap = { id: 's13', text: DEMO_THIRTEENTH, at: Date.now() };
      state.scraps = [...state.scraps, extra];
      state.eggs = DEMO_CLUSTERS.map((e, i) => ({
        id: `e${i}`,
        label: e.label,
        scrapIds: state.scraps.filter((s) => e.texts.includes(s.text)).map((s) => s.id),
        streak: e.label === DEMO_STREAK_LABEL ? 3 : undefined,
      }));
      state.picked = state.eggs[1]?.id ?? null;
      if (requested === 'tally') state.outcomes = ['didnt'];
    }
    state.screen = requested;
  }
  return state;
}
export function reducer(state: State, action: Action): State {
  return { ...state, ...action.value };
}
export function persist(state: State) {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    /* private browsing / full storage */
  }
}
export function tally(state: State) {
  const resolved = state.outcomes.filter((o) => o === 'didnt' || o === 'handled' || o === 'happened');
  return {
    resolved: (state.demo ? DEMO_PRIOR.resolved : 0) + resolved.length,
    never: (state.demo ? DEMO_PRIOR.neverHatched : 0) + resolved.filter((o) => o === 'didnt').length,
  };
}
