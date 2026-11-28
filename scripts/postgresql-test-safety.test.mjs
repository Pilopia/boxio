import test from "node:test";
import assert from "node:assert/strict";
import { validateTestUrl } from "./postgresql-test-safety.mjs";

test("requires the dedicated variable", () => { const previous = process.env.BOXIO_TEST_DATABASE_URL; delete process.env.BOXIO_TEST_DATABASE_URL; try { assert.throws(() => validateTestUrl(), /BOXIO_TEST_DATABASE_URL/); } finally { if (previous) process.env.BOXIO_TEST_DATABASE_URL = previous; } });
test("rejects non-PostgreSQL URLs", () => assert.throws(() => validateTestUrl("mysql://u:p@host/boxio_test"), /PostgreSQL/));
test("rejects production or another database", () => assert.throws(() => validateTestUrl("postgresql://u:p@host/boxio"), /boxio_test/));
test("accepts only the isolated database", () => assert.equal(validateTestUrl("postgresql://u:p@host/boxio_test").pathname, "/boxio_test"));
test("does not inspect DATABASE_URL", () => { const previous = process.env.BOXIO_TEST_DATABASE_URL; delete process.env.BOXIO_TEST_DATABASE_URL; process.env.DATABASE_URL = "postgresql://production"; try { assert.throws(() => validateTestUrl(), /BOXIO_TEST_DATABASE_URL/); } finally { delete process.env.DATABASE_URL; if (previous) process.env.BOXIO_TEST_DATABASE_URL = previous; } });
