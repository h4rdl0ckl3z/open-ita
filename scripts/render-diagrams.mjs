/**
 * OpenITA — Render the DATA_SCHEMA.md ER diagrams to SVG + PNG.
 *
 * Zero-dependency wrapper around `@mermaid-js/mermaid-cli` (installed on the
 * fly via npx — never added to package.json). Uses the machine's installed
 * Google Chrome (or Edge) as the renderer, so no Chromium download is needed
 * (PUPPETEER_SKIP_DOWNLOAD is set for the npx install).
 *
 * Sources:  docs/diagrams/er-persisted.mmd, docs/diagrams/er-content.mmd
 * Outputs:  docs/diagrams/<name>.svg + docs/diagrams/<name>.png (2× scale)
 *
 * Usage:
 *   npm run diagrams
 *   CHROME_PATH=/path/to/chrome npm run diagrams   # override browser lookup
 */
import { execSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIAGRAMS_DIR = join(ROOT, "docs", "diagrams");

/** Same browser candidates as scripts/verify-pwa.mjs (plus macOS/Linux). */
const BROWSER_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
];

function findBrowser() {
  const override = process.env.CHROME_PATH;
  if (override && existsSync(override)) return override;
  for (const candidate of BROWSER_CANDIDATES) {
    if (existsSync(candidate)) return candidate;
  }
  throw new Error(
    "No Chromium browser found. Install Google Chrome/Edge or set CHROME_PATH=/path/to/browser.",
  );
}

/** Detect a runnable `npx` across cmd.exe / bash / Git Bash. */
function npxCommand() {
  try {
    execSync("npx --version", { stdio: "ignore" });
    return "npx";
  } catch {
    throw new Error("npx is required to render diagrams.");
  }
}

function render(diagram, browserPath) {
  const base = join(DIAGRAMS_DIR, diagram);
  const input = `${base}.mmd`;

  // Puppeteer config pointing mmdc at the installed Chrome (no download).
  const tmpDir = mkdtempSync(join(tmpdir(), "openita-mermaid-"));
  const configPath = join(tmpDir, "puppeteer-config.json");
  writeFileSync(
    configPath,
    JSON.stringify(
      {
        executablePath: browserPath,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      },
      null,
      2,
    ),
  );

  const npx = npxCommand();
  const run = (args) => {
    execSync(`${npx} -y @mermaid-js/mermaid-cli ${args}`, {
      cwd: ROOT,
      stdio: "inherit",
      env: { ...process.env, PUPPETEER_SKIP_DOWNLOAD: "true" },
    });
  };

  try {
    run(`-i "${input}" -o "${base}.svg" -p "${configPath}"`);
    run(`-i "${input}" -o "${base}.png" -s 2 -p "${configPath}"`);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const diagrams = ["er-persisted", "er-content"];
const browserPath = findBrowser();
console.log(`Rendering ER diagrams with: ${browserPath}`);

for (const diagram of diagrams) {
  render(diagram, browserPath);
  for (const ext of ["svg", "png"]) {
    const out = join(DIAGRAMS_DIR, `${diagram}.${ext}`);
    if (!existsSync(out)) throw new Error(`Render failed — ${out} missing.`);
    console.log(`✔ ${out}`);
  }
}

console.log("\nDone. Embedded in DATA_SCHEMA.md §9.");
