import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { chromium } from '@playwright/test';

const baseUrl = process.env.BOXIO_STAGING_URL;
assert.ok(baseUrl, 'BOXIO_STAGING_URL must be set');

function browserExecutable() {
  return ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));
}

test('boxio staging container serves /boxio/, PWA assets, and renders in Chromium without errors', async (t) => {
  const pageRes = await fetch(`${baseUrl}/boxio/`);
  assert.equal(pageRes.status, 200);
  const html = await pageRes.text();
  assert.match(html, /<base href="\/boxio\/">/i);

  const manifest = await fetch(`${baseUrl}/boxio/manifest.webmanifest`);
  assert.equal(manifest.status, 200);

  const executablePath = browserExecutable();
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });
  t.after(() => browser.close());

  const page = await browser.newPage();
  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await page.goto(`${baseUrl}/boxio/`, { waitUntil: 'networkidle', timeout: 30000 });
  const bodyText = await page.locator('body').innerText();
  assert.ok(bodyText.trim().length > 0, 'Body should render visible content');
  assert.deepEqual(pageErrors, []);
});
