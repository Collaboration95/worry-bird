// The one entry point screens use to turn tonight's scraps into eggs.
// - Local grouping by default (nothing leaves the device).
// - AI grouping only when the user opted in (state.aiOptIn) AND live mode is available; llm.ts falls back to local on any failure.
// - One request per batch: repeated calls with the same scrap ids share a single promise (StrictMode double effects, re-renders).
import { clusterWorries, scriptedEggs } from './llm';
import type { ClusterResult, Scrap } from './types';

let inflight: { key: string; promise: Promise<ClusterResult> } | null = null;

export function groupScraps(scraps: Scrap[], aiOptIn: boolean): Promise<ClusterResult> {
  const key = `${aiOptIn ? 'ai' : 'local'}:${scraps.map((s) => s.id).join(',')}`;
  if (inflight?.key === key) return inflight.promise;
  const promise = aiOptIn
    ? clusterWorries(scraps)
    : Promise.resolve<ClusterResult>({ eggs: scriptedEggs(scraps), source: 'demo' });
  inflight = { key, promise };
  return promise;
}
