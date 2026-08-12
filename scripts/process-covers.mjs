/**
 * Cover image pipeline — turns uploaded originals into uniform 3:2 covers.
 *
 * Every cover surface on the site (news cards, homepage feed, /gallery album
 * cards, detail hero, gallery thumbnails) uses an `aspect-[3/2]` container
 * with `object-cover`, so any source aspect would be cropped by the browser.
 * This processor normalizes uploads ONCE at ingestion time: EXIF-aware
 * center-crop to exactly 3:2 and WebP output at the two sizes the site uses.
 *
 * Batch mode:      node scripts/process-covers.mjs
 *   Reads every image dropped in `public/uploads/` and writes covers to
 *   `public/images/covers/<slug>-1200.webp` and `<slug>-640.webp`.
 *
 * Single mode:     node scripts/process-covers.mjs --single <file>
 *   Processes one file and prints the resulting URLs — handy for wiring a
 *   newly uploaded cover into the mock data.
 *
 * The POST /api/covers route uses the same sharp pipeline for the future
 * admin/CMS upload flow.
 *
 * Storage note: this script writes to public/images/covers/ (the static dir,
 * URLs /images/covers/*.webp). `next start` enumerates public/ at startup, so
 * a file added to a RUNNING server won't be served until restart. The API
 * route instead stores to public/uploads/covers/ and streams via
 * /api/covers/[name] precisely to avoid that — use the API for runtime
 * uploads, use this script for build-time ingestion (then restart/rebuild).
 */
import { mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const SIZES = [
  { width: 1200, height: 800, suffix: "1200" }, // hero / card covers
  { width: 640, height: 427, suffix: "640" }, // thumbnails / srcset fallback
];
const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");
const OUT_DIR = path.join(process.cwd(), "public", "images", "covers");
const EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"]; // keep in sync with POST /api/covers ALLOWED_FORMATS

const slugify = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "cover";

/** Center-crop one source file to 3:2 and emit WebP at every size. */
async function processFile(filePath) {
  const slug = slugify(path.basename(filePath, path.extname(filePath)));
  const results = [];
  for (const { width, height, suffix } of SIZES) {
    const outPath = path.join(OUT_DIR, `${slug}-${suffix}.webp`);
    await sharp(filePath)
      .rotate() // honor EXIF orientation from phone/DSLR uploads
      .resize(width, height, { fit: "cover", position: "centre" })
      .webp({ quality: 80 })
      .toFile(outPath);
    results.push({ file: `/images/covers/${slug}-${suffix}.webp`, width, height });
  }
  return { slug, results };
}

// --- single mode -----------------------------------------------------------
const singleFlag = process.argv.indexOf("--single");
if (singleFlag !== -1) {
  const filePath = process.argv[singleFlag + 1];
  if (!filePath) {
    console.error("Usage: node scripts/process-covers.mjs --single <file>");
    process.exit(1);
  }
  mkdirSync(OUT_DIR, { recursive: true });
  const { slug, results } = await processFile(filePath);
  console.log(`Processed ${filePath} -> covers/${slug}-*.webp`);
  for (const r of results) {
    console.log(`  ${r.width}x${r.height}  ${r.file}`);
  }
  process.exit(0);
}

// --- batch mode ------------------------------------------------------------
mkdirSync(OUT_DIR, { recursive: true });
mkdirSync(UPLOADS_DIR, { recursive: true });
const files = readdirSync(UPLOADS_DIR).filter((f) =>
  EXTENSIONS.includes(path.extname(f).toLowerCase()),
);

if (files.length === 0) {
  console.log(
    `No images in ${UPLOADS_DIR}. Drop original event photos there, then re-run.`,
  );
  process.exit(0);
}

for (const file of files) {
  const { slug, results } = await processFile(path.join(UPLOADS_DIR, file));
  console.log(`✓ ${file} -> covers/${slug}-*.webp`);
  for (const r of results) {
    console.log(`    ${r.width}x${r.height}  ${r.file}`);
  }
}
console.log(`\nDone: ${files.length} cover(s) written to public/images/covers/.`);
