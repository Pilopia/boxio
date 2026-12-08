import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { once } from "node:events";
import { chromium } from "playwright";

const root = new URL("../dist/web/", import.meta.url);
const prefix = "/boxio/";
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

const server = createServer(async (request, response) => {
  const requestPath = new URL(request.url ?? "/", "http://localhost").pathname;
  if (!requestPath.startsWith(prefix)) {
    response.writeHead(404).end();
    return;
  }
  const relativePath = requestPath.slice(prefix.length) || "index.html";
  const candidate = relativePath === "missing-route" ? "404.html" : relativePath;
  try {
    const body = await readFile(new URL(candidate, root));
    const extension = candidate.slice(candidate.lastIndexOf("."));
    response.writeHead(200, { "content-type": contentTypes[extension] ?? "application/octet-stream" }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});

server.listen(0, "127.0.0.1");
await once(server, "listening");
const port = server.address().port;
const base = `http://127.0.0.1:${port}${prefix}`;
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ serviceWorkers: "allow", viewport: { width: 1280, height: 800 } });
const externalRequests = [];
await context.route("**/*", async route => {
  const url = new URL(route.request().url());
  if (url.hostname !== "127.0.0.1") {
    externalRequests.push(url.href);
    await route.abort();
    return;
  }
  await route.continue();
});
const page = await context.newPage();
const consoleErrors = [];
page.on("console", message => { if (message.type() === "error") consoleErrors.push(message.text()); });
page.on("pageerror", error => consoleErrors.push(error.message));

for (const viewport of [{ width: 360, height: 640 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
  await page.setViewportSize(viewport);
  const entry = await page.goto(base, { waitUntil: "networkidle" });
  assert.equal(entry.status(), 200);
  await page.getByText("Elige cómo jugar").waitFor();
  assert.match(await page.locator("base").getAttribute("href"), /^\/boxio\/$/);
}
assert.equal(await page.locator('link[rel="manifest"]').getAttribute("href"), "manifest.webmanifest");

const internal = await page.goto(`${base}missing-route`, { waitUntil: "networkidle" });
assert.equal(internal.status(), 200);
await page.getByText("Elige cómo jugar").waitFor();
assert.equal(new URL(page.url()).pathname, `${prefix}missing-route`);
assert.equal((await page.reload({ waitUntil: "networkidle" })).status(), 200);
await page.getByText("Elige cómo jugar").waitFor();

const manifest = await (await page.request.get(`${base}manifest.webmanifest`)).json();
assert.equal(manifest.start_url, ".");
assert.equal(manifest.scope, ".");
const ngsw = await (await page.request.get(`${base}ngsw.json`)).json();
assert.equal(ngsw.index, "/boxio/index.html");
assert.equal((await page.request.get(`${base}ngsw-worker.js`)).status(), 200);
assert.equal((await page.request.get(`${base}404.html`)).status(), 200);
assert.equal((await page.request.get(`${base}.nojekyll`)).status(), 200);
assert.deepEqual(externalRequests, []);
assert.deepEqual(consoleErrors, []);

await browser.close();
server.close();
console.log("GitHub Pages E2E PASS: /boxio/ entry, fallback, reload shell, PWA resources and no external requests verified.");
