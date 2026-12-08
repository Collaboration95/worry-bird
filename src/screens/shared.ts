import type { State } from '../state';
import type { Egg, Scrap } from '../types';
export type Props = {
  state: State;
  patch: (value: Partial<State>) => void;
  gate: (text: string, action: () => void) => void;
};
export const id = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
export function demoEggs(
  eggs: { label: string; scrapIds: string[] }[],
  scraps: Scrap[],
  streakLabel: string,
): Egg[] {
  const ids = new Set(scraps.map((s) => s.id));
  return eggs.map((e) => ({
    ...e,
    id: id(),
    scrapIds: e.scrapIds.filter((s) => ids.has(s)),
    streak: e.label.toLowerCase() === streakLabel.toLowerCase() ? 3 : undefined,
  }));
}
