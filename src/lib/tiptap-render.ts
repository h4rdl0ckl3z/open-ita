import { generateHTML } from "@tiptap/html";
import StarterKit from "@tiptap/starter-kit";

import type { RichTextJson } from "@/types/open-ita";

/** The extension set used both by the editor (see ItaContentEditor) and here. */
export const tiptapExtensions = [StarterKit];

/**
 * Server-side render of a Tiptap/ProseMirror JSON document into HTML.
 * Kept in sync with the client editor's extension list so what you see is
 * what is published. Returns "" for missing/empty/invalid documents.
 */
export function renderTiptap(doc: RichTextJson | null | undefined): string {
  if (!doc || typeof doc !== "object" || doc.type !== "doc") return "";
  try {
    const html = generateHTML(doc, tiptapExtensions);
    return html.replace(/^<p><\/p>$/g, "").trim();
  } catch {
    return "";
  }
}
