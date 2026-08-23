/**
 * OpenITA — Unified schema entry point (`refactorCode/schema.md`).
 *
 * Single import surface for the whole Drizzle schema: `import { itaDocuments,
 * users, webConfig, … } from "@/db/schema"`. The tables live in focused
 * modules (auth-schema / content / governance / settings) with relations
 * centralized in `relations.ts` (they run eagerly at module evaluation, so a
 * separate module avoids circular-import TDZ errors — see relations.ts).
 *
 * `src/db/index.ts` builds the drizzle instance with `import * as schema
 * from "./schema"`, which makes the relational query API (`db.query.*`)
 * available for every table re-exported here.
 */
export * from "./approval";
export * from "./chat";
export * from "./user-profiles";
export * from "./auth-schema";
export * from "./content";
export * from "./e-service-basic";
export * from "./eservices";
export * from "./files";
export * from "./ita";
export * from "./navigation";
export * from "./org-chart";
export * from "./pages";
export * from "./settings";
export * from "./theme-settings";
export * from "./web-settings";
export * from "./relations";
