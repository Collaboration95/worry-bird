// UI slice: renders README mascot art, PWA icons and the pose sheet from src/bird/Bird.tsx.
//   node scripts/bird-art.mjs            → docs/art/*.svg|png, public/icons/*.png, docs/art/pose-sheet.png
//   node scripts/bird-art.mjs --sheet    → only the pose sheet
// Needs: playwright-core (devDep) + Google Chrome, rsvg-convert (brew install librsvg).
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';

const root = resolve(import.meta.dirname, '..');
const art = resolve(root, 'docs/art');
const icons = resolve(root, 'public/icons');
mkdirSync(art, { recursive: true });
mkdirSync(icons, { recursive: true });
const sheetOnly = process.argv.includes('--sheet');

const server = await createServer({
  root,
  logLevel: 'error',
  server: { port: 5299, strictPort: false, host: '127.0.0.1' },
});
await server.listen();
const base = server.resolvedUrls.local[0];

try {
  if (!sheetOnly) {
    const { BirdSvg } = await server.ssrLoadModule('/src/bird/Bird.tsx');
    const { createElement } = await import('react');
    const { renderToStaticMarkup } = await import('react-dom/server');
    const bird = (pose, fullness, size = 512) =>
      renderToStaticMarkup(createElement(BirdSvg, { pose, fullness, size }));

    const png = (svgPath, out, w) => execFileSync('rsvg-convert', ['-w', String(w), '-o', out, svgPath]);

    for (const [name, pose, f] of [
      ['worry-bird', 'idle', 0.2],
      ['worry-bird-full', 'idle', 1],
      ['worry-bird-proud', 'proud', 0],
      ['worry-bird-still', 'still', 0],
      ['worry-bird-sleep', 'sleep', 0.3],
    ]) {
      const svgPath = resolve(art, `${name}.svg`);
      writeFileSync(svgPath, `${bird(pose, f)}\n`);
      png(svgPath, resolve(art, `${name}.png`), 512);
    }

    // App icon: bird on cream, inside the maskable safe zone (centre 80%).
    const inner = bird('idle', 0.2, 120)
      .replace(' width="120" height="120"', '')
      .replace('<svg ', '<svg x="9" y="7" width="102" height="102" ');
    const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="512" height="512"><rect width="120" height="120" fill="#fff8ec"/>${inner}</svg>\n`;
    const iconSvg = resolve(icons, 'icon.svg');
    writeFileSync(iconSvg, icon);
    png(iconSvg, resolve(icons, 'icon-512.png'), 512);
    png(iconSvg, resolve(icons, 'icon-192.png'), 192);
    png(iconSvg, resolve(icons, 'apple-touch-icon.png'), 180);
  }

  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && errors.push(m.text()));
  await page.goto(`${base}scripts/pose-sheet.html`);
  await page.waitForSelector('[data-testid="bird"]');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: resolve(art, 'pose-sheet.png'), fullPage: true });
  await browser.close();
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  }
  console.log('ok');
} finally {
  await server.close();
}
