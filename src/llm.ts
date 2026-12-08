// OWNER: LLM slice. Placeholder that always returns a scripted result.
import type { ClusterResult, Scrap } from './types';

export function isDemoForced(): boolean {
  return new URLSearchParams(location.search).has('demo');
}

export async function clusterWorries(scraps: Scrap[]): Promise<ClusterResult> {
  const mum = scraps.filter((s) => /mum|let|fail|good|blank|oversleep|sneeze/i.test(s.text));
  const rest = scraps.filter((s) => !mum.includes(s));
  return {
    source: 'demo',
    eggs: [
      { label: 'letting mum down', scrapIds: mum.map((s) => s.id) },
      { label: 'Ch. 7 organic', scrapIds: rest.map((s) => s.id) },
    ],
  };
}
