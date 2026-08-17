# 🧰 TOOLS.md — Tool Selection for ITA / OIT Indicators

> Curated from the platform guidance (`docs/update/1.md`, `docs/update/2.md`):
> which tool fits which OIT indicator, and where each capability **actually
> lives in this repo** today. Keep code aligned to this table — a new
> disclosure type should be built with the tool listed for its band.

## The three core render engines

| Engine | Fits | Used by (in this repo) |
| --- | --- | --- |
| **Craft.js** (`@craftjs/core`) | Page routes / custom layouts / hubs that need drag-and-drop placement (homepage, OIT landing, e-service hub, open-data catalog) | `dynamic_pages` (page builder) → `PageRenderer` / `VisualBuilder` (`src/components/builder/`) |
| **Tiptap 3** (`@tiptap/*`) | Long-form readable content: policies, plans, announcements, reports, rich-text disclosure bodies | `pages` (Tiptap bodies) + `posts.content` for ITA indicator bodies → `renderTiptap()` / `PageEditor` |
| **React Flow** (`@xyflow/react`) | Diagrams: org charts, process workflows, risk maps | `org_chart_nodes` → `OrgChartCanvas` (public `/org-chart` + embed on ITA O1) |

## Tool mapping per OIT band

### Tiptap (content / rich text)

Long, formatted disclosures — *O1–O6* (basic org data, strategy plans),
*O13–O17* (complaint-handling guidelines), *O25–O26* (HR policies),
*O34–O43* (No-Gift policy, corruption-risk assessment, transparency
measures, anti-bribery). Authored in the Tiptap `PageEditor` and rendered via
`renderTiptap()`.

### React Flow (structure / process diagrams)

- **O2** — org structure (live org chart)
- **O14** — service/procedure workflow charts
- **O18** — e-service delivery flow
- **O36** — corruption-risk flowchart

### Craft.js (layout hubs)

- ITA overview landing (all O1–O41 access)
- **O18 / O19** — e-service hub with buttons/banners
- **O27–O33** — open-data catalog hub (grid/card layout)
- **O32–O33** — participation & feedback hub

## Supporting tools (docs/update/1.md) — status

| Capability | Recommended tool | Status in repo |
| --- | --- | --- |
| Dynamic PDF generation (annual ITA report, EIT receipts) | `@react-pdf/renderer` | ✅ **Implemented** — `GET /api/reports/ita-pdf` (Sarabun Thai fonts in `public/fonts/`, audit trail in `generated_pdf_logs`), download button on `/ita/evaluation/[year]` |
| In-browser PDF viewing (O1–O41 evidence review) | PDF.js / `react-pdf` | ✅ **Implemented (lightweight)** — `PdfEmbed` / `PdfPreviewButton` (`src/components/ita/PdfEmbed.tsx`) embed same-origin PDFs via iframe on `/ita/[code]` and the evaluation dossier; no heavy dependency needed |
| File upload management + CDN | Uploadthing / Supabase Storage / S3 | 🟡 Local pipeline — `POST /api/covers` (sharp resize → `public/uploads/`, served by `/api/covers/[name]`), metadata recorded in `media_files`. Swappable for a cloud adapter behind the same `media_files` record |
| Data tables with filter/search/pagination (e-GP O11–O17, audit logs) | TanStack Table | ✅ In use in admin (`AuditLogTable`, score history); e-GP public hub renders its own list/detail pages |
| Dashboards / charts (ITA score trends, budget spend) | Recharts / Tremor | 🟡 Custom SVG trend chart on admin dashboard (`ItaScoreTrendChart`) — CSV/PNG export built in |
| Form validation | React Hook Form + Zod | 🟡 Forms use shadcn-style controlled inputs with server-action validation; RHF/Zod can be introduced per-form if a flow outgrows it |
| URL search-param state | `nuqs` | — not used; locale/filters handled by route segments + server components |
| Role/permission engine | CASL | 🟡 Custom RBAC (`src/lib/auth-permissions.ts`, department scoping + `isAdminRole`) covers current needs |

Legend: ✅ implemented · 🟡 lighter custom equivalent · — not adopted (no current need).

## Schema notes

The proposed example tables from `docs/update/*.md` map onto the live schema
as follows (naming follows `refactorCode/schema.md`; see `docs/SCHEMA.md`):

| Docs proposal | Live table |
| --- | --- |
| `ita_items` + `ita_contents` (contentType `tiptap` / `react_flow` / `custom_page`) | `ita` → `ita_year` → `ita_documents` + the renderer chosen per indicator (Tiptap body, org-chart embed, dynamic page) |
| `custom_pages` / `sys_layout_config` | `dynamic_pages` (Craft.js), `pages` (Tiptap), single-row `web_config` |
| `procurement_items` (O11–O17) | `procurement_notices` (e-GP hub + admin) |
| `media_files` | ✅ `media_files` (files.ts) |
| `generated_pdf_logs` | ✅ `generated_pdf_logs` (files.ts) |
