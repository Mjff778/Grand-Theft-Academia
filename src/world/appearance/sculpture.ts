/**
 * Sculpture: rounded forms melted into one surface, for statues. A figure is a list of Forms, each a distance function
 * (cones with round ends, ellipsoids, flat-ended cones) with a radius `k` over which it blends into those before it;
 * `modelled` walks a grid over them and returns the surface as triangles (surface nets, each corner then moved onto the
 * true surface). Straps, cords and cloths are laid on the finished forms. Plain TypeScript, no three.js.
 *
 * Points are [u, v, h]: forward, to the figure's right, up; metres. Triangles come out counter-clockwise seen from
 * outside in that frame taken as right-handed; whoever places them in the world minds its handedness.
 */
export type P3 = readonly [u: number, v: number, h: number];

export interface Form {
  /** Distance to the form's surface, negative inside. */
  f(u: number, v: number, h: number): number;
  /** A ball that holds the form. */
  c: P3;
  r: number;
  /** Metres over which it melts into the forms before it; 0 for a hard edge. */
  k: number;
  /** Takes its volume away instead of adding it. */
  cut?: true;
}

/** Triangles as nine numbers each, and one number a triangle: how open to the air it lies, 0 (a deep fold) to 1. */
export interface Skin { positions: Float32Array; open: Float32Array }

const { min, max, abs, sqrt } = Math;
/** Math.hypot, which is many times slower. */
const hypot = (x: number, y: number, z = 0): number => sqrt(x * x + y * y + z * z);
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const between = (a: P3, b: P3, t: number): P3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** What `cone` and `limb` take besides their size: `flat` scales the width (v), `bump` adds a relief to the surface. */
export interface Shape { flat?: number; bump?(u: number, v: number, h: number): number }

/** A cone with round ends: radius `ra` round `a`, `rb` round `b`. */
export function cone(a: P3, b: P3, ra: number, rb: number, k = 0.06, { flat = 1, bump }: Shape = {}): Form {
  const av = a[1] / flat, bau = b[0] - a[0], bav = b[1] / flat - av, bah = b[2] - a[2];
  const l2 = bau * bau + bav * bav + bah * bah, rr = ra - rb, a2 = l2 - rr * rr, il2 = 1 / l2;
  const near = min(1, flat);
  const ball = (u: number, v: number, h: number): number => {
    const pu = u - a[0], pv = v / flat - av, ph = h - a[2];
    const y = pu * bau + pv * bav + ph * bah, z = y - l2;
    const xu = pu * l2 - bau * y, xv = pv * l2 - bav * y, xh = ph * l2 - bah * y;
    const x2 = xu * xu + xv * xv + xh * xh, y2 = y * y * l2, z2 = z * z * l2;
    const s = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(z) * a2 * z2 > s) return sqrt(x2 + z2) * il2 - rb;
    if (Math.sign(y) * a2 * y2 < s) return sqrt(x2 + y2) * il2 - ra;
    return (sqrt(x2 * a2 * il2) + y * rr) * il2 - ra;
  };
  const wide = max(1, flat);
  return {
    f: bump ? (u, v, h) => ball(u, v, h) * near - bump(u, v, h) : (u, v, h) => ball(u, v, h) * near,
    c: between(a, b, 0.5), r: hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2 + max(ra, rb) * wide + (bump ? 0.05 : 0), k,
  };
}

/** Cones from point to point: [u, v, h, radius] each. The first melts in over `k`, the others over `joint` (default k). */
export function limb(points: readonly (readonly [number, number, number, number])[], k = 0.06, shape: Shape = {}, joint = k): Form[] {
  return points.slice(1).map((b, i) => {
    const a = points[i]!;
    return cone([a[0], a[1], a[2]], [b[0], b[1], b[2]], a[3], b[3], i === 0 ? k : joint, shape);
  });
}

/** An ellipsoid of half-sizes `r` round `c`, its front end raised by `pitch` radians. */
export function egg(c: P3, r: P3, k = 0.06, pitch = 0, { bump }: Shape = {}): Form {
  const cs = Math.cos(pitch), sn = Math.sin(pitch), iu = 1 / r[0], iv = 1 / r[1], ih = 1 / r[2], least = min(...r);
  const f = (u: number, v: number, h: number): number => {
    const du = u - c[0], dh = h - c[2];
    const x = (du * cs + dh * sn) * iu, y = (v - c[1]) * iv, z = (dh * cs - du * sn) * ih;
    const k0 = hypot(x, y, z);
    if (k0 < 1e-6) return -least;
    return (k0 * (k0 - 1)) / hypot(x * iu, y * iv, z * ih);
  };
  return { f: bump ? (u, v, h) => f(u, v, h) - bump(u, v, h) : f, c, r: max(...r) + (bump ? 0.05 : 0), k };
}

/** A cone with flat ends: a hoof, a cuff. */
export function drum(a: P3, b: P3, ra: number, rb: number, k = 0.02): Form {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const, l = hypot(...d);
  return {
    f(u, v, h) {
      const pu = u - a[0], pv = v - a[1], ph = h - a[2];
      const y = (pu * d[0] + pv * d[1] + ph * d[2]) / l, x = sqrt(max(0, pu * pu + pv * pv + ph * ph - y * y));
      // In the plane of the axis: the slanting side and the two flat ends.
      const cax = max(0, x - (y < l / 2 ? ra : rb)), cay = abs(y - l / 2) - l / 2;
      const t = max(0, min(1, ((rb - x) * (rb - ra) + (l - y) * l) / ((rb - ra) ** 2 + l * l)));
      const cbx = x - rb + (rb - ra) * t, cby = y - l + l * t;
      const inside = cbx < 0 && cay < 0 ? -1 : 1;
      return inside * sqrt(min(cax * cax + cay * cay, cbx * cbx + cby * cby));
    },
    c: between(a, b, 0.5), r: hypot(l / 2, max(ra, rb)), k,
  };
}

export const cut = (form: Form): Form => ({ ...form, cut: true });

/** The forms turned about the upright through `pivot`, towards the figure's right (radians). */
export function turned(forms: readonly Form[], pivot: P3, yaw: number): Form[] {
  const cs = Math.cos(yaw), sn = Math.sin(yaw);
  return forms.map((form) => {
    const [cu, cv, ch] = form.c, du = cu - pivot[0], dv = cv - pivot[1];
    return {
      ...form, c: [pivot[0] + du * cs - dv * sn, pivot[1] + du * sn + dv * cs, ch],
      f: (u, v, h) => { const a = u - pivot[0], b = v - pivot[1]; return form.f(pivot[0] + a * cs + b * sn, pivot[1] - a * sn + b * cs, h); },
    };
  });
}
export function turnedPoint(p: P3, pivot: P3, yaw: number): P3 {
  const du = p[0] - pivot[0], dv = p[1] - pivot[1], cs = Math.cos(yaw), sn = Math.sin(yaw);
  return [pivot[0] + du * cs - dv * sn, pivot[1] + du * sn + dv * cs, p[2]];
}

/** The distance to all the forms together, each melted into those before it. */
export function distance(forms: readonly Form[], u: number, v: number, h: number): number {
  let d = 1e3;
  for (const form of forms) {
    const e = form.f(u, v, h), { k } = form;
    if (form.cut) {
      const w = k > 0 ? max(0, k - abs(d + e)) / k : 0;
      d = max(d, -e) + (w * w * k) / 4;
    } else {
      const w = k > 0 ? max(0, k - abs(d - e)) / k : 0;
      d = min(d, e) - (w * w * k) / 4;
    }
  }
  return d;
}

const EPS = 0.004;
function slope(forms: readonly Form[], [u, v, h]: P3): P3 {
  const gu = distance(forms, u + EPS, v, h) - distance(forms, u - EPS, v, h);
  const gv = distance(forms, u, v + EPS, h) - distance(forms, u, v - EPS, h);
  const gh = distance(forms, u, v, h + EPS) - distance(forms, u, v, h - EPS);
  const l = hypot(gu, gv, gh) || 1;
  return [gu / l, gv / l, gh / l];
}

/** The nearest point of the surface, about, `out` metres off it, and the way out there. */
export function onto(forms: readonly Form[], p: P3, out = 0): { at: P3; n: P3 } {
  let q = p, n: P3 = [0, 0, 1];
  for (let i = 0; i < 6; i++) {
    n = slope(forms, q);
    const d = distance(forms, ...q) - out;
    q = [q[0] - n[0] * d, q[1] - n[1] * d, q[2] - n[2] * d];
    if (abs(d) < 1e-4) break;
  }
  return { at: q, n };
}

const BRICK = 4;          // cells along a brick, the piece of the grid whose forms are picked once
const REACH = 0.2;        // m: how far off the surface `open` looks

/**
 * The surface of `forms` in cells of `cell` metres. `keep` leaves out the cells whose middle it returns false for: a
 * part modelled in finer cells elsewhere.
 */
export function modelled(forms: readonly Form[], cell: number, keep?: (u: number, v: number, h: number) => boolean): Skin {
  const solid = forms.filter((f) => !f.cut);
  const lo = [0, 1, 2].map((i) => min(...solid.map((f) => f.c[i]! - f.r)) - 2 * cell);
  const cells = [0, 1, 2].map((i) => Math.ceil((max(...solid.map((f) => f.c[i]! + f.r)) + 2 * cell - lo[i]!) / cell));
  const [nu, nv, nh] = cells as [number, number, number], S = BRICK + 1;
  const key = (i: number, j: number, k: number): number => (k * (nv + 2) + j) * (nu + 2) + i;
  /** By cell: its corner of the surface, and its number. */
  const corner = new Map<number, number>();
  const at: number[] = [], open: number[] = [];
  /** Cell edges the surface crosses, from a cell's lowest corner along one axis: i, j, k, axis, 1 when it comes out that way. */
  const crossings: number[] = [];
  const d = new Float64Array(S * S * S);
  // Melting swells a form by a quarter of `k`, and by more where several meet.
  const swell = min(0.1, 0.01 + 0.4 * max(...forms.map((f) => f.k))), half = (BRICK * cell) / 2, ball = half * sqrt(3) + swell;
  const kept = (i: number, j: number, k: number): boolean => !keep || keep(lo[0]! + (i + 0.5) * cell, lo[1]! + (j + 0.5) * cell, lo[2]! + (k + 0.5) * cell);
  const wanted = (bi: number, bj: number, bk: number): boolean => {
    for (let k = 0; k < BRICK; k++) for (let j = 0; j < BRICK; j++) for (let i = 0; i < BRICK; i++) if (kept(bi + i, bj + j, bk + k)) return true;
    return false;
  };
  const picked = (from: readonly Form[], u: number, v: number, h: number, within: number): Form[] =>
    from.filter((f) => hypot(u - f.c[0], v - f.c[1], h - f.c[2]) - f.r < within + f.k && f.f(u, v, h) < within + f.k);
  for (let bk = 0; bk < nh; bk += BRICK) for (let bj = 0; bj < nv; bj += BRICK) for (let bi = 0; bi < nu; bi += BRICK) {
    const mu = lo[0]! + bi * cell + half, mv = lo[1]! + bj * cell + half, mh = lo[2]! + bk * cell + half;
    if (keep && !wanted(bi, bj, bk)) continue;
    const near = picked(forms, mu, mv, mh, ball);
    if (!near.some((f) => !f.cut) || abs(distance(near, mu, mv, mh)) > ball) continue;
    const about = picked(forms, mu, mv, mh, ball + REACH);
    for (let k = 0, n = 0; k < S; k++) for (let j = 0; j < S; j++) for (let i = 0; i < S; i++, n++) {
      d[n] = distance(near, lo[0]! + (bi + i) * cell, lo[1]! + (bj + j) * cell, lo[2]! + (bk + k) * cell);
    }
    for (let k = 0; k < BRICK; k++) for (let j = 0; j < BRICK; j++) for (let i = 0; i < BRICK; i++) {
      const n0 = (k * S + j) * S + i;
      let su = 0, sv = 0, sh = 0, hits = 0;
      const edge = (n: number, m: number, i0: number, j0: number, k0: number, axis: number): void => {
        const a = d[n]!, b = d[m]!;
        if (a < 0 === b < 0) return;
        const t = a / (a - b);
        su += i0 + (axis === 0 ? t : 0); sv += j0 + (axis === 1 ? t : 0); sh += k0 + (axis === 2 ? t : 0);
        hits++;
      };
      for (let p = 0; p < 2; p++) for (let q = 0; q < 2; q++) {
        edge(n0 + (q * S + p) * S, n0 + (q * S + p) * S + 1, 0, p, q, 0);
        edge(n0 + q * S * S + p, n0 + (q * S + 1) * S + p, p, 0, q, 1);
        edge(n0 + q * S + p, n0 + (S + q) * S + p, p, q, 0, 2);
      }
      if (hits === 0) continue;
      const ci = bi + i, cj = bj + j, ck = bk + k;
      if (!kept(ci, cj, ck)) continue;
      let p: P3 = [lo[0]! + (ci + su / hits) * cell, lo[1]! + (cj + sv / hits) * cell, lo[2]! + (ck + sh / hits) * cell];
      let n: P3 = [0, 0, 1];
      for (let step = 0; step < 2; step++) {
        n = slope(near, p);
        const off = max(-cell, min(cell, distance(near, ...p)));
        p = [p[0] - n[0] * off, p[1] - n[1] * off, p[2] - n[2] * off];
      }
      const air = (r: number): number => max(0, min(1, distance(about, p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r) / r));
      corner.set(key(ci, cj, ck), at.length / 3);
      at.push(...p);
      open.push((air(REACH / 3) + air(REACH)) / 2);
      const s = d[n0]! < 0;
      if (s !== d[n0 + 1]! < 0) crossings.push(ci, cj, ck, 0, s ? 1 : 0);
      if (s !== d[n0 + S]! < 0) crossings.push(ci, cj, ck, 1, s ? 1 : 0);
      if (s !== d[n0 + S * S]! < 0) crossings.push(ci, cj, ck, 2, s ? 1 : 0);
    }
  }
  // One face for every crossing, between the corners of the four cells round that edge.
  const positions: number[] = [], air: number[] = [];
  const point = (n: number): P3 => [at[3 * n]!, at[3 * n + 1]!, at[3 * n + 2]!];
  const triangle = (a: number, b: number, c: number): void => {
    positions.push(...point(a), ...point(b), ...point(c));
    air.push((open[a]! + open[b]! + open[c]!) / 3);
  };
  for (let x = 0; x < crossings.length; x += 5) {
    const i = crossings[x]!, j = crossings[x + 1]!, k = crossings[x + 2]!, axis = crossings[x + 3]!, out = crossings[x + 4]!;
    const [e, f] = axis === 0 ? [[0, 1, 0], [0, 0, 1]] : axis === 1 ? [[0, 0, 1], [1, 0, 0]] : [[1, 0, 0], [0, 1, 0]];
    const of = (s: number, t: number): number | undefined => corner.get(key(i - e![0]! * s - f![0]! * t, j - e![1]! * s - f![1]! * t, k - e![2]! * s - f![2]! * t));
    const q = [of(1, 1), of(0, 1), of(0, 0), of(1, 0)];
    if (q.some((n) => n === undefined)) continue;
    const [a, b, c, g] = (out ? q : q.reverse()) as [number, number, number, number];
    const span = (m: number, n: number): number => { const p = point(m), r = point(n); return hypot(p[0] - r[0], p[1] - r[1], p[2] - r[2]); };
    if (span(a, c) <= span(b, g)) { triangle(a, b, c); triangle(a, c, g); } else { triangle(a, b, g); triangle(b, c, g); }
  }
  return { positions: Float32Array.from(positions), open: Float32Array.from(air) };
}

const minus = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: P3): P3 => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const move = (p: P3, a: P3, s: number, b: P3 = a, t = 0): P3 => [p[0] + a[0] * s + b[0] * t, p[1] + a[1] * s + b[1] * t, p[2] + a[2] * s + b[2] * t];

const skinOf = (triangles: readonly (readonly [P3, P3, P3])[], open = 1): Skin =>
  ({ positions: Float32Array.from(triangles.flat(2)), open: new Float32Array(triangles.length).fill(open) });

/** A flat strap along `points`, `width` across and `thick`, its back towards `under(i)`; the ends are left open. */
function band(points: readonly P3[], outward: (i: number) => P3, width: number, thick: number): Skin {
  const rows = points.map((p, i) => {
    const along = unit(minus(points[min(i + 1, points.length - 1)]!, points[max(i - 1, 0)]!));
    const side = unit(cross(outward(i), along)), out = cross(along, side);
    // Round the section: foot, top, top, foot.
    return [move(p, side, -width / 2, out, -thick), move(p, side, -width * 0.42, out, thick), move(p, side, width * 0.42, out, thick), move(p, side, width / 2, out, -thick)];
  });
  const out: [P3, P3, P3][] = [];
  for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j < 4; j++) {
    const a = rows[i]![j]!, b = rows[i]![(j + 1) % 4]!, c = rows[i + 1]![(j + 1) % 4]!, d = rows[i + 1]![j]!;
    out.push([a, c, b], [a, d, c]);
  }
  return skinOf(out);
}

/** Points a `step` apart at most along the line through `points`. */
function walk(points: readonly P3[], step: number): P3[] {
  return points.flatMap((b, i) => {
    if (i === 0) return [b];
    const a = points[i - 1]!, n = max(1, Math.ceil(hypot(...minus(b, a)) / step));
    return Array.from({ length: n }, (_v, j) => between(a, b, (j + 1) / n));
  });
}

/** A strap laid on the forms, through the places nearest to `points`. */
export function strap(forms: readonly Form[], points: readonly P3[], width: number, thick: number, step = 0.07): Skin {
  const laid = walk(points, step).map((p) => onto(forms, p));
  return band(laid.map((q) => q.at), (i) => laid[i]!.n, width, thick);
}

/** A strap or a rod hanging free through `points`; `up` is the way its flat side faces. */
export function cord(points: readonly P3[], width: number, thick: number, up: P3 = [0, 0, 1], step = 1): Skin {
  return band(walk(points, step), () => up, width, thick);
}

/**
 * A cloth hung over the forms' back, on both sides: `top` is the ridge it hangs from, [u, h] at its rear and front end,
 * `hem` how low it comes at a share 0…1 of the way from the rear to the front, [u, h] there. It lies `out` metres off
 * the forms (`out` may change along it: `s` from the rear, `t` from the ridge), `trim` more within `border` metres of its
 * rear edge and its hem.
 */
export function cloth(forms: readonly Form[], top: readonly [rear: readonly [number, number], front: readonly [number, number]],
  hem: (s: number) => readonly [u: number, h: number], off: number | ((s: number, t: number) => number), trim: number, border: number, across: number, down: number): Skin {
  const lift = typeof off === 'number' ? () => off : off;
  const triangles: [P3, P3, P3][] = [];
  for (const side of [1, -1] as const) {
    const grid = Array.from({ length: across + 1 }, (_v, i) => {
      const s = i / across, tu = mix(top[0][0], top[1][0], s), th = mix(top[0][1], top[1][1], s), [hu, hh] = hem(s);
      return Array.from({ length: down + 1 }, (_w, j): P3 => {
        // Drop from the ridge to the hem, looking for the body from outside.
        const t = j / down, u = mix(tu, hu, t), h = mix(th, hh, t);
        let v = 1.1;
        for (let n = 0; n < 40; n++) {
          const d = distance(forms, u, side * v, h);
          if (d < 0.003 || v <= 0) break;
          v -= d * 0.9;
        }
        const out = lift(s, t);
        const edge = min((1 - t) < 1e-6 ? 0 : (1 - t) * hypot(tu - hu, th - hh), hypot(u - mix(top[0][0], hem(0)[0], t), 0));
        return [u, side * (max(0, v) + (j === 0 ? 0 : out + (edge < border ? trim : 0))), h + (j === 0 ? out : 0)];
      });
    });
    const quad = (a: P3, b: P3, c: P3, d: P3): void => { if (side === 1) triangles.push([a, b, c], [a, c, d]); else triangles.push([a, c, b], [a, d, c]); };
    for (let i = 0; i < across; i++) for (let j = 0; j < down; j++) quad(grid[i]![j]!, grid[i + 1]![j]!, grid[i + 1]![j + 1]!, grid[i]![j + 1]!);
    // Its thickness along the edges, back to the body.
    const back = (p: P3): P3 => [p[0], p[1] - side * (lift(0.5, 1) + trim + 0.05), p[2]];
    for (let i = 0; i < across; i++) quad(grid[i]![down]!, grid[i + 1]![down]!, back(grid[i + 1]![down]!), back(grid[i]![down]!));
    for (let j = 0; j < down; j++) {
      quad(back(grid[0]![j]!), grid[0]![j]!, grid[0]![j + 1]!, back(grid[0]![j + 1]!));
      quad(grid[across]![j]!, back(grid[across]![j]!), back(grid[across]![j + 1]!), grid[across]![j + 1]!);
    }
  }
  return skinOf(triangles);
}

export function together(skins: readonly Skin[]): Skin {
  const positions = new Float32Array(skins.reduce((n, s) => n + s.positions.length, 0)), open = new Float32Array(positions.length / 9);
  let at = 0;
  for (const s of skins) {
    positions.set(s.positions, at);
    open.set(s.open, at / 9);
    at += s.positions.length;
  }
  return { positions, open };
}
