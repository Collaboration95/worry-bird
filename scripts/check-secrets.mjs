// Secret scan for a PUBLIC repo. Fails if any key-shaped string or any value from .env.local
// appears in: staged changes (--staged), the build output (dist/), shots/media, or the whole git history (--history).
// Never prints a secret: only the file and a redacted marker.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const args = new Set(process.argv.slice(2));
const PATTERNS = [/sk-[A-Za-z0-9_-]{20,}/, /sk_[A-Za-z0-9]{20,}/, /sk-ant-[A-Za-z0-9_-]{10,}/, /xi-api-key\s*[:=]\s*['"]?[A-Za-z0-9_]{20,}/i];
const values = [];
if (existsSync('.env.local')) {
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const v = line.split('=').slice(1).join('=').trim().replace(/^['"]|['"]$/g, '');
    if (v.length >= 16) values.push(v);
  }
}
const hits = [];
function scan(label, text) {
  for (const re of PATTERNS) if (re.test(text)) hits.push(`${label}: key-shaped string (${re.source.slice(0, 8)}…)`);
  for (const v of values) if (text.includes(v) || text.includes(v.slice(0, 24))) hits.push(`${label}: a value from .env.local`);
}
function walk(dir) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p);
    else if (st.size < 50_000_000) scan(p, readFileSync(p).toString('latin1'));
  }
}
if (args.has('--staged')) scan('staged diff', execSync('git diff --cached -U0', { maxBuffer: 1 << 28 }).toString());
else {
  walk('dist');
  walk('shots');
  walk('media');
  scan('tracked files', execSync('git grep -I -h -e . -- . ":!package-lock.json"', { maxBuffer: 1 << 28 }).toString());
  if (args.has('--history')) scan('git history', execSync('git log -p --all', { maxBuffer: 1 << 30 }).toString());
}
if (hits.length) {
  console.error(`SECRET SCAN FAILED (${hits.length}):\n` + [...new Set(hits)].map((h) => '  - ' + h).join('\n'));
  process.exit(1);
}
console.log(`secret scan clean (${args.has('--staged') ? 'staged' : 'dist, shots, media, tracked' + (args.has('--history') ? ', history' : '')})`);
