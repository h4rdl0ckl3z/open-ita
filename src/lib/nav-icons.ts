import {
  BookOpen,
  Building,
  FileText,
  Home,
  Info,
  Landmark,
  MapPin,
  Megaphone,
  MonitorSmartphone,
  Newspaper,
  Phone,
  Scale,
  Search,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";

/**
 * Lucide icon registry for `sys_navigation.icon` — the DB stores a plain
 * icon key string (set from the admin nav editor) and the client maps it
 * back to a component here. Used by the bottom nav (and available to the
 * mobile sheet / header dropdown for future icon rendering).
 */
export const NAV_ICONS: Record<string, LucideIcon> = {
  home: Home,
  eservices: MonitorSmartphone,
  landmark: Landmark,
  news: Newspaper,
  scale: Scale,
  phone: Phone,
  megaphone: Megaphone,
  building: Building,
  book: BookOpen,
  users: Users,
  "file-text": FileText,
  info: Info,
  "map-pin": MapPin,
  settings: Settings,
  search: Search,
};

/** Icon keys shown in the admin nav editor's icon select (curated set). */
export const NAV_ICON_KEYS = Object.keys(NAV_ICONS);

/** Resolve a stored icon key, falling back when the name is unknown. */
export function resolveNavIcon(
  name: string | undefined,
  fallback: LucideIcon,
): LucideIcon {
  if (!name) return fallback;
  return NAV_ICONS[name] ?? fallback;
}
