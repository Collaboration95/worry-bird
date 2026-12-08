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
/** A small, fast OpenAI model. Override with OPENAI_MODEL in .env.local. */
export const DEFAULT_MODEL = 'gpt-5-mini';

export function llmPlugin(): Plugin {
  let key = '';
  let model = DEFAULT_MODEL;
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
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify({
          model,
          max_completion_tokens: 400,
          response_format: { type: 'json_object' },
          store: false,
          messages: [
            { role: 'system', content: CLUSTER_PROMPT },
            { role: 'user', content: JSON.stringify(scraps.map((text, i) => ({ id: i + 1, text }))) },
          ],
        }),
      });
      if (!response.ok) return send(502, { error: 'upstream' });
      const completion = await response.json();
      const text: string = completion.choices?.[0]?.message?.content ?? '';
      return send(200, { text });
    } catch (error) {
      const timeout = error instanceof Error && error.name === 'TimeoutError';
      return send(timeout ? 504 : 502, { error: timeout ? 'timeout' : 'upstream' });
    }
  };
  return {
    name: 'worry-bird-llm',
    configResolved(config) {
      // Server-side only: loadEnv with an explicit prefix never exposes these to the browser bundle.
      const env = loadEnv(config.mode, config.root, 'OPENAI_');
      key = env.OPENAI_API_KEY ?? '';
      model = env.OPENAI_MODEL || DEFAULT_MODEL;
    },
    configureServer(server) { server.middlewares.use(middleware); },
    configurePreviewServer(server) { server.middlewares.use(middleware); },
  };
}
