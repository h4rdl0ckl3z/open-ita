// Refreshes the vendored copy of the generated microservice client.
//
// The client lives in the open-ita-eservices workspace
// (clients/open-ita) and is regenerated there with `bun run gen:all`.
// Because the portal and the services are separate projects, and bun's
// `file:` deps become Windows junctions Turbopack can't traverse, we keep a
// real-files copy under node_modules/open-ita-client.
//
// Run from the portal root: `bun run sync:client`
import { cpSync, rmSync } from "node:fs";
import { dirname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const src = join(root, "..", "open-ita-eservices", "clients", "open-ita");
const dst = join(root, "node_modules", "open-ita-client");

rmSync(dst, { recursive: true, force: true });
cpSync(src, dst, {
  recursive: true,
  filter: (p) => !p.replace(/[\\/]/g, sep).split(sep).includes("node_modules"),
});
console.log(`✔ open-ita-client vendored -> ${dst}`);
