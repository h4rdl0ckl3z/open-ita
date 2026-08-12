/**
 * Generates the PWA icon set in public/icons/ without any dependencies.
 * Mirrors the OpenITA brand mark from scripts/generate-og-image.mjs:
 * a navy → royal gradient, a gold ring and gold pavilion chevrons.
 *
 * Outputs:
 *   public/icons/icon-192x192.png            (regular, 192×192)
 *   public/icons/icon-512x512.png            (regular, 512×512)
 *   public/icons/icon-maskable-512x512.png   (maskable, 512×512 — mark kept
 *                                             inside the central safe zone)
 *   public/icons/apple-touch-icon.png        (regular, 180×180)
 *
 * Run: node scripts/generate-pwa-icons.mjs
 */
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";

// --- colours (rgb) ---------------------------------------------------------
const NAVY_TOP = [19, 31, 69]; // #131f45
const ROYAL_BOTTOM = [30, 64, 175]; // #1e40af
const GOLD = [212, 175, 55]; // #d4af37
const GOLD_DIM = [201, 162, 39]; // #c9a227

// --- helpers ---------------------------------------------------------------
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (c1, c2, t) => c1.map((v, i) => Math.round(lerp(v, c2[i], t)));

function inTriangle(px, py, ax, ay, bx, by, cx, cy) {
  const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
  const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
  const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

function shade(color, factor) {
  return color.map((v) => Math.min(255, Math.max(0, Math.round(v * factor))));
}

// --- per-pixel render ------------------------------------------------------
// The mark is defined on the 1200-wide OG canvas and scaled by `k` so the
// gold ring keeps the same relative weight at every icon size. `maskable`
// shrinks the mark so it stays inside the 80% safe zone required by Android.
function pixelColor(x, y, S, maskable) {
  const t = y / (S - 1);
  let color = mix(NAVY_TOP, ROYAL_BOTTOM, t);

  const ringOuter = S * (maskable ? 0.25 : 0.3);
  const k = ringOuter / 200;
  const CX = S / 2;
  const p = S / 2 + 18 * k; // pavilion centre

  // gold ring
  const dist = Math.hypot(x - CX, y - CX);
  if (dist <= ringOuter && dist >= ringOuter - 22 * k) return GOLD_DIM;

  // pavilion chevrons (filled triangles) + spire line
  if (
    inTriangle(x, y, CX, p - 130 * k, CX - 155 * k, p - 20 * k, CX + 155 * k, p - 20 * k) ||
    inTriangle(x, y, CX, p - 60 * k, CX - 110 * k, p + 30 * k, CX + 110 * k, p + 30 * k) ||
    inTriangle(x, y, CX, p + 2 * k, CX - 68 * k, p + 60 * k, CX + 68 * k, p + 60 * k)
  ) {
    return GOLD;
  }
  if (Math.abs(x - CX) <= 6 * k && y >= p - 160 * k && y <= p - 138 * k) return GOLD;
  // base line
  if (y >= p + 76 * k && y <= p + 84 * k && Math.abs(x - CX) <= 52 * k) return GOLD;

  // soft glow around the ring
  if (dist <= ringOuter + 70 * k) {
    return shade(color, 1.08);
  }
  return color;
}

// --- PNG encoding (same zero-dependency writer as the OG script) -----------
const crcTable = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function renderIcon(S, maskable, outPath) {
  const raw = Buffer.alloc((S * 4 + 1) * S);
  for (let y = 0; y < S; y++) {
    const rowStart = y * (S * 4 + 1);
    raw[rowStart] = 0; // filter type 0
    for (let x = 0; x < S; x++) {
      const [r, g, b] = pixelColor(x, y, S, maskable);
      const o = rowStart + 1 + x * 4;
      raw[o] = r;
      raw[o + 1] = g;
      raw[o + 2] = b;
      raw[o + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(S, 0);
  ihdr.writeUInt32BE(S, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: truecolour
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);

  mkdirSync("public/icons", { recursive: true });
  writeFileSync(outPath, png);
  console.log(`${outPath} written:`, png.length, "bytes");
}

renderIcon(192, false, "public/icons/icon-192x192.png");
renderIcon(512, false, "public/icons/icon-512x512.png");
renderIcon(512, true, "public/icons/icon-maskable-512x512.png");
renderIcon(180, false, "public/icons/apple-touch-icon.png");
