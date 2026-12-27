/**
 * The small parts of a vehicle: boxes, tubes and turned shapes, with smooth normals and no uv, so that the parts of one
 * surface merge together. Given a colour a part is vertex-coloured; without one it takes its material's (glass, chrome).
 * Vehicle frame: x forward, y up, z to the right.
 */
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, ExtrudeGeometry, Float32BufferAttribute, LatheGeometry, PlaneGeometry, Shape,
  ShapeGeometry, TubeGeometry, Vector2, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

type Vec3 = readonly [x: number, y: number, z: number];

/** Vertex-coloured when `hex` is given, without uv. */
export function painted(g: BufferGeometry, hex?: string): BufferGeometry {
  if (g.getAttribute('uv')) g.deleteAttribute('uv');
  if (hex === undefined) {
    if (g.getAttribute('color')) g.deleteAttribute('color');
    return g;
  }
  const c = new Color(hex);
  const colours = new Float32Array(g.getAttribute('position').count * 3);
  for (let k = 0; k < colours.length; k += 3) colours.set([c.r, c.g, c.b], k);
  g.setAttribute('color', new BufferAttribute(colours, 3));
  return g;
}

/** A box about its centre; `size` along x, y and z. */
export const box = (centre: Vec3, size: Vec3, hex?: string): BufferGeometry =>
  painted(new BoxGeometry(...size), hex).translate(...centre);

/** A box with rounded edges and corners. */
export const roundedBox = (centre: Vec3, size: Vec3, radius: number, hex?: string, segments = 1): BufferGeometry =>
  painted(new RoundedBoxGeometry(...size, segments, Math.min(radius, ...size.map((s) => s / 2))), hex).translate(...centre);

/** Faces of a prism turned less than this (radians) from one another are one smooth surface: one step of the rounding is 0.52. */
const SMOOTH = 0.6;

/**
 * A side outline (x, y) given thickness across the vehicle (z −width/2 to width/2), its edges rounded by `radius`, smooth
 * over the rounding and sharp elsewhere. The outline may hold arcs (wheel arches). With radius 0 its edges are sharp.
 */
export function prism(outline: Shape, width: number, radius: number, hex?: string, segments = 3): BufferGeometry {
  const depth = width - 2 * radius;
  const position = new ExtrudeGeometry(outline, {
    // The rounding is cut out of the outline, so the prism is exactly as large as it is drawn. Fewer than three steps would not be smooth.
    depth, bevelEnabled: radius > 0, bevelThickness: radius, bevelSize: radius, bevelOffset: -radius, bevelSegments: Math.max(segments, 3),
  }).translate(0, 0, -depth / 2).getAttribute('position');

  // Normals of our own: averaging everything round a corner (toCreasedNormals) bends the edge of a large flat side by 8 to
  // 10 degrees, and the side then shines like a pillow. Where a flat face meets the rounding, the flat one decides.
  interface Face { corners: [Vector3, Vector3, Vector3]; normal: Vector3; flat: boolean; area: number }
  const faces: Face[] = [];
  for (let i = 0; i < position.count; i += 3) {
    const corners = [0, 1, 2].map((k) => new Vector3().fromBufferAttribute(position, i + k)) as Face['corners'];
    const normal = corners[1].clone().sub(corners[0]).cross(corners[2].clone().sub(corners[0])), area = normal.length() / 2;
    if (area < 1e-10) continue;
    normal.divideScalar(2 * area);
    faces.push({ corners, normal, area, flat: Math.abs(normal.z) > 0.9999 || Math.abs(normal.z) < 1e-4 });
  }
  const keyOf = (p: Vector3): string => `${Math.round(p.x * 1e5)},${Math.round(p.y * 1e5)},${Math.round(p.z * 1e5)}`;
  const around = new Map<string, { face: Face; weight: number }[]>();
  for (const face of faces) {
    face.corners.forEach((p, k) => {
      const a = face.corners[(k + 1) % 3]!.clone().sub(p), b = face.corners[(k + 2) % 3]!.clone().sub(p), key = keyOf(p);
      const list = around.get(key) ?? [];
      // Angle times area: a large face outweighs a small one, and a rectangle counts the same whichever way it is cut in two.
      list.push({ face, weight: a.angleTo(b) * face.area });
      around.set(key, list);
    });
  }
  const positions: number[] = [], normals: number[] = [];
  for (const { corners, normal } of faces) {
    for (const p of corners) {
      const near = around.get(keyOf(p))!.filter((o) => o.face.normal.angleTo(normal) < SMOOTH), flats = near.filter((o) => o.face.flat);
      const n = (flats.length > 0 ? flats : near).reduce((sum, o) => sum.addScaledVector(o.face.normal, o.weight), new Vector3()).normalize();
      positions.push(p.x, p.y, p.z);
      normals.push(n.x, n.y, n.z);
    }
  }
  const g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(positions, 3)).setAttribute('normal', new Float32BufferAttribute(normals, 3));
  return painted(g, hex);
}

/** A flat shape facing the nose (dir 1) or the tail (dir −1) at x, drawn in (z, y). */
export function plate(points: readonly (readonly [z: number, y: number])[], x: number, dir: -1 | 1, hex?: string): BufferGeometry {
  const s = new Shape();
  points.forEach(([z, y], i) => (i === 0 ? s.moveTo(-z * dir, y) : s.lineTo(-z * dir, y)));
  s.closePath();
  return painted(new ShapeGeometry(s).rotateY((Math.PI / 2) * dir).translate(x, 0, 0), hex);
}

/** A closed outline through points. */
export function outlineOf(points: readonly (readonly [number, number])[]): Shape {
  const s = new Shape();
  points.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
  s.closePath();
  return s;
}

/** A rectangle with round corners. */
export function roundedRect(x0: number, x1: number, y0: number, y1: number, radius: number): Shape {
  const s = new Shape(), r = Math.min(radius, (x1 - x0) / 2, (y1 - y0) / 2);
  s.moveTo(x0 + r, y0);
  s.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  s.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  s.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  s.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** A flat shape on the vehicle's right side, drawn in (x, y) and facing out, at `z`; `mirrored` puts it on the left. */
export const panel = (shape: Shape, z: number, hex?: string): BufferGeometry => painted(new ShapeGeometry(shape, 3), hex).translate(0, 0, z);

/** A flat patch on one side, `z` m out, with uv 0–1 reading left to right from outside: lettering. */
export function wordPatch(x0: number, x1: number, y0: number, y1: number, side: -1 | 1, z: number): BufferGeometry {
  const g = new PlaneGeometry(x1 - x0, y1 - y0);
  return (side === 1 ? g : g.rotateY(Math.PI)).translate((x0 + x1) / 2, (y0 + y1) / 2, side * z);
}

/** The triangles whose middle passes `test`, and the rest: two geometries, not indexed. */
export function split(g: BufferGeometry, test: (x: number, y: number, z: number) => boolean): [BufferGeometry, BufferGeometry] {
  const whole = g.index ? g.toNonIndexed() : g, p = whole.getAttribute('position');
  const yes: number[] = [], no: number[] = [];
  for (let i = 0; i < p.count; i += 3) {
    const middle = (axis: 'getX' | 'getY' | 'getZ') => (p[axis](i) + p[axis](i + 1) + p[axis](i + 2)) / 3;
    (test(middle('getX'), middle('getY'), middle('getZ')) ? yes : no).push(i, i + 1, i + 2);
  }
  const only = (corners: number[]): BufferGeometry => whole.clone().setIndex(corners).toNonIndexed();
  return [only(yes), only(no)];
}

/**
 * A flashing lamp with the `beacon` attribute; `side` 0 flashes with the left lamp, 1 with the right. A plain box (12
 * triangles) without radius, a rounded one (108) with: the lenses count in the far body's cap too, so only the cruiser's
 * light bar is rounded.
 */
export function flasher(centre: Vec3, size: Vec3, hex: string, side: 0 | 1, radius?: number): BufferGeometry {
  const g = radius === undefined ? box(centre, size, hex) : roundedBox(centre, size, radius, hex);
  const beacon = new Float32Array(g.getAttribute('position').count * 2);
  for (let k = 0; k < beacon.length; k += 2) beacon[k] = side;
  return g.setAttribute('beacon', new BufferAttribute(beacon, 2));
}

/** A round bar through the points, bending smoothly at each; its ends are open. */
export function tube(points: readonly Vec3[], radius: number, hex?: string, segments = 12, radial = 8): BufferGeometry {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, 'centripetal');
  return painted(new TubeGeometry(curve, segments, radius, radial, false), hex);
}

/**
 * A shape turned about the z axis. The profile runs from the inner side (−z) out over the rim and in over the outer face
 * (+z), so that it faces outward; a corner is sharp where its point is given twice.
 */
export function lathe(profile: readonly (readonly [radius: number, z: number])[], segments: number, hex?: string): BufferGeometry {
  // Normals are averaged along an unbroken run: the profile is cut where a point is repeated.
  const runs: Vector2[][] = [[]];
  profile.forEach(([r, z], i) => {
    const before = profile[i - 1];
    if (before && before[0] === r && before[1] === z) runs.push([]);
    runs.at(-1)!.push(new Vector2(r, z));
  });
  return merged(runs.filter((run) => run.length > 1).map((run) => painted(new LatheGeometry(run, segments).rotateX(Math.PI / 2), hex)), 'turned shape');
}

/** The mirror image across the centre line (z → −z), still facing outward. */
export function mirrored(g: BufferGeometry): BufferGeometry {
  const out = g.index ? g.toNonIndexed() : g.clone();
  for (const name of ['position', 'normal']) {
    const a = out.getAttribute(name);
    for (let i = 0; i < a.count; i++) a.setZ(i, -a.getZ(i));
  }
  // Mirroring turns every triangle inside out: swap two corners back.
  for (const a of Object.values(out.attributes)) {
    const { array, itemSize } = a;
    for (let i = 0; i < a.count; i += 3) {
      for (let k = 0; k < itemSize; k++) {
        const p = (i + 1) * itemSize + k, q = (i + 2) * itemSize + k, held = array[p]!;
        array[p] = array[q]!;
        array[q] = held;
      }
    }
  }
  return out;
}

/** The parts as one geometry with shared vertices; throws naming what could not be merged. */
export function merged(parts: readonly BufferGeometry[], name: string): BufferGeometry {
  const g = mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)));
  if (!g) throw new Error(`Could not merge the ${name}`);
  return mergeVertices(g, 1e-5);
}
