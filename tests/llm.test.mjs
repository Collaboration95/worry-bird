import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_CLUSTERS, DEMO_SCRAPS, DEMO_THIRTEENTH } from '../src/demo.ts';
import { scriptedEggs, validateEggs } from '../src/llm.ts';

const makeScraps = (...texts) => texts.map((text, i) => ({ id: `local-${i}`, text, at: 42 }));
const scraps = makeScraps('math exam', 'lost keys', 'dad upset');
const valid = { eggs: [{ label: 'falling behind', ids: [1] }, { label: 'upsetting people', ids: [3, 2] }] };
test('numbered model ids map to original local ids', () => {
  assert.deepEqual(validateEggs(valid, scraps), [
    { label: 'falling behind', scrapIds: ['local-0'] }, { label: 'upsetting people', scrapIds: ['local-2', 'local-1'] },
  ]);
});
const invalid = {
  'missing eggs': {}, 'non-array eggs': { eggs: '{}' }, 'no eggs': { eggs: [] },
  'too few': { eggs: [{ label: 'everything', ids: [1, 2, 3] }] },
  'too many': { eggs: Array(4).fill({ label: 'label', ids: [1] }) },
  'no ids': { eggs: [valid.eggs[0], { label: 'test' }] },
  'empty egg': { eggs: [valid.eggs[0], { label: 'test', ids: [] }] },
};
for (const [name, invalidEgg] of Object.entries({
  'duplicate id': { label: 'x', ids: [1, 2, 3] }, 'missing id': { label: 'x', ids: [2] },
  'unknown id': { label: 'x', ids: [2, 4] }, 'zero id': { label: 'x', ids: [2, 0] },
  'fractional id': { label: 'x', ids: [2, 1.5] }, 'string id': { label: 'x', ids: ['2', 3] },
  'missing label': { ids: [2, 3] }, 'empty label': { label: '  ', ids: [2, 3] },
  'long label': { label: 'a label with five words', ids: [2, 3] },
  'judgement': { label: 'irrational worry', ids: [2, 3] },
  'unsafe label': { label: 'hurt myself', ids: [2, 3] },
})) invalid[name] = { eggs: [valid.eggs[0], invalidEgg] };
for (const [name, value] of Object.entries(invalid)) test(`rejects ${name}`, () => assert.equal(validateEggs(value, scraps), null));

test('scripted demo matches by text across arbitrary ids and order', () => {
  const sample = makeScraps(...[...DEMO_SCRAPS.map(s => s.text), DEMO_THIRTEENTH].reverse());
  const eggs = scriptedEggs(sample);
  assert.deepEqual(eggs.map(e => [e.label, e.scrapIds.length]), [['letting mum down', 8], ['Ch. 7 organic', 5]]);
  for (const [index, egg] of eggs.entries()) {
    assert.deepEqual(egg.scrapIds.map(id => sample.find(s => s.id === id).text).sort(), [...DEMO_CLUSTERS[index].texts].sort());
  }
});
for (const texts of [
  [], ['forgot file'], ['lost bag', 'wet shoes'], ['exam soon', 'math test', 'physics exam'],
  ['mum unhappy', 'math test', 'physics exam', 'bus late'], ['mum', 'dad', 'friends', 'math exam', 'late bus', 'keys gone'],
  ['dad', 'exam', 'late bus', 'lost keys'], ['dad', 'mum', 'exam', 'lost keys'],
]) test(`local fallback partitions ${JSON.stringify(texts)}`, () => {
  const input = makeScraps(...texts);
  const groups = scriptedEggs(input);
  assert.ok(groups.length >= (texts.length < 2 ? 1 : 2) && groups.length <= 3);
  assert.deepEqual(groups.flatMap(g => g.scrapIds).sort(), input.map(s => s.id).sort());
  assert.ok(groups.every(g => g.label.trim() && (!texts.length || g.scrapIds.length)));
  assert.deepEqual(groups, scriptedEggs(input));
});

let sequence = 0;
const freshClient = () => import(`../src/llm.ts?test=${sequence++}`);
const json = (value, status = 200) => Response.json(value, { status });

test('demo=1 prevents probes and posts; demo=0 does not force demo', async t => {
  const client = await freshClient();
  const location = { search: '?demo=1' };
  Object.defineProperty(globalThis, 'location', { configurable: true, value: location });
  t.after(() => { delete globalThis.location; });
  const stub = t.mock.method(globalThis, 'fetch', () => { throw Error('unexpected request'); });
  assert.equal(await client.getMode(), 'demo');
  assert.equal((await client.clusterWorries(scraps)).source, 'demo');
  location.search = '?demo=0';
  assert.equal(client.isDemoForced(), false);
  assert.equal(stub.mock.callCount(), 0);
});
test('concurrent mode probes coalesce and send no scraps', async t => {
  const client = await freshClient();
  const stub = t.mock.method(globalThis, 'fetch', async () => json({ mode: 'demo' }));
  assert.deepEqual(await Promise.all([client.getMode(), client.getMode()]), ['demo', 'demo']);
  assert.equal((await client.clusterWorries(scraps)).source, 'demo');
  assert.equal(stub.mock.callCount(), 1);
  assert.equal(stub.mock.calls[0].arguments[1].body, undefined);
});
test('flagged batch stays local, including after a venting decision', async t => {
  const client = await freshClient();
  const stub = t.mock.method(globalThis, 'fetch', () => { throw Error('unexpected request'); });
  for (const phrase of ['sian until want to die lah', 'hurt myself']) {
    assert.equal((await client.clusterWorries(makeScraps('paper', phrase))).source, 'demo');
  }
  assert.equal(stub.mock.callCount(), 0);
});
for (const [name, reply] of Object.entries({
  valid: () => json({ text: JSON.stringify(valid) }), unconfigured: () => json({ error: 'no-key' }, 503),
  malformed: () => json({ text: '{' }), invalid: () => json({ text: '{}' }),
  timeout: () => { throw new DOMException('Timed out', 'TimeoutError'); },
})) test(`clustering response: ${name}`, async t => {
  const client = await freshClient();
  let payload;
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    if (!init.method) return json({ mode: 'live' });
    payload = JSON.parse(init.body);
    assert.ok(init.signal instanceof AbortSignal);
    return reply();
  });
  const result = await client.clusterWorries(scraps);
  assert.equal(result.source, name === 'valid' ? 'llm' : 'demo');
  assert.equal(await client.getMode(), name === 'valid' ? 'live' : 'demo');
  assert.deepEqual(payload, { scraps: scraps.map(s => s.text) });
});
