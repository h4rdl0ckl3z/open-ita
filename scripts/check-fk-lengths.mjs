#!/usr/bin/env node
/**
 * OpenITA — FK constraint name length linter.
 *
 * Scans every `pgTable` definition in `src/db/schema/` for foreign key
 * constraints (both inline `.references()` and explicit `foreignKey()`)
 * and verifies that no auto-generated or custom FK constraint name exceeds
 * PostgreSQL's 64-character identifier limit.
 *
 * PostgreSQL silently truncates identifiers > 64 chars, which can cause
 * cryptic naming collisions or migration issues (NOTICE: identifier will
 * be truncated).
 *
 * Usage:
 *   node scripts/check-fk-lengths.mjs
 *
 * Exit code 1 when at least one FK name exceeds 63 characters.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const SCHEMA_DIR = join(ROOT, "src", "db", "schema");

const MAX_FK_NAME_LEN = 63; // PostgreSQL truncates at 64

/**
 * Matches `foreignKey({ ... name: "..." })` patterns.
 */
const FK_NAMED_RE = /foreignKey\s*\(\s*\{[^}]*name\s*:\s*["']([^"']+)["']/g;



function scanFile(filePath) {
  const source = readFileSync(filePath, "utf8");
  const issues = [];

  // 1. Check explicitly named foreignKey() constraints
  for (const match of source.matchAll(FK_NAMED_RE)) {
    const name = match[1];
    if (name.length > MAX_FK_NAME_LEN) {
      issues.push({ name, length: name.length, type: "explicit" });
    }
  }

  // 2. Estimate auto-generated FK names from inline .references()
  // We need to know the current table name and column name to predict
  // the auto-generated name.
  let currentTablePgName = null;

  for (const line of source.split("\n")) {
    const tableMatch = line.match(
      /pgTable\s*\(\s*["']([^"']+)["']/,
    );
    if (tableMatch) {
      currentTablePgName = tableMatch[1];
    }

    // Detect column names (simplified: `columnName: type(...)`)
    const colMatch = line.match(
      /^\s+(\w+)\s*:/,
    );
    if (colMatch && currentTablePgName) {
      const colName = colMatch[1];
      // Check for .references() on this line or nearby
      const refsMatch = line.match(/\.references\(\s*\(\)\s*=>\s*(\w+)\.(\w+)/);
      if (refsMatch) {
        const [, dstTable, dstCol] = refsMatch;
        // Drizzle auto-generates: `${src_table}_${src_col}_${dst_table}_${dst_col}_fk`
        // Note: it uses the JS variable name (snake_cased), not the PG table name
        const autoName = `${currentTablePgName}_${colName}_${dstTable}_${dstCol}_fk`;
        if (autoName.length > MAX_FK_NAME_LEN) {
          issues.push({
            name: autoName,
            length: autoName.length,
            type: "auto-generated",
            hint: `Use foreignKey({ name: "short_name" }) to override`,
          });
        }
      }
    }
  }

  return issues;
}

// Scan all schema files
let allIssues = [];
for (const file of readdirSync(SCHEMA_DIR)) {
  if (!file.endsWith(".ts")) continue;
  const issues = scanFile(join(SCHEMA_DIR, file));
  if (issues.length > 0) {
    allIssues.push({ file, issues });
  }
}

if (allIssues.length === 0) {
  console.log("✓ All FK constraint names are within the 63-character limit.");
  process.exit(0);
}

console.error(
  `⚠ ${allIssues.reduce((n, f) => n + f.issues.length, 0)} FK constraint name(s) exceed ${MAX_FK_NAME_LEN} characters:\n`,
);
for (const { file, issues } of allIssues) {
  for (const { name, length, type, hint } of issues) {
    console.error(`  ${file}:`);
    console.error(`    "${name}" (${length} chars, ${type})`);
    if (hint) console.error(`    → ${hint}`);
    console.error("");
  }
}
process.exit(1);
