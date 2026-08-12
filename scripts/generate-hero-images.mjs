/**
 * Generates the homepage hero background illustrations used by the PromoBanner
 * carousel (public/images/hero-*.svg). Zero dependencies — each image is a
 * flat-design 16:9 SVG scene in the portal's navy/gold civic palette, so the
 * navy gradient overlay of the hero keeps text readable while the artwork
 * stays on-brand.
 *
 * Run: node scripts/generate-hero-images.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";

const W = 1600;
const H = 900;

// Deterministic PRNG so a given seed always produces the same composition.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Civic navy/gold palette shared by every hero image.
const NAVY_BG = ["#0d1734", "#14245c"];
const NAVY_DEEP = ["#0a122b", "#101d47"];
const GOLD = "#d4af37";

const ESC = (s) =>
  s.replace(/[&<>"]/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );

// --- scene builders (return inner SVG markup) -------------------------------

/** Classical sub-district office: columns, pediment, flag pole. */
function civicScene(rnd, accent, c = { x: W / 2, y: 430 }) {
  const cx = c.x;
  const ground = c.y;

  const columns = [];
  for (let i = 0; i < 6; i++) {
    const colX = cx - 210 + i * 84;
    columns.push(
      `<rect x="${colX}" y="${ground - 190}" width="26" height="150" rx="4" fill="#1c2f63"/>`,
    );
  }
  const body = `
    <rect x="${cx - 240}" y="${ground - 40}" width="480" height="40" rx="6" fill="#172a57"/>
    <path d="M ${cx - 240} ${ground - 190} L ${cx} ${ground - 252} L ${cx + 240} ${ground - 190} Z" fill="#1c2f63"/>
    <rect x="${cx - 60}" y="${ground - 218}" width="120" height="34" rx="4" fill="${accent}" opacity="0.9"/>
    <circle cx="${cx}" cy="${ground - 201}" r="9" fill="#0d1734"/>
  `;
  const steps = `
    <rect x="${cx - 260}" y="${ground}" width="520" height="16" rx="4" fill="#101d47"/>
    <rect x="${cx - 250}" y="${ground + 16}" width="500" height="16" rx="4" fill="#0c1733"/>
    <rect x="${cx - 240}" y="${ground + 32}" width="480" height="16" rx="4" fill="#0a122b"/>
  `;
  const flag = `
    <g>
      <rect x="${cx - 330}" y="${ground - 300}" width="7" height="300" rx="3" fill="#f5f7fb"/>
      <rect x="${cx - 322}" y="${ground - 300}" width="70" height="46" rx="3" fill="#c8102e"/>
      <rect x="${cx - 322}" y="${ground - 277}" width="70" height="12" fill="#ffffff"/>
      <rect x="${cx - 322}" y="${ground - 265}" width="70" height="22" fill="#2d2a4a"/>
      <circle cx="${cx - 322}" cy="${ground - 322}" r="14" fill="${accent}"/>
    </g>
  `;
  const trees = [-420, 420].map((dx, i) => {
    const tx = cx + dx + (rnd() - 0.5) * 40;
    const shade = i === 0 ? "#0f2b5c" : "#123369";
    return `<g transform="translate(${tx} ${ground + 10})">
      <rect x="-10" y="-6" width="20" height="44" rx="5" fill="#3a2f22"/>
      <circle cx="0" cy="-34" r="44" fill="${shade}"/>
      <circle cx="-26" cy="-12" r="30" fill="${shade}"/>
      <circle cx="26" cy="-12" r="30" fill="${shade}"/>
    </g>`;
  }).join("");
  return `<g>${trees}${flag}${body}${columns.join("")}${steps}</g>`;
}

/** Open-data / ITA dashboard: giant monitor with score bars + shield. */
function transparencyScene(rnd, accent, c = { x: W / 2, y: 430 }) {
  const cx = c.x;
  const cy = c.y;
  const bars = [0.45, 0.62, 0.5, 0.78, 0.9].map((h, i) => {
    const bw = 46;
    const bh = 240 * h;
    return `<rect x="${cx - 190 + i * 92}" y="${cy + 40 - bh}" width="${bw}" height="${bh}" rx="12" fill="${accent}" opacity="${0.4 + i * 0.13}"/>`;
  }).join("");
  const screen = `
    <rect x="${cx - 260}" y="${cy - 140}" width="520" height="250" rx="26" fill="#0b1633" stroke="${accent}" stroke-width="8"/>
    <rect x="${cx - 230}" y="${cy - 105}" width="460" height="180" rx="14" fill="#0f1d4d"/>
    ${bars}
  `;
  const shield = `
    <g transform="translate(${cx + 205} ${cy - 150})">
      <path d="M 0 -34 L 34 -18 v 24 c 0 22 -14 32 -34 40 c -20 -8 -34 -18 -34 -40 v -24 Z" fill="${accent}"/>
      <path d="M -20 -4 l 13 14 l 27 -30" stroke="#0d1734" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  `;
  const stand = `
    <rect x="${cx - 60}" y="${cy + 118}" width="120" height="18" rx="8" fill="#1c2f63"/>
    <rect x="${cx - 20}" y="${cy + 136}" width="40" height="44" rx="6" fill="#172a57"/>
  `;
  return `<g>${screen}${shield}${stand}</g>`;
}

/** Community consultation: round table, participants, speaker + speech bubble. */
function meetingScene(rnd, accent, c = { x: W / 2, y: 470 }) {
  const cx = c.x;
  const cy = c.y;
  const participants = [
    { x: -170, y: -20, fill: "#1c2f63" },
    { x: -70, y: -8, fill: "#24407c" },
    { x: 30, y: -8, fill: "#1e3a6e" },
  ]
    .map(
      (p) => `
    <g>
      <circle cx="${cx + p.x}" cy="${cy + p.y}" r="34" fill="${p.fill}"/>
      <rect x="${cx + p.x - 24}" y="${cy + p.y + 30}" width="48" height="38" rx="17" fill="${p.fill}"/>
    </g>`,
    )
    .join("");
  const speaker = `
    <circle cx="${cx + 175}" cy="${cy - 26}" r="38" fill="#0b1633"/>
    <rect x="${cx + 143}" y="${cy + 6}" width="64" height="40" rx="18" fill="#0b1633"/>
    <circle cx="${cx + 175}" cy="${cy - 26}" r="48" fill="none" stroke="${accent}" stroke-width="7"/>
  `;
  const bubble = `
    <path d="M ${cx + 185} ${cy - 148} q 0 -34 34 -34 h 52 q 34 0 34 34 v 40 q 0 30 -28 34 l -12 22 l -6 -26 q -74 0 -74 -30 z" fill="#ffffff" opacity="0.95"/>
    <circle cx="${cx + 232}" cy="${cy - 132}" r="8" fill="${accent}"/>
    <circle cx="${cx + 262}" cy="${cy - 132}" r="8" fill="${accent}" opacity="0.7"/>
    <circle cx="${cx + 292}" cy="${cy - 132}" r="8" fill="${accent}" opacity="0.45"/>
  `;
  const table = `
    <ellipse cx="${cx}" cy="${cy + 88}" rx="260" ry="56" fill="#a5b4fc" opacity="0.55"/>
    <ellipse cx="${cx}" cy="${cy + 66}" rx="260" ry="56" fill="#24407c"/>
    <ellipse cx="${cx}" cy="${cy + 66}" rx="150" ry="30" fill="#1c2f63"/>
  `;
  return `<g>${table}${participants}${speaker}${bubble}</g>`;
}

/** Job openings: application form on a clipboard + pen + briefcase. */
function recruitmentScene(rnd, accent, c = { x: W / 2, y: 430 }) {
  const cx = c.x;
  const cy = c.y;
  const tilt = (rnd() - 0.5) * 10; // degrees

  // Form fields (varied-width lines) on the light card
  const lines = [0.6, 0.78, 0.5, 0.7, 0.55]
    .map((w, i) => {
      const lw = Math.round(330 * w);
      return `<rect x="${cx - lw / 2}" y="${cy - 58 + i * 36}" width="${lw}" height="14" rx="7" fill="#8fa0d8" opacity="0.55"/>`;
    })
    .join("");

  // Checked consent boxes + a gold submit pill
  const checks = [-70, 20].map(
    (dx) => `
    <g transform="translate(${cx + dx} ${cy + 118})">
      <rect x="-12" y="-12" width="24" height="24" rx="6" fill="#dbe3ff"/>
      <path d="M -6 0 l 4.5 4.5 l 8 -9" stroke="${accent}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`,
  ).join("");

  const form = `
    <g transform="rotate(${tilt.toFixed(1)} ${cx} ${cy})">
      <rect x="${cx - 200}" y="${cy - 140}" width="400" height="300" rx="22" fill="#f5f7fb"/>
      <rect x="${cx - 40}" y="${cy - 156}" width="80" height="34" rx="9" fill="#aab6d8"/>
      <circle cx="${cx - 40}" cy="${cy - 139}" r="9" fill="#0d1734"/>
      <rect x="${cx - 150}" y="${cy - 100}" width="120" height="16" rx="8" fill="#0d1734" opacity="0.8"/>
      ${lines}
      ${checks}
      <rect x="${cx + 30}" y="${cy + 118}" width="130" height="36" rx="18" fill="${accent}"/>
      <rect x="${cx + 30}" y="${cy + 118}" width="130" height="14" rx="7" fill="#ffffff" opacity="0.35"/>
    </g>
  `;

  const pen = `
    <g transform="rotate(-35 ${cx + 240} ${cy + 90})">
      <rect x="${cx + 200}" y="${cy + 84}" width="120" height="14" rx="7" fill="${accent}"/>
      <rect x="${cx + 200}" y="${cy + 84}" width="30" height="14" rx="7" fill="#0d1734"/>
      <path d="M ${cx + 320} ${cy + 84} l 26 7 l -26 7 z" fill="#0d1734"/>
    </g>
  `;

  const briefcase = `
    <g transform="translate(${cx + 250} ${cy - 44})">
      <rect x="-24" y="-16" width="48" height="24" rx="8" fill="#172a57"/>
      <rect x="-70" y="0" width="140" height="104" rx="16" fill="#1c2f63"/>
      <rect x="-70" y="22" width="140" height="18" fill="#0d1734" opacity="0.35"/>
      <circle cx="0" cy="-4" r="9" fill="${accent}"/>
      <rect x="-40" y="52" width="80" height="10" rx="5" fill="${accent}" opacity="0.85"/>
    </g>
  `;

  return `<g>${briefcase}${form}${pen}</g>`;
}

const SCENES = {
  civic: civicScene,
  transparency: transparencyScene,
  meeting: meetingScene,
  recruitment: recruitmentScene,
};

// --- composition ------------------------------------------------------------
function buildImage(theme, seed, label) {
  const rnd = mulberry32(seed);
  const cx = W / 2 + (rnd() - 0.5) * 80;
  const cy = 430 + (rnd() - 0.5) * 60;

  // subtle gold confetti / city dots
  const dots = [];
  for (let i = 0; i < 60; i++) {
    const x = rnd() * W;
    const y = rnd() * H * 0.6;
    const s = 2 + rnd() * 3.5;
    const op = 0.18 + rnd() * 0.3;
    dots.push(
      `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${s.toFixed(1)}" fill="${GOLD}" opacity="${op.toFixed(2)}"/>`,
    );
  }

  const scene = SCENES[theme](rnd, GOLD, { x: cx, y: cy });

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${ESC(label)}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${NAVY_BG[0]}"/>
      <stop offset="1" stop-color="${NAVY_BG[1]}"/>
    </linearGradient>
    <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${NAVY_DEEP[0]}"/>
      <stop offset="1" stop-color="${NAVY_DEEP[1]}"/>
    </linearGradient>
    <radialGradient id="sunGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${GOLD}" stop-opacity="0.4"/>
      <stop offset="1" stop-color="${GOLD}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <circle cx="${(cx + 420) % W}" cy="210" r="300" fill="url(#sunGlow)"/>
  <circle cx="${(cx + 420) % W}" cy="210" r="74" fill="${GOLD}" opacity="0.55"/>
  ${dots}
  <ellipse cx="${cx - 420}" cy="${H + 90}" rx="560" ry="330" fill="${NAVY_DEEP[0]}"/>
  <ellipse cx="${cx + 420}" cy="${H + 110}" rx="560" ry="350" fill="${NAVY_DEEP[1]}"/>
  <rect x="0" y="${H - 130}" width="${W}" height="130" fill="url(#ground)"/>
  ${scene}
</svg>`;

  return svg;
}

// --- write files ------------------------------------------------------------
const JOBS = [
  ["civic", 101, "e-Services and local tax payment", "hero-1.svg"],
  ["transparency", 102, "ITA open-data transparency dashboard", "hero-2.svg"],
  ["meeting", 103, "Community consultation and news", "hero-3.svg"],
  ["recruitment", 104, "Job openings announcement", "hero-4.svg"],
];

mkdirSync("public/images", { recursive: true });
for (const [theme, seed, label, file] of JOBS) {
  writeFileSync(`public/images/${file}`, buildImage(theme, seed, label));
  console.log(`public/images/${file} written`);
}
