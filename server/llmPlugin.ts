import { loadEnv, type Connect, type Plugin } from 'vite';
import { CLUSTER_PROMPT } from '../src/prompts.ts';
import { classify } from '../src/safety.ts';

// This app ships DOM and Vite types. Declare the incoming HTTP fields this
// middleware uses without requiring the full Node type package in the app.
type RequestStream = AsyncIterable<Uint8Array> & {
  url?: string;
  method?: string;
  headers: { 'content-type'?: string };
};

const BODY_LIMIT = 16 * 1024;

export function llmPlugin(): Plugin {
  let key = '';
  const middleware: Connect.NextHandleFunction = async (incoming, res, next) => {
    const req = incoming as typeof incoming & RequestStream;
    if (req.url?.split('?')[0] !== '/api/llm') return next();
    const send = (status: number, data: object) => {
      res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
      res.end(JSON.stringify(data));
    };
    if (req.method === 'GET') return send(200, { mode: key ? 'live' : 'demo' });
    if (req.method !== 'POST') return send(405, { error: 'method' });
    if (!key) return send(503, { error: 'no-key' });
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') return send(415, { error: 'content-type' });

    let scraps: unknown;
    try {
      const decoder = new TextDecoder();
      let body = '';
      let bytes = 0;
      for await (const chunk of req) {
        bytes += chunk.length;
        if (bytes > BODY_LIMIT) return send(413, { error: 'too-large' });
        body += decoder.decode(chunk, { stream: true });
      }
      scraps = JSON.parse(body + decoder.decode()).scraps;
    } catch {
      return send(400, { error: 'invalid-body' });
    }
    if (!Array.isArray(scraps) || scraps.length < 2 || !scraps.every(s => typeof s === 'string' && s.trim())) {
      return send(400, { error: 'invalid-scraps' });
    }
    if (scraps.some(s => classify(s) !== 'none')) return send(422, { error: 'safety' });

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify({
          model: 'claude-haiku-5-5', max_tokens: 400, system: CLUSTER_PROMPT,
          messages: [{ role: 'user', content: JSON.stringify(scraps.map((text, i) => ({ id: i + 1, text }))) }],
        }),
      });
      if (!response.ok) return send(502, { error: 'upstream' });
      const message = await response.json();
      const text = message.content.filter((part: { type: string }) => part.type === 'text')
        .map((part: { text: string }) => part.text).join('');
      return send(200, { text });
    } catch (error) {
      const timeout = error instanceof Error && error.name === 'TimeoutError';
      return send(timeout ? 504 : 502, { error: timeout ? 'timeout' : 'upstream' });
    }
  };
  return {
    name: 'worry-bird-llm',
    configResolved(config) {
      key = loadEnv(config.mode, config.root, 'ANTHROPIC_API_KEY').ANTHROPIC_API_KEY ?? '';
    },
    configureServer(server) { server.middlewares.use(middleware); },
    configurePreviewServer(server) { server.middlewares.use(middleware); },
  };
}
