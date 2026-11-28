import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const workflow = await readFile(new URL("../.github/workflows/container-release.yml", import.meta.url), "utf8");
test("release stages depend on the PostgreSQL gate", () => {
  assert.match(workflow, /postgres-gate:/);
  assert.match(workflow, /build:\n\s+needs: postgres-gate/);
  assert.match(workflow, /POSTGRES_DB: boxio_test/);
  assert.match(workflow, /npm run test:postgres/);
});
