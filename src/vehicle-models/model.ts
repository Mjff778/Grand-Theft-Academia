import type { BufferGeometry } from 'three';
import type { VehicleKind } from './dims.ts';
import { merged, mirrored } from './shapes.ts';

export type SurfaceName = 'paint' | 'glass' | 'chrome' | 'trim' | 'lamp';
/** Geometry by what it is made of; paint, trim and lamp are vertex-coloured. */
export type VehicleParts = Partial<Record<SurfaceName, BufferGeometry>>;
/**
 * One wheel: its centre stands `radius` m over the ground at (x, z); right-hand wheels have z > 0. `dual`: two tyres side by
 * side, z their middle.
 */
export interface Axle { x: number; z: number; radius: number; steers: boolean; dual?: true }
/** A square picture `size` px wide, drawn by code, that the patches of one `Lettering` share: each patch's uv points at its own part. */
export interface PrintedSheet { name: string; size: number; draw(ctx: CanvasRenderingContext2D): void }
/**
 * A word on a patch of the body: uv 0–1 over the patch, `ink` on `ground`. `lit` makes it an unlit emitter (a destination
 * sign that stays readable in the dark); `far` hangs it on the far body instead of the near one, for a sign that is lit
 * on both. With a `sheet` the patch shows its part of that picture, and `word` only names it.
 */
export interface Lettering { geometry: BufferGeometry; word: string; ink: string; ground: string; lit?: true; far?: true; sheet?: PrintedSheet }

/** A vehicle: x toward the nose, y up, z to the right, the origin on the ground in the middle of its footprint. */
export interface VehicleModel {
  kind: VehicleKind;
  /** The body without wheels. */
  near: VehicleParts;
  /** One wheel, its centre at the origin, its outer face toward +z. */
  wheel: VehicleParts;
  /** The pair of tyres of a `dual` axle as one part, its centre at the origin, its outer face toward +z. */
  dual?: VehicleParts;
  axles: readonly Axle[];
  /** Vertex-coloured, simple wheels included. */
  far: BufferGeometry;
  lettering: readonly Lettering[];
  /** Vertex-coloured, with the `beacon` attribute (vec2: side, 0). */
  lenses: BufferGeometry | null;
  /** The right-hand lamp's centre. */
  lightBar: { x: number; y: number; z: number } | null;
  /** Its bodywork is built in BODY_PAINT (in `near.paint` and `far` only) and takes any CarPaint. */
  paintable?: true;
}

/** What stands on an axle: the wheel, or the pair of them. */
export function wheelOf(model: VehicleModel, axle: Axle): VehicleParts {
  if (!axle.dual) return model.wheel;
  if (!model.dual) throw new Error(`The ${model.kind} has a dual axle but no dual wheel`);
  return model.dual;
}

/** One wheel where its axle has it, moved `lift` m up; mirrored on the left, so its outer face looks out. */
export function wheelAt(g: BufferGeometry, axle: Axle, lift = 0): BufferGeometry {
  return (axle.z < 0 ? mirrored(g) : g.clone()).translate(axle.x, axle.radius + lift, axle.z);
}

/** `near` with a wheel on every axle (mirrored on the left), one geometry per surface. */
export function standingParts(model: VehicleModel): VehicleParts {
  const out: VehicleParts = {}, wheels = model.axles.map((axle) => ({ axle, parts: wheelOf(model, axle) }));
  for (const surface of new Set([model.near, ...wheels.map((w) => w.parts)].flatMap((p) => Object.keys(p) as SurfaceName[]))) {
    const body = model.near[surface];
    const parts = [...(body ? [body] : []), ...wheels.flatMap(({ axle, parts: w }) => (w[surface] ? [wheelAt(w[surface], axle)] : []))];
    out[surface] = merged(parts, `${model.kind} ${surface}`);
  }
  return out;
}

export function triangles(g: BufferGeometry | VehicleParts): number {
  if (!('isBufferGeometry' in g)) return Object.values(g).reduce((sum, part) => sum + triangles(part), 0);
  const { index, attributes } = g as BufferGeometry;
  return (index ?? attributes.position!).count / 3;
}

/** Everything a body draws: surfaces, wheels, lettering, lenses. A `far` word draws on the far body only. */
export function drawnTriangles(model: VehicleModel): { near: number; far: number } {
  const lenses = model.lenses ? triangles(model.lenses) : 0;
  const near = model.lettering.filter((l) => !l.far).reduce((sum, l) => sum + triangles(l.geometry), 0);
  const far = model.lettering.filter((l) => l.far).reduce((sum, l) => sum + triangles(l.geometry), 0);
  return { near: triangles(standingParts(model)) + near + lenses, far: triangles(model.far) + far + lenses };
}
