// OWNER: safety slice. Deterministic, runs BEFORE any LLM call. Placeholder lists.
import type { SafetyLevel } from './types';

const CLEAR = ['kill myself', 'suicide', 'end it all', "don't want to be here anymore", 'hurt myself', 'self harm'];
const AMBIGUOUS = ['want to die', 'so done', "can't do this anymore"];

export function classify(text: string): SafetyLevel {
  const t = text.toLowerCase();
  if (CLEAR.some((p) => t.includes(p))) return 'clear';
  if (AMBIGUOUS.some((p) => t.includes(p))) return 'ambiguous';
  return 'none';
}
