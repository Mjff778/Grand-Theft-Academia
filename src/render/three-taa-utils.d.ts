/** three ships no types for its TAA helpers (r187). */
declare module 'three/examples/jsm/tsl/utils/TAAUtils.js' {
  type Node = import('three/webgpu').Node;
  // TSL functions: called with nodes, return nodes.
  export const clipAABB: (...args: unknown[]) => Node;
  export const sampleCurrentDepth: (...args: unknown[]) => Node & { get(name: string): Node };
  export const samplePreviousDepth: (...args: unknown[]) => Node;
  export function computeHaltonOffsets(length: number): [number, number][];
}
