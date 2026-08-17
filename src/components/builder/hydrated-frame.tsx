"use client";

import { Frame, useEditor } from "@craftjs/core";
import { useEffect, useRef } from "react";

/**
 * `<Frame>` that rehydrates from a serialized JSON string whenever it changes.
 *
 * Craft.js's `<Frame data={...}>` deserializes **during render** (a store
 * mutation mid-render). That trips React 19's "Cannot update a component
 * while rendering a different component" warning, and the common `key={...}`
 * remount workaround makes it worse: every edit remounts the whole canvas
 * and re-fires the warning. This wrapper keeps the `Frame` static and pushes
 * state changes through `actions.deserialize()` inside an effect — so the
 * tree updates after paint, the editor survives prop changes (e.g. switching
 * between pages in the admin without a remount), and no store mutation ever
 * happens during a render pass.
 *
 * The latest `actions` are held in a ref because Craft.js's `useEditor()`
 * collector re-creates the `actions` object on every store change; depending
 * on that identity in the effect would re-deserialize on every update.
 */
export function HydratedFrame({
  serializedState,
}: {
  serializedState: string;
}) {
  const { actions } = useEditor();
  // Craft.js re-creates the `actions` object on every store change, so hold
  // the latest one in a ref (synced in an effect) and only key the
  // deserialization effect on `serializedState` — depending on the actions
  // identity directly would re-deserialize on every store update.
  const actionsRef = useRef(actions);

  useEffect(() => {
    actionsRef.current = actions;
  }, [actions]);

  useEffect(() => {
    try {
      actionsRef.current.history.ignore().deserialize(serializedState);
    } catch {
      // Invalid serialized layout — leave the canvas as-is rather than crash.
    }
  }, [serializedState]);

  return <Frame />;
}
