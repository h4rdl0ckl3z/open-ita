/**
 * Generates public/og-image.png (1200×630) without any dependencies:
 * a navy → royal gradient with a gold ring, gold pavilion chevrons and
 * gold top/bottom bars, matching the OpenITA brand.
 *
 * Run: node scripts/generate-og-image.mjs
 */
import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";

const W = 1200;
const H = 630;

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
const CENTER_X = 600;
const CENTER_Y = 315;
const RING_OUTER = 200;
const RING_STROKE = 22;

function pixelColor(x, y) {
  // vertical gradient, slightly brighter in the middle band
  const t = y / (H - 1);
  let color = mix(NAVY_TOP, ROYAL_BOTTOM, t);

  // gold bars top & bottom
  if (y < 12 || y >= H - 12) return GOLD;

  // ring
  const dist = Math.hypot(x - CENTER_X, y - CENTER_Y);
  if (dist <= RING_OUTER && dist >= RING_OUTER - RING_STROKE) {
    return GOLD_DIM;
  }

  // pavilion chevrons (filled triangles) + spire line
  const p = CENTER_Y + 18;
  if (
    inTriangle(x, y, CENTER_X, p - 130, CENTER_X - 155, p - 20, CENTER_X + 155, p - 20) ||
    inTriangle(x, y, CENTER_X, p - 60, CENTER_X - 110, p + 30, CENTER_X + 110, p + 30) ||
    inTriangle(x, y, CENTER_X, p + 2, CENTER_X - 68, p + 60, CENTER_X + 68, p + 60)
  ) {
    return GOLD;
  }
  // spire
  if (Math.abs(x - CENTER_X) <= 6 && y >= p - 160 && y <= p - 138) return GOLD;
  // base line
  if (y >= p + 76 && y <= p + 84 && Math.abs(x - CENTER_X) <= 52) return GOLD;

  // soft glow around the ring
  if (dist <= RING_OUTER + 70) {
    return shade(color, 1.08);
  }
  return color;
}

// --- PNG encoding ----------------------------------------------------------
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

const raw = Buffer.alloc((W * 4 + 1) * H);
for (let y = 0; y < H; y++) {
  const rowStart = y * (W * 4 + 1);
  raw[rowStart] = 0; // filter type 0
  for (let x = 0; x < W; x++) {
    const [r, g, b] = pixelColor(x, y);
    const o = rowStart + 1 + x * 4;
    raw[o] = r;
    raw[o + 1] = g;
    raw[o + 2] = b;
    raw[o + 3] = 255;
  }
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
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

writeFileSync("public/og-image.png", png);
console.log("public/og-image.png written:", png.length, "bytes");
