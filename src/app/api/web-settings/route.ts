import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { getDb } from "@/db";
import { webSettings, type SocialLinks } from "@/db/schema/web-settings";
import { webConfig } from "@/db/schema/settings";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth-permissions";
import { DEFAULT_SITE_CONFIG, SITE_CONFIG, WEB_CONFIG_ID } from "@/lib/config";
import type { LocalizedText, SiteConfig } from "@/types/open-ita";

export const runtime = "nodejs";

/**
 * `GET/PUT /api/web-settings` (`refactorCode/web_setting.md` §2) — read or
 * update the single `web_settings` row (site name/description, brand assets,
 * contact, social links, maintenance mode, meta keywords).
 *
 * - **GET** is public; `?lang=en` selects the locale for `siteName` /
 *   `siteDescription`. When the row has not been seeded yet the response is
 *   **derived from the existing `web_config` site config** (the same source
 *   `seedWebSettings()` uses), so the endpoint never returns empty before
 *   initialization — this is the deliberate deviation from the spec's 404.
 * - **PUT** is admin-only (Better Auth session with role `superAdmin`, same
 *   policy as `/api/covers` and the theme editor) and upserts the row;
 *   partial bodies are merged with the stored row.
 */
interface WebSettingsResponse {
  siteName: string;
  siteDescription: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  socialLinks: SocialLinks;
  isMaintenanceMode: boolean;
  updatedAt: string | null;
}

/** Fields PUT may set (whitelisted — the row is admin-controlled). */
interface WebSettingsInput {
  siteName?: LocalizedText;
  siteDescription?: LocalizedText | null;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  socialLinks?: SocialLinks;
  isMaintenanceMode?: boolean;
  metaKeywords?: { th: string[]; en: string[] } | null;
}

/** Flatten the webconfig `{ url }` social objects to plain URL strings. */
function socialFromSiteConfig(social: SiteConfig["social"]): SocialLinks {
  return {
    facebook: social.facebook.url,
    youtube: social.youtube.url,
    line: social.line.url,
    twitter: social.x.url,
  };
}

/** Map a stored row to the public response (localized via `lang`). */
function toResponse(
  row: typeof webSettings.$inferSelect,
  lang: "th" | "en",
): WebSettingsResponse {
  return {
    siteName: row.siteName[lang] || row.siteName.th,
    siteDescription: row.siteDescription
      ? row.siteDescription[lang] || row.siteDescription.th
      : "",
    logoUrl: row.logoUrl ?? null,
    faviconUrl: row.faviconUrl ?? null,
    contactEmail: row.contactEmail ?? null,
    contactPhone: row.contactPhone ?? null,
    socialLinks: row.socialLinks ?? {},
    isMaintenanceMode: row.isMaintenanceMode,
    updatedAt: row.updatedAt.toISOString(),
  };
}

/** Read-through fallback derived from the existing web_config site config. */
function fromSiteConfig(site: SiteConfig, lang: "th" | "en"): WebSettingsResponse {
  return {
    siteName: site.orgName[lang] || site.orgName.th,
    siteDescription: "",
    logoUrl: null,
    faviconUrl: null,
    contactEmail: site.contact.email,
    contactPhone: site.contact.phone,
    socialLinks: socialFromSiteConfig(site.social),
    isMaintenanceMode: false,
    updatedAt: null,
  };
}

/** Resolve the localized row: stored row → web_config read-through → code defaults. */
async function resolveSettings(
  lang: "th" | "en",
): Promise<WebSettingsResponse | { error: string; status: number }> {
  if (process.env.DATABASE_URL) {
    const db = getDb();
    const [row] = await db.select().from(webSettings).limit(1);
    if (row) return toResponse(row, lang);

    const [config] = await db
      .select({ siteConfig: webConfig.siteConfig })
      .from(webConfig)
      .where(eq(webConfig.id, WEB_CONFIG_ID))
      .limit(1);
    return fromSiteConfig(config?.siteConfig ?? DEFAULT_SITE_CONFIG, lang);
  }
  // Demo mode (no DATABASE_URL) — serve the code baseline.
  return fromSiteConfig(SITE_CONFIG, lang);
}

// GET: Retrieve public web settings (localized by ?lang=).
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const lang: "th" | "en" = searchParams.get("lang") === "en" ? "en" : "th";
    const settings = await resolveSettings(lang);
    if ("error" in settings) {
      return NextResponse.json(
        { error: settings.error },
        { status: settings.status },
      );
    }
    return NextResponse.json(settings);
  } catch (error) {
    console.error("GET webSettings error:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 },
    );
  }
}

// PUT: Update web settings (Admin only).
export async function PUT(request: Request) {
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Web settings require a database (demo mode is read-only)" },
        { status: 503 },
      );
    }

    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user || !isAdminRole(session.user.role)) {
      return NextResponse.json(
        { error: "Unauthorized — admin session required" },
        { status: 403 },
      );
    }

    const body = (await request.json()) as WebSettingsInput;
    if (body.siteName && !body.siteName.th) {
      return NextResponse.json(
        { error: "siteName must include a Thai (th) translation" },
        { status: 400 },
      );
    }

    const db = getDb();
    const [existing] = await db.select().from(webSettings).limit(1);

    if (existing) {
      const [updated] = await db
        .update(webSettings)
        .set({
          siteName: body.siteName ?? existing.siteName,
          siteDescription:
            body.siteDescription === undefined
              ? existing.siteDescription
              : body.siteDescription,
          logoUrl: body.logoUrl === undefined ? existing.logoUrl : body.logoUrl,
          faviconUrl:
            body.faviconUrl === undefined ? existing.faviconUrl : body.faviconUrl,
          contactEmail:
            body.contactEmail === undefined
              ? existing.contactEmail
              : body.contactEmail,
          contactPhone:
            body.contactPhone === undefined
              ? existing.contactPhone
              : body.contactPhone,
          socialLinks: body.socialLinks ?? existing.socialLinks,
          isMaintenanceMode:
            body.isMaintenanceMode ?? existing.isMaintenanceMode,
          metaKeywords:
            body.metaKeywords === undefined
              ? existing.metaKeywords
              : body.metaKeywords,
          updatedAt: new Date(),
        })
        .where(eq(webSettings.id, existing.id))
        .returning();
      revalidatePath("/", "layout");
      return NextResponse.json(toResponse(updated, "th"));
    }

    // First write — row absent: initialize from the stored web_config first,
    // then overlay the submitted fields (upsert from the legacy source).
    const [config] = await db
      .select({ siteConfig: webConfig.siteConfig })
      .from(webConfig)
      .where(eq(webConfig.id, WEB_CONFIG_ID))
      .limit(1);
    const base = config?.siteConfig ?? DEFAULT_SITE_CONFIG;
    const [created] = await db
      .insert(webSettings)
      .values({
        siteName: body.siteName ?? base.orgName,
        siteDescription: body.siteDescription ?? null,
        logoUrl: body.logoUrl ?? null,
        faviconUrl: body.faviconUrl ?? null,
        contactEmail: body.contactEmail ?? base.contact.email,
        contactPhone: body.contactPhone ?? base.contact.phone,
        socialLinks: body.socialLinks ?? socialFromSiteConfig(base.social),
        isMaintenanceMode: body.isMaintenanceMode ?? false,
        metaKeywords: body.metaKeywords ?? null,
        updatedAt: new Date(),
      })
      .returning();
    revalidatePath("/", "layout");
    return NextResponse.json(toResponse(created, "th"), { status: 201 });
  } catch (error) {
    console.error("PUT webSettings error:", error);
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 },
    );
  }
}
