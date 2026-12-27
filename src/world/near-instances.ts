/**
 * Many copies of one model, drawn while they are near the camera (design doc 5.21): one mesh for the full body and one
 * for the simple one, each with a list of the copies in view. The lists are filled again only when the camera has moved
 * or turned a little, and reach that much beyond the view; in between, nothing is done for them. A copy standing just
 * where the two bodies meet keeps the one it has (hysteresis).
 *
 * The copies' places are attributes of the geometry's own and not InstancedMesh's matrices: three keeps last frame's
 * matrix by its slot in the list, and a list filled anew would give every copy another one's motion for a frame.
 * Here `instancePosition` writes the previous position itself, and what stands still has none but the camera's.
 *
 * Shadows do not come from these meshes: the key light's shadow map is drawn seldom and must hold what stands behind
 * the camera too. They come from casters that stay where they are, on CASTER_LAYER.
 */
import {
  Box3, Group, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, Matrix4, Mesh, Sphere, Vector3,
  type BufferGeometry, type Camera, type Material,
} from 'three';
import { attribute, cameraPosition, cos, Fn, length, normalLocal, positionGeometry, positionPrevious, sin, vec3 } from 'three/tsl';
import type { N } from '../core/noise-nodes.ts';

export { CASTER_LAYER } from './layers.ts';

/** Floats a copy takes: `place` (x, y, z, yaw), `tint` (colour, size), `pose` (the ground's rise along the model's x and z, lean, seed). */
export const INSTANCE_FLOATS = 12;

/** One copy: where it stands (world metres) and which way it faces (as FurnitureItem.yaw). */
export interface Instance {
  x: number; y: number; z: number; yaw: number;
  /** Scene-linear (default white). */
  tint?: readonly [number, number, number];
  /** Metres the model's ground rises per metre along its own x and z (default 0). */
  slopeX?: number; slopeZ?: number;
  /** Metres it leans toward its own +x per metre of height (default 0). */
  lean?: number;
  /** 0 to 1: the material's to use. */
  seed?: number;
}

/** A point of the model (x, y, z) where the copy stands; the same sum as the shader's. */
export function placedPoint(i: Instance, x: number, y: number, z: number): [number, number, number] {
  const px = x + y * (i.lean ?? 0), py = y + x * (i.slopeX ?? 0) + z * (i.slopeZ ?? 0), c = Math.cos(i.yaw), s = Math.sin(i.yaw);
  return [i.x + px * c + z * s, i.y + py, i.z - px * s + z * c];
}

/** Thin parts grown thicker with distance: `rate` metres a metre beyond `from` metres from the eye. */
export interface Growth { from: number; rate: number }

/**
 * The node a material takes as its `positionNode`: puts the model where its instance stands, and turns the normal with
 * it. The copy's size works on its thickness alone ('thin': a pole that leaves grows thinner, not shorter), or on all
 * of it about its origin ('whole'). With `grow`, every surface moves out along its normal with distance, so that a
 * pole far off stays as wide as a pixel and does not flicker, and grows smoothly rather than at the change of body.
 */
export function instancePosition(size: 'thin' | 'whole', grow?: Growth): N {
  return Fn((builder: N) => {
    const place: N = attribute('place', 'vec4'), scale: N = attribute('tint', 'vec4').w, pose: N = attribute('pose', 'vec4');
    const c: N = cos(place.w).toVar(), s: N = sin(place.w).toVar();
    const turn = (p: N): N => vec3(p.x.mul(c).add(p.z.mul(s)), p.y, p.z.mul(c).sub(p.x.mul(s)));
    const g: N = positionGeometry, y: N = size === 'whole' ? g.y.mul(scale) : g.y;
    const x: N = g.x.mul(scale).add(y.mul(pose.z)), z: N = g.z.mul(scale);
    const at: N = turn(vec3(x, y.add(g.x.mul(scale).mul(pose.x)).add(z.mul(pose.y)), z)).add(place.xyz).toVar();
    const n: N = normalLocal;
    n.assign(turn(vec3(n.x.sub(n.y.mul(pose.x)), n.y.sub(n.x.mul(pose.z)), n.z.sub(n.y.mul(pose.y)))).normalize());
    if (grow) {
      // As thin as the copy is made by leaving the range, so that it still goes to nothing.
      const beyond: N = length(place.xyz.sub(cameraPosition)).sub(grow.from).max(0);
      at.addAssign(n.mul(beyond.mul(grow.rate).mul(scale)));
    }
    if (builder.needsPreviousData()) (positionPrevious as N).assign(at);
    return at;
  })();
}

/** The camera's view seen from above: a wedge from the eye. */
export interface PlanView {
  readonly eye: Vector3;
  /** The way the camera looks, level, and half the wedge's angle (radians, PI when it looks far up or down). */
  x: number; z: number; half: number;
}

/** How far the camera moves (m) or turns (radians) before the lists are filled again, and the angle the wedge is wider by. */
const REFILL = { move: 2, turn: (5 * Math.PI) / 180, margin: (9 * Math.PI) / 180 } as const;

/** Follows the camera and says when lists made for its view no longer serve. */
export class ViewWatch {
  readonly view: PlanView = { eye: new Vector3(Infinity, 0, 0), x: 0, z: -1, half: Math.PI };
  private readonly looked = new Vector3(0, 0, 0);
  private readonly inverse = new Matrix4();
  private readonly at = new Vector3();
  private readonly along = new Vector3();
  private width = NaN;

  /** True when the camera has moved or turned enough since it last was. */
  moved(camera: Camera): boolean {
    camera.updateWorldMatrix(true, false);
    const { view, at, along, looked } = this, e = camera.matrixWorld.elements;
    at.setFromMatrixPosition(camera.matrixWorld);
    along.set(-e[8]!, -e[9]!, -e[10]!).normalize();
    const width = camera.projectionMatrix.elements[0]!;
    // A wider lens shows more; the sub-pixel shifts of the anti-aliasing do not touch this.
    if (at.distanceTo(view.eye) < REFILL.move && along.dot(looked) > Math.cos(REFILL.turn) && Math.abs(width / this.width - 1) < 0.02) return false;
    view.eye.copy(at);
    looked.copy(along);
    this.width = width;
    this.wedge(camera);
    return true;
  }

  private wedge(camera: Camera): void {
    const { view, looked, at } = this;
    const level = Math.hypot(looked.x, looked.z);
    view.half = Math.PI;
    if (level < 1e-3) return;
    view.x = looked.x / level;
    view.z = looked.z / level;
    const p = camera.projectionMatrix.elements, tanX = 1 / p[0]!, tanY = 1 / p[5]!;
    // Straight up or down in the picture: what stands anywhere round the camera may be in it.
    this.inverse.copy(camera.matrixWorld).invert();
    for (const up of [1, -1]) {
      at.set(0, up, 0).transformDirection(this.inverse);
      if (at.z < 0 && Math.abs(at.x / at.z) <= tanX && Math.abs(at.y / at.z) <= tanY) return;
    }
    let half = 0;
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        at.set(sx * tanX, sy * tanY, -1).transformDirection(camera.matrixWorld);
        half = Math.max(half, Math.abs(Math.atan2(at.x * view.z - at.z * view.x, at.x * view.x + at.z * view.z)));
      }
    }
    view.half = Math.min(Math.PI, half + REFILL.margin);
  }
}

/** Whether a thing `radius` m wide, `dx`, `dz` from the eye, is in the view as seen from above. */
export function inPlanView(view: PlanView, dx: number, dz: number, radius: number): boolean {
  if (view.half >= Math.PI) return true;
  const ahead = dx * view.x + dz * view.z, aside = Math.abs(dx * view.z - dz * view.x);
  return aside * Math.cos(view.half) - ahead * Math.sin(view.half) <= radius + REFILL.move;
}

/** The full body stays this much farther out than it came in, as a share of `near`. */
export const NEAR_HOLD = 1.15;
/** Over the last share of the range a copy grows thinner, to nothing. */
const LEAVING = 0.12;
const leaving = (distance: number, range: number): number => Math.min(1, (range - distance) / (range * LEAVING));

export interface NearInstancesOptions {
  name: string;
  levels: { near: BufferGeometry; far: BufferGeometry };
  instances: readonly Instance[];
  /** Its positionNode is `instancePosition`. */
  material: Material;
  /** The layer the meshes are on (default 0). */
  layer?: number;
  /** A copy's size at a distance (m) and range: default 1, and thinner to nothing over the end of the range. */
  size?: (distance: number, range: number) => number;
}

interface Level { mesh: Mesh; geometry: InstancedBufferGeometry; buffer: InstancedInterleavedBuffer; triangles: number; count: number }

export class NearInstances {
  readonly group = new Group();
  private readonly all: Float32Array;
  private readonly isNear: Uint8Array;
  private readonly levels: readonly [near: Level, far: Level];
  private readonly radius: number;
  private readonly middle: number;
  private readonly size: (distance: number, range: number) => number;

  constructor({ name, levels, instances, material, layer = 0, size = leaving }: NearInstancesOptions) {
    this.group.name = name;
    this.size = size;
    this.all = new Float32Array(instances.length * INSTANCE_FLOATS);
    this.isNear = new Uint8Array(instances.length);
    instances.forEach((i, k) => {
      const [r, g, b] = i.tint ?? [1, 1, 1];
      this.all.set([i.x, i.y, i.z, i.yaw, r, g, b, 1, i.slopeX ?? 0, i.slopeZ ?? 0, i.lean ?? 0, i.seed ?? 0.5], k * INSTANCE_FLOATS);
    });
    levels.near.computeBoundingBox();
    const box = levels.near.boundingBox!;
    this.radius = Math.hypot(Math.max(-box.min.x, box.max.x), Math.max(-box.min.z, box.max.z));
    this.middle = (box.min.y + box.max.y) / 2;
    // Who asks where this is (the mirror image, what may hide it) gets the place of all copies, not of the model.
    const reach = new Vector3(this.radius, box.max.y - box.min.y, this.radius);
    const bounds = new Box3();
    const at = new Vector3();
    for (const i of instances) {
      bounds.expandByPoint(at.set(i.x, i.y, i.z).sub(reach));
      bounds.expandByPoint(at.set(i.x, i.y, i.z).add(reach));
    }
    const make = (body: 'near' | 'far'): Level => {
      const geometry = new InstancedBufferGeometry();
      for (const [key, value] of Object.entries(levels[body].attributes)) geometry.setAttribute(key, value);
      geometry.setIndex(levels[body].index);
      // Not marked as changing often: three would then upload the whole of it every frame.
      const buffer = new InstancedInterleavedBuffer(new Float32Array(Math.max(1, instances.length) * INSTANCE_FLOATS), INSTANCE_FLOATS);
      ['place', 'tint', 'pose'].forEach((key, n) => geometry.setAttribute(key, new InterleavedBufferAttribute(buffer, 4, n * 4)));
      geometry.instanceCount = 0;
      geometry.boundingBox = bounds;
      geometry.boundingSphere = bounds.getBoundingSphere(new Sphere());
      const mesh = new Mesh(geometry, material);
      mesh.name = `${name} ${body}`;
      mesh.receiveShadow = true;
      mesh.castShadow = false;
      // Culled copy by copy.
      mesh.frustumCulled = false;
      mesh.matrixAutoUpdate = false;
      mesh.visible = false;
      mesh.layers.set(layer);
      this.group.add(mesh);
      return { mesh, geometry, buffer, triangles: (levels[body].index ?? levels[body].getAttribute('position')).count / 3, count: 0 };
    };
    this.levels = [make('near'), make('far')];
  }

  /** The meshes throw shadows: for lists made for a shadow map, on a layer no camera sees. */
  casting(): this {
    for (const { mesh } of this.levels) mesh.castShadow = true;
    return this;
  }

  /** Lists the copies of `view` within `range` metres, those within `near` with their full body. */
  fill(view: PlanView, near: number, range: number): void {
    const { all, isNear, levels, radius, middle } = this, { eye } = view;
    levels[0].count = levels[1].count = 0;
    for (let k = 0, o = 0; k < isNear.length; k++, o += INSTANCE_FLOATS) {
      const dx = all[o]! - eye.x, dz = all[o + 2]! - eye.z;
      const d = Math.hypot(dx, all[o + 1]! + middle - eye.y, dz);
      if (d >= range) {
        isNear[k] = 0;
        continue;
      }
      isNear[k] = d < near * (isNear[k] === 1 ? NEAR_HOLD : 1) ? 1 : 0;
      if (!inPlanView(view, dx, dz, radius)) continue;
      const level = levels[isNear[k] === 1 ? 0 : 1], array = level.buffer.array, to = level.count++ * INSTANCE_FLOATS;
      for (let i = 0; i < INSTANCE_FLOATS; i++) array[to + i] = all[o + i]!;
      array[to + 7] = this.size(d, range);
    }
    for (const { mesh, geometry, buffer, count } of levels) {
      mesh.visible = count > 0;
      geometry.instanceCount = count;
      if (count === 0) continue;
      // Opaque things are drawn from front to back by the middle of their bounds: these are all about the eye.
      geometry.boundingSphere!.center.set(eye.x + view.x * 10, eye.y, eye.z + view.z * 10);
      buffer.clearUpdateRanges();
      buffer.addUpdateRange(0, count * INSTANCE_FLOATS);
      buffer.needsUpdate = true;
    }
  }

  get total(): number { return this.isNear.length; }

  /** Copies drawn with each body, and their triangles. */
  counts(): { near: number; far: number; triangles: number } {
    const [near, far] = this.levels;
    return { near: near.count, far: far.count, triangles: near.count * near.triangles + far.count * far.triangles };
  }

  /** Frees the instance buffers; the models' geometries and the material stay. */
  dispose(): void {
    for (const { geometry } of this.levels) geometry.dispose();
  }
}
