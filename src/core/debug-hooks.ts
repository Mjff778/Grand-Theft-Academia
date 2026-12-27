/** Named read-outs of game state for the smoke test and debugging tools. */
export const debugHooks: Record<string, () => unknown> = {};

/** Publish the hooks as `window.__otc`. */
export function exposeDebugHooks(): void {
  window.__otc = debugHooks;
}
