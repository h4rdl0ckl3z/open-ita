"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Locale } from "@/i18n/config";

// ---------------------------------------------------------------------------
// Types (mirrors ServiceHealth from lib/eservice-health.ts)
// ---------------------------------------------------------------------------

type ServiceHealthStatus = "healthy" | "degraded" | "down" | "unknown";

interface ServiceHealth {
  slug: string;
  name: string;
  status: ServiceHealthStatus;
  lastCheck: string | null;
  responseTimeMs: number | null;
  consecutiveFailures: number;
  error?: string;
}

interface HealthResponse {
  services: ServiceHealth[];
  checkedAt: string;
}

// ---------------------------------------------------------------------------
// Service metadata (icons, default labels)
// ---------------------------------------------------------------------------

const SERVICE_META: Record<
  string,
  { icon: string; port: number; envVar: string }
> = {
  tax: { icon: "💰", port: 4001, envVar: "TAX_SERVICE_URL" },
  permits: { icon: "🏗️", port: 4002, envVar: "BUILDING_SERVICE_URL" },
  licenses: { icon: "📋", port: 4003, envVar: "LICENSING_SERVICE_URL" },
  certificates: { icon: "📜", port: 4004, envVar: "CERTIFICATE_SERVICE_URL" },
  chat: { icon: "💬", port: 4005, envVar: "CHAT_SERVICE_URL" },
};

const STATUS_CONFIG: Record<
  ServiceHealthStatus,
  {
    color: string;
    bg: string;
    badge: "default" | "secondary" | "destructive" | "outline";
    label: { th: string; en: string };
  }
> = {
  healthy: {
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500",
    badge: "default",
    label: { th: "ทำงานปกติ", en: "Healthy" },
  },
  degraded: {
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500",
    badge: "secondary",
    label: { th: "ทำงานบางส่วน", en: "Degraded" },
  },
  down: {
    color: "text-red-600 dark:text-red-400",
    bg: "bg-red-500",
    badge: "destructive",
    label: { th: "ไม่ทำงาน", en: "Down" },
  },
  unknown: {
    color: "text-muted-foreground",
    bg: "bg-gray-400",
    badge: "outline",
    label: { th: "ไม่ทราบ", en: "Unknown" },
  },
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatMs(ms: number | null): string {
  if (ms === null) return "—";
  if (ms < 1) return "<1 ms";
  if (ms < 1000) return `${ms} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

function formatRelativeTime(iso: string | null, lang: Locale): string {
  if (!iso) return "—";
  const diff = Date.now() - new Date(iso).getTime();
  const secs = Math.floor(diff / 1000);
  if (secs < 5) return lang === "th" ? "เมื่อสักครู่" : "just now";
  if (secs < 60) return lang === "th" ? `${secs} วินาทีที่แล้ว` : `${secs}s ago`;
  const mins = Math.floor(secs / 60);
  if (mins < 60) return lang === "th" ? `${mins} นาทีที่แล้ว` : `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)
    return lang === "th" ? `${hrs} ชม. ที่แล้ว` : `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return lang === "th" ? `${days} วันที่แล้ว` : `${days}d ago`;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface HealthDashboardProps {
  lang: Locale;
}

export function HealthDashboard({ lang }: HealthDashboardProps) {
  const [services, setServices] = useState<ServiceHealth[]>([]);
  const [checkedAt, setCheckedAt] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [polling, setPolling] = useState(true);

  const fetchHealth = useCallback(async (refresh: boolean) => {
    try {
      const url = refresh
        ? "/api/eservice-health?refresh=true"
        : "/api/eservice-health";
      const res = await fetch(url);
      const data: HealthResponse = await res.json();
      setServices(data.services ?? []);
      setCheckedAt(data.checkedAt);
    } catch {
      // keep last known state
    }
    setLoading(false);
  }, []);

  // Initial load + polling
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard data-fetching pattern
    fetchHealth(true);
    if (!polling) return;
    const id = setInterval(() => fetchHealth(true), 15_000);
    return () => clearInterval(id);
  }, [fetchHealth, polling]);

  const healthy = services.filter((s) => s.status === "healthy").length;
  const total = services.length;

  return (
    <div className="space-y-6">
      {/* Summary strip */}
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Activity className="size-5" aria-hidden />
          </span>
          <div>
            <p className="font-heading text-2xl font-bold tabular-nums text-foreground">
              {healthy}/{total}
            </p>
            <p className="text-xs text-muted-foreground">
              {lang === "th" ? "บริการที่ทำงานปกติ" : "Services online"}
            </p>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-3">
          {checkedAt && (
            <span className="text-xs text-muted-foreground">
              {lang === "th" ? "ตรวจสอบล่าสุด" : "Last checked"}{" "}
              {formatRelativeTime(checkedAt, lang)}
            </span>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPolling((p) => !p)}
            className="gap-1.5"
          >
            <span
              className={`size-1.5 rounded-full ${polling ? "bg-emerald-500 animate-pulse" : "bg-gray-400"}`}
            />
            {polling
              ? lang === "th"
                ? "กำลังตรวจ"
                : "Live"
              : lang === "th"
                ? "หยุดชั่วคราว"
                : "Paused"}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            onClick={() => {
              setLoading(true);
              fetchHealth(true);
            }}
          >
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* Service cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((svc) => {
          const { icon, port } = SERVICE_META[svc.slug] ?? { icon: "⚙️", port: 0 };
          const cfg = STATUS_CONFIG[svc.status];

          return (
            <div
              key={svc.slug}
              className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/30"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl" aria-hidden>
                    {icon}
                  </span>
                  <div>
                    <h3 className="font-heading text-sm font-bold text-foreground">
                      {svc.name}
                    </h3>
                    <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                      :{port}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`size-2.5 shrink-0 rounded-full ${cfg.bg} ${svc.status === "healthy" ? "animate-pulse" : ""}`}
                    title={cfg.label[lang]}
                  />
                  <Badge variant={cfg.badge} className="text-xs">
                    {cfg.label[lang]}
                  </Badge>
                </div>
              </div>

              {/* Metrics */}
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    <Clock className="size-3" aria-hidden />
                    {lang === "th" ? "เวลาตอบสนอง" : "Response time"}
                  </dt>
                  <dd className="mt-0.5 font-mono text-sm tabular-nums text-foreground">
                    {formatMs(svc.responseTimeMs)}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    <Activity className="size-3" aria-hidden />
                    {lang === "th" ? "ตรวจสอบล่าสุด" : "Last check"}
                  </dt>
                  <dd className="mt-0.5 text-sm text-foreground">
                    {formatRelativeTime(svc.lastCheck, lang)}
                  </dd>
                </div>
              </dl>

              {/* Error info */}
              {svc.error && (
                <div className="mt-3 flex items-start gap-2 rounded-lg bg-destructive/5 px-3 py-2">
                  {svc.status === "down" ? (
                    <XCircle className="mt-0.5 size-3.5 shrink-0 text-red-500" />
                  ) : (
                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-amber-500" />
                  )}
                  <span className="text-xs leading-relaxed text-muted-foreground">
                    {svc.error}
                  </span>
                </div>
              )}

              {/* Failure count */}
              {svc.consecutiveFailures > 0 && (
                <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <AlertTriangle className="size-3" aria-hidden />
                  {lang === "th"
                    ? `ล้มเหลว ${svc.consecutiveFailures} ครั้งติดต่อกัน`
                    : `${svc.consecutiveFailures} consecutive failure(s)`}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Gateway info */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="size-4 text-muted-foreground" aria-hidden />
          <h3 className="font-heading text-sm font-bold text-foreground">
            {lang === "th" ? "ข้อมูล API Gateway" : "API Gateway"}
          </h3>
          <Badge variant="outline" className="text-xs">
            :8080
          </Badge>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {lang === "th"
            ? "API Gateway ทำหน้าที่ reverse proxy รวม OpenAPI ของระบบบริการทั้ง 5 ตัวที่อยู่ในตัว portal พร้อม Scalar UI ที่ /openapi"
            : "The API Gateway reverse-proxies all 5 built-in e-service APIs behind a unified OpenAPI spec with Scalar UI at /openapi"}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {Object.entries(SERVICE_META).map(([slug]) => (
            <span
              key={slug}
              className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground"
            >
              /api/v1/{slug === "permits" ? "permits" : slug === "licenses" ? "licenses" : slug === "certificates" ? "certificates" : slug === "chat" ? "chat" : "tax"}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
