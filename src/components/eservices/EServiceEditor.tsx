"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Link2,
  ListPlus,
  Plus,
  Save,
  Trash2,
  XCircle,
} from "lucide-react";

import { saveEService } from "@/app/actions/eservices";
import { InternalUrlPicker } from "@/components/admin/InternalUrlPicker";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import type { InternalUrlOption } from "@/lib/data-service";
import { buildCitizenManual } from "@/lib/eservices";
import type {
  CitizenManualDetail,
  EService,
  EServiceCategory,
  EServiceStatus,
  LocalizedText,
} from "@/types/open-ita";

const CATEGORY_KEYS: EServiceCategory[] = ["citizen", "business", "tracking"];
const STATUS_KEYS: EServiceStatus[] = ["online", "inperson", "hybrid"];
const ICON_KEYS = [
  "receipt",
  "trash",
  "heart",
  "megaphone",
  "briefcase",
  "building",
  "search",
  "credit-card",
  "book",
] as const;

/** A localized pair editor row (th + en inputs for one concept). */
function LocalizedField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: LocalizedText;
  onChange: (next: LocalizedText) => void;
  placeholder?: string;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-muted-foreground">
          {label} (ไทย)
        </span>
        <Input
          value={value.th}
          onChange={(event) =>
            onChange({ ...value, th: event.target.value })
          }
          placeholder={placeholder}
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-muted-foreground">
          {label} (English)
        </span>
        <Input
          value={value.en}
          onChange={(event) =>
            onChange({ ...value, en: event.target.value })
          }
          placeholder={placeholder}
        />
      </label>
    </div>
  );
}

/** A bilingual list editor — one localized pair per row, add/remove. */
function LocalizedListEditor({
  label,
  addLabel,
  values,
  onChange,
}: {
  label: string;
  addLabel: string;
  values: LocalizedText[];
  onChange: (next: LocalizedText[]) => void;
}) {
  return (
    <div>
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
        {label}
      </span>
      <div className="space-y-2">
        {values.map((value, index) => (
          <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <Input
              value={value.th}
              placeholder="ไทย"
              onChange={(event) => {
                const next = [...values];
                next[index] = { ...value, th: event.target.value };
                onChange(next);
              }}
            />
            <Input
              value={value.en}
              placeholder="English"
              onChange={(event) => {
                const next = [...values];
                next[index] = { ...value, en: event.target.value };
                onChange(next);
              }}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={addLabel}
              onClick={() => onChange(values.filter((_, i) => i !== index))}
            >
              <Trash2 aria-hidden />
            </Button>
          </div>
        ))}
      </div>
      <Button
        type="button"
        variant="outline"
        size="xs"
        className="mt-2"
        onClick={() => onChange([...values, { th: "", en: "" }])}
      >
        <Plus aria-hidden />
        {addLabel}
      </Button>
    </div>
  );
}

/** A step row (title + desc, bilingual each) in the "how to apply" list. */
function StepRow({
  value,
  index,
  t,
  onChange,
  onRemove,
}: {
  value: EService["steps"][number];
  index: number;
  t: Dictionary["admin"]["eserviceEditor"];
  onChange: (next: EService["steps"][number]) => void;
  onRemove: () => void;
}) {
  return (
    <fieldset className="space-y-3 rounded-xl border border-border bg-background p-4">
      <div className="flex items-center justify-between">
        <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-xs font-medium text-primary">
          #{index + 1}
        </span>
        <Button type="button" variant="ghost" size="xs" onClick={onRemove}>
          <Trash2 aria-hidden />
          {t.addStep}
        </Button>
      </div>
      <LocalizedField
        label={t.stepTitleLabel}
        value={value.title}
        onChange={(title) => onChange({ ...value, title })}
      />
      <div>
        <span className="mb-1 block text-xs font-medium text-muted-foreground">
          {t.stepDescLabel}
        </span>
        <div className="grid gap-3 sm:grid-cols-2">
          <Textarea
            rows={2}
            value={value.desc.th}
            placeholder="ไทย"
            onChange={(event) =>
              onChange({ ...value, desc: { ...value.desc, th: event.target.value } })
            }
          />
          <Textarea
            rows={2}
            value={value.desc.en}
            placeholder="English"
            onChange={(event) =>
              onChange({ ...value, desc: { ...value.desc, en: event.target.value } })
            }
          />
        </div>
      </div>
    </fieldset>
  );
}

/**
 * Admin editor for one e-service (`refactorCode/e-services.md` §2). Edits
 * every `e_services` column: identity (slug/code/category/status/sortOrder),
 * the ITA O28 links (required serviceUrl + manualUrl), the icon key, the
 * `isActive` toggle (hide-without-deleting) and the bilingual bodies + list
 * fields. Saving calls `saveEService` (admin-guarded upsert by slug).
 */
export function EServiceEditor({
  dict,
  lang,
  initialService,
  initialSlug,
  internalUrlOptions,
}: {
  dict: Dictionary;
  lang: Locale;
  initialService: EService | null;
  initialSlug: string;
  /** Searchable internal-URL choices (fixed routes + site pages). */
  internalUrlOptions: InternalUrlOption[];
}) {
  const t = dict.admin.eserviceEditor;
  const router = useRouter();
  const isNew = !initialService;

  const [slug, setSlug] = useState(initialSlug);
  const [code, setCode] = useState(initialService?.code ?? "");
  const [icon, setIcon] = useState(initialService?.icon ?? "");
  const [category, setCategory] = useState<EServiceCategory>(
    initialService?.category ?? "citizen",
  );
  const [status, setStatus] = useState<EServiceStatus>(
    initialService?.status ?? "online",
  );
  const [sortOrder, setSortOrder] = useState(
    String(initialService?.sortOrder ?? 0),
  );
  const [serviceUrl, setServiceUrl] = useState(
    initialService?.serviceUrl ?? "",
  );
  const [manualUrl, setManualUrl] = useState(initialService?.manualUrl ?? "");
  const [title, setTitle] = useState<LocalizedText>(
    initialService?.title ?? { th: "", en: "" },
  );
  const [shortDesc, setShortDesc] = useState<LocalizedText>(
    initialService?.shortDesc ?? { th: "", en: "" },
  );
  const [description, setDescription] = useState<LocalizedText>(
    initialService?.description ?? { th: "", en: "" },
  );
  const [audience, setAudience] = useState<LocalizedText>(
    initialService?.audience ?? { th: "", en: "" },
  );
  const [fees, setFees] = useState<LocalizedText>(
    initialService?.fees ?? { th: "", en: "" },
  );
  const [processingTime, setProcessingTime] = useState<LocalizedText>(
    initialService?.processingTime ?? { th: "", en: "" },
  );
  const [prerequisites, setPrerequisites] = useState<LocalizedText[]>(
    initialService?.prerequisites ?? [],
  );
  const [steps, setSteps] = useState<EService["steps"]>(
    initialService?.steps ?? [],
  );
  const [documents, setDocuments] = useState<LocalizedText[]>(
    initialService?.documents ?? [],
  );
  // Structured 6-element citizen manual (ITA O28). Pre-filled from the flat
  // fields when the service has none yet, so the editor always shows a
  // complete manual; the server normalizes any remaining blanks on save.
  const [manualDetail, setManualDetail] = useState<CitizenManualDetail>(
    initialService?.manualDetail ??
      buildCitizenManual({
        title: initialService?.title ?? { th: "", en: "" },
        steps: initialService?.steps ?? [],
        processingTime: initialService?.processingTime ?? { th: "", en: "" },
        fees: initialService?.fees ?? { th: "", en: "" },
        documents: initialService?.documents ?? [],
        status: initialService?.status ?? "online",
        audience: initialService?.audience ?? { th: "", en: "" },
      }),
  );
  const [thaId, setThaId] = useState(initialService?.thaId ?? true);
  const [isActive, setIsActive] = useState(initialService?.isActive ?? true);

  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<{
    kind: "saved" | "error";
    message: string;
  } | null>(null);

  async function handleSave() {
    if (!serviceUrl.trim()) {
      setResult({ kind: "error", message: t.saveErrorLabel });
      return;
    }
    setSaving(true);
    setResult(null);
    try {
      const response = await saveEService({
        slug,
        code,
        icon,
        serviceUrl,
        manualUrl,
        isActive,
        sortOrder: Number(sortOrder) || 0,
        title,
        shortDesc,
        description,
        category,
        status,
        audience,
        fees,
        processingTime,
        prerequisites,
        steps,
        documents,
        thaId,
        manualDetail,
      });
      if (response.ok) {
        setResult({ kind: "saved", message: t.savedLabel });
        router.replace(`/${lang}/admin/eservices/${response.slug}`);
        router.refresh();
      } else {
        setResult({ kind: "error", message: response.error });
      }
    } catch {
      setResult({ kind: "error", message: t.saveErrorLabel });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-8 space-y-8">
      {/* Identity */}
      <section className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.slugLabel}
            </span>
            <Input
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              placeholder="tax-payment"
              className="font-mono"
              aria-describedby="eservice-slug-hint"
              disabled={!isNew}
            />
            {isNew && (
              <span
                id="eservice-slug-hint"
                className="mt-1 block text-xs text-muted-foreground"
              >
                {t.slugHint}
              </span>
            )}
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.codeLabel}
            </span>
            <Input
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder={t.codePlaceholder}
              className="font-mono"
            />
          </label>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.categoryLabel}
            </span>
            <Select
              value={category}
              onValueChange={(value) => setCategory(value as EServiceCategory)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORY_KEYS.map((key) => (
                  <SelectItem key={key} value={key}>
                    {t.categories[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.statusLabel}
            </span>
            <Select
              value={status}
              onValueChange={(value) => setStatus(value as EServiceStatus)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_KEYS.map((key) => (
                  <SelectItem key={key} value={key}>
                    {t.statuses[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              {t.sortOrderLabel}
            </span>
            <Input
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              inputMode="numeric"
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">
            {t.iconLabel}
          </span>
          <Select
            value={icon || undefined}
            onValueChange={(value) => setIcon(value ?? "")}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t.iconHint} />
            </SelectTrigger>
            <SelectContent>
              {ICON_KEYS.map((key) => (
                <SelectItem key={key} value={key}>
                  {t.icons[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>

        <div className="flex flex-wrap items-center gap-6">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
            <Checkbox
              checked={isActive}
              onCheckedChange={(checked) => setIsActive(Boolean(checked))}
            />
            {isActive ? t.activeLabel : t.inactiveLabel}
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
            <Checkbox
              checked={thaId}
              onCheckedChange={(checked) => setThaId(Boolean(checked))}
            />
            {t.thaIdLabel}
          </label>
        </div>
      </section>

      {/* Links (ITA O28) */}
      <section className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-foreground">
          <Link2 className="size-4 text-primary" aria-hidden />
          {t.linksLabel}
        </h2>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">
            {t.serviceUrlLabel} *
          </span>
          <InternalUrlPicker
            id="esvc-service-url"
            value={serviceUrl}
            onChange={setServiceUrl}
            options={internalUrlOptions}
            placeholder={t.serviceUrlPlaceholder}
            groupLabels={{
              routes: t.urlGroupRoutes,
              pages: t.urlGroupPages,
              dynamic: t.urlGroupDynamic,
            }}
            emptyLabel={t.urlEmpty}
            openLabel={t.openLabel}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">
            {t.manualUrlLabel}
          </span>
          <InternalUrlPicker
            id="esvc-manual-url"
            value={manualUrl}
            onChange={setManualUrl}
            options={internalUrlOptions}
            placeholder={t.serviceUrlPlaceholder}
            groupLabels={{
              routes: t.urlGroupRoutes,
              pages: t.urlGroupPages,
              dynamic: t.urlGroupDynamic,
            }}
            emptyLabel={t.urlEmpty}
            openLabel={t.openLabel}
          />
        </label>
      </section>

      {/* Bilingual bodies */}
      <section className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <LocalizedField
          label={t.titleLabel}
          value={title}
          onChange={setTitle}
        />
        <LocalizedField
          label={t.shortDescLabel}
          value={shortDesc}
          onChange={setShortDesc}
        />
        <div>
          <span className="mb-1 block text-xs font-medium text-muted-foreground">
            {t.descriptionLabel}
          </span>
          <div className="grid gap-3 sm:grid-cols-2">
            <Textarea
              rows={4}
              value={description.th}
              placeholder="ไทย"
              onChange={(event) =>
                setDescription({ ...description, th: event.target.value })
              }
            />
            <Textarea
              rows={4}
              value={description.en}
              placeholder="English"
              onChange={(event) =>
                setDescription({ ...description, en: event.target.value })
              }
            />
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <div className="grid gap-3 sm:col-span-3 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <LocalizedField
                label={t.audienceLabel}
                value={audience}
                onChange={setAudience}
              />
            </div>
            <div className="sm:col-span-1">
              <LocalizedField
                label={t.feesLabel}
                value={fees}
                onChange={setFees}
              />
            </div>
            <div className="sm:col-span-1">
              <LocalizedField
                label={t.processingTimeLabel}
                value={processingTime}
                onChange={setProcessingTime}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Lists */}
      <section className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <LocalizedListEditor
          label={t.prerequisitesLabel}
          addLabel={t.addPrerequisite}
          values={prerequisites}
          onChange={setPrerequisites}
        />
        <LocalizedListEditor
          label={t.documentsLabel}
          addLabel={t.addDocument}
          values={documents}
          onChange={setDocuments}
        />
        <div>
          <span className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <ListPlus className="size-3.5" aria-hidden />
            {t.stepsLabel}
          </span>
          <div className="space-y-3">
            {steps.map((step, index) => (
              <StepRow
                key={index}
                value={step}
                index={index}
                t={t}
                onChange={(next) =>
                  setSteps((current) =>
                    current.map((s, i) => (i === index ? next : s)),
                  )
                }
                onRemove={() =>
                  setSteps((current) => current.filter((_, i) => i !== index))
                }
              />
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            size="xs"
            className="mt-2"
            onClick={() =>
              setSteps((current) => [
                ...current,
                { title: { th: "", en: "" }, desc: { th: "", en: "" } },
              ])
            }
          >
            <Plus aria-hidden />
            {t.addStep}
          </Button>
        </div>
      </section>

      {/* Citizen manual (ITA O28) — the structured 6-element manual */}
      <section className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div>
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-foreground">
            <BookOpen className="size-4 text-primary" aria-hidden />
            {t.manualDetailLabel}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {t.manualDetailHint}
          </p>
        </div>
        <LocalizedField
          label={t.manualServiceNameLabel}
          value={manualDetail.serviceName}
          onChange={(serviceName) =>
            setManualDetail((current) => ({ ...current, serviceName }))
          }
        />
        <LocalizedListEditor
          label={t.manualProcessStepsLabel}
          addLabel={t.addManualStep}
          values={manualDetail.processSteps}
          onChange={(processSteps) =>
            setManualDetail((current) => ({ ...current, processSteps }))
          }
        />
        <LocalizedField
          label={t.manualDurationLabel}
          value={manualDetail.duration}
          onChange={(duration) =>
            setManualDetail((current) => ({ ...current, duration }))
          }
        />
        <LocalizedListEditor
          label={t.manualChannelsLabel}
          addLabel={t.addManualChannel}
          values={manualDetail.channels}
          onChange={(channels) =>
            setManualDetail((current) => ({ ...current, channels }))
          }
        />
        <LocalizedField
          label={t.manualFeeInfoLabel}
          value={manualDetail.feeInfo}
          onChange={(feeInfo) =>
            setManualDetail((current) => ({ ...current, feeInfo }))
          }
        />
        <LocalizedListEditor
          label={t.manualRequiredDocumentsLabel}
          addLabel={t.addManualDocument}
          values={manualDetail.requiredDocuments}
          onChange={(requiredDocuments) =>
            setManualDetail((current) => ({ ...current, requiredDocuments }))
          }
        />
        <p className="text-xs text-muted-foreground">{t.manualSyncHint}</p>
      </section>

      {/* Save */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div aria-live="polite" className="min-h-6 text-sm">
          {result?.kind === "saved" && (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-4" aria-hidden />
              {result.message}
            </span>
          )}
          {result?.kind === "error" && (
            <span className="inline-flex items-center gap-1.5 font-medium text-destructive">
              <XCircle className="size-4" aria-hidden />
              {result.message}
            </span>
          )}
        </div>
        <Button onClick={handleSave} disabled={saving}>
          <Save data-icon="inline-start" aria-hidden />
          {saving ? t.savingLabel : t.saveLabel}
        </Button>
      </div>
    </div>
  );
}
