"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";

import { trackEServiceUse, type EServiceTrackKind } from "@/lib/eservice-track";

/**
 * Client-side anchor for the e-service's real links (the "เข้าสู่ระบบ"
 * access button and the manual button — the two ITA O28 links). Renders a
 * plain `<a target="_blank" rel="noopener noreferrer">` that first pings the
 * usage counter (`POST /api/eservices/<slug>/track`) so the admin report
 * (`/admin/eservices/statistics`) can show **e-service usage statistics
 * separate from website visit stats** (ITA §3.4).
 *
 * Works with `Button asChild` (the anchor forwards `className`), so the
 * card and detail page keep their exact button styling.
 */
type Props = {
  slug: string;
  /** Which O28 link was pressed — `service` (เข้าสู่ระบบ) or `manual` (คู่มือ). */
  kind: EServiceTrackKind;
  children: ReactNode;
} & AnchorHTMLAttributes<HTMLAnchorElement>;

export function EServiceAccessLink({
  slug,
  kind,
  children,
  className,
  onClick,
  ...rest
}: Props) {
  return (
    <a
      {...rest}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={(event) => {
        onClick?.(event);
        trackEServiceUse(slug, kind);
      }}
    >
      {children}
    </a>
  );
}
