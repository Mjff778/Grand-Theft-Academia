/**
 * Lays the campus out for tracing light through it (light-scene.ts), off the main thread: over a million triangles take
 * a second or two. The meshes come one at a time, then the trees' crowns and the lamps, which are the word to begin.
 */
import type { LightMesh } from '../world/api.ts';
import { layScene, type LightScene } from './light-scene.ts';

export type LightSceneRequest = { mesh: LightMesh } | { crowns: Float32Array; lamps: Float32Array };
export type LightSceneReply = { scene: LightScene } | { failed: string };

// The DOM typings take `self` for a window; here it is the worker's own scope.
const scope = self as unknown as {
  onmessage: ((event: MessageEvent<LightSceneRequest>) => void) | null;
  postMessage(reply: LightSceneReply, transfer?: Transferable[]): void;
};

const meshes: LightMesh[] = [];
scope.onmessage = ({ data }) => {
  if ('mesh' in data) {
    meshes.push(data.mesh);
    return;
  }
  try {
    const scene = layScene(meshes, data.crowns, data.lamps);
    scope.postMessage({ scene }, [scene.nodes.buffer, scene.triangles.buffer, scene.crowns.buffer, scene.walls.buffer, scene.lamps.buffer]);
  } catch (err) {
    scope.postMessage({ failed: err instanceof Error ? err.message : String(err) });
  }
};
