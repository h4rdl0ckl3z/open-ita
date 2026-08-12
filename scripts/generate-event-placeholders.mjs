/**
 * Generates the themed event-placeholder illustrations used by the news
 * media demo (public/images/event-*.svg). Zero dependencies — each image is
 * a flat-design SVG scene (gradient sky, sun, hills, theme motif and
 * confetti), parametrized by theme + seed so every file is unique.
 *
 * Run: node scripts/generate-event-placeholders.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";

const W = 800;
const H = 533;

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

// --- theme palettes & scene motifs ----------------------------------------
const THEMES = {
  training: {
    bg: ["#131f45", "#1e40af"],
    sun: ["#fbbf24", "#f59e0b"],
    hill: ["#0f1d4d", "#172a63"],
    accent: "#d4af37",
    scene: "podium",
    labelColor: "#ffffff",
  },
  kids: {
    bg: ["#fff7e6", "#fde3c8"],
    sun: ["#f97316", "#ef4444"],
    hill: ["#fbcfe8", "#fda4af"],
    accent: "#e11d48",
    scene: "balloons",
    labelColor: "#7f1d1d",
  },
  sports: {
    bg: ["#f0fdf4", "#bbf7d0"],
    sun: ["#22c55e", "#16a34a"],
    hill: ["#86efac", "#4ade80"],
    accent: "#15803d",
    scene: "sports",
    labelColor: "#14532d",
  },
  environment: {
    bg: ["#ecfdf5", "#99f6e4"],
    sun: ["#fbbf24", "#f59e0b"],
    hill: ["#5eead4", "#2dd4bf"],
    accent: "#0f766e",
    scene: "trees",
    labelColor: "#134e4a",
  },
  festival: {
    bg: ["#e0f2fe", "#93c5fd"],
    sun: ["#fbbf24", "#f59e0b"],
    hill: ["#bae6fd", "#7dd3fc"],
    accent: "#2563eb",
    scene: "festival",
    labelColor: "#1e3a8a",
  },
  craft: {
    bg: ["#fef3c7", "#fde68a"],
    sun: ["#f97316", "#ea580c"],
    hill: ["#fcd34d", "#fbbf24"],
    accent: "#b45309",
    scene: "craft",
    labelColor: "#78350f",
  },
  meeting: {
    bg: ["#eef2ff", "#c7d2fe"],
    sun: ["#fbbf24", "#f59e0b"],
    hill: ["#a5b4fc", "#818cf8"],
    accent: "#4338ca",
    scene: "meeting",
    labelColor: "#312e81",
  },
};

const ESC = (s) => s.replace(/[&<>"]/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
);

// --- scene builders (return inner SVG markup) ------------------------------
function podiumScene(rnd, accent, c = { x: W / 2, y: 300 }) {
  const bars = [0.5, 0.72, 0.4, 0.9, 0.62].map((h, i) => {
    const bw = 34;
    const bh = 150 * h;
    return `<rect x="${c.x - 120 + i * 60}" y="${c.y + 110 - bh}" width="${bw}" height="${bh}" rx="8" fill="${accent}" opacity="${0.45 + i * 0.11}"/>`;
  });
  const screen = `<g>
    <rect x="${c.x - 160}" y="${c.y - 105}" width="320" height="185" rx="18" fill="#0b1633" stroke="${accent}" stroke-width="6"/>
    ${bars}
    <circle cx="${c.x + 105}" cy="${c.y - 55}" r="26" fill="${accent}"/>
    <path d="M ${c.x + 105} ${c.y - 72} l 0 34 M ${c.x + 88} ${c.y - 55} l 34 0" stroke="#0b1633" stroke-width="7" stroke-linecap="round"/>
  </g>`;
  return screen;
}

function balloonScene(rnd, accent, c = { x: W / 2, y: 300 }) {
  const balloons = [];
  for (let i = 0; i < 4; i++) {
    const bx = c.x - 165 + i * 110 + (rnd() - 0.5) * 20;
    const by = c.y - 60 - rnd() * 80;
    const r = 38 + rnd() * 18;
    const hue = ["#ef4444", "#f59e0b", "#3b82f6", "#22c55e"][i];
    balloons.push(`
      <g>
        <path d="M ${bx} ${by + r + 4} q 6 26 ${-6 + (rnd() - 0.5) * 16} ${46 + rnd() * 22}" stroke="${hue}" stroke-width="3" fill="none" opacity="0.7"/>
        <ellipse cx="${bx}" cy="${by}" rx="${r}" ry="${r * 1.16}" fill="${hue}"/>
        <path d="M ${bx - r * 0.45} ${by - r * 0.4} a ${r * 0.45} ${r * 0.55} 0 0 1 ${r * 0.9} 0" fill="#fff" opacity="0.35"/>
        <path d="M ${bx - 9} ${by + r * 1.14} l 9 12 l 9 -12 z" fill="${hue}" opacity="0.9"/>
      </g>`);
  }
  return `<g>${balloons.join("")}</g>`;
}

function sportsScene(rnd, accent, c = { x: W / 2, y: 300 }) {
  const ball = `<g>
    <circle cx="${c.x}" cy="${c.y - 20}" r="58" fill="#fff" stroke="${accent}" stroke-width="6"/>
    <polygon points="${c.x},${c.y - 62} ${c.x + 42},${c.y - 32} ${c.x + 27},${c.y + 16} ${c.x - 27},${c.y + 16} ${c.x - 42},${c.y - 32}" fill="${accent}" opacity="0.9"/>
    <circle cx="${c.x}" cy="${c.y - 14}" r="8" fill="#0b1633"/>
    <path d="M ${c.x + 10} ${c.y - 22} a 26 26 0 0 1 16 26" stroke="#0b1633" stroke-width="3" fill="none"/>
  </g>`;
  const stripes = [0, 1, 2, 3].map(
    (i) => `<rect x="${c.x - 200}" y="${c.y + 110 + i * 30}" width="400" height="15" fill="#fff" opacity="0.35"/>`,
  ).join("");
  const goal = `<path d="M ${c.x - 120} ${c.y + 40} l 0 ${70} l 240 0 l 0 ${-70}" stroke="#0b1633" stroke-width="8" fill="none" stroke-linejoin="round"/>`;
  return `<g>${goal}${stripes}${ball}</g>`;
}

function treesScene(rnd, accent, c = { x: W / 2, y: 300 }) {
  const trees = [];
  for (let i = 0; i < 3; i++) {
    const tx = c.x - 170 + i * 170 + (rnd() - 0.5) * 40;
    const s = 0.7 + rnd() * 0.55;
    const shade = i === 1 ? "#0f766e" : i === 0 ? "#14b8a6" : "#0d9488";
    trees.push(`<g transform="translate(${tx} ${c.y + 20}) scale(${s})">
      <rect x="-12" y="0" width="24" height="62" rx="8" fill="#7c5a3a"/>
      <circle cx="0" cy="-42" r="52" fill="${shade}"/>
      <circle cx="-30" cy="-18" r="34" fill="${shade}"/>
      <circle cx="30" cy="-18" r="34" fill="${shade}"/>
      <circle cx="0" cy="-64" r="28" fill="${shade}"/>
    </g>`);
  }
  return `<g>${trees.join("")}</g>`;
}

/** Songkran festival — scalloped water waves + a golden Thai umbrella. */
function festivalScene(rnd, accent, c = { x: W / 2, y: 300 }) {
  const wavePath = (y, amp) => {
    let d = `M 0 ${y}`;
    for (let x = 0; x < W; x += 80) d += ` a 40 ${amp} 0 0 1 80 0`;
    return d;
  };
  const waves = [0, 1, 2]
    .map(
      (i) =>
        `<path d="${wavePath(c.y + 150 + i * 18, 14 + i * 4)}" fill="none" stroke="${accent}" stroke-width="10" opacity="${(0.4 - i * 0.1).toFixed(2)}"/>`,
    )
    .join("");
  const umbrella = `<g transform="translate(${c.x} ${c.y - 42})">
    <path d="M -95 0 a 95 95 0 0 1 190 0 z" fill="#dc2626"/>
    <path d="M -95 0 q 16 16 32 0 q 16 16 32 0 q 16 16 32 0 q 16 16 32 0 q 16 16 32 0 q 16 16 32 0" fill="none" stroke="#fbbf24" stroke-width="6" stroke-linecap="round"/>
    <path d="M -95 0 L 95 0" stroke="#fbbf24" stroke-width="6"/>
    <path d="M 0 -95 L 0 66" stroke="#fbbf24" stroke-width="8" stroke-linecap="round"/>
    <path d="M 0 66 q 0 24 26 28" fill="none" stroke="#fbbf24" stroke-width="8" stroke-linecap="round"/>
  </g>`;
  const drops = [];
  for (let i = 0; i < 10; i++) {
    drops.push(
      `<circle cx="${rnd() * W}" cy="${rnd() * H}" r="${3 + rnd() * 5}" fill="#fff" opacity="${(0.35 + rnd() * 0.4).toFixed(2)}"/>`,
    );
  }
  return `<g>${umbrella}${drops.join("")}${waves}</g>`;
}

/** Community craft training — a woven basket with balls of yarn. */
function craftScene(rnd, accent, c = { x: W / 2, y: 300 }) {
  const yarn = `
    <circle cx="${c.x - 70}" cy="${c.y - 58}" r="27" fill="#0ea5e9"/>
    <path d="M ${c.x - 97} ${c.y - 58} a 27 27 0 0 1 54 0 M ${c.x - 70} ${c.y - 85} v 54" stroke="#7dd3fc" stroke-width="3" opacity="0.7"/>
    <circle cx="${c.x + 62}" cy="${c.y - 52}" r="23" fill="#ef4444"/>
    <path d="M ${c.x + 39} ${c.y - 52} a 23 23 0 0 1 46 0 M ${c.x + 62} ${c.y - 75} v 46" stroke="#fca5a5" stroke-width="3" opacity="0.7"/>
  `;
  const basket = `
    <path d="M ${c.x - 100} ${c.y - 24} L ${c.x - 72} ${c.y + 52} Q ${c.x} ${c.y + 68} ${c.x + 72} ${c.y + 52} L ${c.x + 100} ${c.y - 24} Z" fill="#b45309"/>
    <path d="M ${c.x - 91} ${c.y - 4} H ${c.x + 91} M ${c.x - 84} ${c.y + 16} H ${c.x + 84} M ${c.x - 78} ${c.y + 36} H ${c.x + 78}" stroke="#f59e0b" stroke-width="6" stroke-linecap="round" opacity="0.85"/>
    <ellipse cx="${c.x}" cy="${c.y - 26}" rx="103" ry="20" fill="#92400e"/>
    <path d="M ${c.x - 96} ${c.y - 26} a 96 20 0 0 1 192 0" fill="none" stroke="#fbbf24" stroke-width="4" opacity="0.6"/>
  `;
  return `<g>${yarn}${basket}</g>`;
}

/** Community meeting — a round table, participants and a highlighted speaker. */
function meetingScene(rnd, accent, c = { x: W / 2, y: 300 }) {
  const participants = [
    { x: -110, y: -16, fill: "#312e81" },
    { x: -42, y: -6, fill: "#4338ca" },
    { x: 38, y: -6, fill: "#4f46e5" },
  ]
    .map(
      (p) => `
    <g>
      <circle cx="${c.x + p.x}" cy="${c.y + p.y}" r="22" fill="${p.fill}"/>
      <rect x="${c.x + p.x - 15}" y="${c.y + p.y + 19}" width="30" height="24" rx="11" fill="${p.fill}"/>
    </g>`,
    )
    .join("");
  const speaker = `
    <circle cx="${c.x + 115}" cy="${c.y - 20}" r="24" fill="#1e1b4b"/>
    <rect x="${c.x + 95}" y="${c.y - 1}" width="40" height="25" rx="11" fill="#1e1b4b"/>
    <circle cx="${c.x + 115}" cy="${c.y - 20}" r="31" fill="none" stroke="${accent}" stroke-width="5"/>
  `;
  const bubble = `
    <path d="M ${c.x + 118} ${c.y - 98} q 0 -22 22 -22 h 34 q 22 0 22 22 v 26 q 0 20 -18 22 l -8 14 l -4 -16 q -48 0 -48 -20 z" fill="#fff" opacity="0.95"/>
    <circle cx="${c.x + 152}" cy="${c.y - 88}" r="5" fill="${accent}"/>
    <circle cx="${c.x + 172}" cy="${c.y - 88}" r="5" fill="${accent}" opacity="0.7"/>
    <circle cx="${c.x + 192}" cy="${c.y - 88}" r="5" fill="${accent}" opacity="0.45"/>
  `;
  const table = `
    <ellipse cx="${c.x}" cy="${c.y + 54}" rx="168" ry="36" fill="#c7d2fe" opacity="0.8"/>
    <ellipse cx="${c.x}" cy="${c.y + 42}" rx="168" ry="36" fill="#4f46e5"/>
  `;
  return `<g>${table}${participants}${speaker}${bubble}</g>`;
}

const SCENES = {
  podium: podiumScene,
  balloons: balloonScene,
  sports: sportsScene,
  trees: treesScene,
  festival: festivalScene,
  craft: craftScene,
  meeting: meetingScene,
};

// --- composition ------------------------------------------------------------
function buildImage(theme, seed, label) {
  const rnd = mulberry32(seed);
  const t = THEMES[theme];
  const cx = W / 2 + (rnd() - 0.5) * 60;
  const cy = 296 + (rnd() - 0.5) * 40;

  // confetti
  const confetti = [];
  for (let i = 0; i < 26; i++) {
    const x = rnd() * W;
    const y = rnd() * H * 0.7;
    const s = 5 + rnd() * 7;
    const rot = rnd() * 360;
    const color = t.accent;
    const op = 0.25 + rnd() * 0.45;
    confetti.push(
      `<rect x="${x}" y="${y}" width="${s}" height="${s * 0.62}" rx="2" fill="${color}" opacity="${op.toFixed(2)}" transform="rotate(${rot.toFixed(0)} ${x} ${y})"/>`,
    );
  }

  const scene = SCENES[t.scene](rnd, t.accent, { x: cx, y: cy });

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${ESC(label)}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${t.bg[0]}"/>
      <stop offset="1" stop-color="${t.bg[1]}"/>
    </linearGradient>
    <radialGradient id="sunGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${t.sun[0]}" stop-opacity="0.85"/>
      <stop offset="1" stop-color="${t.sun[0]}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <circle cx="${(cx + 140) % W}" cy="150" r="150" fill="url(#sunGlow)"/>
  <circle cx="${(cx + 140) % W}" cy="150" r="52" fill="${t.sun[0]}" opacity="0.9"/>
  <circle cx="${(cx + 140) % W - 14}" cy="134" r="16" fill="#fff" opacity="0.35"/>
  <ellipse cx="${cx - 200}" cy="${H + 40}" rx="330" ry="230" fill="${t.hill[0]}"/>
  <ellipse cx="${cx + 220}" cy="${H + 60}" rx="330" ry="240" fill="${t.hill[1]}"/>
  ${scene}
  ${confetti.join("")}
  <text x="28" y="${H - 24}" font-family="Noto Sans Thai, system-ui, sans-serif" font-size="22" font-weight="600" fill="${t.labelColor}" opacity="0.85">${ESC(label)}</text>
</svg>`;

  return svg;
}

// --- write files ------------------------------------------------------------
const JOBS = [
  ["training", 11, "อบรมคุณธรรมและความโปร่งใส", "event-training-1.svg"],
  ["training", 12, "ห้องประชุมอบรมบุคลากร", "event-training-2.svg"],
  ["training", 13, "บรรยายโดยวิทยากร", "event-training-3.svg"],
  ["kids", 21, "งานวันเด็กแห่งชาติ", "event-kids-1.svg"],
  ["kids", 22, "กิจกรรมการแสดงบนเวที", "event-kids-2.svg"],
  ["kids", 23, "ของขวัญและของรางวัล", "event-kids-3.svg"],
  ["kids", 24, "บรรยากาศภายในงาน", "event-kids-4.svg"],
  ["sports", 31, "พิธีเปิดกีฬาสีสัมพันธ์", "event-sports-1.svg"],
  ["sports", 32, "การแข่งขันฟุตบอล", "event-sports-2.svg"],
  ["sports", 33, "มอบถ้วยรางวัลทีมชนะเลิศ", "event-sports-3.svg"],
  ["environment", 41, "ร่วมใจปลูกป่าเฉลิมพระเกียรติ", "event-env-1.svg"],
  ["environment", 42, "กิจกรรมเก็บขยะชายคลอง", "event-env-2.svg"],
  ["festival", 51, "งานสืบสานประเพณีสงกรานต์", "event-festival-1.svg"],
  ["festival", 52, "กิจกรรมรดน้ำดำหัวผู้สูงอายุ", "event-festival-2.svg"],
  ["festival", 53, "บรรยากาศการเล่นสาดน้ำ", "event-festival-3.svg"],
  ["craft", 61, "การอบรมทอผ้าและงานฝีมือ", "event-craft-1.svg"],
  ["craft", 62, "ผลงานผลิตภัณฑ์จากผ้า", "event-craft-2.svg"],
  ["craft", 63, "กลุ่มสตรีร่วมกิจกรรม", "event-craft-3.svg"],
  ["meeting", 71, "ประชุมประชาคมหมู่บ้าน", "event-meeting-1.svg"],
  ["meeting", 72, "การนำเสนอโครงการ", "event-meeting-2.svg"],
  ["meeting", 73, "ประชาชนร่วมแสดงความคิดเห็น", "event-meeting-3.svg"],
];

mkdirSync("public/images", { recursive: true });
for (const [theme, seed, label, file] of JOBS) {
  writeFileSync(`public/images/${file}`, buildImage(theme, seed, label));
  console.log(`public/images/${file} written`);
}
