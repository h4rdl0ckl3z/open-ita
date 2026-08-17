import type { Metadata } from "next";
import { HardDriveUpload } from "lucide-react";

import { listMediaFiles } from "@/app/actions/media-actions";
import { SidebarPrefsReset } from "@/components/admin/SidebarPrefsReset";
import { MediaFilesPanel } from "@/components/settings/MediaFilesPanel";
import { SiteSettingsEditor } from "@/components/settings/SiteSettingsEditor";
import { Badge } from "@/components/ui/badge";
import { getDictionary, getLocale } from "@/i18n/request";
import { getSiteConfig } from "@/lib/data-service";
import { buildMetadata } from "@/lib/seo";
import { getUploadType, getUploadsDir } from "@/lib/uploads";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  return buildMetadata({
    lang,
    path: "admin/settings",
    title: dict.admin.siteSettings.title,
    description: dict.admin.siteSettings.subtitle,
  });
}

/**
 * Site settings editor (admin tooling) — mirror of the theme editor.
 * Intentionally NOT linked from the public nav / sitemap; the admin layout
 * guard (src/app/[lang]/(admin)/admin/layout.tsx) requires a signed-in admin session.
 * Saving goes through `saveSiteConfig` → `publishSiteConfig` onto
 * the webconfig `site_config` JSONB; the public site is SSG, so changes
 * apply on the next build.
 */
export default async function SiteSettingsAdminPage() {
  const [dict, lang, siteConfig, recentFiles] = await Promise.all([
    getDictionary(),
    getLocale(),
    getSiteConfig(),
    listMediaFiles({}, 20),
  ]);
  const t = dict.admin.siteSettings;
  const uploadType = getUploadType();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-bold tracking-[0.2em] text-gold-foreground uppercase dark:text-gold">
        {dict.admin.siteSettings.title}
      </p>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {dict.admin.siteSettings.title}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        {t.subtitle}
      </p>

      {/* Upload storage backend — read from the `UPLOAD_TYPE` env setting */}
      <div className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2">
          <HardDriveUpload className="size-4 text-muted-foreground" aria-hidden />
          <h2 className="font-heading text-sm font-bold text-foreground">
            {t.uploadTypeLabel}
          </h2>
          <Badge variant={uploadType === "s3" ? "outline" : "default"}>
            {uploadType === "s3" ? t.uploadTypeS3 : t.uploadTypeLocal}
          </Badge>
        </div>          <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                {t.uploadTypeValue}
              </dt>
              <dd className="mt-0.5 font-mono text-xs text-foreground">
                UPLOAD_TYPE={uploadType}
              </dd>
            </div>
            {uploadType === "s3" ? (
              <>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    {t.s3BucketLabel}
                  </dt>
                  <dd className="mt-0.5 font-mono text-xs text-foreground">
                    {process.env.S3_BUCKET ?? "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    {t.s3EndpointLabel}
                  </dt>
                  <dd className="mt-0.5 break-all font-mono text-xs text-foreground">
                    {process.env.S3_ENDPOINT || process.env.S3_REGION || "AWS (default)"}
                  </dd>
                </div>
              </>
            ) : (
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  {t.uploadDirLabel}
                </dt>
                <dd className="mt-0.5 break-all font-mono text-xs text-foreground">
                  {getUploadsDir()}
                </dd>
              </div>
            )}
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            {t.uploadNote}
          </p>
      </div>

      <SiteSettingsEditor dict={dict} initialConfig={siteConfig} />

      {/* Recent uploads (media_files) — download / delete per row */}
      <MediaFilesPanel dict={dict} lang={lang} initialFiles={recentFiles} />

      <div className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <SidebarPrefsReset dict={dict} />
      </div>
    </div>
  );
}
