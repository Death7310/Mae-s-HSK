// End-to-end test of the desktop app: the same walk through the screens as the
// web smoke test, then what only the desktop shell can get wrong.
//   node test/smoke.mjs                 the unpackaged app (needs ../app/dist: `npm run build:native` in app/)
//   node test/smoke.mjs <executable>    a packaged or installed copy
//   --shots <dir>                       save screenshots
// Linux without a display: xvfb-run -a node test/smoke.mjs
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { _electron as electron } from 'playwright-core';

import { assert, mainFlows, reviewLogs } from '../../app/tests/e2e/flows.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const shotsAt = argv.indexOf('--shots');
const shots = shotsAt >= 0 ? argv.splice(shotsAt, 2)[1] : undefined;
const exe = argv[0] && resolve(argv[0]);
if (shots) mkdirSync(shots, { recursive: true });

const BASE = 'app://mae-hsk/';
const profile = mkdtempSync(join(tmpdir(), 'mae-hsk-test-'));
const program = exe ?? createRequire(import.meta.url)('electron');
// Chromium's sandbox does not start for root or inside most containers.
const args = [...(exe ? [] : [resolve(here, '..')]), `--user-data-dir=${profile}`, ...(process.platform === 'linux' ? ['--no-sandbox'] : [])];

const errors = [];
let app;
let page;
let n = 0;
const snap = async (name) => shots && page.screenshot({ path: join(shots, `${String(++n).padStart(2, '0')}-${name}.png`) });

async function start() {
  // Five minutes: the Intel build's first start through Rosetta on a CI Mac
  // takes about as long as the 90 seconds allowed before, and went over it in
  // four runs out of seven.
  app = await electron.launch({ executablePath: program, args, timeout: 300000 });
  page = await app.firstWindow();
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  // The window is shown once it has painted; screenshots need it on screen.
  await app.evaluate(
    ({ BrowserWindow }) =>
      new Promise((done) => {
        const w = BrowserWindow.getAllWindows()[0];
        if (w.isVisible()) done();
        else w.once('show', done);
      }),
  );
}

try {
  await start();
  await mainFlows(page, BASE, snap);
  assert((await page.evaluate(() => location.origin)) === 'app://mae-hsk', 'the page runs on the app:// origin');
  assert(await page.evaluate(() => navigator.storage.persisted()), 'storage is persistent');
  assert(errors.length === 0, `console errors: ${errors.join(' | ')}`);

  // For the record only: which voices the system offers for words without a recording.
  const voices = await page.evaluate(
    () =>
      new Promise((done) => {
        const langs = () => speechSynthesis.getVoices().map((v) => v.lang);
        if (langs().length) return done(langs());
        speechSynthesis.addEventListener('voiceschanged', () => done(langs()), { once: true });
        setTimeout(() => done(langs()), 3000);
      }),
  );
  console.log(`system voices: ${voices.length}, Chinese: ${voices.filter((lang) => /^zh/i.test(lang)).join(' ') || 'none'}`);

  // --- recordings: served whole and by byte range, and decodable ---
  const packaged = await app.evaluate(({ app }) => (app.isPackaged ? process.resourcesPath : null));
  const webRoot = packaged ? join(packaged, 'web') : resolve(here, '../../app/dist');
  const clip = readdirSync(join(webRoot, 'audio'), { recursive: true }).find((f) => f.endsWith('.mp3'));
  assert(clip, 'the bundle contains recordings');
  const size = statSync(join(webRoot, 'audio', clip)).size;
  const audio = await page.evaluate(async (url) => {
    const whole = await fetch(url);
    const part = await fetch(url, { headers: { Range: 'bytes=10-109' } });
    const tail = await fetch(url, { headers: { Range: 'bytes=-50' } });
    const el = new Audio(url);
    const duration = await new Promise((done, fail) => {
      el.addEventListener('canplaythrough', () => done(el.duration), { once: true });
      el.addEventListener('error', () => fail(new Error(`audio error ${el.error?.code}`)), { once: true });
      el.load();
    });
    return {
      status: whole.status,
      type: whole.headers.get('content-type'),
      bytes: (await whole.arrayBuffer()).byteLength,
      partStatus: part.status,
      partRange: part.headers.get('content-range'),
      partBytes: (await part.arrayBuffer()).byteLength,
      tailRange: tail.headers.get('content-range'),
      duration,
    };
  }, `${BASE}audio/${clip.replaceAll('\\', '/')}`);
  assert(audio.status === 200 && audio.type === 'audio/mpeg' && audio.bytes === size, `recording served whole: ${JSON.stringify(audio)}`);
  assert(audio.partStatus === 206 && audio.partRange === `bytes 10-109/${size}` && audio.partBytes === 100, `byte range served: ${JSON.stringify(audio)}`);
  assert(audio.tailRange === `bytes ${size - 50}-${size - 1}/${size}`, `suffix range served: ${audio.tailRange}`);
  assert(audio.duration > 0, 'recording decodes');

  // --- backup: the export button saves a file with the progress in it ---
  const backupFile = join(profile, 'backup-test.json');
  await app.evaluate(({ session }, to) => {
    session.defaultSession.once('will-download', (_event, item) => item.setSavePath(to));
  }, backupFile);
  await page.goto(`${BASE}#/settings`);
  await page.getByRole('button', { name: 'پشتیبان‌گیری از پیشرفت' }).click();
  let backup;
  for (let i = 0; i < 100 && !backup; i++) {
    await page.waitForTimeout(100);
    try {
      backup = JSON.parse(readFileSync(backupFile, 'utf8'));
    } catch {
      /* not written yet */
    }
  }
  assert(backup?.app === 'mae-hsk' && backup.logs?.length === 4, 'backup file holds the 4 review logs');
  assert(errors.length === 0, `console errors: ${errors.join(' | ')}`);

  // --- links out of the app go to the system browser; the window stays ---
  await app.evaluate(({ shell }) => {
    globalThis.opened = [];
    shell.openExternal = async (url) => void globalThis.opened.push(url);
  });
  assert((await page.evaluate(() => window.open('https://example.com/a'))) === null, 'window.open opens no window');
  await page.evaluate(() => {
    location.href = 'https://example.com/b';
  });
  await page.waitForTimeout(500);
  await page.evaluate(() => window.open('file:///etc/hosts'));
  const opened = await app.evaluate(() => globalThis.opened);
  assert(JSON.stringify(opened) === JSON.stringify(['https://example.com/a', 'https://example.com/b']), `outside links: ${opened}`);
  assert(app.windows().length === 1 && page.url().startsWith(BASE), 'still one window, still in the app');

  // --- only files of the bundle are served (these log "failed to load" errors) ---
  const outside = await page.evaluate(() => Promise.all(['..%2F..%2Fpackage.json', '..%5C..%5Cpackage.json', 'data/', 'nope.json'].map((p) => fetch(p).then((r) => r.status))));
  // "..\\" climbs out only on Windows; elsewhere it is an odd file name that does not exist.
  assert(outside[0] === 403 && outside.every((status) => status === 403 || status === 404), `requests outside the bundle: ${outside}`);
  errors.length = 0;

  // --- a second copy exits and leaves the first one running ---
  const second = spawn(program, args, { stdio: 'ignore' });
  const exited = await new Promise((done) => {
    const timer = setTimeout(() => done(false), 30000);
    second.once('exit', () => {
      clearTimeout(timer);
      done(true);
    });
  });
  if (!exited) second.kill();
  assert(exited, 'a second copy exits by itself');
  assert(app.windows().length === 1 && (await reviewLogs(page)) === 4, 'the first copy still runs');

  // --- progress survives closing and reopening the app ---
  await app.close();
  await start();
  await page.getByRole('heading', { name: 'HSK ۳' }).waitFor({ timeout: 20000 });
  assert((await reviewLogs(page)) === 4, 'review logs are still there after a restart');
  await snap('after-restart');
  assert(errors.length === 0, `console errors: ${errors.join(' | ')}`);

  console.log('DESKTOP SMOKE OK');
} catch (e) {
  if (shots && page) await page.screenshot({ path: join(shots, 'FAILED.png') }).catch(() => undefined);
  console.error(String(e));
  if (errors.length) console.error('console errors:', errors);
  process.exitCode = 1;
} finally {
  await app?.close().catch(() => undefined);
  if (existsSync(profile)) rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
