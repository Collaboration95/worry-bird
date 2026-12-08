// Node 26 resolves the explicit directory in "node --test tests/" to index.js.
import { readdirSync } from 'node:fs';
for (const name of readdirSync(new URL('.', import.meta.url)).sort()) {
  if (name.endsWith('.test.mjs')) await import(new URL(name, import.meta.url));
}
