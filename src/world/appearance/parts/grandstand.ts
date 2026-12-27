import { Color } from 'three';
import type { Vec3 } from '../../building-geometry.ts';
import type { PartDef } from '../part-registry.ts';
import type { LocalXZ, Side } from '../profile.ts';
import { addOutward, MAX_REPEAT, nonNegativeFields, oneOf, pointFields, positive, positiveFields } from '../primitives.ts';
import { isPoint } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * A grandstand's stepped seating: `rows` tiers whose front edge runs from `from` to `to`, rising `depth` metres (in
     * plan) back from it, away from `facing` (the side the seats look towards). The first tread is `low` metres up and
     * the last `high`; heights count from the roof under the front edge's middle, or from `y` above the base. The
     * seats, the treads and the risers between them (where the seat backs stand), take `colour` (default seat blue);
     * the stair aisles, the front wall up to the first tread, and the closed back and stepped ends take `frame`
     * (default concrete grey). `aisles` are the aisles' centres, in metres along the front edge from `from`, each
     * `aisleWidth` wide (default 1.2 m).
     */
    grandstand: {
      from: LocalXZ; to: LocalXZ; facing: Side; depth: number; low: number; high: number; rows: number;
      aisles?: number[]; aisleWidth?: number; frame?: string; y?: number;
    };
  }
}

const MIN_LENGTH = 0.5;          // m: a shorter stand is a mistake
const SEATS = '#34497e';         // the treads' colour when the spec gives none
const CONCRETE = '#b0aea8';
const AISLE_WIDTH = 1.2;
const FACING: Record<Side, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
const SIDES = Object.keys(FACING);
/** cos of the largest angle between the stand's normal and `facing`: a stand running nearly along `facing` has no front. */
const MIN_ACROSS = Math.cos((60 * Math.PI) / 180);
const colourOk = (c: unknown) => c === undefined || /^#[0-9a-f]{6}$/i.test(String(c));
const rowsOk = (n: unknown) => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= MAX_REPEAT;
const aislesOk = (a: unknown) => a === undefined || (Array.isArray(a) && a.every((s) => Number.isFinite(s) && s >= 0));

/** Unit vector, in plan, from the front edge towards the back; null when the stand is too short or runs along `facing`. */
function backward(from: LocalXZ, to: LocalXZ, facing: Side): [number, number] | null {
  const f = FACING[facing];
  if (!f) return null;
  const dx = to[0] - from[0], dz = to[1] - from[1];
  const length = Math.hypot(dx, dz);
  if (!(length >= MIN_LENGTH)) return null;
  let nx = -dz / length, nz = dx / length;
  const dot = nx * f[0] + nz * f[1];
  if (!(Math.abs(dot) >= MIN_ACROSS)) return null;
  if (dot > 0) { nx = -nx; nz = -nz; }
  return [nx, nz];
}

/** The stretches [s0, s1] of the front edge (0…length), each marked as an aisle or as seats. */
function stretches(length: number, aisles: readonly number[], width: number): { s0: number; s1: number; aisle: boolean }[] {
  const cuts = aisles
    .map((s) => [Math.max(0, s - width / 2), Math.min(length, s + width / 2)] as const)
    .filter(([a, b]) => b > a)
    .sort((p, q) => p[0] - q[0]);
  const out: { s0: number; s1: number; aisle: boolean }[] = [];
  let at = 0;
  for (const [a, b] of cuts) {
    if (b <= at) continue;
    if (a > at) out.push({ s0: at, s1: a, aisle: false });
    out.push({ s0: Math.max(a, at), s1: b, aisle: true });
    at = b;
  }
  if (at < length) out.push({ s0: at, s1: length, aisle: false });
  return out;
}

export default {
  type: 'grandstand',
  far: true,
  build(spec, ctx) {
    const { from, to, depth, low, high, rows } = spec;
    if (!isPoint(from) || !isPoint(to) || !positive(depth) || !(low >= 0) || !rowsOk(rows)) return;
    if (!(high >= low) || (rows > 1 && !(high > low)) || !Number.isFinite(high)) return;
    if (spec.y !== undefined && !(spec.y >= 0)) return;
    if (!colourOk(spec.colour) || !colourOk(spec.frame) || !aislesOk(spec.aisles)) return;
    if (spec.aisleWidth !== undefined && !positive(spec.aisleWidth)) return;
    const back = backward(from, to, spec.facing);
    if (!back) return;
    const y0 = ctx.y(spec, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]);
    const seats = spec.colour !== undefined ? ctx.colour(spec, 'roof') : new Color(SEATS);
    const concrete = new Color(spec.frame ?? CONCRETE);
    const a = ctx.at(from), b = ctx.at(to);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const along: [number, number] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    // World point s metres along the front and t metres back from it, h metres above y0.
    const P = (s: number, t: number, h: number): Vec3 => [a[0] + along[0] * s + back[0] * t, y0 + h, a[1] + along[1] * s + back[1] * t];
    const quad = (p: Vec3, q: Vec3, r: Vec3, s: Vec3, colour: Color, interior: Vec3) => {
      addOutward(ctx.builder, p, q, r, colour, interior);
      addOutward(ctx.builder, p, r, s, colour, interior);
    };
    const tread = depth / rows;
    const rise = rows > 1 ? (high - low) / (rows - 1) : 0;
    const h = (i: number) => low + i * rise;
    const eps = Math.min(0.01, tread / 4, length / 4);
    const parts = stretches(length, spec.aisles ?? [], spec.aisleWidth ?? AISLE_WIDTH);
    for (let i = 0; i < rows; i++) {
      const t0 = i * tread, t1 = (i + 1) * tread, top = h(i);
      // The tread, split at the aisles.
      for (const { s0, s1, aisle } of parts) {
        quad(P(s0, t0, top), P(s1, t0, top), P(s1, t1, top), P(s0, t1, top), aisle ? concrete : seats, P((s0 + s1) / 2, (t0 + t1) / 2, top - eps));
      }
      // The riser in front of it: the front wall up from the roof for the first row; for the others, up from the row
      // below and split at the aisles like the treads.
      if (i === 0) {
        if (top > 0) quad(P(0, 0, 0), P(length, 0, 0), P(length, 0, top), P(0, 0, top), concrete, P(length / 2, eps, top / 2));
      } else if (top > h(i - 1)) {
        const under = h(i - 1);
        for (const { s0, s1, aisle } of parts) {
          quad(P(s0, t0, under), P(s1, t0, under), P(s1, t0, top), P(s0, t0, top), aisle ? concrete : seats, P((s0 + s1) / 2, t0 + eps, (under + top) / 2));
        }
      }
      // The two stepped ends.
      if (top > 0) {
        quad(P(0, t0, 0), P(0, t1, 0), P(0, t1, top), P(0, t0, top), concrete, P(eps, (t0 + t1) / 2, top / 2));
        quad(P(length, t0, 0), P(length, t1, 0), P(length, t1, top), P(length, t0, top), concrete, P(length - eps, (t0 + t1) / 2, top / 2));
      }
    }
    // The back, down to the roof.
    const last = h(rows - 1);
    if (last > 0) quad(P(0, depth, 0), P(length, depth, 0), P(length, depth, last), P(0, depth, last), concrete, P(length / 2, depth - eps, last / 2));
  },
  check(spec) {
    const out = [
      ...(['depth', 'low', 'high', 'rows'] as const).filter((k) => spec[k] === undefined).map((k) => `${k} is required`),
      ...positiveFields(spec, ['depth', 'aisleWidth']), ...nonNegativeFields(spec, ['low', 'high', 'y']), ...pointFields(spec, ['from', 'to']),
      ...oneOf(spec, 'facing', SIDES, true)];
    if (spec.rows !== undefined && !rowsOk(spec.rows)) out.push(`rows ${String(spec.rows)} must be a whole number from 1 to ${MAX_REPEAT}`);
    if (spec.low >= 0 && spec.high >= 0 && (spec.high < spec.low || (rowsOk(spec.rows) && spec.rows > 1 && spec.high === spec.low))) {
      out.push(`high ${spec.high} must be above low ${spec.low}`);
    }
    if (!aislesOk(spec.aisles)) out.push('aisles must be a list of distances (m) along the front edge, none negative');
    if (isPoint(spec.from) && isPoint(spec.to) && SIDES.includes(String(spec.facing)) && !backward(spec.from, spec.to, spec.facing)) {
      out.push(Math.hypot(spec.to[0] - spec.from[0], spec.to[1] - spec.from[1]) < MIN_LENGTH
        ? 'from and to must be at least 0.5 m apart'
        : `the stand from [${spec.from.join(', ')}] to [${spec.to.join(', ')}] must run across facing "${spec.facing}", not along it`);
    }
    if (!colourOk(spec.frame)) out.push(`frame "${String(spec.frame)}" must be a '#rrggbb' colour`);
    return out;
  },
  points: (spec) => (['from', 'to'] as const).filter((k) => isPoint(spec[k])).map((k) => [k, spec[k], spec.y === undefined ? 'inside' : 'near']),
} satisfies PartDef<'grandstand'>;
