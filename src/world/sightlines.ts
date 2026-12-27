/** Whether the camera could see something appear at a point: people and cars come and go where it could not. */
import { Frustum, Matrix4, Sphere, type Camera } from 'three';
import type { WorldQuery } from './api.ts';
import type { XZ } from './ring.ts';

/** Whether the segment p–q crosses the segment a–b (touching counts). */
function crosses(px: number, pz: number, qx: number, qz: number, a: XZ, b: XZ): boolean {
  const side = (ox: number, oz: number, ux: number, uz: number, vx: number, vz: number): number => (ux - ox) * (vz - oz) - (uz - oz) * (vx - ox);
  const d1 = side(a[0], a[1], b[0], b[1], px, pz), d2 = side(a[0], a[1], b[0], b[1], qx, qz);
  const d3 = side(px, pz, qx, qz, a[0], a[1]), d4 = side(px, pz, qx, qz, b[0], b[1]);
  return (d1 <= 0) !== (d2 <= 0) && (d3 <= 0) !== (d4 <= 0);
}

/** Whether (x, z) lies inside the ring (even–odd). */
function inside(x: number, z: number, ring: readonly XZ[]): boolean {
  let within = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i]!, [xj, zj] = ring[j]!;
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) within = !within;
  }
  return within;
}

/** What is to stay unseen: how high its middle is over the ground, and the radius round it the view must miss for it to be out of it (m). */
export interface SeenBody { middle: number; radius: number }

/**
 * Where people and cars could appear unseen: out of the camera's view, or behind a building as the crow flies. Coarse: a
 * building's footprint between the camera and the point hides it whatever the building's height, and one the camera
 * stands in or over, or the point stands in, hides nothing. `update` reads the camera as it now stands.
 */
export class Sightlines {
  /** The stage's camera as it now is: a camera module may replace it (Stage.camera). */
  private readonly camera: () => Camera;
  private readonly world: Pick<WorldQuery, 'heightAt' | 'buildingsIn'>;
  private readonly frustum = new Frustum();
  private readonly projection = new Matrix4();
  private readonly ball = new Sphere();
  private readonly body: SeenBody;

  constructor(camera: () => Camera, world: Pick<WorldQuery, 'heightAt' | 'buildingsIn'>, body: SeenBody) {
    this.body = body;
    this.camera = camera;
    this.world = world;
  }

  update(): void {
    const camera = this.camera();
    camera.updateMatrixWorld();
    this.projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.projection, camera.coordinateSystem, camera.reversedDepth);
  }

  hidden(x: number, z: number): boolean {
    this.ball.center.set(x, this.world.heightAt(x, z) + this.body.middle, z);
    this.ball.radius = this.body.radius;
    if (!this.frustum.intersectsSphere(this.ball)) return true;
    const { position } = this.camera();
    const ex = position.x, ez = position.z;
    for (const b of this.world.buildingsIn(Math.min(ex, x), Math.min(ez, z), Math.max(ex, x), Math.max(ez, z))) {
      const ring = b.footprint;
      if (ring.length < 3 || inside(ex, ez, ring) || inside(x, z, ring)) continue;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        if (crosses(ex, ez, x, z, ring[j]!, ring[i]!)) return true;
      }
    }
    return false;
  }
}
