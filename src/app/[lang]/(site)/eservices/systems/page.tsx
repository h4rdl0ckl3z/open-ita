import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  FileCheck2,
  ReceiptText,
  Store,
  UserRound,
} from "lucide-react";

import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDictionary, getLocale } from "@/i18n/request";
import { buildMetadata } from "@/lib/seo";
import { authUrl, navUrl } from "@/lib/nav-url";
import {
  ESERVICE_SYSTEMS,
  fetchEServiceSystemList,
  getSessionJwt,
  localize,
  eserviceSystemUrl,
  type EServiceSystem,
  type EServiceSystemListResult,
} from "@/lib/eservice-systems";

const SERVICE_ICONS = {
  tax: ReceiptText,
  permits: Building2,
  licenses: Store,
  certificates: FileCheck2,
} as const;

interface CatalogUi {
  eyebrow: string;
  title: string;
  subtitle: string;
  signInTitle: string;
  signInDesc: string;
  signInCta: string;
  online: string;
  offline: string;
  signedOut: string;
  items: string;
  view: string;
}

const TH: CatalogUi = {
  eyebrow: "บริการอิเล็กทรอนิกส์",
  title: "บริการผ่านระบบ e-Service",
  subtitle:
    "ข้อมูลคำขอของท่านจากระบบบริการอิเล็กทรอนิกส์ทั้ง 4 ระบบ (ข้อมูลล่าสุดจากฐานข้อมูล)",
  signInTitle: "กรุณาเข้าสู่ระบบ",
  signInDesc: "เข้าสู่ระบบเพื่อดูข้อมูลคำขอของท่านจากระบบบริการอิเล็กทรอนิกส์",
  signInCta: "เข้าสู่ระบบ",
  online: "พร้อมใช้งาน",
  offline: "ไม่พร้อมใช้งาน",
  signedOut: "ยังไม่ได้เข้าสู่ระบบ",
  items: "รายการ",
  view: "ดูรายการของฉัน",
};

const EN: CatalogUi = {
  eyebrow: "Electronic services",
  title: "e-Service Catalog",
  subtitle:
    "Your requests across the four electronic service systems (live data from the database)",
  signInTitle: "Sign in required",
  signInDesc: "Sign in to see your requests from the electronic service systems.",
  signInCta: "Sign in",
  online: "Online",
  offline: "Unavailable",
  signedOut: "Not signed in",
  items: "items",
  view: "View my requests",
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLocale();
  const ui = lang === "th" ? TH : EN;
  return buildMetadata({
    lang,
    path: "/eservices/systems",
    title: ui.title,
    description: ui.subtitle,
  });
}

export default async function EServiceSystemsCatalogPage() {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);
  const ui: CatalogUi = lang === "th" ? TH : EN;
  const jwt = await getSessionJwt();

  // Server-side calls to the four e-service systems, forwarding the session JWT.
  const results = jwt
    ? await Promise.all(ESERVICE_SYSTEMS.map((s) => fetchEServiceSystemList(s, jwt)))
    : ESERVICE_SYSTEMS.map(() => null);

  return (
    <>
      <PageHeader
        crumbs={[
          { label: dict.nav.home, href: navUrl("home", lang) },
          { label: dict.nav.eservices, href: navUrl("eservices", lang) },
          { label: ui.title },
        ]}
        eyebrow={ui.eyebrow}
        title={ui.title}
        subtitle={ui.subtitle}
      />

      <section className="bg-background">
        <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-14 sm:px-6 lg:py-16">
          {jwt === null && (
            <div className="flex flex-col gap-4 rounded-2xl border border-dashed p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="flex items-start gap-3">
                <UserRound className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                <div>
                  <p className="font-heading font-bold text-foreground">{ui.signInTitle}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{ui.signInDesc}</p>
                </div>
              </div>
              <Button asChild className="shrink-0 rounded-full">
                <Link href={authUrl(lang, "sign-in")}>{ui.signInCta}</Link>
              </Button>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {ESERVICE_SYSTEMS.map((service, i) => (
              <EServiceSystemCard
                key={service.slug}
                service={service}
                result={results[i]}
                signedIn={jwt !== null}
                lang={lang}
                ui={ui}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function EServiceSystemCard({
  service,
  result,
  signedIn,
  lang,
  ui,
}: {
  service: EServiceSystem;
  result: EServiceSystemListResult | null;
  signedIn: boolean;
  lang: string;
  ui: CatalogUi;
}) {
  const Icon = SERVICE_ICONS[service.slug];
  const online = signedIn && result?.ok === true;
  const count = online ? (result?.data?.length ?? 0) : null;

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="size-5" aria-hidden />
          </span>
          <CardTitle className="font-heading text-lg leading-tight">
            {localize(service.name, lang)}
          </CardTitle>
        </div>
        {!signedIn ? (
          <Badge variant="secondary" className="shrink-0">
            {ui.signedOut}
          </Badge>
        ) : online ? (
          <Badge
            variant="secondary"
            className="shrink-0 bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
          >
            {ui.online}
          </Badge>
        ) : (
          <Badge variant="destructive" className="shrink-0">
            {ui.offline}
          </Badge>
        )}
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        <p className="text-sm leading-relaxed text-muted-foreground">
          {localize(service.description, lang)}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4">
          <p className="text-sm text-muted-foreground">
            {count === null ? (
              <span>—</span>
            ) : (
              <span className="font-semibold text-foreground">{count}</span>
            )}{" "}
            {ui.items}
          </p>
          <Button asChild variant="outline" className="shrink-0 rounded-full">
            <Link href={eserviceSystemUrl(lang, service.slug)}>
              {ui.view}
              <ArrowRight data-icon="inline-end" aria-hidden />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
