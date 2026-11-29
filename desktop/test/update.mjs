// Checks that progress is kept in the fixed data folder and survives an update.
//   node test/update.mjs <executable> first    new machine: goes through the welcome screen
//   node test/update.mjs <executable> again    after installing again: must open on the home screen
// Unlike smoke.mjs this uses the real data folder (<appData>/mae-hsk), so it is
// for CI runners, not for a computer where the app is in use.
import { basename, dirname, resolve } from 'node:path';
import { _electron as electron } from 'playwright-core';

import { assert } from '../../app/tests/e2e/flows.mjs';

const [exe, step] = process.argv.slice(2);
if (!exe || (step !== 'first' && step !== 'again')) {
  console.error('usage: node test/update.mjs <executable> first|again');
  process.exit(2);
}

const app = await electron.launch({ executablePath: resolve(exe), args: process.platform === 'linux' ? ['--no-sandbox'] : [], timeout: 90000 });
try {
  const paths = await app.evaluate(({ app }) => ({ userData: app.getPath('userData'), appData: app.getPath('appData') }));
  assert(basename(paths.userData) === 'mae-hsk' && dirname(paths.userData) === paths.appData, `data folder is <appData>/mae-hsk: ${paths.userData}`);

  const page = await app.firstWindow();
  const welcome = page.getByRole('heading', { name: 'خوش آمدید!' });
  const home = page.getByRole('heading', { name: 'بخش‌ها' });
  await welcome.or(home).waitFor({ timeout: 30000 });
  if (step === 'first') {
    assert(await welcome.isVisible(), 'a new machine starts on the welcome screen');
    await page.getByRole('button', { name: 'شروع', exact: true }).click();
    await home.waitFor();
  } else {
    assert(await home.isVisible(), 'after the update the app opens on the home screen: progress was kept');
  }
  console.log(`UPDATE ${step.toUpperCase()} OK  ${paths.userData}`);
} catch (e) {
  console.error(String(e));
  process.exitCode = 1;
} finally {
  await app.close().catch(() => undefined);
}
