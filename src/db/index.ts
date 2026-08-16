// Drizzle + postgres.js connection.
//
// Per `refactorCode/example_code.md` the instance is created **schema-aware**
// — `drizzle({ client, schema })` — so the relational query API
// (`db.query.<table>.findMany({ with: ... })`) is available on every table
// defined in `src/db/schema/`.
//
// IMPORTANT: the connection is LAZY — importing this module never opens a
// socket, so the static build / demo mode (no `DATABASE_URL`) can import it
// safely. Callers must guard on `process.env.DATABASE_URL` before calling
// `getDb()` (the data-service layer does; auth falls back to the in-memory
// adapter; the seed script requires a database by design). The reference
// snippets' `import { db } from "@/db"` maps to this module's `getDb()`.
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

let _db: ReturnType<typeof createDb> | null = null;

function createDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set — cannot connect to the database. " +
        "Configure it in .env / .env.local (see .env.example) or run in demo mode.",
    );
  }
  // Drizzle 0.45 object config: `drizzle({ client, schema })`.
  return drizzle({ client: postgres(url), schema });
}

/** Returns the shared schema-aware drizzle instance, connecting on first use. */
export function getDb() {
  if (!_db) _db = createDb();
  return _db;
}
