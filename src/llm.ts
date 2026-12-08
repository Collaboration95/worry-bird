import type { ClusterResult, Scrap } from './types';
import { DEMO_CLUSTERS } from './demo.ts';
import { classify } from './safety.ts';

type Eggs = ClusterResult['eggs'];
type Mode = 'live' | 'demo';
let modeProbe: Promise<Mode> | undefined;
let lastClusterMode: Mode | undefined;

export function isDemoForced(): boolean {
  return new URLSearchParams(globalThis.location?.search).get('demo') === '1';
}

function probeMode(): Promise<Mode> {
  modeProbe ??= (async () => {
    try {
      const response = await fetch('/api/llm', { signal: AbortSignal.timeout(6000) });
      return response.ok && (await response.json()).mode === 'live' ? 'live' : 'demo';
    } catch {
      return 'demo';
    }
  })();
  return modeProbe;
}

export function getMode(): Promise<Mode> {
  if (isDemoForced()) return Promise.resolve('demo');
  return lastClusterMode ? Promise.resolve(lastClusterMode) : probeMode();
}

const normalize = (text: string) => text.toLowerCase().trim().replace(/\s+/g, ' ');

export function scriptedEggs(scraps: Scrap[]): Eggs {
  const demoEggs = DEMO_CLUSTERS.map(({ label, texts }) => {
    const matches = new Set(texts.map(normalize));
    return { label, scrapIds: scraps.filter(s => matches.has(normalize(s.text))).map(s => s.id) };
  }).filter(egg => egg.scrapIds.length);
  if (demoEggs.length >= 2 && demoEggs.flatMap(egg => egg.scrapIds).length === scraps.length) return demoEggs;

  const groups = new Map<string, Scrap[]>();
  for (const scrap of scraps) {
    let label = 'other worries';
    if (/\b(mum|mom|dad|parents?|family|friends?|cousins?|classmates?)\b/i.test(scrap.text)) label = 'letting people down';
    else if (/\b(exams?|papers?|tests?|maths?|chem|physics|prelims?|grades?|study|studying|revision)\b/i.test(scrap.text)) label = 'falling behind';
    const group = groups.get(label) ?? [];
    group.push(scrap);
    groups.set(label, group);
  }
  if (!groups.size) return [{ label: 'other worries', scrapIds: [] }];

  // Two isolated scraps among one larger group can share the catch-all egg.
  const singles = [...groups].filter(([, group]) => group.length === 1);
  if (groups.size === 3 && singles.length === 2 && singles.some(([label]) => label === 'other worries')) {
    for (const [label] of singles) groups.delete(label);
    groups.set('other worries', singles.flatMap(([, group]) => group));
  }
  const eggs = [...groups].map(([label, group]) => ({ label, scrapIds: group.map(s => s.id) }));
  if (eggs.length === 1 && scraps.length > 1) {
    const last = scraps[scraps.length - 1];
    eggs[0].scrapIds.pop();
    const label = normalize(last.text).split(' ').slice(0, 4).join(' ');
    eggs.push({ label: label && classify(label) === 'none' ? label : 'another worry', scrapIds: [last.id] });
  }
  return eggs;
}

export function validateEggs(value: unknown, scraps: Scrap[]): Eggs | null {
  if (!value || typeof value !== 'object' || !('eggs' in value) || !Array.isArray(value.eggs)) return null;
  if (value.eggs.length < 2 || value.eggs.length > 3) return null;
  const used = new Set<number>();
  const eggs: Eggs = [];
  for (const egg of value.eggs) {
    if (!egg || typeof egg.label !== 'string' || !Array.isArray(egg.ids) || !egg.ids.length) return null;
    const label = egg.label.trim();
    if (!label || label.split(/\s+/).length > 4 || /\birrational\b/i.test(label) || classify(label) !== 'none') return null;
    const scrapIds: string[] = [];
    for (const id of egg.ids) {
      if (!Number.isInteger(id) || id < 1 || id > scraps.length || used.has(id)) return null;
      used.add(id);
      scrapIds.push(scraps[id - 1].id);
    }
    eggs.push({ label: label.toLowerCase(), scrapIds });
  }
  return used.size === scraps.length ? eggs : null;
}

export async function clusterWorries(scraps: Scrap[]): Promise<ClusterResult> {
  const fallback = (): ClusterResult => {
    lastClusterMode = 'demo';
    return { eggs: scriptedEggs(scraps), source: 'demo' };
  };
  if (scraps.length < 2 || isDemoForced() || scraps.some(s => classify(s.text) !== 'none')) return fallback();
  const signal = AbortSignal.timeout(6000);
  try {
    if (await probeMode() === 'demo') return fallback();
    const response = await fetch('/api/llm', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ scraps: scraps.map(s => s.text) }), signal,
    });
    if (!response.ok) return fallback();
    const eggs = validateEggs(JSON.parse((await response.json()).text), scraps);
    if (!eggs) return fallback();
    lastClusterMode = 'live';
    return { eggs, source: 'llm' };
  } catch {
    return fallback();
  }
}
