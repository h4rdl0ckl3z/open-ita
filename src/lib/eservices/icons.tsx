/**
 * OpenITA — e-Services icon helpers.
 *
 * Resolves a lucide icon for an e-Service from its persisted `icon` key
 * (`e_services.icon`, e-services.md §2 — e.g. "receipt", "building") with a
 * slug-based fallback, and renders it. Grouped with the other e-service lib
 * helpers (categories, citizen manual).
 */
import { createElement } from "react";
import {
  BookOpen,
  Briefcase,
  Building2,
  CreditCard,
  FileBadge,
  HeartHandshake,
  Megaphone,
  MessageSquareWarning,
  Radar,
  Receipt,
  Search,
  Trash2,
  Users,
  type LucideIcon,
} from "lucide-react";

/**
 * Icon per e-Service `icon` key (the `e_services.icon` column, e-services.md
 * §2 — e.g. "receipt", "building"). Keys mirror the lucide icon names used
 * in the seed/mock dataset; unknown keys fall through to the slug map.
 */
const ESERVICE_ICON_BY_KEY: Record<string, LucideIcon> = {
  receipt: Receipt,
  trash: Trash2,
  heart: HeartHandshake,
  megaphone: Megaphone,
  briefcase: Briefcase,
  building: Building2,
  search: Search,
  "credit-card": CreditCard,
  book: BookOpen,
};

/**
 * Icon per e-Service slug for icon-tile grids (homepage quick access). The
 * fallback (`BookOpen`) keeps unknown/added services rendering correctly.
 */
const ESERVICE_ICON_BY_SLUG: Record<string, LucideIcon> = {
  "tax-payment": Receipt,
  "waste-fee": Trash2,
  "welfare-registration": Users,
  "requests-complaints": MessageSquareWarning,
  "business-license": FileBadge,
  "building-permit": Building2,
  "track-application": Radar,
  "online-payment": CreditCard,
  "service-manuals": BookOpen,
};

/**
 * Lucide icon for an e-Service — prefers the persisted `icon` key
 * (`e_services.icon`), falls back to the slug map, then a generic book icon.
 */
export function getEServiceIcon(
  icon?: string | null,
  slug?: string,
): LucideIcon {
  if (icon && ESERVICE_ICON_BY_KEY[icon]) return ESERVICE_ICON_BY_KEY[icon];
  if (slug && ESERVICE_ICON_BY_SLUG[slug]) return ESERVICE_ICON_BY_SLUG[slug];
  return BookOpen;
}

/**
 * Renders an e-Service's lucide icon (from the `icon` key or slug) — a
 * module-level component so the dynamic lookup is not re-created during
 * render (react-hooks/static-components).
 */
export function EServiceIcon({
  icon,
  slug,
  className,
}: {
  icon?: string | null;
  slug?: string;
  className?: string;
}) {
  // createElement (not JSX) keeps the dynamic lookup off the render body,
  // so the icon resolution never counts as a component re-created during
  // render (react-hooks/static-components).
  return createElement(getEServiceIcon(icon, slug), {
    className,
    "aria-hidden": true,
  });
}
