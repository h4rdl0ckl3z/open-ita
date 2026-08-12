/**
 * Screenshot automation — captures the site's key pages at desktop + mobile
 * viewports with the installed Google Chrome (or Edge via PW_CHANNEL=msedge).
 *
 * Usage (server must be running, e.g. `npm run build && npm run start`):
 *   node scripts/screenshots.mjs                       # default http://localhost:3000, locale en
 *   BASE_URL=http://localhost:3100 node scripts/screenshots.mjs
 *   LOCALE=th node scripts/screenshots.mjs             # screenshot the Thai locale
 *   PW_CHANNEL=msedge node scripts/screenshots.mjs     # use Edge instead of Chrome
 *
 * Output: screenshots/<name>-desktop.png / screenshots/<name>-mobile.png
 * (git-ignored; PNGs are for visual review, not committed).
 */
import { chromium, devices } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const LOCALE = process.env.LOCALE || "en";
const CHANNEL = process.env.PW_CHANNEL || "chrome";
const OUT_DIR = path.join(process.cwd(), "screenshots");

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = devices["Pixel 7"]; // 412x915, touch + isMobile

/** Pages to capture, relative to /<locale>. */
const PAGES = [
  { name: "home", path: "" },
  { name: "news", path: "/news" },
  { name: "gallery", path: "/gallery" },
  { name: "news-detail-cover", path: "/news/news-10" },
  { name: "news-detail-plain", path: "/news/news-01" },
  { name: "ita", path: "/ita" },
  { name: "eservices", path: "/eservices" },
  { name: "egp", path: "/e-gp" },
];

async function launch() {
  try {
    return await chromium.launch({ channel: CHANNEL });
  } catch (error) {
    if (CHANNEL === "chrome") {
      console.warn(
        "Chrome launch failed, falling back to msedge:",
        error.message?.split("\n")[0],
      );
      return chromium.launch({ channel: "msedge" });
    }
    throw error;
  }
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const browser = await launch();
  const files = [];

  for (const [label, contextOptions] of [
    ["desktop", { viewport: DESKTOP, deviceScaleFactor: 1 }],
    ["mobile", { ...MOBILE, viewport: MOBILE.viewport }],
  ]) {
    const context = await browser.newContext({
      ...contextOptions,
      locale: LOCALE === "th" ? "th-TH" : "en-US",
    });
    const page = await context.newPage();

    for (const { name, path: pagePath } of PAGES) {
      const url = `${BASE_URL}/${LOCALE}${pagePath}`;
      const file = `${name}-${label}.png`;
      try {
        // `load` + settle wait instead of `networkidle` — long-lived sockets
        // (SWR/prefetch keep-alives) can keep networkidle pending forever.
        // Animations off keeps the promo carousel / hover states deterministic.
        await page.emulateMedia({ media: "screen", reducedMotion: "no-preference" });
        await page.goto(url, { waitUntil: "load" });
        await page.waitForTimeout(600); // let fonts/images settle
        await page.screenshot({
          path: path.join(OUT_DIR, file),
          fullPage: true,
          animations: "disabled",
        });
        files.push(file);
        console.log(`✓ ${url} -> ${file}`);
      } catch (error) {
        console.warn(`✗ ${url} -> ${file} skipped: ${error.message?.split("\n")[0]}`);
      }
    }
    await context.close();
  }

  await browser.close();
  console.log(`\nDone: ${files.length} screenshots in screenshots/`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
