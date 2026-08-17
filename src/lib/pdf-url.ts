/**
 * Shared URL helper for the in-browser PDF viewer (`docs/TOOLS.md`).
 *
 * Pure function so both server components (`/ita/[code]`) and client
 * components (`PdfEmbed`) can decide whether a disclosure URL can be framed.
 * Only **local / same-origin** paths are embedded — the browser refuses to
 * frame most third-party hosts anyway, and those keep working through the
 * open/download links in the viewer toolbar.
 */
export function isEmbeddablePdf(url: string | null | undefined): boolean {
  if (!url) return false;
  // Relative app paths (e.g. /downloads/o1-structure.pdf) are always local.
  return url.startsWith("/");
}
