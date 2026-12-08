import assert from "node:assert/strict";
import { lstat, readdir, readFile } from "node:fs/promises";
import test from "node:test";

const removed = [
  "packages/server",
  "ops/bootstrap/api",
  "ops/bootstrap/web",
  "ops/server",
  ".github/workflows/container-release.yml",
  "scripts/playwright-public-e2e.mjs",
  "scripts/test-postgres.mjs",
  "scripts/postgresql-test-safety.mjs",
  "scripts/postgresql-test-safety.test.mjs",
  "scripts/postgresql-gate.test.mjs",
  "docs/POSTGRESQL-TESTING.md",
];

const retained = [
  "packages/engine/src/index.ts",
  "packages/web/src/main.ts",
  ".github/workflows/deploy-pages.yml",
  "assets/boards/silhouette-candidates.json",
  "scripts/github-pages-static.test.mjs",
  "scripts/github-pages-e2e.mjs",
  "scripts/pwa-e2e.mjs",
];

async function assertTreeHasNoFiles(path) {
  for (const entry of await readdir(path, { withFileTypes: true })) {
    const child = `${path}/${entry.name}`;
    if (entry.isDirectory()) await assertTreeHasNoFiles(child);
    else assert.fail(`${child} still exists`);
  }
}

test("legacy backend surfaces are retired while protected surfaces remain", async () => {
  for (const path of removed) {
    try {
      const stat = await lstat(path);
      if (stat.isDirectory()) await assertTreeHasNoFiles(path);
      else assert.fail(`${path} still exists`);
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }
  }
  for (const path of retained) await lstat(path);
});

test("retained package metadata has no server workspace or retirement command", async () => {
  const packageJson = JSON.parse(await readFile("package.json", "utf8"));
  assert.deepEqual(packageJson.workspaces, ["packages/engine", "packages/web"]);
  assert.equal(packageJson.scripts["test:playwright:public"], undefined);
  assert.equal(packageJson.scripts["test:postgres"], undefined);
});

test("Pages workflow remains static and independent of container publication", async () => {
  const workflow = await readFile(".github/workflows/deploy-pages.yml", "utf8");
  assert.match(workflow, /dist\/web/);
  assert.doesNotMatch(workflow, /container-release|docker build|postgres/i);
});
