import { ShapeUtils, Vector2, type Color } from 'three';
import type { GeometryBuilder, Vec3 } from '../building-geometry.ts';
import type { PackRoof, RoofShape, XZD } from '../pack-format.ts';
import type { XZ } from '../ring.ts';
import { miter } from './baseline.ts';
import { orientedRect } from './oriented-rect.ts';
import { addPitchedRoof } from './parts/roof.ts';

/** Eaves reach this far (m) past the walls. */
export const EAVE_OVERHANG = 0.4;

/** addPitchedRoof's shape for each pack shape: a rect-like mansard is drawn hipped (addPitchedRoof has no mansard). */
const RECT_SHAPES: Record<RoofShape, string> = { gabled: 'gabled', hipped: 'hipped', pyramidal: 'pyramid', mansard: 'hipped' };

/** d at or below this (m) is on the footprint edge. */
const ON_EDGE = 1e-6;

const key = (x: number, z: number): string => `${x.toFixed(3)},${z.toFixed(3)}`;

/** The footprint edge of a face: its two consecutive d = 0 vertices (the longest such pair), or null. */
function edgeOf(face: readonly XZD[]): [number, number] | null {
  let best: [number, number] | null = null;
  let bestLength = -1;
  for (let i = 0; i < face.length; i++) {
    const j = (i + 1) % face.length;
    const a = face[i]!, b = face[j]!;
    if (a[2] > ON_EDGE || b[2] > ON_EDGE) continue;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length > bestLength) { best = [i, j]; bestLength = length; }
  }
  return bestLength > 0 ? best : null;
}

/** The unit normal of a face's footprint edge, pointing away from the face (out of the building). */
function outwardNormal(face: readonly XZD[], [i, j]: [number, number]): XZ {
  const a = face[i]!, b = face[j]!;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let n: XZ = [(b[1] - a[1]) / length, -(b[0] - a[0]) / length];
  const inner = face.reduce((far, v) => (v[2] > far[2] ? v : far), face[0]!);
  if (n[0] * (inner[0] - a[0]) + n[1] * (inner[1] - a[1]) > 0) n = [-n[0], -n[1]];
  return n;
}

/**
 * Moves each d = 0 vertex of the faces out along its corner's miter by `overhang` and down by overhang·slope:
 * its d becomes −overhang, so at eave + d·slope it hangs overhang·slope below the eave. `slope` must be > 0.
 */
export function overhangFaces(faces: readonly XZD[][], overhang: number, slope: number): XZD[][] {
  if (!(overhang > 0) || !(slope > 0)) return faces.map((f) => [...f]);
  // Each footprint corner is shared by the faces of its two edges: collect both edges' outward normals.
  const normals = new Map<string, XZ[]>();
  for (const face of faces) {
    const edge = edgeOf(face);
    if (!edge) continue;
    const n = outwardNormal(face, edge);
    for (const k of edge) {
      const [x, z] = face[k]!;
      const list = normals.get(key(x, z)) ?? [];
      list.push(n);
      normals.set(key(x, z), list);
    }
  }
  return faces.map((face) => face.map((v): XZD => {
    const list = v[2] <= ON_EDGE ? normals.get(key(v[0], v[1])) : undefined;
    if (!list) return v;
    const [mx, mz] = miter(list, overhang);
    return [v[0] + mx, v[1] + mz, -overhang];
  }));
}

/** One triangle whose normal points up (or down). */
function facing(b: GeometryBuilder, p: Vec3, q: Vec3, r: Vec3, up: boolean, colour: Color): void {
  const ny = (r[0] - p[0]) * (q[2] - p[2]) - (q[0] - p[0]) * (r[2] - p[2]);
  if ((ny > 0) === up) b.addTriangle(p, q, r, colour);
  else b.addTriangle(p, r, q, colour);
}

/** Skeleton faces (metres) lifted to y = eaveY + d·slope, with the overhang and its soffit. */
function addFaces(b: GeometryBuilder, faces: XZD[][], eaveY: number, rise: number, colours: { roof: Color; soffit: Color }): boolean {
  const maxD = Math.max(...faces.flat().map((v) => v[2]));
  if (!(maxD > 0)) return false;
  const slope = rise / maxD;
  const moved = overhangFaces(faces, EAVE_OVERHANG, slope);
  const lift = (v: XZD): Vec3 => [v[0], eaveY + v[2] * slope, v[1]];
  const soffitY = eaveY - EAVE_OVERHANG * slope;
  moved.forEach((face, f) => {
    if (face.length < 3) return;
    for (const [i, j, k] of ShapeUtils.triangulateShape(face.map(([x, z]) => new Vector2(x, z)), [])) {
      facing(b, lift(face[i!]!), lift(face[j!]!), lift(face[k!]!), true, colours.roof);
    }
    // Soffit: from the moved edge back to the wall line, flat at the eave's lowest point.
    const edge = edgeOf(faces[f]!);
    if (!edge) return;
    const flatAt = (v: XZD): Vec3 => [v[0], soffitY, v[1]];
    const [i, j] = edge;
    const [wa, wb, oa, ob] = [faces[f]![i]!, faces[f]![j]!, face[i]!, face[j]!].map(flatAt) as [Vec3, Vec3, Vec3, Vec3];
    facing(b, oa, ob, wb, false, colours.soffit);
    facing(b, oa, wb, wa, false, colours.soffit);
  });
  return true;
}

/**
 * The automatic roof of one part: a rect roof (rect-like) or the skeleton faces, with EAVE_OVERHANG and a soffit.
 * A roof that cannot be drawn (no rise, faces without depth) leaves a flat roof at the eave instead of an open top.
 * `colours.gableGrid`: a rect gable's end triangles take this window grid id (e.g. a street entry's gable fill).
 */
export function addAutoRoof(b: GeometryBuilder, ring: readonly XZ[], baseY: number, roof: PackRoof, colours: { roof: Color; soffit: Color; gable: Color; gableGrid?: number }): void {
  const eaveY = baseY + roof.eave / 10;
  const rise = roof.rise / 10;
  if (roof.faces) {
    const faces = roof.faces.map((flatFace) => {
      const face: XZD[] = [];
      for (let i = 0; i + 2 < flatFace.length; i += 3) face.push([flatFace[i]! / 10, flatFace[i + 1]! / 10, flatFace[i + 2]! / 10]);
      return face;
    });
    if (!(rise > 0) || !addFaces(b, faces, eaveY, rise, colours)) b.addRoof(ring, [], eaveY, colours.roof);
    return;
  }
  if (!(rise > 0)) {
    b.addRoof(ring, [], eaveY, colours.roof);
    return;
  }
  addPitchedRoof(b, orientedRect(ring), eaveY, rise, RECT_SHAPES[roof.shape], roof.ridge, colours.roof, {
    overhang: EAVE_OVERHANG, gableColour: colours.gable, soffitColour: colours.soffit, gableGrid: colours.gableGrid,
  });
}
