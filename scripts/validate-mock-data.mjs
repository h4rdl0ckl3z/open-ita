#!/usr/bin/env node
/**
 * validate-mock-data.mjs — validate `src/data/mock-data.ts` against
 * `mock-data.schema.json` (JSON Schema draft-07) plus the DATA_SCHEMA.md §7
 * invariants (O1–O41 coverage, group ranges, stats consistency, placeholder
 * PDFs, e-service category coverage, job-posting category, corporate-preset
 * layout rule).
 *
 * Run: npm run validate:data  (also wired into CI — see
 * .github/workflows/validate.yml).
 *
 * The mock file is a TypeScript module whose only imports are type-only
 * (`import type … from "@/types/open-ita"`), so it can be transpiled with the
 * project's `typescript` dependency and evaluated at runtime without a build
 * step — works on any Node version, not just Node 23+ type-stripping.
 */
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import Ajv from "ajv";
import ts from "typescript";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

/** Collect all validation failures (schema + invariants). */
const errors = [];
const fail = (message) => errors.push(message);

// ---------------------------------------------------------------------------
// 1. Load the schema and compile it with Ajv (draft-07).
// ---------------------------------------------------------------------------
const schema = JSON.parse(
  readFileSync(join(root, "mock-data.schema.json"), "utf8"),
);
const ajv = new Ajv({ allErrors: true });
const validate = ajv.compile(schema);

// ---------------------------------------------------------------------------
// 2. Load the mock dataset at runtime.
// ---------------------------------------------------------------------------
let mock;
try {
  const source = readFileSync(join(root, "src", "data", "mock-data.ts"), "utf8");
  const js = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;

  const tmpDir = mkdtempSync(join(tmpdir(), "openita-mock-"));
  const tmpFile = join(tmpDir, "mock-data.mjs");
  writeFileSync(tmpFile, js);
  try {
    mock = await import(pathToFileURL(tmpFile).href);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
} catch (error) {
  console.error("❌ could not load src/data/mock-data.ts:", error);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// 3. JSON Schema validation (shape contract from DATA_SCHEMA.md §2–§6).
// ---------------------------------------------------------------------------
if (!validate(mock)) {
  for (const e of validate.errors) {
    fail(`schema:${e.dataPath || " (root)"} ${e.message}`);
  }
}

// ---------------------------------------------------------------------------
// 4. DATA_SCHEMA.md §7 invariants.
// ---------------------------------------------------------------------------

/** Exact-sorted-set comparison (e.g. the 41 O-codes). */
const sameSet = (a, b) => {
  const sort = (xs) => [...xs].sort();
  return JSON.stringify(sort(a)) === JSON.stringify(sort(b));
};

// 4.1 Full O1–O41 coverage in BOTH mockIndicators and mockDocuments.
const allCodes = Array.from({ length: 41 }, (_, i) => `O${i + 1}`);
const docCodes = mock.mockDocuments.map((d) => d.itaCode);
const indicatorCodes = mock.mockIndicators.map((i) => i.code);
if (mock.mockDocuments.length !== 41) {
  fail(
    `invariant: mockDocuments has ${mock.mockDocuments.length} entries, expected exactly 41 (one per O-code)`,
  );
} else if (!sameSet(docCodes, allCodes)) {
  fail("invariant: mockDocuments must contain exactly the 41 codes O1–O41");
}
if (mock.mockIndicators.length !== 41) {
  fail(
    `invariant: mockIndicators has ${mock.mockIndicators.length} entries, expected exactly 41 (one per O-code)`,
  );
} else if (!sameSet(indicatorCodes, allCodes)) {
  fail("invariant: mockIndicators must contain exactly the 41 codes O1–O41");
}

// 4.2 Indicator group matches the code band (O1–O9 basic, O10–O17
//     procurement, O18–O26 hr, O27–O41 integrity).
const GROUP_RANGES = {
  basic: [1, 9],
  procurement: [10, 17],
  hr: [18, 26],
  integrity: [27, 41],
};
for (const indicator of mock.mockIndicators) {
  const n = Number.parseInt(indicator.code.slice(1), 10);
  const [lo, hi] = GROUP_RANGES[indicator.group] ?? [0, 0];
  if (!(n >= lo && n <= hi)) {
    fail(
      `invariant: ${indicator.code} has group "${indicator.group}" but that band covers O${lo}–O${hi}`,
    );
  }
}

// 4.3 Stats consistency — totals stay 41; transparencyScore matches the
//     latest (highest fiscal year) archive report.
if (mock.mockStats.indicatorsTotal !== 41) {
  fail(`invariant: mockStats.indicatorsTotal is ${mock.mockStats.indicatorsTotal}, expected 41`);
}
if (mock.mockStats.documentsTotal !== 41) {
  fail(`invariant: mockStats.documentsTotal is ${mock.mockStats.documentsTotal}, expected 41`);
}
const latestReport = mock.mockArchiveReports.reduce((latest, report) =>
  report.fiscalYear > latest.fiscalYear ? report : latest,
);
if (mock.mockStats.transparencyScore !== latestReport.score) {
  fail(
    `invariant: mockStats.transparencyScore (${mock.mockStats.transparencyScore}) must match the latest archive report score (${latestReport.score}, FY ${latestReport.fiscalYear})`,
  );
}

// 4.4 Placeholder PDFs — every fileUrl under /downloads/ must exist.
const downloadsDir = join(root, "public", "downloads");
const checkPdf = (fileUrl, where) => {
  if (!fileUrl) return;
  const rel = fileUrl.replace(/^\/downloads\//, "");
  if (!existsSync(join(downloadsDir, rel))) {
    fail(`invariant: missing placeholder PDF "${fileUrl}" (referenced by ${where})`);
  }
};
for (const doc of mock.mockDocuments) {
  checkPdf(doc.fileUrl, `mockDocuments[${doc.id}]`);
}
for (const notice of mock.mockProcurementNotices) {
  checkPdf(notice.fileUrl, `mockProcurementNotices[${notice.id}]`);
}
for (const report of mock.mockArchiveReports) {
  checkPdf(report.fileUrl, `mockArchiveReports[${report.id}]`);
}
for (const item of mock.mockNews) {
  checkPdf(item.fileUrl, `mockNews[${item.id}]`);
}

// 4.5 e-Services — keep at least one service per LAO menu category.
for (const category of ["citizen", "business", "tracking"]) {
  if (!mock.mockEServices.some((service) => service.category === category)) {
    fail(`invariant: at least one e-service must be in category "${category}"`);
  }
}

// 4.6 Job announcements are NewsItems under the ประชาสัมพันธ์ category.
for (const item of mock.mockNews) {
  if (item.jobMeta && item.category.th !== "ประชาสัมพันธ์") {
    fail(
      `invariant: job posting "${item.id}" (has jobMeta) must use the ประชาสัมพันธ์ (Public notice) category`,
    );
  }
}

// 4.7 Theme presets — at least 2 government + 2 corporate; corporate presets
//     must carry a `layout` (they swap the homepage to the corporate stack).
const govPresets = mock.mockThemePresets.filter((p) => p.orgType === "government").length;
const corporatePresets = mock.mockThemePresets.filter((p) => p.orgType === "corporate").length;
if (govPresets < 2) {
  fail(`invariant: mockThemePresets needs at least 2 government presets (has ${govPresets})`);
}
if (corporatePresets < 2) {
  fail(`invariant: mockThemePresets needs at least 2 corporate presets (has ${corporatePresets})`);
}
for (const preset of mock.mockThemePresets) {
  if (preset.orgType === "corporate" && !preset.layout) {
    fail(`invariant: corporate preset "${preset.id}" must define a layout`);
  }
}

// ---------------------------------------------------------------------------
// 5. Report.
// ---------------------------------------------------------------------------
if (errors.length > 0) {
  console.error(
    `❌ mock data validation failed (${errors.length} issue${errors.length === 1 ? "" : "s"}):`,
  );
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(
  `✅ mock data OK — ${mock.mockDocuments.length} documents, ${mock.mockIndicators.length} indicators, ` +
    `${mock.mockNews.length} news items, ${mock.mockProcurementNotices.length} e-GP notices, ` +
    `${mock.mockArchiveReports.length} archive reports, ${mock.mockEServices.length} e-services, ` +
    `${mock.mockThemePresets.length} theme presets — schema + invariants pass`,
);
