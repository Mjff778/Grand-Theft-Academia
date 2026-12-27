/**
 * An animal's flesh as a distance field (docs/superpowers/specs/2026-12-18-animal-models.md): muscles are cones and
 * ellipsoids melted into one another, so that legs, neck and head grow out of the body with no seam between them. Every
 * muscle hangs on a bone and knows how its coat lies, and a point of the skin takes both from the muscles nearest it.
 * The body is the same on both sides: a muscle is given on the right (+z) and a bone ending in "$" stands for a pair.
 */
export type Vec3 = readonly [x: number, y: number, z: number];

interface Common {
  /** The bone it moves with; "leg$" is "legR" on the right and "legL" on the left. */
  bone: string;
  /** How far it melts into what is there already (m). */
  melt: number;
  /** Which way its coat lies, and how long it is (m). */
  lie?: Vec3;
  coat?: number;
  /** Cut out of the flesh instead of added to it. */
  carve?: boolean;
}

/** A cone with round ends, from radius `ra` at `a` to `rb` at `b`; `flat` below 1 narrows it across (z). */
export interface Cone extends Common { a: Vec3; b: Vec3; ra: number; rb: number; flat?: number }
/** An ellipsoid, pitched nose up by `pitch` and then turned by `yaw` about y (radians). */
export interface Egg extends Common { at: Vec3; radii: Vec3; pitch?: number; yaw?: number }
export type Muscle = Cone | Egg;

type Distance = (x: number, y: number, z: number) => number;

function coneDistance({ a, b, ra, rb, flat = 1 }: Cone): Distance {
  const [ax, ay, az] = a;
  const bx = b[0] - ax, by = b[1] - ay, bz = (b[2] - az) / flat;
  const l2 = bx * bx + by * by + bz * bz, rr = ra - rb, a2 = l2 - rr * rr, il2 = 1 / l2, shrink = Math.min(flat, 1);
  return (x, y, z) => {
    const px = x - ax, py = y - ay, pz = (z - az) / flat;
    const along = px * bx + py * by + pz * bz, rest = along - l2;
    const qx = px * l2 - bx * along, qy = py * l2 - by * along, qz = pz * l2 - bz * along;
    const x2 = qx * qx + qy * qy + qz * qz, y2 = along * along * l2, z2 = rest * rest * l2;
    const k = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(rest) * a2 * z2 > k) return (Math.sqrt(x2 + z2) * il2 - rb) * shrink;
    if (Math.sign(along) * a2 * y2 < k) return (Math.sqrt(x2 + y2) * il2 - ra) * shrink;
    return ((Math.sqrt(x2 * a2 * il2) + along * rr) * il2 - ra) * shrink;
  };
}

function eggDistance({ at, radii, pitch = 0, yaw = 0 }: Egg): Distance {
  const cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
  const [rx, ry, rz] = radii;
  return (x, y, z) => {
    const px = x - at[0], py = y - at[1], pz = z - at[2];
    // Back out of the yaw, then out of the pitch.
    const ux = px * cy - pz * sy, w = px * sy + pz * cy;
    const u = ux * cp + py * sp, v = py * cp - ux * sp;
    const k0 = Math.hypot(u / rx, v / ry, w / rz);
    if (k0 < 1e-6) return -Math.min(rx, ry, rz);
    return (k0 * (k0 - 1)) / Math.hypot(u / (rx * rx), v / (ry * ry), w / (rz * rz));
  };
}

export interface SkinPoint {
  /** Bones and how much each holds the point, the most first; they sum to 1. */
  bones: readonly (readonly [bone: string, weight: number])[];
  lie: Vec3;
  coat: number;
}

/** At a joint, the muscles of both bones share what lies within about this far of both (m). */
const SHARE = 0.011;

export class Flesh {
  private readonly muscles: readonly { muscle: Muscle; distance: Distance }[];

  constructor(muscles: readonly Muscle[]) {
    this.muscles = muscles.map((muscle) => ({ muscle, distance: 'a' in muscle ? coneDistance(muscle) : eggDistance(muscle) }));
  }

  /** How far the point is from the skin (m), below 0 inside. Melted parts bend the scale a little. */
  distance(x: number, y: number, z: number): number {
    const side = Math.abs(z);
    let d = Infinity;
    for (const { muscle: { melt, carve }, distance } of this.muscles) {
      const own = distance(x, y, side);
      if (carve) {
        const h = Math.max(melt - Math.abs(d + own), 0) / melt;
        d = Math.max(d, -own) + h * h * melt * 0.25;
      } else if (d === Infinity) d = own;
      else {
        const h = Math.max(melt - Math.abs(d - own), 0) / melt;
        d = Math.min(d, own) - h * h * melt * 0.25;
      }
    }
    return d;
  }

  /** Which way is out at a point, as a unit vector. */
  out(x: number, y: number, z: number): Vec3 {
    const e = 0.0006;
    const nx = this.distance(x + e, y, z) - this.distance(x - e, y, z);
    const ny = this.distance(x, y + e, z) - this.distance(x, y - e, z);
    const nz = this.distance(x, y, z + e) - this.distance(x, y, z - e);
    const l = Math.hypot(nx, ny, nz) || 1;
    return [nx / l, ny / l, nz / l];
  }

  /** The point of the skin reached from `from` (inside the flesh) going `way`, then `lift` metres further. */
  surface(from: Vec3, way: Vec3, lift = 0): Vec3 {
    const l = Math.hypot(...way), [dx, dy, dz] = [way[0] / l, way[1] / l, way[2] / l];
    const at = (t: number): number => this.distance(from[0] + dx * t, from[1] + dy * t, from[2] + dz * t);
    let t = 0;
    while (at(t) < 0 && t < 1) t += 0.002;
    let low = t - 0.002, high = t;
    for (let i = 0; i < 12; i++) {
      const mid = (low + high) / 2;
      if (at(mid) < 0) low = mid;
      else high = mid;
    }
    return [from[0] + dx * (high + lift), from[1] + dy * (high + lift), from[2] + dz * (high + lift)];
  }

  /** What the nearest muscles make of a point of the skin. */
  describe(x: number, y: number, z: number): SkinPoint {
    const side = Math.abs(z), away = this.muscles.map(({ muscle, distance }) => (muscle.carve ? Infinity : distance(x, y, side)));
    const nearest = Math.min(...away);
    const held = new Map<string, number>();
    let lx = 0, ly = 0, lz = 0, coat = 0, total = 0;
    this.muscles.forEach(({ muscle }, i) => {
      const w = Math.exp((nearest - away[i]!) / SHARE);
      if (w < 0.004) return;
      const bone = muscle.bone.replace('$', z >= 0 ? 'R' : 'L');
      held.set(bone, (held.get(bone) ?? 0) + w);
      const lie = muscle.lie ?? [-1, -0.2, 0];
      lx += lie[0] * w;
      ly += lie[1] * w;
      lz += lie[2] * w;
      coat += (muscle.coat ?? 0) * w;
      total += w;
    });
    const most = [...held].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const sum = most.reduce((s, [, w]) => s + w, 0);
    return { bones: most.map(([bone, w]) => [bone, w / sum] as const), lie: [lx / total, ly / total, z < 0 ? -lz / total : lz / total], coat: coat / total };
  }
}

/** Planes from `from` to at least `to`, `step(v)` metres apart at v. */
export function planes(from: number, to: number, step: (v: number) => number): number[] {
  const at = [from];
  while (at[at.length - 1]! < to) at.push(at[at.length - 1]! + step(at[at.length - 1]!));
  return at;
}

/** Planes across the body, the same on both sides of the middle, which falls halfway between two. */
export function acrossPlanes(to: number, step: (v: number) => number): number[] {
  const half = planes(step(0) / 2, to, step);
  return [...half.map((v) => -v).reverse(), ...half];
}

/** `swell` is how far it lies outside the flesh (m). */
export interface Skin { positions: number[]; normals: number[]; index: number[]; swell: number }
export interface Grid { x: readonly number[]; y: readonly number[]; z: readonly number[] }

/** A block of this many planes is looked at as a whole first: most of the grid is far from the skin. */
const BLOCK = 4;

/**
 * The skin as one closed mesh, by surface nets over planes that may lie closer where there is more to see: one vertex to
 * each cell the skin passes through, moved onto it. `swell` moves the skin out everywhere (m).
 */
export function skinOf(flesh: Flesh, { x, y, z }: Grid, swell = 0): Skin {
  const nx = x.length, ny = y.length, nz = z.length, half = nz / 2;
  if (!Number.isInteger(half)) throw new Error('the planes across an animal must come in pairs (acrossPlanes)');
  const at = (i: number, j: number, k: number): number => (k * ny + j) * nx + i;
  const values = new Float32Array(nx * ny * nz);
  const field = (px: number, py: number, pz: number): number => flesh.distance(px, py, pz) - swell;

  for (let k0 = half; k0 < nz; k0 += BLOCK) for (let j0 = 0; j0 < ny; j0 += BLOCK) for (let i0 = 0; i0 < nx; i0 += BLOCK) {
    // One plane further than its own, so that no edge between two blocks is missed.
    const i1 = Math.min(i0 + BLOCK, nx - 1), j1 = Math.min(j0 + BLOCK, ny - 1), k1 = Math.min(k0 + BLOCK, nz - 1);
    const reach = Math.hypot(x[i1]! - x[i0]!, y[j1]! - y[j0]!, z[k1]! - z[k0]!) / 2;
    const middle = field((x[i0]! + x[i1]!) / 2, (y[j0]! + y[j1]!) / 2, (z[k0]! + z[k1]!) / 2);
    const clear = Math.abs(middle) > reach * 2 + 0.01;
    for (let k = k0; k < Math.min(k0 + BLOCK, nz); k++) for (let j = j0; j < Math.min(j0 + BLOCK, ny); j++) for (let i = i0; i < Math.min(i0 + BLOCK, nx); i++) {
      values[at(i, j, k)] = values[at(i, j, nz - 1 - k)] = clear ? middle : field(x[i]!, y[j]!, z[k]!);
    }
  }

  const positions: number[] = [], normals: number[] = [], index: number[] = [];
  const vertexOf = new Int32Array(nx * ny * nz).fill(-1);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let sx = 0, sy = 0, sz = 0, crossings = 0;
    const cross = (i0: number, j0: number, k0: number, i1: number, j1: number, k1: number): void => {
      const a = values[at(i0, j0, k0)]!, b = values[at(i1, j1, k1)]!;
      if (a < 0 === b < 0) return;
      const t = a / (a - b);
      sx += x[i0]! + (x[i1]! - x[i0]!) * t;
      sy += y[j0]! + (y[j1]! - y[j0]!) * t;
      sz += z[k0]! + (z[k1]! - z[k0]!) * t;
      crossings++;
    };
    for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) {
      cross(i, j + u, k + v, i + 1, j + u, k + v);
      cross(i + u, j, k + v, i + u, j + 1, k + v);
      cross(i + u, j + v, k, i + u, j + v, k + 1);
    }
    if (crossings === 0) continue;
    const p: [number, number, number] = [sx / crossings, sy / crossings, sz / crossings];
    const most = Math.max(x[i + 1]! - x[i]!, y[j + 1]! - y[j]!, z[k + 1]! - z[k]!) / 2;
    let n = flesh.out(...p);
    for (let pass = 0; pass < 2; pass++) {
      const d = Math.min(Math.max(field(...p), -most), most);
      for (let c = 0; c < 3; c++) p[c] = p[c]! - n[c]! * d;
      n = flesh.out(...p);
    }
    vertexOf[at(i, j, k)] = positions.length / 3;
    positions.push(...p);
    normals.push(...n);
  }

  const apart = (a: number, b: number): number => Math.hypot(
    positions[a * 3]! - positions[b * 3]!, positions[a * 3 + 1]! - positions[b * 3 + 1]!, positions[a * 3 + 2]! - positions[b * 3 + 2]!,
  );
  const quad = (corners: readonly [number, number, number, number], outwards: boolean): void => {
    const [a, b, c, d] = outwards ? corners : [corners[3], corners[2], corners[1], corners[0]];
    if (apart(a, c) <= apart(b, d)) index.push(a, b, c, a, c, d);
    else index.push(a, b, d, b, c, d);
  };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const here = values[at(i, j, k)]! < 0;
    const v = (di: number, dj: number, dk: number): number => vertexOf[at(i - di, j - dj, k - dk)]!;
    if (here !== values[at(i + 1, j, k)]! < 0) quad([v(0, 1, 1), v(0, 0, 1), v(0, 0, 0), v(0, 1, 0)], here);
    if (here !== values[at(i, j + 1, k)]! < 0) quad([v(1, 0, 1), v(1, 0, 0), v(0, 0, 0), v(0, 0, 1)], here);
    if (here !== values[at(i, j, k + 1)]! < 0) quad([v(1, 1, 0), v(0, 1, 0), v(0, 0, 0), v(1, 0, 0)], here);
  }
  return { positions, normals, index, swell };
}
