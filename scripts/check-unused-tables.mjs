#!/usr/bin/env node
/**
 * OpenITA — schema usage linter.
 *
 * Scans every `pgTable` exported from `src/db/schema` and reports the tables
 * that have no consumer anywhere else in `src/` (outside the schema itself).
 * A table with zero consumers is a candidate for removal — but the final
 * call is human: some tables are intentionally kept (e.g. Better Auth
 * infrastructure like `verifications`, or a table the team plans to wire
 * up soon).
 *
 * Usage:
 *   node scripts/check-unused-tables.mjs
 *   npm run lint:schema
 *
 * Exit code 1 when at least one table has no consumer.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const SCHEMA_DIR = join(ROOT, "src", "db", "schema");
const SRC_DIR = join(ROOT, "src");

const TABLE_RE = /export\s+const\s+([A-Za-z0-9_]+)\s*=\s*pgTable\s*\(/g;

/** Collect every exported pgTable name from the schema modules. */
function collectTables() {
  const tables = [];
  for (const file of readdirSync(SCHEMA_DIR)) {
    if (!file.endsWith(".ts")) continue;
    const source = readFileSync(join(SCHEMA_DIR, file), "utf8");
    for (const match of source.matchAll(TABLE_RE)) {
      tables.push({ name: match[1], file });
    }
  }
  return tables;
}

/** Recursively walk a directory, returning all .ts/.tsx/.mjs file paths. */
function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) walk(full, out);
    else if (/\.(ts|tsx|mjs)$/.test(entry)) out.push(full);
  }
  return out;
}

/** Whole-word count of `name` in all source files outside the schema dir. */
function countConsumers(name) {
  const pattern = new RegExp(`\\b${name}\\b`, "g");
  let count = 0;
  for (const file of walk(SRC_DIR)) {
    if (file.startsWith(SCHEMA_DIR)) continue;
    const source = readFileSync(file, "utf8");
    const matches = source.match(pattern);
    if (matches) count += matches.length;
  }
  return count;
}

const tables = collectTables();
const unused = tables
  .map(({ name, file }) => ({ name, file, consumers: countConsumers(name) }))
  .filter((entry) => entry.consumers === 0);

if (unused.length === 0) {
  console.log(
    `✓ All ${tables.length} schema tables have at least one consumer outside src/db/schema.`,
  );
  process.exit(0);
}

console.error(
  `⚠ ${unused.length} schema table(s) have no consumer outside src/db/schema:\n`,
);
for (const { name, file } of unused) {
  console.error(`  - ${name}  (${relative(ROOT, join(SCHEMA_DIR, file))})`);
}
console.error(
  `\nThese are candidates for removal — review before dropping them from the schema.`,
);
process.exit(1);
