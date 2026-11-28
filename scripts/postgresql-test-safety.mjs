import pg from "pg";

const DATABASE_NAME = "boxio_test";

export function validateTestUrl(raw = process.env.BOXIO_TEST_DATABASE_URL) {
  if (!raw) throw new Error("BOXIO_TEST_DATABASE_URL is required; DATABASE_URL is never used for tests");
  let url;
  try { url = new URL(raw); } catch { throw new Error("BOXIO_TEST_DATABASE_URL must be a valid PostgreSQL URL"); }
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw new Error("BOXIO_TEST_DATABASE_URL must use PostgreSQL");
  if (decodeURIComponent(url.pathname.slice(1)) !== DATABASE_NAME) throw new Error(`BOXIO_TEST_DATABASE_URL must target ${DATABASE_NAME}`);
  return url;
}

export async function assertTestDatabase(raw = process.env.BOXIO_TEST_DATABASE_URL) {
  const url = validateTestUrl(raw);
  const pool = new pg.Pool({ connectionString: url.toString(), max: 1 });
  try {
    const client = await pool.connect();
    try {
      const result = await client.query("SELECT current_database() AS database, current_user AS role, has_database_privilege(current_user, current_database(), 'CONNECT') AS can_connect, has_schema_privilege(current_user, 'public', 'USAGE') AS can_use_public, has_schema_privilege(current_user, 'public', 'CREATE') AS can_create_public");
      const row = result.rows[0];
      if (row.database !== DATABASE_NAME || !row.can_connect || !row.can_use_public || !row.can_create_public) throw new Error("test role lacks required boxio_test privileges");
      return { database: row.database, role: row.role, canConnect: row.can_connect, canUsePublic: row.can_use_public, canCreatePublic: row.can_create_public };
    } finally { client.release(); }
  } catch (error) {
    if (error?.message?.includes("test role lacks")) throw error;
    throw new Error(`cannot connect to isolated PostgreSQL test database (${error.code ?? "connection error"})`);
  } finally { await pool.end(); }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try { console.log(JSON.stringify(await assertTestDatabase())); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
