/**
 * The parts street furniture is put together from (design doc 5.21): bars swept along a path, turned posts and flat
 * patches, with smooth normals where a surface is round and sharp ones where it is not. Every vertex carries what it is
 * made of, so that a whole model is one geometry in one material (material.ts): `color`, and `surface` = roughness,
 * metalness, the share of the instance's tint, grain.
 * Model frame, metres: the item faces -z, x to its right hand side seen from behind it, y up from the ground.
 */
import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export type Vec3 = readonly [x: number, y: number, z: number];

/** What a part is made of. */
export interface Finish {
  colour: string;
  roughness: number;
  /** Default 0. */
  metalness?: number;
  /** How much of the colour comes from the instance's tint instead (default 0). */
  tint?: number;
  /** Uneven colour, 0 to 1: over 0 in lumps (soil), under 0 in long streaks along the model's x (wooden slats). */
  grain?: number;
}

/** A corner of a bar's cross-section and the way the surface faces there. Two corners in one place make a sharp edge. */
export interface SectionPoint { x: number; y: number; nx: number; ny: number }
export interface Section {
  points: readonly SectionPoint[];
  /** An open section is a sheet: its last corner is not joined to its first. */
  open?: boolean;
}

/** A round bar. `turn` (in steps) turns its corners. */
export function round(radius: number, sides: number, turn = 0): Section {
  return {
    points: Array.from({ length: sides }, (_, k) => {
      const a = ((k + turn) / sides) * Math.PI * 2, nx = Math.cos(a), ny = Math.sin(a);
      return { x: nx * radius, y: ny * radius, nx, ny };
    }),
  };
}

/** A rectangle; with `bevel`, its corners are cut off and shaded round. */
export function rect(width: number, height: number, bevel = 0): Section {
  const w = width / 2, h = height / 2, points: SectionPoint[] = [];
  for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]] as const) {
    const along: SectionPoint = { x: sx * w, y: sy * (h - bevel), nx: sx, ny: 0 };
    const top: SectionPoint = { x: sx * (w - bevel), y: sy * h, nx: 0, ny: sy };
    points.push(...(sx === sy ? [along, top] : [top, along]));
  }
  return { points };
}

/** A round bar with `count` flat flutes: every other corner lies in by `depth`, each facet flat. */
export function fluted(radius: number, depth: number, count: number): Section {
  const at = (k: number): [number, number] => {
    const a = (k / (count * 2)) * Math.PI * 2, r = k % 2 === 0 ? radius : radius - depth;
    return [Math.cos(a) * r, Math.sin(a) * r];
  };
  const points: SectionPoint[] = [];
  for (let k = 0; k < count * 2; k++) {
    const [ax, ay] = at(k), [bx, by] = at(k + 1), l = Math.hypot(bx - ax, by - ay);
    const nx = (by - ay) / l, ny = (ax - bx) / l;
    points.push({ x: ax, y: ay, nx, ny }, { x: bx, y: by, nx, ny });
  }
  return { points };
}

export interface SweepOptions {
  /** Where the section's x points all along the path; without it the section is carried along without twisting. */
  side?: Vec3;
  /** The section's size at each point of the path, across and along its height. */
  scale?: readonly (readonly [number, number])[];
  /** Which ends are closed (default both); a closed path has none. */
  caps?: 'both' | 'start' | 'end' | 'none';
  /** The path runs back into its first point. */
  closed?: boolean;
}

const v = (p: Vec3): Vector3 => new Vector3(p[0], p[1], p[2]);

/** Collects corners and triangles; a triangle is wound to face the way its corners' normals do. */
class Builder {
  readonly position: number[] = [];
  readonly normal: number[] = [];
  readonly index: number[] = [];

  corner(p: Vector3, n: Vector3): number {
    this.position.push(p.x, p.y, p.z);
    this.normal.push(n.x, n.y, n.z);
    return this.position.length / 3 - 1;
  }

  triangle(a: number, b: number, c: number): void {
    const at = (list: number[], i: number) => new Vector3(list[i * 3]!, list[i * 3 + 1]!, list[i * 3 + 2]!);
    const pa = at(this.position, a), face = at(this.position, b).sub(pa).cross(at(this.position, c).sub(pa));
    if (face.length() < 1e-12) return;
    const facing = at(this.normal, a).add(at(this.normal, b)).add(at(this.normal, c));
    if (face.dot(facing) >= 0) this.index.push(a, b, c);
    else this.index.push(a, c, b);
  }

  build(finish: Finish): BufferGeometry {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.position, 3));
    g.setAttribute('normal', new Float32BufferAttribute(this.normal, 3));
    g.setIndex(this.index);
    return finished(g, finish);
  }
}

/** Writes the finish into every vertex. */
export function finished(g: BufferGeometry, finish: Finish): BufferGeometry {
  const c = new Color(finish.colour), n = g.getAttribute('position').count;
  const colour = new Float32Array(n * 3), surface = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    colour.set([c.r, c.g, c.b], i * 3);
    surface.set([finish.roughness, finish.metalness ?? 0, finish.tint ?? 0, finish.grain ?? 0], i * 4);
  }
  g.setAttribute('color', new Float32BufferAttribute(colour, 3));
  g.setAttribute('surface', new Float32BufferAttribute(surface, 4));
  return g;
}

/** The section carried along the path. A round section with a varying `scale` is a tapered pole. */
export function sweep(path: readonly Vec3[], section: Section, finish: Finish, options: SweepOptions = {}): BufferGeometry {
  const points = path.map(v), n = points.length, closed = options.closed ?? false;
  const out = new Builder();
  const tangent = (i: number): Vector3 => {
    const before = closed ? points[(i + n - 1) % n]! : points[Math.max(i - 1, 0)]!, after = closed ? points[(i + 1) % n]! : points[Math.min(i + 1, n - 1)]!;
    const a = points[i]!.clone().sub(before).normalize(), b = after.clone().sub(points[i]!).normalize();
    return a.add(b).normalize();
  };
  const frames: { across: Vector3; up: Vector3; along: Vector3 }[] = [];
  for (let i = 0; i < n; i++) {
    const along = tangent(i);
    let across: Vector3;
    if (options.side) across = v(options.side);
    else if (i === 0) across = Math.abs(along.y) > 0.9 ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0).cross(along);
    else across = frames[i - 1]!.across.clone();
    across.addScaledVector(along, -across.dot(along)).normalize();
    frames.push({ across, up: along.clone().cross(across), along });
  }
  const place = (i: number, s: SectionPoint): Vector3 => {
    const { across, up } = frames[i]!, [sx, sy] = options.scale?.[i] ?? [1, 1];
    return points[i]!.clone().addScaledVector(across, s.x * sx).addScaledVector(up, s.y * sy);
  };
  const corners = points.map((_, i) => section.points.map((s) => {
    const { across, up, along } = frames[i]!, [sx, sy] = options.scale?.[i] ?? [1, 1];
    const normal = across.clone().multiplyScalar(s.nx / sx).addScaledVector(up, s.ny / sy).normalize();
    if (options.scale) {
      // Where the bar grows thicker along the path its sides lean back.
      const a = Math.max(i - 1, 0), b = Math.min(i + 1, n - 1), run = place(b, s).sub(place(a, s)), length = run.dot(along);
      if (Math.abs(length) > 1e-6) normal.addScaledVector(along, -run.dot(normal) / length).normalize();
    }
    return out.corner(place(i, s), normal);
  }));
  const m = section.points.length;
  for (let i = 0; i + 1 < n || (closed && i < n); i++) {
    const a = corners[i]!, b = corners[(i + 1) % n]!;
    for (let k = 0; k < (section.open ? m - 1 : m); k++) {
      const l = (k + 1) % m;
      out.triangle(a[k]!, b[k]!, b[l]!);
      out.triangle(a[k]!, b[l]!, a[l]!);
    }
  }
  const caps = closed || section.open ? 'none' : options.caps ?? 'both';
  const cap = (i: number, dir: 1 | -1): void => {
    const normal = frames[i]!.along.clone().multiplyScalar(dir);
    const ring = section.points.filter((s, k) => {
      const before = section.points[(k + m - 1) % m]!;
      return s.x !== before.x || s.y !== before.y;
    }).map((s) => out.corner(place(i, s), normal));
    for (let k = 1; k + 1 < ring.length; k++) out.triangle(ring[0]!, ring[k]!, ring[k + 1]!);
  };
  if (caps === 'both' || caps === 'start') cap(0, -1);
  if (caps === 'both' || caps === 'end') cap(n - 1, 1);
  return out.build(finish);
}

/** A straight round bar between two points, its radius `r0` at one end and `r1` at the other. */
export const bar = (a: Vec3, b: Vec3, r0: number, r1: number, sides: number, finish: Finish, caps: SweepOptions['caps'] = 'none'): BufferGeometry =>
  sweep([a, b], round(1, sides), finish, { scale: [[r0, r0], [r1, r1]], caps });

/** A box about its centre; `without` leaves faces out ('+y', '-z', ...). */
export function box(centre: Vec3, size: Vec3, finish: Finish, without: readonly string[] = []): BufferGeometry {
  const out = new Builder();
  for (const axis of [0, 1, 2] as const) {
    for (const sign of [1, -1] as const) {
      if (without.includes(`${sign > 0 ? '+' : '-'}${'xyz'[axis]}`)) continue;
      const normal = new Vector3().setComponent(axis, sign), b = (axis + 1) % 3, c = (axis + 2) % 3;
      const [p, q, r, s] = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([u, w]) => {
        const at = v(centre);
        at.setComponent(axis, at.getComponent(axis) + (sign * size[axis]) / 2);
        at.setComponent(b, at.getComponent(b) + (u * size[b]!) / 2);
        at.setComponent(c, at.getComponent(c) + (w * size[c]!) / 2);
        return out.corner(at, normal);
      }) as [number, number, number, number];
      out.triangle(p, q, r);
      out.triangle(p, r, s);
    }
  }
  return out.build(finish);
}

/** A board lying along x with its long edges rounded. */
export const slat = (centre: Vec3, length: number, width: number, thick: number, tilt: number, bevel: number, finish: Finish): BufferGeometry =>
  // Seen along x the section's x runs back (+z), its y up.
  sweep([[-length / 2, 0, 0], [length / 2, 0, 0]], rect(width, thick, bevel), finish, { side: [0, 0, 1] }).rotateX(tilt).translate(...centre);

/**
 * A shape turned about the y axis. The profile runs so that the outside lies on its right hand: from the foot up; a
 * corner is sharp where its point is given twice.
 */
export function turned(profile: readonly (readonly [radius: number, y: number])[], sides: number, finish: Finish): BufferGeometry {
  const out = new Builder();
  const runs: (readonly [number, number])[][] = [[]];
  profile.forEach((p, i) => {
    const before = profile[i - 1];
    if (before && before[0] === p[0] && before[1] === p[1]) runs.push([]);
    runs.at(-1)!.push(p);
  });
  for (const run of runs) {
    if (run.length < 2) continue;
    const slope = (i: number): [number, number] => {
      const a = run[i]!, b = run[i + 1]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
    };
    const rings = run.map(([r, y], i) => {
      const before = slope(Math.max(i - 1, 0)), after = slope(Math.min(i, run.length - 2));
      const nr = before[0] + after[0], ny = before[1] + after[1];
      return Array.from({ length: sides + 1 }, (_, k) => {
        const a = (k / sides) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        return out.corner(new Vector3(r * c, y, r * s), new Vector3(nr * c, ny, nr * s).normalize());
      });
    });
    for (let i = 0; i + 1 < rings.length; i++) {
      for (let k = 0; k < sides; k++) {
        const a = rings[i]!, b = rings[i + 1]!;
        out.triangle(a[k]!, b[k]!, b[k + 1]!);
        out.triangle(a[k]!, b[k + 1]!, a[k + 1]!);
      }
    }
  }
  return out.build(finish);
}

/** Flat triangles given corner by corner, all facing `normal`: plates, spokes, the sheets of a far model. */
export function flat(triangles: readonly (readonly [Vec3, Vec3, Vec3])[], normal: Vec3, finish: Finish): BufferGeometry {
  const out = new Builder(), n = v(normal).normalize();
  for (const t of triangles) {
    const [a, b, c] = t.map((p) => out.corner(v(p), n)) as [number, number, number];
    out.triangle(a, b, c);
  }
  return out.build(finish);
}

/** The parts as one geometry with shared vertices. */
export function merged(parts: readonly BufferGeometry[]): BufferGeometry {
  const g = mergeGeometries([...parts]);
  if (!g) throw new Error('Could not merge the parts of a street furniture model');
  return mergeVertices(g, 1e-5);
}

export const triangles = (g: BufferGeometry): number => (g.index?.count ?? g.getAttribute('position').count) / 3;
