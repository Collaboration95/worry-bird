import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { llmPlugin } from '../server/llmPlugin.ts';

test('proxy contract with a synthetic key and intercepted upstream', async t => {
  const plugin = llmPlugin();
  const key = 'synthetic-proxy-test';
  const previous = process.env.OPENAI_API_KEY;
  try {
    process.env.OPENAI_API_KEY = key;
    plugin.configResolved({ root: process.cwd(), mode: 'test' });
  } finally {
    if (previous === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = previous;
  }
  let handler;
  plugin.configureServer({ middlewares: { use: fn => { handler = fn; } } });
  const server = http.createServer((req, res) => handler(req, res, () => {
    res.writeHead(404).end();
  }));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const clientFetch = globalThis.fetch;
  const upstream = t.mock.method(globalThis, 'fetch', async () => Response.json({
    choices: [{ message: { content: '{"eggs":[]}' } }],
  }));
  const url = `http://127.0.0.1:${server.address().port}/api/llm`;
  const post = body => clientFetch(url, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body,
  });
  await t.test('probe returns only the mode', async () => {
    assert.deepEqual(await (await clientFetch(url)).json(), { mode: 'live' });
    assert.equal(upstream.mock.callCount(), 0);
  });
  for (const [body, status] of [
    ['{', 400], ['{}', 400], ['{"scraps":["foo",null]}', 400],
    [JSON.stringify({ scraps: ['chem', 'hurt myself'] }), 422],
    [JSON.stringify({ scraps: ['chem', 'so done'] }), 422],
    [JSON.stringify({ scraps: ['chem', 'a'.repeat(20_000)] }), 413],
  ]) {
    await t.test(`blocks invalid or flagged request with HTTP ${status}`, async () => {
      assert.equal((await post(body)).status, status);
      assert.equal(upstream.mock.callCount(), 0);
    });
  }
  await t.test('only numbered scraps and fixed instructions go upstream', async () => {
    const response = await post(JSON.stringify({ scraps: ['paper', 'dad upset'], model: 'untrusted' }));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { text: '{"eggs":[]}' });
    const [target, init] = upstream.mock.calls[0].arguments;
    assert.equal(target, 'https://api.openai.com/v1/chat/completions');
    assert.equal(init.headers.authorization, `Bearer ${key}`);
    const body = JSON.parse(init.body);
    assert.equal(body.model, 'gpt-5-mini');
    assert.equal(body.max_completion_tokens, 400);
    assert.equal(body.store, false);
    assert.deepEqual(body.response_format, { type: 'json_object' });
    assert.equal(body.messages[0].role, 'system');
    assert.deepEqual(JSON.parse(body.messages[1].content), [{ id: 1, text: 'paper' }, { id: 2, text: 'dad upset' }]);
  });
});
