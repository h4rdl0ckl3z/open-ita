# ITA Indicators Portal — Planning Document (O1–O41)

> **Status:** Plan — not yet implemented. This document consolidates the design for
> a full **ITA (Integrity and Transparency Assessment)** indicator portal so a Thai
> government agency / educational institution can publish evidence for all **41 NACC
> indicators (O1–O41)** and make it easy for the public and ITA assessors to audit.
> **Sources:** `Note.md` (requirements & architecture in Thai).
> **Owner:** (assign) · **Last updated:** 2026-08-14

---

## 1. Purpose & scope

The site must surface **every one of the 41 ITA indicators** (O1–O41) defined by the
Office of the NACC (สำนักงาน ป.ป.ช.) in an auditable, public structure. The plan covers:

- **8 disclosure categories** grouping the 41 indicators with a stable page tree.
- A **responsive ITA navigation** — a searchable, collapsible sidebar (O1–O41) on
  desktop and a floating-button drawer on mobile, with per-indicator readiness dots.
- **Dynamic indicator detail routes** (`/[lang]/ita/[code]`) rendering the disclosure
  documents for one indicator (e.g. `/th/ita/O14`).
- **RBAC** via Better Auth so documents are created, approved and published by the
  right people, scoped to their **department**.
- A **PostgreSQL schema (Drizzle)** with ITA document lifecycle statuses, **version
  control** and an **audit trail** for government compliance.

> **Note vs. current implementation:** the shipped Community Edition groups indicators
> into 4 dashboard bands (basic / procurement / hr / integrity — see `README.md` §
> ITA Compliance). This plan reorganizes disclosure into **8 categories** and adds the
> sidebar hub, approval workflow and RBAC. The categories below are the target
> structure; indicator names must be replaced with the current-year NACC manual wording
> at deployment time.

---

## 2. Indicator structure — 8 categories (O1–O41)

| # | Category (EN) | Category (TH) | Indicators | Primary routes |
| --- | --- | --- | --- | --- |
| 1 | Basic organisation info | ข้อมูลพื้นฐานของหน่วยงาน | O1–O9 | `/about/*` |
| 2 | Public participation | การเปิดโอกาสให้มีส่วนร่วม | O10 | `/participation/*` |
| 3 | Procurement & assets | การจัดซื้อจัดจ้างและการบริหารพัสดุ | O11–O17 | `/procurement` |
| 4 | Human resources | การบริหารและพัฒนาทรัพยากรบุคคล | O18–O22 | `/hr` |
| 5 | Budget & finance | การบริหารงบประมาณและการเงิน | O23–O24 | `/finance` |
| 6 | Transparency & anti-corruption | การส่งเสริมความโปร่งใสและมาตรการป้องกันการทุจริต | O25–O33 | `/governance/*` |
| 7 | Citizen services & e-Services | การบริการประชาชนและ e-Services | O34–O38 | `/e-services` |
| 8 | Ethics & ITA results | จริยธรรมและผลการประเมิน ITA | O39–O41 | `/ita-reports` |

### 2.1 Category 1 — Basic info (`/about`)

- **`/about/structure`** — Organisation structure & mandate
  - `O1` Organisation structure · `O2` Key executives / board · `O3` Legal authority
- **`/about/strategy`** — Strategy & operational plans
  - `O4` Strategy / development plan · `O5` Annual operational plan ·
    `O6` 6-month progress report · `O7` Annual performance report
- **`/about/laws`** — `O8` Laws / regulations / bylaws
- **`/about/faq`** — `O9` Q&A / public inquiry centre

### 2.2 Category 2 — Participation (`/participation`)

- **`/participation/public-hearings`** — `O10` Channels/activities for public
  participation in administration

### 2.3 Category 3 — Procurement (`/procurement`)

- **`/procurement`** — Procurement information centre
  - `O11` Annual procurement plan · `O12` Procurement announcements (e-GP) ·
    `O13` Monthly procurement summary (สขร.1) · `O14` Annual procurement results ·
    `O15` Procurement manual / standards · `O16` Annual procurement analysis ·
    `O17` Anti-fraud measures in procurement

### 2.4 Category 4 — HR (`/hr`)

- **`/hr`** — HR administration
  - `O18` HR policy · `O19` HR policy implementation · `O20` HR management criteria
    (recruitment, hiring, promotion) · `O21` Annual HR report ·
    `O22` Job vacancy / selection announcements

### 2.5 Category 5 — Budget & finance (`/finance`)

- **`/finance`** — Budget & treasury
  - `O23` Annual budget expenditure plan · `O24` Annual / 6-month expenditure report

### 2.6 Category 6 — Transparency & anti-corruption (`/governance`)

- **`/governance/transparency`** — Transparency measures
  - `O25` Complaint-handling practice for corruption/ethics · `O26` Corruption
    whistleblowing channel · `O27` Annual corruption-complaint statistics ·
    `O28` Feedback channel on anti-corruption measures
- **`/governance/risk`** — Risk management & assessment
  - `O29` Annual corruption risk assessment · `O30` Corruption risk mitigation actions
- **`/governance/anti-corruption`** — Anti-corruption plan
  - `O31` Anti-corruption action plan · `O32` 6-month anti-corruption progress report ·
    `O33` Annual anti-corruption report

### 2.7 Category 7 — Citizen services (`/e-services`)

- **`/e-services`** — Online services & citizen handbook
  - `O34` Service manual / standards · `O35` Service statistics ·
    `O36` Service-satisfaction survey results · `O37` e-Services system ·
    `O38` General complaint / service-complaint system

### 2.8 Category 8 — Ethics & ITA results (`/ita-reports`)

- **`/ita-reports`** — Ethics & ITA results
  - `O39` Code of ethics / regulations · `O40` Ethics drive / ethics committee ·
    `O41` Integrity promotion measures / annual ITA assessment report

---

## 3. UX/UI strategy

1. **ITA index page (`/ita`)** — a single O1–O41 index table so ITA assessors can
   click straight to any indicator.
2. **Dynamic routes** — `src/app/[lang]/ita/[code]/page.tsx` resolves `code = 'O1'`,
   `'O14'`, … and renders the disclosure documents for that indicator
   (PDFs / text from Postgres JSONB).
3. **Menu density** — 41 indicators is a lot of navigation; solve it with an index
   sidebar that groups categories, filters instantly, and marks state.

### 3.1 Responsive ITA navigation (`src/components/ita-navigation.tsx`)

A client component (`'use client'`) backed by shadcn `Sheet`, `Accordion`, `Input`,
`Badge` and Lucide icons:

- **Desktop (`lg+`):** a sticky collapsible **sidebar** (`w-80`, `top-16`, scrollable)
  headed *“ดัชนีตัววัด ITA (O1–O41)”* with a `41` badge.
- **Mobile:** the sidebar is hidden and replaced by a fixed **floating action button**
  that opens a left **`Sheet` drawer** (300–350px) with the same content.
- **Instant search** — typing `O14` or `จัดซื้อ` filters categories/items live.
- **Accordion grouping** — the 8 categories are collapsible; popular bands
  (`cat-1`, `cat-3`, `cat-6`) open by default.
- **Active state** — the current route is highlighted (`pathname === item.href`).

### 3.2 Readiness status dots

Each indicator carries a colored dot in the sidebar:

- 🟢 **green** (`bg-emerald-500`) — documents complete / ready for assessment
- 🟠 **amber** (`bg-amber-500`) — documents incomplete or overdue for update

---

## 4. Route & layout architecture

```text
src/app/[lang]/
└── ita/
    ├── layout.tsx         # Layout: sidebar + main content zone
    ├── page.tsx           # O1–O41 index / dashboard
    └── [code]/
        └── page.tsx       # Indicator detail (e.g. /ita/O1, /ita/O14)
```

### 4.1 `ita/layout.tsx`

```tsx
import { ReactNode } from 'react';
import { ItaNavigation } from '@/components/ita-navigation';

interface ItaLayoutProps {
  children: ReactNode;
  params: Promise<{ lang: 'th' | 'en' }>;
}

export default async function ItaLayout({ children, params }: ItaLayoutProps) {
  const { lang } = await params;
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="flex flex-col lg:flex-row w-full">
        <ItaNavigation />
        <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 lg:p-10 max-w-7xl">
          <div className="mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
```

- `min-w-0` on `<main>` prevents the flexbox overflow bug with long tables/text.
- `w-80` sidebar + `max-w-7xl` content keeps reading width comfortable.
- The main site header stays **unchanged** — the O1–O41 sidebar lives only inside the
  `/ita` zone (contextual navigation, see §6).

### 4.2 Indicator detail page (`ita/[code]/page.tsx`)

`getItaDetailByCode(code)` resolves `code` (e.g. `O14`) to `{ code, title, description,
lastUpdated, documents[] }`; unknown codes call `notFound()`. The page renders:

- a breadcrumb back to the O1–O41 index + an `Indicator Code: O14` badge;
- the indicator header: code badge, last-updated date, bilingual title & description;
- a **document downloads card** — each disclosed file with title, PDF size, and a
  download link (`target="_blank"`).

---

## 5. Status data flow (sidebar dots)

### 5.1 Server component (recommended)

Query the DB on the server and pass a summary map to the sidebar:

```typescript
// src/lib/db/ita.ts
export type IndicatorStatusMap = Record<string, 'ready' | 'pending'>;

export async function getItaStatusMap(): Promise<IndicatorStatusMap> {
  const indicators = await db.query.itaIndicators.findMany({
    columns: { code: true, status: true },
  });
  const statusMap: IndicatorStatusMap = {};
  indicators.forEach((item) => { statusMap[item.code] = item.status as 'ready' | 'pending'; });
  return statusMap;
}
```

The layout awaits `getItaStatusMap()` and passes `statusMap` to `ItaNavigation`
(unknown codes default to `'pending'`).

### 5.2 SWR / TanStack Query (real-time updates)

If an admin uploads files in the right-hand pane and the sidebar should turn green
**without a refresh**, expose a route handler:

```typescript
// src/app/api/ita/statuses/route.ts
export async function GET() {
  const indicators = await db.query.itaIndicators.findMany({
    columns: { code: true, status: true },
  });
  const statusMap = indicators.reduce((acc, curr) => {
    acc[curr.code] = curr.status;
    return acc;
  }, {} as Record<string, string>);
  return NextResponse.json(statusMap);
}
```

…and poll it in the client sidebar with `useSWR('/api/ita/statuses', fetcher,
{ refreshInterval: 10000 })`.

---

## 6. Main header stays unchanged

The O1–O41 sidebar is part of the **internal layout of the `/ita` zone only** — it never
replaces or mixes into the site's top navigation:

```text
+----------------------------------------------------------------------------------+
|  [Logo]  [Home]  [About]  [News]  [ITA Center]  [Contact]   <- main header (unchanged) |
+----------------------------------------------------------------------------------+
|  Sidebar ITA (O1–O41)          |  Main Content Zone                              |
|  Search: [ O14 ]               |  [Badge: O14] Annual procurement report...      |
|  - 1. Basic info               |                                                  |
|  - 3. Procurement              |  [Disclosed documents]                          |
|    🟢 O11 Procurement plan…    |  1. Annual procurement report 2568.pdf          |
|    🟢 O14 Results report…      |  2. Quarterly analysis summary.pdf              |
|    🟠 O15 Standards manual…    |                                                  |
+----------------------------------------------------------------------------------+
```

- Header (`src/components/main-header.tsx`) keeps the normal links and a
  “ศูนย์ข้อมูล ITA” entry — unaffected by the ITA system.
- Root layout (`src/app/[lang]/layout.tsx`) renders the header above `{children}`.
- The ITA layout adds the sidebar **only** on `/ita/*` pages, sticky under the header
  (`top-16`).

---

## 7. Auth & RBAC (Better Auth)

ITA work is spread across divisions, so permissions are role- and scope-based:

### 7.1 Role matrix

| Role | ITA permissions | Scope |
| --- | --- | --- |
| **Public / Visitor** | `read` (approved documents only) | public |
| **Auditor (NACC / inspector)** | `read` (incl. drafts & approval history) | read-only, whole org |
| **Department Officer** | `create`, `read`, `update` (drafts) | own division's indicators only (e.g. Finance → O11–O17) |
| **Director / Head of Division** | `create`, `read`, `update`, `approve`, `publish` | own division only |
| **ITA Coordinator** | `create`, `read`, `update`, `approve`, `publish` | whole org (O1–O41) |
| **Super Admin** | `all_access` + `manage_users` | IT administration |

### 7.2 Access control setup (`src/lib/auth-permissions.ts`)

```typescript
import { createAccessControl } from 'better-auth/plugins/access';

// `user` / `session` are the Better Auth admin plugin's own statements — the
// same matrix gates its endpoints (listUsers, setRole, banUser, …).
const statement = {
  itaDocument: ['create', 'read', 'update', 'delete', 'approve', 'publish', 'archive'],
  auditLog: ['read', 'export'],
  user: ['create', 'get', 'list', 'update', 'delete', 'ban', 'set-role', 'set-email', 'set-password', 'impersonate', 'impersonate-admins'],
  session: ['list', 'revoke'],
} as const;

export const ac = createAccessControl(statement);

export const roles = {
  public: ac.newRole({ itaDocument: ['read'] }),
  officer: ac.newRole({ itaDocument: ['create', 'read', 'update'] }),
  director: ac.newRole({
    itaDocument: ['create', 'read', 'update', 'approve', 'publish'],
    auditLog: ['read'],
  }),
  itaCoordinator: ac.newRole({
    itaDocument: ['create', 'read', 'update', 'approve', 'publish', 'archive'],
    auditLog: ['read', 'export'],
  }),
  superAdmin: ac.newRole({
    itaDocument: ['create', 'read', 'update', 'delete', 'approve', 'publish', 'archive'],
    auditLog: ['read', 'export'],
    user: ['create', 'get', 'list', 'update', 'delete', 'ban', 'set-role', 'set-email', 'set-password', 'impersonate'],
    session: ['list', 'revoke'],
  }),
};
```

### 7.3 Department-scoped enforcement

A Finance officer must **not** edit HR documents (O18). Server actions check both the
RBAC permission and the department scope, and write an audit log in a transaction:

```typescript
'use server';
// src/app/actions/ita-document.ts (abridged)
export async function approveItaDocument(documentId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error('401 Unauthorized');

  const canApprove = await auth.api.hasPermission({
    headers: await headers(),
    body: { permission: { itaDocument: ['approve'] } },
  });
  if (!canApprove) throw new Error('403 Forbidden');

  const doc = await db.itaDocument.findUnique({ where: { id: documentId } });
  if (!doc) throw new Error('404 Not Found');

  const isGlobalAdmin = ['superAdmin', 'itaCoordinator'].includes(session.user.role);
  const isSameDepartment = session.user.departmentId === doc.departmentId;
  if (!isGlobalAdmin && !isSameDepartment) {
    throw new Error('403 Forbidden: only documents of your own division may be approved');
  }

  const updatedDoc = await db.$transaction(async (tx) => {
    const updated = await tx.itaDocument.update({
      where: { id: documentId },
      data: { status: 'published', approvedByUserId: session.user.id, approvedAt: new Date() },
    });
    await tx.auditLog.create({
      data: {
        action: 'APPROVE_DOCUMENT', entityId: documentId, userId: session.user.id,
        departmentId: session.user.departmentId,
        details: `Approved indicator ${doc.code} (${doc.title})`,
      },
    });
    return updated;
  });

  revalidatePath('/th/ita');
  return { success: true, data: updatedDoc };
}
```

### 7.4 Admin approval UI (`src/components/ita-admin-table.tsx`)

A client table of documents pending approval; action buttons are shown/hidden by the
signed-in user's role and department:

- global admins (`superAdmin`, `itaCoordinator`) can approve anything;
- a `director` can approve only documents where `userDeptId === doc.departmentId`;
- everyone else sees a read-only “สิทธิ์เฉพาะ ผอ. …” note instead of the buttons.

---

## 8. Database schema (Drizzle + PostgreSQL)

Tables (proposed in `src/db/schema.ts`):

| Table | Purpose |
| --- | --- |
| `department` | Org divisions (`code` unique, `nameTh`/`nameEn`) — scoping unit for officers |
| `user` / `session` / `account` / `verification` | Better Auth tables + RBAC fields (`role`, `banned`, `departmentId`) |
| `itaDocument` | One row per indicator disclosure: `code`, `fiscalYear`, bilingual title, `status` enum, file metadata, `departmentId`, `createdById`, `approvedById` (+ indexes on code+year, department, status) |
| `itaDocumentVersion` | Document version history (`versionNumber`, file metadata, `uploadedById`, `changeNote`) |
| `auditLog` | Audit trail (`action`, `details`, `ipAddress`, `userAgent`, `userId`, `departmentId`, `documentId`) |

Key definitions:

```typescript
export const itaStatusEnum = pgEnum('ita_status', [
  'DRAFT', 'PENDING_REVIEW', 'REJECTED', 'PUBLISHED', 'ARCHIVED',
]);

// user table additions for RBAC / scoping
role: text('role').default('public').notNull(),
banned: boolean('banned').default(false),
departmentId: text('department_id').references(() => department.id, { onDelete: 'set null' }),
```

### 8.1 Document lifecycle

`DRAFT → PENDING_REVIEW → (REJECTED ↺) → PUBLISHED`, with `ARCHIVED` for superseded
years; `rejectionReason` records why a document was sent back.

### 8.2 Better Auth + Drizzle adapter wiring (`src/lib/auth.ts`)

```typescript
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { admin } from 'better-auth/plugins';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { ac, roles } from './auth-permissions';

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: { user: schema.user, session: schema.session,
              account: schema.account, verification: schema.verification },
  }),
  plugins: [admin({ ac, roles, defaultRole: 'public' })],
});
```

---

## 9. Government compliance checklist

1. **Audit trail logging** — every `CREATE` / `UPDATE` / `APPROVE` / `DELETE` is
   recorded in `auditLog` with `userId`, `ipAddress`, `timestamp` for retroactive checks.
2. **Version control** — every file change creates a new `itaDocumentVersion`
   (`v1.0`, `v1.1`, …) so the original evidence can be produced if the NACC requests it.
3. **Department / org scope** — a structured division tree (กอง/สำนัก/กลุ่มงาน) is the
   unit of ownership for indicators and documents.

---

## 10. Migrations

```bash
# 1. Generate the SQL migration from the Drizzle schema
npx drizzle-kit generate

# 2. Apply it to PostgreSQL
npx drizzle-kit migrate
# or npx drizzle-kit push
```

---

## 11. Open questions / deltas vs. current code

- The plan's 8-category disclosure tree differs from the shipped 4-band dashboard
  groups (`basic / procurement / hr / integrity`) — decide whether to migrate the
  dashboard grouping or keep the two views.
- The plan routes the categories under `/about`, `/participation`, `/procurement`,
  `/hr`, `/finance`, `/governance`, `/e-services`, `/ita-reports`; the current site
  already ships `/e-services`, `/e-gp` and `/ita-reports`.
- The department / versioning / audit-log tables and the `ita_documents`
  lifecycle columns are now implemented (`src/db/schema/governance.ts`,
  migration `0004`), and Better Auth **RBAC** is now enforced
  (`src/lib/auth-permissions.ts` + `src/app/actions/ita-document.ts`): the
  `officer / director / itaCoordinator / superAdmin` roles gate the admin
  plugin and the request-review / approve / reject server actions, each of
  which double-checks permission **and** department scope before mutating,
  writing an audit-log entry in the same transaction. The admin **UI** for
  the approval table (§7.4) and the pending-review inbox are **not yet
  implemented** — the actions return serializable results for it.
