import { Color } from 'three';
import type { Vec3 } from '../../building-geometry.ts';
import type { PartDef } from '../part-registry.ts';
import type { LocalXZ, Side } from '../profile.ts';
import { addOutward, nonNegativeFields, oneOf, pointFields, positive, positiveFields } from '../primitives.ts';
import { isPoint } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * A row of tilted solar panels on a flat roof: the row's low front edge runs from `from` to `to`, `low` metres up,
     * and the panels rise `depth` metres (in plan) back from it, away from `facing`, to `high` metres; heights count
     * from the roof under the row's middle, or from `y` above the base. The panels take `colour` (default dark blue),
     * the frame under them (front, back and ends, closed down to the roof) takes `frame` (default aluminium grey).
     */
    solarPanels: { from: LocalXZ; to: LocalXZ; facing: Side; depth: number; low: number; high: number; frame?: string; y?: number };
  }
}

const MIN_LENGTH = 0.5;          // m: a shorter row is a mistake
const PANEL = '#263241';         // the panels' colour when the spec gives none
const FRAME = '#8c9096';
const FACING: Record<Side, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
const SIDES = Object.keys(FACING);
/** cos of the largest angle between the row's normal and `facing`: a row running nearly along `facing` has no front. */
const MIN_ACROSS = Math.cos((60 * Math.PI) / 180);
const colourOk = (c: unknown) => c === undefined || /^#[0-9a-f]{6}$/i.test(String(c));

/** Unit vector, in plan, from the front edge towards the back; null when the row is too short or runs along `facing`. */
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

export default {
  type: 'solarPanels',
  far: true,
  build(spec, ctx) {
    const { from, to, depth, low, high } = spec;
    if (!isPoint(from) || !isPoint(to) || !positive(depth, high) || !(low >= 0) || !(high > low)) return;
    if (spec.y !== undefined && !(spec.y >= 0)) return;
    if (!colourOk(spec.colour) || !colourOk(spec.frame)) return;
    const back = backward(from, to, spec.facing);
    if (!back) return;
    const y0 = ctx.y(spec, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]);
    const panel = spec.colour !== undefined ? ctx.colour(spec, 'roof') : new Color(PANEL);
    const frame = new Color(spec.frame ?? FRAME);
    const a = ctx.at(from), b = ctx.at(to);
    const d = ctx.at([from[0] + back[0] * depth, from[1] + back[1] * depth]);
    const c = ctx.at([to[0] + back[0] * depth, to[1] + back[1] * depth]);
    const v = (p: readonly [number, number], h: number): Vec3 => [p[0], y0 + h, p[1]];
    const A0 = v(a, 0), B0 = v(b, 0), C0 = v(c, 0), D0 = v(d, 0);
    const A1 = v(a, low), B1 = v(b, low), C1 = v(c, high), D1 = v(d, high);
    const interior: Vec3 = [(a[0] + b[0] + c[0] + d[0]) / 4, y0 + low / 2 + 0.01, (a[1] + b[1] + c[1] + d[1]) / 4];
    const quad = (p: Vec3, q: Vec3, r: Vec3, s: Vec3, colour: Color) => {
      addOutward(ctx.builder, p, q, r, colour, interior);
      addOutward(ctx.builder, p, r, s, colour, interior);
    };
    const tri = (p: Vec3, q: Vec3, r: Vec3, colour: Color) => addOutward(ctx.builder, p, q, r, colour, interior);
    quad(A1, B1, C1, D1, panel);              // the panels
    quad(D0, C0, C1, D1, frame);              // the back, down to the roof
    if (low > 0) {
      quad(A0, B0, B1, A1, frame);            // the front
      quad(A0, A1, D1, D0, frame);            // the two ends
      quad(B0, B1, C1, C0, frame);
    } else {
      tri(A0, D1, D0, frame);
      tri(B0, C1, C0, frame);
    }
  },
  check(spec) {
    const out = [
      ...(['depth', 'low', 'high'] as const).filter((k) => spec[k] === undefined).map((k) => `${k} is required`),
      ...positiveFields(spec, ['depth', 'high']),...nonNegativeFields(spec, ['low', 'y']), ...pointFields(spec, ['from', 'to']), ...oneOf(spec, 'facing', SIDES, true)];
    if (positive(spec.high) && spec.low >= 0 && !(spec.high > spec.low)) out.push(`high ${spec.high} must be above low ${spec.low}`);
    if (isPoint(spec.from) && isPoint(spec.to) && SIDES.includes(String(spec.facing)) && !backward(spec.from, spec.to, spec.facing)) {
      out.push(Math.hypot(spec.to[0] - spec.from[0], spec.to[1] - spec.from[1]) < MIN_LENGTH
        ? 'from and to must be at least 0.5 m apart'
        : `the row from [${spec.from.join(', ')}] to [${spec.to.join(', ')}] must run across facing "${spec.facing}", not along it`);
    }
    if (!colourOk(spec.frame)) out.push(`frame "${String(spec.frame)}" must be a '#rrggbb' colour`);
    return out;
  },
  points: (spec) => (['from', 'to'] as const).filter((k) => isPoint(spec[k])).map((k) => [k, spec[k], spec.y === undefined ? 'inside' : 'near']),
} satisfies PartDef<'solarPanels'>;
