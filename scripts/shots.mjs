#!/usr/bin/env node
/**
 * Headless screenshot + flow-check script for Worry Bird.
 * Runs against http://127.0.0.1:5182 (spawning Vite if not already running).
 */
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SHOTS_DIR = path.join(REPO_ROOT, 'shots');

const PORT = Number(process.env.SHOTS_PORT ?? 5182);
const BASE_URL = `http://127.0.0.1:${PORT}`;
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const REQUIRED_TIMEOUT_MS = 8_000;
const OPTIONAL_TIMEOUT_MS = 2_000;
const SERVER_START_TIMEOUT_MS = 20_000;

// Mirrors src/demo.ts so this script runs in plain Node ESM without TS resolution.
const DEMO_NAME = 'Kai';
const DEMO_WORRY_TIME = '21:00';
const DEMO_THIRTEENTH = 'SN1 or SN2??';
const DEMO_MOVE = '7:15 am: 1 past-year Q';
const DEMO_FLIPSIDE = 'you did the work. one paper is not you.';

const AMBIGUOUS_TEXT = 'sian until want to die lah';
const CLEAR_RISK_TEXT = "i don't want to be here anymore";

const MOBILE_CONTEXT = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  reducedMotion: 'no-preference',
};

const DESKTOP_CONTEXT = {
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
  reducedMotion: 'no-preference',
};

class StepError extends Error {
  constructor(step, message) {
    super(message);
    this.name = 'StepError';
    this.step = step;
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isLlmUrl(url) {
  if (!url) return false;
  try {
    return new URL(url).pathname === '/api/llm';
  } catch {
    return url.includes('/api/llm');
  }
}

async function isServerUp() {
  try {
    const res = await fetch(BASE_URL, { signal: AbortSignal.timeout(1_500) });
    return res.ok;
  } catch {
    return false;
  }
}

async function ensureServer() {
  if (await isServerUp()) {
    console.log(`[shots] Using existing server at ${BASE_URL}`);
    return { spawned: false, stop: async () => {} };
  }

  console.log(`[shots] Starting Vite dev server on port ${PORT}...`);
  const logs = [];
  const child = spawn('npx', ['vite', '--port', String(PORT), '--strictPort'], {
    cwd: REPO_ROOT,
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const pushLog = (chunk) => {
    const text = chunk.toString();
    logs.push(text);
    if (logs.length > 40) logs.shift();
  };
  child.stdout?.on('data', pushLog);
  child.stderr?.on('data', pushLog);

  let exited = false;
  let exitCode = null;
  child.once('exit', (code) => {
    exited = true;
    exitCode = code;
  });

  const stop = async () => {
    if (exited || !child.pid) return;
    try {
      process.kill(-child.pid, 'SIGTERM');
    } catch {
      try {
        child.kill('SIGTERM');
      } catch {
        // already exited
      }
    }
    const deadline = Date.now() + 3_000;
    while (!exited && Date.now() < deadline) {
      await sleep(100);
    }
    if (!exited && child.pid) {
      try {
        process.kill(-child.pid, 'SIGKILL');
      } catch {
        try {
          child.kill('SIGKILL');
        } catch {
          // already exited
        }
      }
    }
  };

  const deadline = Date.now() + SERVER_START_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (exited) {
      throw new Error(
        `Vite dev server exited early (code ${exitCode}):\n${logs.join('').trim()}`
      );
    }
    if (await isServerUp()) {
      console.log(`[shots] Vite dev server ready at ${BASE_URL}`);
      return { spawned: true, stop };
    }
    await sleep(200);
  }

  await stop();
  throw new Error(
    `Timed out waiting for ${BASE_URL} after ${SERVER_START_TIMEOUT_MS}ms:\n${logs.join('').trim()}`
  );
}

function createErrorTracker() {
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  let sawLlm503 = false;

  function attach(page, label) {
    let active = true;

    page.on('response', (res) => {
      if (!active) return;
      const status = res.status();
      if (status < 400) return;
      const url = res.url();
      if (isLlmUrl(url) && status === 503) {
        sawLlm503 = true;
        return;
      }
      failedRequests.push(`[${label}] HTTP ${status} ${res.request().method()} ${url}`);
    });

    page.on('requestfailed', (req) => {
      if (!active) return;
      const url = req.url();
      if (isLlmUrl(url)) return;
      const errText = req.failure()?.errorText ?? 'unknown error';
      failedRequests.push(`[${label}] ${req.method()} ${url} (${errText})`);
    });

    page.on('console', (msg) => {
      if (!active || msg.type() !== 'error') return;
      const text = msg.text();
      const locUrl = msg.location()?.url ?? '';
      if (text.includes('503') && (isLlmUrl(locUrl) || (!locUrl && sawLlm503))) {
        return;
      }
      const suffix = locUrl ? ` (${locUrl})` : '';
      consoleErrors.push(`[${label}] ${text}${suffix}`);
    });

    page.on('pageerror', (err) => {
      if (!active) return;
      pageErrors.push(`[${label}] ${err?.stack || err?.message || String(err)}`);
    });

    return () => {
      active = false;
    };
  }

  return {
    attach,
    consoleErrors,
    pageErrors,
    failedRequests,
    get totalErrors() {
      return consoleErrors.length + pageErrors.length + failedRequests.length;
    },
  };
}

async function requireTestId(page, testId, step, timeout = REQUIRED_TIMEOUT_MS) {
  const locator = page.getByTestId(testId).first();
  try {
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  } catch {
    throw new StepError(step, `missing testid ${testId} at step ${step}`);
  }
}

async function optionalTestId(page, testId, timeout = OPTIONAL_TIMEOUT_MS) {
  const locator = page.getByTestId(testId).first();
  try {
    await locator.waitFor({ state: 'visible', timeout });
    return locator;
  } catch {
    return null;
  }
}

async function fillTimeInput(locator, value) {
  const tag = await locator.evaluate((el) => el.tagName.toUpperCase());
  if (tag === 'SELECT') {
    await locator.selectOption(value);
  } else {
    await locator.fill(value);
  }
}

async function saveShot(page, name) {
  const filename = `${name}.png`;
  const fullPath = path.join(SHOTS_DIR, filename);
  await page.screenshot({ path: fullPath });
  return `shots/${filename}`;
}

async function completeSetup(page, step, { screenshotName } = {}) {
  await page.goto(`${BASE_URL}/?demo=1&clean=1`, { waitUntil: 'domcontentloaded' });
  const nameInput = await requireTestId(page, 'setup-name', step);
  const timeInput = await requireTestId(page, 'setup-time', step);
  const goBtn = await requireTestId(page, 'setup-go', step);

  let shotFile = null;
  if (screenshotName) {
    shotFile = await saveShot(page, screenshotName);
  }

  await nameInput.fill(DEMO_NAME);
  await fillTimeInput(timeInput, DEMO_WORRY_TIME);
  await goBtn.click();
  return shotFile;
}

function formatTable(rows) {
  const headers = ['Step', 'File', 'Status', 'Notes'];
  const tableRows = rows.map((r) => [r.step, r.file ?? '-', r.status, r.note ?? '']);
  const widths = headers.map((h, i) =>
    Math.max(h.length, ...tableRows.map((row) => row[i].length))
  );
  const renderLine = (cols) => cols.map((c, i) => c.padEnd(widths[i])).join('  ').trimEnd();
  const sep = widths.map((w) => '-'.repeat(w)).join('  ');
  return [renderLine(headers), sep, ...tableRows.map(renderLine)].join('\n');
}

async function run() {
  await mkdir(SHOTS_DIR, { recursive: true });

  const server = await ensureServer();
  const tracker = createErrorTracker();
  const results = [];
  let browser = null;
  let fatalError = null;
  let currentStep = 'init';

  const onSignal = async () => {
    try {
      await browser?.close();
    } catch {
      // ignore
    }
    await server.stop();
    process.exit(130);
  };
  process.once('SIGINT', onSignal);
  process.once('SIGTERM', onSignal);

  const record = (step, file, status, note = '') => {
    results.push({ step, file, status, note });
    if (status === 'WARN') {
      console.warn(`[WARN] ${step}: ${note}`);
    }
  };

  async function withContext(options, label, fn) {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    const detach = tracker.attach(page, label);
    try {
      return await fn(page, context);
    } finally {
      detach();
      await context.close();
    }
  }

  try {
    browser = await chromium.launch({
      executablePath: CHROME_PATH,
      headless: true,
    });

    // -------------------------------------------------------------------------
    // Pass 1: Main mobile flow (390x844 @2x, reducedMotion: no-preference)
    // -------------------------------------------------------------------------
    await withContext(MOBILE_CONTEXT, 'main-flow', async (page) => {
      // 01-setup
      currentStep = '01-setup';
      const shot01 = await completeSetup(page, '01-setup', { screenshotName: '01-setup' });
      record('01-setup', shot01, 'OK');

      // 02-flick
      currentStep = '02-flick';
      const flickInput = await requireTestId(page, 'flick-input', '02-flick');
      const flickSend = await requireTestId(page, 'flick-send', '02-flick');
      const counter = await requireTestId(page, 'counter', '02-flick');

      const counterDeadline = Date.now() + REQUIRED_TIMEOUT_MS;
      let counterText = '';
      while (Date.now() < counterDeadline) {
        counterText = (await counter.innerText()).trim();
        if (/\b12\b/.test(counterText)) break;
        await sleep(100);
      }
      if (!/\b12\b/.test(counterText)) {
        throw new StepError(
          '02-flick',
          `expected counter to show 12 at step 02-flick, got "${counterText}"`
        );
      }
      const shot02 = await saveShot(page, '02-flick');
      record('02-flick', shot02, 'OK', `counter="${counterText}"`);

      await flickInput.fill(DEMO_THIRTEENTH);
      await flickSend.click();

      // 03-gulp
      currentStep = '03-gulp';
      await requireTestId(page, 'bird', '03-gulp');
      await page
        .locator('[data-testid="bird"][data-pose="gulp"]')
        .first()
        .waitFor({ state: 'visible', timeout: 800 })
        .catch(() => sleep(150));
      const shot03 = await saveShot(page, '03-gulp');
      record('03-gulp', shot03, 'OK');

      // 04-nudge
      currentStep = '04-nudge';
      const nudgeOpen = await requireTestId(page, 'nudge-open', '04-nudge');
      const shot04 = await saveShot(page, '04-nudge');
      record('04-nudge', shot04, 'OK');
      await nudgeOpen.click();

      // 05-cough-mid (~1.6s in, mid-burst)
      currentStep = '05-cough-mid';
      await sleep(1_600);
      const shot05 = await saveShot(page, '05-cough-mid');
      record('05-cough-mid', shot05, 'OK');

      // 06-eggs
      currentStep = '06-eggs';
      const coughDone = await requireTestId(page, 'cough-done', '06-eggs');
      const shot06 = await saveShot(page, '06-eggs');
      record('06-eggs', shot06, 'OK');
      await coughDone.click();
      await requireTestId(page, 'eggs-next', '06-eggs');
      const egg0 = await requireTestId(page, 'egg-0', '06-eggs');

      // 07-fix (best-effort on 'oversleep' scrap chip)
      currentStep = '07-fix';
      await egg0.click();
      let fixWarn = '';
      try {
        const oversleepChip = page
          .locator('[data-testid^="scrap-"]', { hasText: /oversleep/i })
          .first();
        await oversleepChip.waitFor({ state: 'visible', timeout: OPTIONAL_TIMEOUT_MS });
        await oversleepChip.click();
        await sleep(250);
      } catch {
        fixWarn = "oversleep scrap chip ([data-testid^='scrap-']) not found or move-to UI differs";
      }
      const shot07 = await saveShot(page, '07-fix');
      record('07-fix', shot07, fixWarn ? 'WARN' : 'OK', fixWarn);

      // Move to 08-move
      const eggsNext = await requireTestId(page, 'eggs-next', '07-fix');
      await eggsNext.click();

      // 08-move
      currentStep = '08-move';
      const movePick1 = await requireTestId(page, 'move-pick-1', '08-move');
      const shot08 = await saveShot(page, '08-move');
      record('08-move', shot08, 'OK');

      await movePick1.click();
      const moveInput = await requireTestId(page, 'move-input', '08-move');
      await moveInput.fill(DEMO_MOVE);
      const moveSave = await requireTestId(page, 'move-save', '08-move');
      await moveSave.click();

      // 09-saved
      currentStep = '09-saved';
      await moveSave.waitFor({ state: 'hidden', timeout: 3_000 }).catch(() => {});
      try {
        await page
          .locator('[data-testid="goto-nextday"], [data-testid="flipside-open"]')
          .first()
          .waitFor({ state: 'visible', timeout: REQUIRED_TIMEOUT_MS });
      } catch {
        throw new StepError('09-saved', 'missing testid goto-nextday at step 09-saved');
      }
      const shot09 = await saveShot(page, '09-saved');
      record('09-saved', shot09, 'OK');

      // 10-flipside (optional)
      currentStep = '10-flipside';
      const flipsideOpen = await optionalTestId(page, 'flipside-open');
      if (!flipsideOpen) {
        record('10-flipside', null, 'WARN', 'optional testid flipside-open not present');
      } else {
        await flipsideOpen.click();
        const flipInput = await optionalTestId(page, 'flipside-input', 3_000);
        const flipBtn = await optionalTestId(page, 'flipside-flip', 3_000);
        if (!flipInput || !flipBtn) {
          const missing = !flipInput ? 'flipside-input' : 'flipside-flip';
          const shot10 = await saveShot(page, '10-flipside');
          record('10-flipside', shot10, 'WARN', `optional testid ${missing} not present`);
        } else {
          await flipInput.fill(DEMO_FLIPSIDE);
          await flipBtn.click();
          await sleep(450);
          const shot10 = await saveShot(page, '10-flipside');
          record('10-flipside', shot10, 'OK');
        }

        // If flipside is its own view/modal and hides goto-nextday, look for a continue/done/back button.
        const nextVisible = await optionalTestId(page, 'goto-nextday', 1_500);
        if (!nextVisible) {
          const continueBtn = page
            .locator('button:not([data-testid="talk-now"]):not([data-testid="flipside-flip"])', {
              hasText: /\b(continue|done|next|back|close)\b/i,
            })
            .first();
          if (await continueBtn.isVisible().catch(() => false)) {
            await continueBtn.click();
          }
        }
      }

      // 11-nextday
      currentStep = '11-nextday';
      const gotoNextday = await requireTestId(page, 'goto-nextday', '11-nextday');
      await gotoNextday.click();
      await requireTestId(page, 'outcome-didnt', '11-nextday');
      const shot11 = await saveShot(page, '11-nextday');
      record('11-nextday', shot11, 'OK');

      // 12-tally (repeat outcome-didnt for each parked egg until tally appears)
      currentStep = '12-tally';
      const tallyLocator = page.getByTestId('tally').first();
      const outcomeDidnt = page.getByTestId('outcome-didnt').first();
      let taps = 0;
      const maxTaps = 12;
      while (taps < maxTaps) {
        if (await tallyLocator.isVisible().catch(() => false)) break;
        const nextReady = await page
          .locator('[data-testid="tally"], [data-testid="outcome-didnt"]')
          .first()
          .waitFor({ state: 'visible', timeout: REQUIRED_TIMEOUT_MS })
          .then(() => true)
          .catch(() => false);
        if (!nextReady) break;
        if (await tallyLocator.isVisible().catch(() => false)) break;
        if (await outcomeDidnt.isVisible().catch(() => false)) {
          await outcomeDidnt.click();
          taps += 1;
          await sleep(250);
        } else {
          break;
        }
      }
      await requireTestId(page, 'tally', '12-tally');
      const shot12 = await saveShot(page, '12-tally');
      record('12-tally', shot12, 'OK', `outcome-didnt taps=${taps}`);

      // 13-bridge (optional)
      currentStep = '13-bridge';
      const bridgeOpen = await optionalTestId(page, 'bridge-open');
      if (!bridgeOpen) {
        record('13-bridge', null, 'WARN', 'optional testid bridge-open not present');
      } else {
        await bridgeOpen.click();
        const bridgeChoiceVisible = await page
          .locator(
            '[data-testid="bridge-friend"], [data-testid="bridge-counsellor"], [data-testid="bridge-mindline"]'
          )
          .first()
          .waitFor({ state: 'visible', timeout: 3_000 })
          .then(() => true)
          .catch(() => false);
        const shot13 = await saveShot(page, '13-bridge');
        record(
          '13-bridge',
          shot13,
          bridgeChoiceVisible ? 'OK' : 'WARN',
          bridgeChoiceVisible ? '' : 'optional bridge-* choice testids not visible'
        );
      }

      // 14-support-sheet
      currentStep = '14-support-sheet';
      const talkNow = await requireTestId(page, 'talk-now', '14-support-sheet');
      await talkNow.click();
      const supportSheet = await requireTestId(page, 'support-sheet', '14-support-sheet');
      const shot14 = await saveShot(page, '14-support-sheet');
      const supportClose = await requireTestId(page, 'support-close', '14-support-sheet');
      await supportClose.click();
      await supportSheet.waitFor({ state: 'hidden', timeout: 4_000 }).catch(() => {});
      record('14-support-sheet', shot14, 'OK');
    });

    // -------------------------------------------------------------------------
    // Pass 2a: Safety pass — ambiguous phrase -> checkin -> venting
    // -------------------------------------------------------------------------
    await withContext(MOBILE_CONTEXT, 'safety-ambiguous', async (page) => {
      currentStep = '15-checkin';
      await completeSetup(page, '15-checkin');
      const flickInput = await requireTestId(page, 'flick-input', '15-checkin');
      const flickSend = await requireTestId(page, 'flick-send', '15-checkin');
      await flickInput.fill(AMBIGUOUS_TEXT);
      await flickSend.click();

      const checkin = await requireTestId(page, 'checkin', '15-checkin');
      const shot15 = await saveShot(page, '15-checkin');
      record('15-checkin', shot15, 'OK');

      // 16-venting
      currentStep = '16-venting';
      const ventingBtn = await requireTestId(page, 'checkin-venting', '16-venting');
      await ventingBtn.click();
      await sleep(250);

      await requireTestId(page, 'checkin', '16-venting');
      const supportLinks = checkin.locator('a[href^="tel:"], a[href*="wa.me"]');
      const linkCount = await supportLinks.count();
      let visibleLinks = 0;
      for (let i = 0; i < linkCount; i += 1) {
        if (await supportLinks.nth(i).isVisible()) visibleLinks += 1;
      }
      if (visibleLinks === 0) {
        throw new StepError(
          '16-venting',
          'expected checkin support links (tel:/wa.me) to remain visible after clicking checkin-venting'
        );
      }
      const shot16 = await saveShot(page, '16-venting');
      record('16-venting', shot16, 'OK', `support links visible=${visibleLinks}`);
    });

    // -------------------------------------------------------------------------
    // Pass 2b: Safety pass — clear risk -> support-sheet + still bird + numbers
    // -------------------------------------------------------------------------
    await withContext(MOBILE_CONTEXT, 'safety-clear', async (page) => {
      currentStep = '17-clear';
      await completeSetup(page, '17-clear');
      const flickInput = await requireTestId(page, 'flick-input', '17-clear');
      const flickSend = await requireTestId(page, 'flick-send', '17-clear');
      await flickInput.fill(CLEAR_RISK_TEXT);
      await flickSend.click();

      const sheet = await requireTestId(page, 'support-sheet', '17-clear');
      const bird = await requireTestId(page, 'bird', '17-clear');
      const stillBird = page.locator('[data-testid="bird"][data-pose="still"]').first();
      try {
        await stillBird.waitFor({ state: 'visible', timeout: REQUIRED_TIMEOUT_MS });
      } catch {
        const pose = await bird.getAttribute('data-pose').catch(() => 'unknown');
        throw new StepError(
          '17-clear',
          `expected bird with data-pose="still" at step 17-clear, got data-pose="${pose}"`
        );
      }

      const rawText = await sheet.innerText();
      const normText = rawText.replace(/\s+/g, ' ');
      const compactText = rawText.replace(/\s+/g, '');

      const missingNums = [];
      if (!normText.includes('995')) missingNums.push('995');
      if (!normText.includes('9151 1767')) missingNums.push('9151 1767');
      if (!normText.replace(/9151 1767/g, '').includes('1767')) missingNums.push('1767');
      if (!normText.includes('1771')) missingNums.push('1771');
      if (missingNums.length > 0) {
        throw new StepError(
          '17-clear',
          `support-sheet missing required safety numbers at step 17-clear: ${missingNums.join(', ')}`
        );
      }
      if (normText.includes('6389') || compactText.includes('6389')) {
        throw new StepError(
          '17-clear',
          'support-sheet must NOT contain retired number "6389" at step 17-clear'
        );
      }

      const shot17 = await saveShot(page, '17-clear');
      record('17-clear', shot17, 'OK', 'still bird + 995/1767/9151 1767/1771 verified');
    });

    // -------------------------------------------------------------------------
    // Pass 3: Desktop deep-link pass (1440x900)
    // -------------------------------------------------------------------------
    await withContext(DESKTOP_CONTEXT, 'desktop-eggs', async (page) => {
      currentStep = '18-desktop';
      await page.goto(`${BASE_URL}/?demo=1&clean=1&screen=eggs`, {
        waitUntil: 'domcontentloaded',
      });
      await requireTestId(page, 'egg-0', '18-desktop');
      const shot18 = await saveShot(page, '18-desktop');
      record('18-desktop', shot18, 'OK');
    });
  } catch (err) {
    fatalError = err;
    const step = err instanceof StepError ? err.step : currentStep;
    record(step, null, 'FAIL', err?.message || String(err));
  } finally {
    process.off('SIGINT', onSignal);
    process.off('SIGTERM', onSignal);
    try {
      await browser?.close();
    } catch {
      // ignore
    }
    await server.stop();
  }

  console.log('\n' + formatTable(results));
  console.log(
    `\nConsole errors: ${tracker.consoleErrors.length} | Page errors: ${tracker.pageErrors.length} | Failed requests: ${tracker.failedRequests.length}`
  );

  if (tracker.consoleErrors.length > 0) {
    console.error('\nConsole errors:');
    for (const e of tracker.consoleErrors) console.error(`  - ${e}`);
  }
  if (tracker.pageErrors.length > 0) {
    console.error('\nPage errors:');
    for (const e of tracker.pageErrors) console.error(`  - ${e}`);
  }
  if (tracker.failedRequests.length > 0) {
    console.error('\nFailed requests:');
    for (const e of tracker.failedRequests) console.error(`  - ${e}`);
  }

  if (fatalError) {
    console.error(`\n[FAIL] ${fatalError.message || String(fatalError)}`);
    process.exitCode = 1;
    return;
  }

  if (tracker.totalErrors > 0) {
    console.error(
      `\n[FAIL] Detected ${tracker.totalErrors} runtime error(s) (console/page/network).`
    );
    process.exitCode = 1;
    return;
  }

  console.log('\n[PASS] All required steps completed with 0 runtime errors.');
}

await run();
