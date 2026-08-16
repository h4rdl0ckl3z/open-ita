import { ContainerNode } from "./nodes/container-node";
import { ImageNode } from "./nodes/image-node";
import { TableNode } from "./nodes/table-node";
import { WidgetNode } from "./nodes/widget-node";

/**
 * Resolver map — every custom node that can appear in a serialized Craft.js
 * layout (`dynamic_pages.layout_nodes`). Shared by the read-only public
 * renderer (`PageRenderer`) and the admin visual editor, so anything the
 * builder produces is renderable on the site and vice versa.
 */
export const builderResolver = {
  ContainerNode,
  ImageNode,
  TableNode,
  WidgetNode,
};
