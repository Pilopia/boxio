import { readFile } from "node:fs/promises";
import { assertTestDatabase, validateTestUrl } from "./postgresql-test-safety.mjs";
import pg from "pg";

const url = validateTestUrl();
const permissions = await assertTestDatabase(url.toString());
const pool = new pg.Pool({ connectionString: url.toString(), max: 1 });
try {
  const client = await pool.connect();
  try {
    for (const name of ["001_private_rooms.sql", "002_public_matchmaking.sql"]) {
      await client.query(await readFile(new URL(`../packages/server/migrations/${name}`, import.meta.url), "utf8"));
    }
  } finally { client.release(); }
} finally { await pool.end(); }
console.log(`PostgreSQL integration executed against ${permissions.database} as ${permissions.role}`);
