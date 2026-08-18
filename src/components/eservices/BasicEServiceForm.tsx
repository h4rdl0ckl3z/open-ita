"use client";

/**
 * OpenITA — Dynamic application form for a basic e-service (แนวทางที่ 1).
 *
 * Renders the fields declared in the service's `formSchema` (text / textarea
 * / select / tel / email / date) plus the applicant contact block, submits
 * via `submitBasicEService` (server action — issues a tracking code) and
 * shows the tracking code on success so the applicant can follow progress at
 * /eservices/track.
 */
import { useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  CheckCircle2,
  Globe,
  Loader2,
  MessageCircle,
  Send,
  Unlink,
  XCircle,
} from "lucide-react";

import { submitBasicEService } from "@/app/actions/e-service-basic-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Dictionary } from "@/i18n/request";
import type { Locale } from "@/i18n/config";
import type { BasicEServiceRow } from "@/db/schema/e-service-basic";
import { getLocalizedText } from "@/lib/i18n-utils";
import { siteUrl } from "@/lib/nav-url";

export function BasicEServiceForm({
  service,
  dict,
  lang,
  lineIdentity,
  googleIdentity,
  oauthError,
  oauthEnabled,
}: {
  service: BasicEServiceRow;
  dict: Dictionary;
  lang: Locale;
  /** Verified LINE Login identity (from the signed oa_line_identity cookie). */
  lineIdentity: {
    userId: string;
    displayName: string;
    pictureUrl?: string | null;
  } | null;
  /** Verified Google Login identity (from the signed oa_google_identity cookie). */
  googleIdentity: {
    email: string;
    name: string;
    emailVerified: boolean;
  } | null;
  /** `line` | `google` when the OAuth callback failed (redirect query param). */
  oauthError: "line" | "google" | null;
  /** Which providers are configured (env) and should render buttons. */
  oauthEnabled: { line: boolean; google: boolean };
}) {
  const t = dict.eservices;
  const [values, setValues] = useState<Record<string, string>>({});
  const [applicantName, setApplicantName] = useState("");
  const [applicantPhone, setApplicantPhone] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const [lineConnected, setLineConnected] = useState(Boolean(lineIdentity));
  const [googleConnected, setGoogleConnected] = useState(Boolean(googleIdentity));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trackingCode, setTrackingCode] = useState<string | null>(null);

  // A verified Google identity locks the email field to the verified address.
  const effectiveEmail =
    googleConnected && googleIdentity ? googleIdentity.email : applicantEmail;
  const oauthReturn = `/${lang}/eservices/apply/${service.serviceCode}`;

  function setField(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit() {
    const missing = service.formSchema.find(
      (field) => field.required && !values[field.name]?.trim(),
    );
    if (missing) {
      setError(
        `กรุณากรอก: ${getLocalizedText(missing.label, lang)} (${missing.name})`,
      );
      return;
    }
    if (!applicantName.trim() || !applicantPhone.trim()) {
      setError(t.formRequired);
      return;
    }
    const email = effectiveEmail.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setError(t.formEmailInvalid);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const response = await submitBasicEService({
        serviceCode: service.serviceCode,
        formData: values,
        applicantName: applicantName.trim(),
        applicantPhone: applicantPhone.trim(),
        applicantEmail: email || undefined,
        lineUserId:
          lineConnected && lineIdentity ? lineIdentity.userId : undefined,
      });
      if (response.ok) {
        setTrackingCode(response.trackingCode);
      } else {
        setError(response.error);
      }
    } catch {
      setError(t.formError);
    } finally {
      setSaving(false);
    }
  }

  if (trackingCode) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-8 text-center">
        <CheckCircle2 className="mx-auto size-10 text-emerald-600 dark:text-emerald-400" aria-hidden />
        <h2 className="mt-4 font-heading text-xl font-bold text-foreground">
          {t.formSuccessTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {t.formSuccessBody}
        </p>
        <p className="mx-auto mt-5 w-fit rounded-xl border border-border bg-card px-6 py-3 font-mono text-lg font-bold tracking-wider text-primary">
          {trackingCode}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="rounded-full">
            <Link href={siteUrl("/eservices/track", lang)}>
              <BadgeCheck data-icon="inline-start" aria-hidden />
              {t.formSuccessTrack}
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        {service.formSchema.map((field) => (
          <label
            key={field.name}
            className={field.type === "textarea" ? "sm:col-span-2" : "block"}
          >
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {getLocalizedText(field.label, lang)}
              {field.required ? " *" : ""}
            </span>
            {field.type === "textarea" ? (
              <Textarea
                rows={3}
                value={values[field.name] ?? ""}
                onChange={(event) => setField(field.name, event.target.value)}
              />
            ) : field.type === "select" ? (
              <Select
                value={values[field.name] ?? ""}
                onValueChange={(value) => setField(field.name, value ?? "")}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="—" />
                </SelectTrigger>
                <SelectContent>
                  {(field.options ?? []).map((option, index) => (
                    <SelectItem
                      key={index}
                      value={getLocalizedText(option, lang)}
                    >
                      {getLocalizedText(option, lang)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                type={field.type}
                value={values[field.name] ?? ""}
                onChange={(event) => setField(field.name, event.target.value)}
              />
            )}
          </label>
        ))}
      </div>

      <fieldset className="space-y-5 rounded-2xl border border-border bg-background p-5">
        <legend className="px-1 font-heading text-sm font-bold text-foreground">
          {t.formApplicant}
        </legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.formApplicantName} *
            </span>
            <Input
              value={applicantName}
              onChange={(event) => setApplicantName(event.target.value)}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.formApplicantPhone} *
            </span>
            <Input
              type="tel"
              value={applicantPhone}
              onChange={(event) => setApplicantPhone(event.target.value)}
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground">
              {t.formApplicantEmail}
              {googleConnected && googleIdentity && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                  <BadgeCheck className="size-3" aria-hidden />
                  {t.formEmailVerified}
                </span>
              )}
            </span>
            <Input
              type="email"
              value={effectiveEmail}
              readOnly={googleConnected && googleIdentity ? true : false}
              onChange={(event) => setApplicantEmail(event.target.value)}
            />
          </label>

          {/* Sign-in with Google / LINE Login — verified identity instead of
              typing a LINE user id manually. */}
          <div className="space-y-2 sm:col-span-2">
            <span className="block text-xs font-medium text-muted-foreground">
              {t.formOauthHint}
            </span>
            {oauthError && (
              <p role="alert" className="text-xs font-medium text-destructive">
                {t.formOauthError}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {oauthEnabled.google &&
                (googleConnected && googleIdentity ? (
                  <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm">
                    <Globe className="size-4 text-primary" aria-hidden />
                    <span className="min-w-0">
                      <span className="font-medium text-foreground">
                        {t.formGoogleConnected}
                      </span>{" "}
                      <span className="text-muted-foreground">
                        {googleIdentity.name} ({googleIdentity.email})
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setGoogleConnected(false)}
                      className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-destructive"
                    >
                      <Unlink className="size-3" aria-hidden />
                      {t.formOauthDisconnect}
                    </button>
                  </span>
                ) : (
                  <Button asChild variant="outline" size="sm">
                    <Link
                      href={`/api/auth/google?return=${encodeURIComponent(oauthReturn)}`}
                    >
                      <Globe data-icon="inline-start" aria-hidden />
                      {t.formGoogleConnect}
                    </Link>
                  </Button>
                ))}

              {oauthEnabled.line &&
                (lineConnected && lineIdentity ? (
                  <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm">
                    <MessageCircle className="size-4 text-[#06c755]" aria-hidden />
                    <span className="min-w-0">
                      <span className="font-medium text-foreground">
                        {t.formLineConnected}
                      </span>{" "}
                      <span className="text-muted-foreground">
                        {lineIdentity.displayName}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setLineConnected(false)}
                      className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-destructive"
                    >
                      <Unlink className="size-3" aria-hidden />
                      {t.formOauthDisconnect}
                    </button>
                  </span>
                ) : (
                  <Button asChild variant="outline" size="sm">
                    <Link
                      href={`/api/auth/line?return=${encodeURIComponent(oauthReturn)}`}
                    >
                      <MessageCircle data-icon="inline-start" aria-hidden />
                      {t.formLineConnect}
                    </Link>
                  </Button>
                ))}
            </div>
          </div>
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">{t.requiredHint}</p>
        {error && (
          <span
            role="alert"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-destructive"
          >
            <XCircle className="size-4" aria-hidden />
            {error}
          </span>
        )}
        <Button
          onClick={handleSubmit}
          disabled={saving}
          size="lg"
          className="rounded-full"
        >
          {saving ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : (
            <Send data-icon="inline-start" aria-hidden />
          )}
          {saving ? t.formSubmitting : t.formSubmit}
        </Button>
      </div>
    </div>
  );
}
