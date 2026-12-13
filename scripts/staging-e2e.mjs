import assert from 'node:assert/strict';
import test from 'node:test';

const baseUrl = process.env.BOXIO_STAGING_URL;
assert.ok(baseUrl, 'BOXIO_STAGING_URL must be set');

test('boxio staging container serves /boxio/ and PWA assets', async () => {
  const page = await fetch(`${baseUrl}/boxio/`);
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /<base href="\/boxio\/">/i);

  const manifest = await fetch(`${baseUrl}/boxio/manifest.webmanifest`);
  assert.equal(manifest.status, 200);
});
