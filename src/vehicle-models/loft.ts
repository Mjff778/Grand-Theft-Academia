import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from 'three';

/** Half a cross-section at `x`: from the bottom edge up and over to the centre line; z ≥ 0. Every section has as many points. */
export interface Section { x: number; points: readonly (readonly [z: number, y: number])[] }

export interface LoftOptions {
  /** Segments along x, and per pair of neighbouring points. */
  along: number; across: number;
  /** x values that must fall on the grid (door edges, arches). */
  extraX?: readonly number[];
  /** Point indices where the surface has a sharp edge. */
  creases?: readonly number[];
  /**
   * Moves t = 0 to height edge(x) and squeezes t in 0…upTo above it (wheel arches). The surface itself stays as it is; only
   * the part of it below edge(x) is left out. The section must rise from 0 to upTo, without creases between them.
   */
  bottom?: { edge(x: number): number; upTo: number };
}

/** A place on the surface: t as in the options, and the pair of points (t in seg … seg + 1) whose curve it is read from. */
interface Place { x: number; t: number; seg: number }
interface Corner extends Place { colour: string }

/** Half the step (m) the surface is differenced over along x for its normals. */
const DX = 1e-4;
/** A triangle smaller than this (twice its area, m²) is left out. */
const TINY = 1e-10;
/** A strip is straight between two points when the surface between them strays no farther than this (m) or turns less than this (radians). */
const STRIP_SAG = 4e-4;
const STRIP_TURN = 0.12;

/** Positions, normals and, when given, colours and uvs, three corners a triangle. */
class Mesher {
  private readonly position: number[] = [];
  private readonly normal: number[] = [];
  private readonly colour: number[] = [];
  private readonly uv: number[] = [];
  private static readonly ab = new Vector3();
  private static readonly ac = new Vector3();

  /** The triangle a, b, c, wound to face the way its normals do; nothing when it has no area. */
  triangle(p: readonly [Vector3, Vector3, Vector3], n: readonly [Vector3, Vector3, Vector3], hex?: string, uv?: readonly (readonly [number, number])[]): void {
    const face = Mesher.ab.subVectors(p[1], p[0]).cross(Mesher.ac.subVectors(p[2], p[0]));
    if (face.length() < TINY) return;
    const facing = face.dot(n[0]) + face.dot(n[1]) + face.dot(n[2]);
    const c = hex === undefined ? null : new Color(hex);
    for (const k of facing >= 0 ? [0, 1, 2] as const : [0, 2, 1] as const) {
      this.position.push(p[k].x, p[k].y, p[k].z);
      this.normal.push(n[k].x, n[k].y, n[k].z);
      if (c) this.colour.push(c.r, c.g, c.b);
      if (uv) this.uv.push(...uv[k]!);
    }
  }

  build(): BufferGeometry {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.position, 3));
    g.setAttribute('normal', new Float32BufferAttribute(this.normal, 3));
    if (this.colour.length > 0) g.setAttribute('color', new Float32BufferAttribute(this.colour, 3));
    if (this.uv.length > 0) g.setAttribute('uv', new Float32BufferAttribute(this.uv, 2));
    return g;
  }
}

/**
 * A smooth surface through cross-sections, the same on both sides of the centre line: Catmull-Rom curves (weighted by
 * the distance between neighbours) along x and along each section, broken at the creases. Over the centre line a section
 * runs on into its own mirror image, so there is no ridge there.
 */
export class LoftSurface {
  private readonly sections: readonly Section[];
  private readonly options: LoftOptions;
  /** Points a section. */
  private readonly count: number;
  private readonly creases: ReadonlySet<number>;
  private readonly xs: readonly number[];
  private readonly controls = new Map<number, Float64Array>();
  private readonly bottoms = new Map<number, number>();

  constructor(sections: readonly Section[], options: LoftOptions) {
    const first = sections[0];
    if (!first || sections.length < 2) throw new Error('A loft needs two sections or more');
    for (const [i, s] of sections.entries()) {
      if (s.points.length !== first.points.length || s.points.length < 2) throw new Error(`Loft section ${i} (x ${s.x}) has ${s.points.length} points, the first has ${first.points.length}`);
      if (i > 0 && s.x <= sections[i - 1]!.x) throw new Error(`Loft section ${i} (x ${s.x}) does not lie ahead of the one before`);
    }
    this.sections = sections;
    this.options = options;
    this.count = first.points.length;
    this.creases = new Set(options.creases);
    this.xs = this.gridX();
  }

  private get x0(): number { return this.sections[0]!.x; }
  private get x1(): number { return this.sections.at(-1)!.x; }

  /** The grid along x: even steps, the nearest one moved onto each extra value, or a line added where none is near. */
  private gridX(): number[] {
    const { along, extraX = [] } = this.options;
    const step = (this.x1 - this.x0) / along;
    const fixed = [...new Set(extraX)].filter((x) => x > this.x0 + 1e-6 && x < this.x1 - 1e-6);
    const even = Array.from({ length: along + 1 }, (_, k) => (k === along ? this.x1 : this.x0 + k * step));
    const kept = even.filter((x, k) => k === 0 || k === along || fixed.every((f) => Math.abs(f - x) > step * 0.4));
    return [...kept, ...fixed].sort((a, b) => a - b);
  }

  /** The section's points at x, as z, y, z, y … */
  private controlsAt(at: number): Float64Array {
    const x = Math.min(Math.max(at, this.x0), this.x1);
    const known = this.controls.get(x);
    if (known) return known;
    const s = this.sections;
    let i = 0;
    while (i < s.length - 2 && x > s[i + 1]!.x) i++;
    const a = s[i]!, b = s[i + 1]!, before = s[i - 1], after = s[i + 2];
    const h = b.x - a.x, u = (x - a.x) / h;
    const out = new Float64Array(this.count * 2);
    for (let j = 0; j < this.count; j++) {
      for (const k of [0, 1] as const) {
        const pa = a.points[j]![k], pb = b.points[j]![k], slope = (pb - pa) / h;
        let ma = slope, mb = slope;
        if (before) { const hp = a.x - before.x; ma = (h * ((pa - before.points[j]![k]) / hp) + hp * slope) / (h + hp); }
        if (after) { const hn = after.x - b.x; mb = (hn * slope + h * ((after.points[j]![k] - pb) / hn)) / (h + hn); }
        out[j * 2 + k] = hermite(pa, ma * h, pb, mb * h, u);
      }
    }
    this.controls.set(x, out);
    return out;
  }

  /** Where the curve through the section at x is at t, and which way it runs there. */
  private curve(x: number, t: number, seg: number): { z: number; y: number; dz: number; dy: number } {
    const c = this.controlsAt(x), n = this.count;
    const chord = (j: number): [z: number, y: number, length: number] => {
      // Past a last point on the centre line comes the mirror image of the one before it.
      const z = j === n - 1 ? -c[(n - 2) * 2]! : c[(j + 1) * 2]!;
      const y = j === n - 1 ? c[(n - 2) * 2 + 1]! : c[(j + 1) * 2 + 1]!;
      const dz = z - c[j * 2]!, dy = y - c[j * 2 + 1]!;
      return [dz, dy, Math.hypot(dz, dy)];
    };
    const own = chord(seg);
    const h = own[2];
    /** The tangent at point j, per metre of chord. */
    const tangent = (j: number): [number, number] => {
      const unit = ([dz, dy, l]: [number, number, number]): [number, number] => (l > 1e-9 ? [dz / l, dy / l] : [0, 0]);
      const centred = j === n - 1 && Math.abs(c[j * 2]!) < 1e-9;
      if (this.creases.has(j) || j === 0 || (j === n - 1 && !centred)) return unit(own);
      const p = chord(j - 1), q = chord(j);
      if (p[2] < 1e-9) return unit(q);
      if (q[2] < 1e-9) return unit(p);
      const [pz, py] = unit(p), [qz, qy] = unit(q), w = p[2] + q[2];
      return [(q[2] * pz + p[2] * qz) / w, (q[2] * py + p[2] * qy) / w];
    };
    const [az, ay] = tangent(seg), [bz, by] = tangent(seg + 1);
    const u = t - seg, z0 = c[seg * 2]!, y0 = c[seg * 2 + 1]!, z1 = c[seg * 2 + 2]!, y1 = c[seg * 2 + 3]!;
    return {
      z: hermite(z0, az * h, z1, bz * h, u), y: hermite(y0, ay * h, y1, by * h, u),
      dz: hermiteSlope(z0, az * h, z1, bz * h, u), dy: hermiteSlope(y0, ay * h, y1, by * h, u),
    };
  }

  private segment(t: number): number {
    return Math.min(Math.max(Math.floor(t), 0), this.count - 2);
  }

  /** The place with the bottom edge taken into account. */
  private lifted({ x, t, seg }: Place): Place {
    const { bottom } = this.options;
    if (!bottom || t > bottom.upTo || seg >= bottom.upTo) return { x, t, seg };
    let from = this.bottoms.get(x);
    if (from === undefined) {
      const height = bottom.edge(x);
      const yAt = (v: number) => this.curve(x, v, this.segment(v)).y;
      let lo = 0, hi = bottom.upTo;
      if (yAt(0) >= height) hi = 0;
      else for (let k = 0; k < 40; k++) {
        const mid = (lo + hi) / 2;
        if (yAt(mid) < height) lo = mid;
        else hi = mid;
      }
      from = hi;
      this.bottoms.set(x, from);
    }
    const v = from + (bottom.upTo - from) * (t / bottom.upTo);
    return { x, t: v, seg: Math.min(this.segment(v), Math.ceil(bottom.upTo) - 1) };
  }

  private pointAt(place: Place, side: -1 | 1): Vector3 {
    const p = this.lifted(place);
    const { z, y } = this.curve(p.x, p.t, p.seg);
    return new Vector3(Math.min(Math.max(p.x, this.x0), this.x1), y, z * side);
  }

  private normalAt(place: Place, side: -1 | 1): Vector3 {
    const p = this.lifted(place);
    const middle = (this.x0 + this.x1) / 2;
    // Where the points of a section run together the curve has no direction: the normal is read a little farther in.
    for (const inward of [0, 0.001, 0.01, 0.05]) {
      const x = p.x + Math.sign(middle - p.x) * inward;
      const a = Math.max(x - DX, this.x0), b = Math.min(x + DX, this.x1);
      const back = this.curve(a, p.t, p.seg), on = this.curve(b, p.t, p.seg), here = this.curve(x, p.t, p.seg);
      const along = new Vector3(b - a, on.y - back.y, on.z - back.z).normalize();
      const n = along.cross(new Vector3(0, here.dy, here.dz));
      if (n.length() < 1e-7) continue;
      n.normalize();
      n.z *= side;
      return n;
    }
    return new Vector3(0, 1, 0);
  }

  /** t counts points along the section (1.5 is halfway between the second and the third); side −1 left, 1 right. */
  point(x: number, t: number, side: -1 | 1): Vector3 {
    return this.pointAt({ x, t, seg: this.segment(t) }, side);
  }

  normal(x: number, t: number, side: -1 | 1): Vector3 {
    return this.normalAt({ x, t, seg: this.segment(t) }, side);
  }

  /**
   * Both sides, ends closed flat, vertex-coloured. A triangle over which `colourAt` changes is cut along the change, so a
   * colour border is as straight as it is drawn, not as the grid runs.
   */
  geometry(colourAt: (x: number, t: number) => string): BufferGeometry {
    const out = new Mesher();
    const { across } = this.options;
    for (const side of [1, -1] as const) {
      const points = new Map<string, readonly [Vector3, Vector3]>();
      const at = (c: Place): readonly [Vector3, Vector3] => {
        const key = `${c.x},${c.t},${c.seg}`;
        let v = points.get(key);
        if (!v) points.set(key, v = [this.pointAt(c, side), this.normalAt(c, side)]);
        return v;
      };
      const emit = (a: Place, b: Place, c: Place, hex: string): void => {
        const [pa, na] = at(a), [pb, nb] = at(b), [pc, nc] = at(c);
        out.triangle([pa, pb, pc], [na, nb, nc], hex);
      };
      for (let i = 0; i + 1 < this.xs.length; i++) {
        for (let seg = 0; seg < this.count - 1; seg++) {
          for (let k = 0; k < across; k++) {
            const x0 = this.xs[i]!, x1 = this.xs[i + 1]!, t0 = seg + k / across, t1 = seg + (k + 1) / across;
            const a = { x: x0, t: t0, seg }, b = { x: x1, t: t0, seg }, c = { x: x1, t: t1, seg }, d = { x: x0, t: t1, seg };
            cutByColour([a, b, c], colourAt, emit);
            cutByColour([a, c, d], colourAt, emit);
          }
        }
      }
    }
    for (const x of [this.x0, this.x1]) {
      const n = new Vector3(x === this.x0 ? -1 : 1, 0, 0);
      for (let seg = 0; seg < this.count - 1; seg++) {
        for (let k = 0; k < across; k++) {
          const t0 = seg + k / across, t1 = seg + (k + 1) / across, hex = colourAt(x, (t0 + t1) / 2);
          const [a, b, c, d] = [[t0, -1], [t1, -1], [t1, 1], [t0, 1]].map(([t, side]) => this.pointAt({ x, t: t!, seg }, side as -1 | 1)) as [Vector3, Vector3, Vector3, Vector3];
          out.triangle([a, b, c], [n, n, n], hex);
          out.triangle([a, c, d], [n, n, n], hex);
        }
      }
    }
    return out.build();
  }

  /** A ribbon `width` m wide lying `lift` m over the surface along a path: door gaps, mouldings. */
  strip(path: readonly (readonly [x: number, t: number])[], side: -1 | 1, width: number, lift: number, hex: string): BufferGeometry {
    const stops: (readonly [number, number])[] = [path[0]!];
    const follow = (a: readonly [number, number], b: readonly [number, number], depth: number): void => {
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
      const pa = this.point(...a, side), pb = this.point(...b, side), pm = this.point(...mid, side);
      const turn = this.normal(...a, side).angleTo(this.normal(...b, side));
      if (depth < 7 && (pm.distanceTo(pa.add(pb).multiplyScalar(0.5)) > STRIP_SAG || turn > STRIP_TURN)) {
        follow(a, mid, depth + 1);
        follow(mid, b, depth + 1);
      } else stops.push(b);
    };
    for (let i = 0; i + 1 < path.length; i++) follow(path[i]!, path[i + 1]!, 0);
    const p = stops.map((s) => this.point(...s, side)), n = stops.map((s) => this.normal(...s, side));
    const edges = p.map((q, i) => {
      const ahead = p[Math.min(i + 1, p.length - 1)]!.clone().sub(p[Math.max(i - 1, 0)]!);
      const out = n[i]!.clone().cross(ahead).normalize().multiplyScalar(width / 2);
      const base = q.clone().addScaledVector(n[i]!, lift);
      return [base.clone().sub(out), base.add(out)] as const;
    });
    const out = new Mesher();
    for (let i = 0; i + 1 < edges.length; i++) {
      const [a, b] = edges[i]!, [d, c] = edges[i + 1]!, na = n[i]!, nc = n[i + 1]!;
      out.triangle([a, d, c], [na, nc, nc], hex);
      out.triangle([a, c, b], [na, nc, na], hex);
    }
    return out.build();
  }

  /**
   * One piece of the surface over rows of places, each row with as many, `lift` m out, coloured cell by cell: a lamp that
   * runs round a corner. Over a crease (a row or a column of places lies on it) it is lifted along the middle of the two
   * sides' normals, so it stays whole there.
   */
  sheet(rows: readonly (readonly (readonly [x: number, t: number])[])[], side: -1 | 1, lift: number, colourAt: (row: number, column: number) => string): BufferGeometry {
    const corner = ([x, t]: readonly [number, number], cellSeg: number): readonly [Vector3, Vector3] => {
      const ridge = this.creases.has(t) && t !== 0 && t !== this.count - 1;
      // Only on a crease does it matter which side the cell lies on; elsewhere each corner has its own place on the curve.
      const seg = ridge ? (cellSeg < t ? t - 1 : t) : this.segment(t);
      const place = { x, t, seg }, p = this.pointAt(place, side), own = this.normalAt(place, side);
      if (!ridge) return [p.addScaledVector(own, lift), own];
      const n = own.clone().add(this.normalAt({ x, t, seg: seg === t ? t - 1 : t }, side)).normalize();
      return [p.addScaledVector(n, lift / Math.max(n.dot(own), 0.3)), n];
    };
    const out = new Mesher();
    for (let i = 0; i + 1 < rows.length; i++) {
      for (let k = 0; k + 1 < rows[i]!.length; k++) {
        const cell = [rows[i]![k]!, rows[i]![k + 1]!, rows[i + 1]![k + 1]!, rows[i + 1]![k]!] as const;
        const seg = this.segment(cell.reduce((sum, c) => sum + c[1], 0) / 4), hex = colourAt(i, k);
        const [a, b, c, d] = cell.map((place) => corner(place, seg)) as [readonly [Vector3, Vector3], readonly [Vector3, Vector3], readonly [Vector3, Vector3], readonly [Vector3, Vector3]];
        out.triangle([a[0], b[0], c[0]], [a[1], b[1], c[1]], hex);
        out.triangle([a[0], c[0], d[0]], [a[1], c[1], d[1]], hex);
      }
    }
    return out.build();
  }

  /** The surface between two x and two t, `lift` m out, with uv 0–1 reading left to right from outside: glass, lettering. */
  patch(x0: number, x1: number, t0: number, t1: number, side: -1 | 1, lift: number): BufferGeometry {
    const { across } = this.options;
    // On the body's own grid lines, so the patch runs level with the body's flat triangles and never dips through them.
    const within = (lines: readonly number[], a: number, b: number) => [a, ...lines.filter((v) => v > a + 1e-4 && v < b - 1e-4), b];
    const xs = within(this.xs, x0, x1);
    const ts = within(Array.from({ length: (this.count - 1) * across + 1 }, (_, k) => k / across), t0, t1);
    const corner = (x: number, t: number, seg: number) => {
      const n = this.normalAt({ x, t, seg }, side);
      const u = (x - x0) / (x1 - x0);
      return { p: this.pointAt({ x, t, seg }, side).addScaledVector(n, lift), n, uv: [side === 1 ? u : 1 - u, (t - t0) / (t1 - t0)] as const };
    };
    const out = new Mesher();
    for (let i = 0; i + 1 < xs.length; i++) {
      for (let k = 0; k + 1 < ts.length; k++) {
        const seg = this.segment((ts[k]! + ts[k + 1]!) / 2);
        const a = corner(xs[i]!, ts[k]!, seg), b = corner(xs[i + 1]!, ts[k]!, seg), c = corner(xs[i + 1]!, ts[k + 1]!, seg), d = corner(xs[i]!, ts[k + 1]!, seg);
        out.triangle([a.p, b.p, c.p], [a.n, b.n, c.n], undefined, [a.uv, b.uv, c.uv]);
        out.triangle([a.p, c.p, d.p], [a.n, c.n, d.n], undefined, [a.uv, c.uv, d.uv]);
      }
    }
    return out.build();
  }

  /** The piece between two slanted edges, `lift` m out: from `low` (back and front x) at t0 to `high` at t1. */
  slanted(t0: number, low: readonly [number, number], t1: number, high: readonly [number, number], side: -1 | 1, lift: number, columns: number, rows: number): BufferGeometry {
    const at = (u: number, v: number) => {
      const t = t0 + (t1 - t0) * v, back = low[0] + (high[0] - low[0]) * v, front = low[1] + (high[1] - low[1]) * v, x = back + (front - back) * u;
      const n = this.normal(x, t, side);
      return { p: this.point(x, t, side).addScaledVector(n, lift), n };
    };
    const out = new Mesher();
    for (let i = 0; i < columns; i++) {
      for (let k = 0; k < rows; k++) {
        const a = at(i / columns, k / rows), b = at((i + 1) / columns, k / rows), c = at((i + 1) / columns, (k + 1) / rows), d = at(i / columns, (k + 1) / rows);
        out.triangle([a.p, b.p, c.p], [a.n, b.n, c.n]);
        out.triangle([a.p, c.p, d.p], [a.n, c.n, d.n]);
      }
    }
    return out.build();
  }
}

function hermite(p: number, m: number, q: number, n: number, u: number): number {
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * m + (3 * u2 - 2 * u3) * q + (u3 - u2) * n;
}

function hermiteSlope(p: number, m: number, q: number, n: number, u: number): number {
  const u2 = u * u;
  return (6 * u2 - 6 * u) * p + (3 * u2 - 4 * u + 1) * m + (6 * u - 6 * u2) * q + (3 * u2 - 2 * u) * n;
}

/** Cuts a triangle of the (x, t) plane where `colourAt` changes along its edges, and emits the pieces, each in one colour. */
function cutByColour(tri: readonly [Place, Place, Place], colourAt: (x: number, t: number) => string, emit: (a: Place, b: Place, c: Place, hex: string) => void): void {
  const mx = (tri[0].x + tri[1].x + tri[2].x) / 3, mt = (tri[0].t + tri[1].t + tri[2].t) / 3;
  // A corner takes the colour just inside the triangle, so one lying on a border belongs to this triangle's side of it.
  const corner = (p: Place): Corner => ({ ...p, colour: colourAt(p.x + (mx - p.x) * 0.01, p.t + (mt - p.t) * 0.01) });
  const split = (a: Corner, b: Corner, c: Corner, depth: number): void => {
    if (a.colour === b.colour && b.colour === c.colour) emit(a, b, c, a.colour);
    else if (a.colour !== b.colour && b.colour === c.colour) {
      const m = changeBetween(a, b, colourAt), n = changeBetween(a, c, colourAt);
      emit(a, m, n, a.colour);
      emit(m, b, c, b.colour);
      emit(m, c, n, b.colour);
    } else if (b.colour !== c.colour && c.colour === a.colour) split(b, c, a, depth);
    else if (c.colour !== a.colour && a.colour === b.colour) split(c, a, b, depth);
    else if (depth >= 6) emit(a, b, c, a.colour);
    else {
      // Three colours in one triangle: cut it in two at the first change, and go on.
      const m = changeBetween(a, b, colourAt);
      split({ ...m, colour: a.colour }, c, a, depth + 1);
      split({ ...m, colour: b.colour }, b, c, depth + 1);
    }
  };
  split(corner(tri[0]), corner(tri[1]), corner(tri[2]), 0);
}

/** Where between two places the colour changes; the same for the triangles on both sides of the edge. */
function changeBetween(p: Corner, q: Corner, colourAt: (x: number, t: number) => string): Place {
  const [a, b] = p.x < q.x || (p.x === q.x && p.t <= q.t) ? [p, q] : [q, p];
  let lo = 0, hi = 1;
  for (let k = 0; k < 20; k++) {
    const u = (lo + hi) / 2;
    if (colourAt(a.x + (b.x - a.x) * u, a.t + (b.t - a.t) * u) === a.colour) lo = u;
    else hi = u;
  }
  const u = (lo + hi) / 2;
  return { x: a.x + (b.x - a.x) * u, t: a.t + (b.t - a.t) * u, seg: a.seg };
}
