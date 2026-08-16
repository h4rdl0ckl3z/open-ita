import { generateHTML } from "@tiptap/html";
import StarterKit from "@tiptap/starter-kit";
import type { JSONContent } from "@tiptap/react";

import type { RichTextJson } from "@/types/open-ita";

/** The extension set used both by the editor (see ItaContentEditor) and here. */
export const tiptapExtensions = [StarterKit];

/**
 * Render of a Tiptap/ProseMirror JSON document into HTML. Used server-side
 * (published pages, ITA disclosure bodies) and client-side (the admin page
 * editor's live preview). Kept in sync with the client editor's extension
 * list so what you see is what is published. Returns "" for
 * missing/empty/invalid documents.
 */
export function renderTiptap(
  doc: RichTextJson | JSONContent | null | undefined,
): string {
  if (!doc || typeof doc !== "object" || doc.type !== "doc") return "";
  try {
    const html = generateHTML(doc, tiptapExtensions);
    return html.replace(/^<p><\/p>$/g, "").trim();
  } catch {
    return "";
  }
}
