"use client";

import { useState } from "react";
import { CheckCircle2, RotateCcw, Save, Wrench } from "lucide-react";

import { saveSiteConfig } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/i18n/request";
import type { LocalizedText, SiteConfig } from "@/types/open-ita";

const INPUT_CLASS = "h-10";
const LOCALE_LABEL =
  "mb-1 block text-[11px] font-semibold text-gold-foreground dark:text-gold";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}

/** TH + EN inputs for a `LocalizedText` field. */
function LocalizedInputs({
  value,
  onChange,
  thLabel,
  enLabel,
}: {
  value: LocalizedText;
  onChange: (locale: "th" | "en", value: string) => void;
  thLabel: string;
  enLabel: string;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div>
        <span className={LOCALE_LABEL}>{thLabel}</span>
        <Input
          value={value.th}
          onChange={(event) => onChange("th", event.target.value)}
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <span className={LOCALE_LABEL}>{enLabel}</span>
        <Input
          value={value.en}
          onChange={(event) => onChange("en", event.target.value)}
          className={INPUT_CLASS}
        />
      </div>
    </div>
  );
}

/**
 * Site settings editor (admin). Mirrors the Theme Editor: holds a draft
 * `SiteConfig` in state and saves through the `saveSiteConfig` server action
 * → `publishSiteConfig` (webconfig `site_config` JSONB). The public site is
 * statically generated, so changes apply on the next build.
 */
export function SiteSettingsEditor({
  dict,
  initialConfig,
}: {
  dict: Dictionary;
  initialConfig: SiteConfig;
}) {
  const t = dict.admin.siteSettings;
  const [draft, setDraft] = useState<SiteConfig>(initialConfig);
  const [saving, setSaving] = useState(false);
  const [maintenanceSaving, setMaintenanceSaving] = useState(false);
  const [result, setResult] = useState<{
    kind: "saved" | "error";
    message: string;
  } | null>(null);
  const [maintenanceResult, setMaintenanceResult] = useState<{
    kind: "saved" | "error";
    message: string;
  } | null>(null);
  const [maintenanceOn, setMaintenanceOn] = useState(false);

  function setField<K extends keyof SiteConfig>(key: K, value: SiteConfig[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }
  function setLocalized(
    scope: "orgName" | "orgShort",
    locale: "th" | "en",
    value: string,
  ) {
    setDraft((current) => ({
      ...current,
      [scope]: { ...current[scope], [locale]: value },
    }));
  }
  function setContact<K extends keyof SiteConfig["contact"]>(
    key: K,
    value: SiteConfig["contact"][K],
  ) {
    setDraft((current) => ({
      ...current,
      contact: { ...current.contact, [key]: value },
    }));
  }
  function setContactLocalized(
    key: "address" | "hours",
    locale: "th" | "en",
    value: string,
  ) {
    setDraft((current) => ({
      ...current,
      contact: {
        ...current.contact,
        [key]: { ...current.contact[key], [locale]: value },
      },
    }));
  }
  function setExternalLocalized(
    site: "nacc" | "itas",
    locale: "th" | "en",
    value: string,
  ) {
    setDraft((current) => ({
      ...current,
      externalLinks: {
        ...current.externalLinks,
        [site]: { ...current.externalLinks[site], [locale]: value },
      },
    }));
  }
  function setExternalUrl(site: "nacc" | "itas", value: string) {
    setDraft((current) => ({
      ...current,
      externalLinks: {
        ...current.externalLinks,
        [site]: { ...current.externalLinks[site], url: value },
      },
    }));
  }
  function setSocial(key: keyof SiteConfig["social"], value: string) {
    setDraft((current) => ({
      ...current,
      social: { ...current.social, [key]: { ...current.social[key], url: value } },
    }));
  }

  async function handleSave() {
    setSaving(true);
    setResult(null);
    const response = await saveSiteConfig({ siteConfig: draft });
    setSaving(false);
    if (response.ok) {
      setResult({ kind: "saved", message: t.savedLabel });
    } else {
      const detail = response.errors?.join(" · ");
      setResult({ kind: "error", message: detail || t.saveErrorLabel });
    }
  }

  async function handleToggleMaintenance() {
    setMaintenanceSaving(true);
    setMaintenanceResult(null);
    try {
      const response = await fetch("/api/web-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isMaintenanceMode: !maintenanceOn }),
      });
      if (response.ok) {
        setMaintenanceOn(!maintenanceOn);
        setMaintenanceResult({
          kind: "saved",
          message: !maintenanceOn ? t.maintenanceOn : t.maintenanceOff,
        });
      } else {
        setMaintenanceResult({ kind: "error", message: t.saveErrorLabel });
      }
    } catch {
      setMaintenanceResult({ kind: "error", message: t.saveErrorLabel });
    }
    setMaintenanceSaving(false);
  }

  const socialFields: { key: keyof SiteConfig["social"]; label: string }[] = [
    { key: "facebook", label: t.facebookLabel },
    { key: "line", label: t.lineLabel },
    { key: "youtube", label: t.youtubeLabel },
    { key: "x", label: t.xLabel },
  ];

  return (
    <>
      <p className="mt-8 rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-xs leading-relaxed text-gold-foreground dark:text-gold">
        {t.demoNotice}
      </p>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        {/* Identity */}
        <Card>
          <CardHeader>
            <CardTitle>{t.identityLabel}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Field label={t.nameLabel}>
              <Input
                value={draft.name}
                onChange={(event) => setField("name", event.target.value)}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label={t.siteUrlLabel}>
              <Input
                type="url"
                value={draft.siteUrl}
                onChange={(event) => setField("siteUrl", event.target.value)}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label={t.orgNameLabel}>
              <LocalizedInputs
                value={draft.orgName}
                onChange={(locale, value) => setLocalized("orgName", locale, value)}
                thLabel={t.thLabel}
                enLabel={t.enLabel}
              />
            </Field>
            <Field label={t.orgShortLabel}>
              <LocalizedInputs
                value={draft.orgShort}
                onChange={(locale, value) => setLocalized("orgShort", locale, value)}
                thLabel={t.thLabel}
                enLabel={t.enLabel}
              />
            </Field>
          </CardContent>
        </Card>

        {/* Contact */}
        <Card>
          <CardHeader>
            <CardTitle>{t.contactLabel}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t.emailLabel}>
                <Input
                  type="email"
                  value={draft.contact.email}
                  onChange={(event) => setContact("email", event.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label={t.phoneLabel}>
                <Input
                  type="tel"
                  value={draft.contact.phone}
                  onChange={(event) => setContact("phone", event.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
            </div>
            <Field label={t.addressLabel}>
              <LocalizedInputs
                value={draft.contact.address}
                onChange={(locale, value) =>
                  setContactLocalized("address", locale, value)
                }
                thLabel={t.thLabel}
                enLabel={t.enLabel}
              />
            </Field>
            <Field label={t.hoursLabel}>
              <LocalizedInputs
                value={draft.contact.hours}
                onChange={(locale, value) =>
                  setContactLocalized("hours", locale, value)
                }
                thLabel={t.thLabel}
                enLabel={t.enLabel}
              />
            </Field>
          </CardContent>
        </Card>

        {/* External links */}
        <Card>
          <CardHeader>
            <CardTitle>{t.linksLabel}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {(["nacc", "itas"] as const).map((site) => (
              <div
                key={site}
                className="space-y-2 rounded-xl border border-border/70 p-3"
              >
                <Field label={site === "nacc" ? t.naccLabel : t.itasLabel}>
                  <LocalizedInputs
                    value={draft.externalLinks[site]}
                    onChange={(locale, value) =>
                      setExternalLocalized(site, locale, value)
                    }
                    thLabel={t.thLabel}
                    enLabel={t.enLabel}
                  />
                </Field>
                <Field label={t.urlLabel}>
                  <Input
                    type="url"
                    value={draft.externalLinks[site].url}
                    onChange={(event) => setExternalUrl(site, event.target.value)}
                    className={INPUT_CLASS}
                  />
                </Field>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Social + map */}
        <Card>
          <CardHeader>
            <CardTitle>{t.socialLabel}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {socialFields.map(({ key, label }) => (
              <Field key={key} label={label}>
                <Input
                  type="url"
                  value={draft.social[key].url}
                  onChange={(event) => setSocial(key, event.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
            ))}
            <Field label={`${t.mapLabel} — ${t.mapEmbedUrlLabel}`}>
              <Input
                type="url"
                value={draft.mapEmbedUrl}
                onChange={(event) => setField("mapEmbedUrl", event.target.value)}
                className={INPUT_CLASS}
              />
            </Field>
          </CardContent>
        </Card>
      </div>

      {/* Maintenance mode */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wrench className="size-4" aria-hidden />
            {t.maintenanceLabel}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-muted-foreground">
            {t.maintenanceHint}
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={maintenanceOn}
              onClick={() => void handleToggleMaintenance()}
              disabled={maintenanceSaving}
              className={cn(
                "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50",
                maintenanceOn ? "bg-destructive" : "bg-muted",
              )}
            >
              <span
                className={cn(
                  "inline-block size-4 rounded-full bg-white shadow-sm transition-transform",
                  maintenanceOn ? "translate-x-6" : "translate-x-1",
                )}
              />
            </button>
            <span className="text-sm font-medium text-foreground">
              {maintenanceOn ? t.maintenanceOn : t.maintenanceOff}
            </span>
          </div>
          {maintenanceResult && (
            <p
              role="status"
              className={cn(
                "mt-3 text-sm font-medium",
                maintenanceResult.kind === "saved"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-destructive",
              )}
            >
              {maintenanceResult.kind === "saved" ? (
                <CheckCircle2 className="mr-1.5 inline size-4" aria-hidden />
              ) : null}
              {maintenanceResult.message}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <Card className="mt-6">
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              size="lg"
              onClick={() => void handleSave()}
              disabled={saving}
              className="h-11 rounded-full bg-gold px-6 text-navy shadow-lg shadow-gold/20 hover:bg-gold/90"
            >
              <Save data-icon="inline-start" aria-hidden />
              {saving ? t.savingLabel : t.saveLabel}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={() => {
                setDraft(initialConfig);
                setResult(null);
              }}
              className="h-11 rounded-full text-muted-foreground"
            >
              <RotateCcw data-icon="inline-start" aria-hidden />
              {t.resetLabel}
            </Button>
          </div>

          {result && (
            <p
              role="status"
              className={cn(
                "mt-4 text-sm font-medium",
                result.kind === "saved"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-destructive",
              )}
            >
              {result.kind === "saved" ? (
                <CheckCircle2 className="mr-1.5 inline size-4" aria-hidden />
              ) : null}
              {result.message}
            </p>
          )}
        </CardContent>
      </Card>
    </>
  );
}
