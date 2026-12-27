import type { Vec3 } from '../../building-geometry.ts';
import type { PartDef, PointCheck } from '../part-registry.ts';
import { positive, positiveFields } from '../primitives.ts';
import type { LocalXZ } from '../profile.ts';

/** One raised bar of a cast panel: `s` m from the panel's left edge and `y` m above its foot, `w` wide and `h` tall, standing `out` m off the wall. */
export type ReliefBar = readonly [s: number, y: number, w: number, h: number, out: number];

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * Precast panels with raised bars, laid side by side along the line `from` → `to` (left to right as seen from outside)
     * in `rows` courses `rowHeight` tall (default 1 row) from `y` m above the building's base. `panels` are the moulds, each a
     * list of bars on a panel `width` wide; the panels are stretched a little so that a whole number of them fills the line,
     * and the moulds are taken in a mixed order that is the same every time. Drawn near the camera only and never solid: the
     * wall behind is what people bump into and what is seen from afar. No glass.
     */
    reliefPanels: { from: LocalXZ; to: LocalXZ; y: number; width: number; panels: ReliefBar[][]; rows?: number; rowHeight?: number };
  }
}

/** m above the building's base: nobody on the ground sees the top of a bar above this, so it is left open. */
const EYE = 2.2;
const isPoint = (p: unknown): p is LocalXZ => Array.isArray(p) && p.length === 2 && p.every((n) => Number.isFinite(n));
const isBar = (b: unknown): b is ReliefBar => Array.isArray(b) && b.length === 5 && b.every((n) => Number.isFinite(n)) && b[2] > 0 && b[3] > 0 && b[4] > 0;

export default {
  type: 'reliefPanels',
  solid: false,
  build(spec, ctx) {
    const { from, to, width, y, panels } = spec, rows = spec.rows ?? 1, rowHeight = spec.rowHeight ?? 1;
    if (!isPoint(from) || !isPoint(to) || !positive(width, rows, rowHeight) || !Number.isFinite(y) || !Array.isArray(panels) || panels.length === 0) return;
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]), n = Math.round(length / width);
    if (n < 1) return;
    const ux = (to[0] - from[0]) / length, uz = (to[1] - from[1]) / length, stretch = length / (n * width);
    const [x0, z0] = ctx.at(from), colour = ctx.colour(spec, 'wall'), b = ctx.builder;
    // Left to right seen from outside: walking east along a wall that faces south (z is south), so outside is (-uz, ux).
    const at = (s: number, v: number, d: number): Vec3 => [x0 + ux * s - uz * d, v, z0 + uz * s + ux * d];
    for (let row = 0; row < rows; row++) for (let i = 0; i < n; i++) {
      const panel = panels[(i * 7 + row * 3 + ((i * i + row) % 5)) % panels.length]!;
      if (!Array.isArray(panel)) continue;
      const left = (i * length) / n, foot = ctx.rb.baseY + y + row * rowHeight;
      for (const bar of panel) {
        if (!isBar(bar)) continue;
        const s0 = left + bar[0] * stretch, s1 = s0 + bar[2] * stretch, y0 = foot + bar[1], y1 = y0 + bar[3], d = bar[4];
        const quad = (p: Vec3, q: Vec3, r: Vec3, t: Vec3): void => { b.addTriangle(p, q, r, colour); b.addTriangle(p, r, t, colour); };
        quad(at(s0, y0, d), at(s1, y0, d), at(s1, y1, d), at(s0, y1, d));
        quad(at(s0, y0, 0), at(s0, y0, d), at(s0, y1, d), at(s0, y1, 0));
        quad(at(s1, y0, d), at(s1, y0, 0), at(s1, y1, 0), at(s1, y1, d));
        quad(at(s0, y0, 0), at(s1, y0, 0), at(s1, y0, d), at(s0, y0, d));
        if (y1 < ctx.rb.baseY + EYE) quad(at(s0, y1, d), at(s1, y1, d), at(s1, y1, 0), at(s0, y1, 0));
      }
    }
  },
  check(spec) {
    const out = positiveFields(spec, ['width', 'rows', 'rowHeight']);
    if (spec.width === undefined) out.push('width is required');
    if (!Number.isFinite(spec.y)) out.push('y must be a number');
    for (const name of ['from', 'to'] as const) if (!isPoint(spec[name])) out.push(`${name} must be an [x, z] point`);
    if (isPoint(spec.from) && isPoint(spec.to) && positive(spec.width) && Math.hypot(spec.to[0] - spec.from[0], spec.to[1] - spec.from[1]) < spec.width / 2) out.push('the line is too short for one panel');
    if (!Array.isArray(spec.panels) || spec.panels.length === 0) return [...out, 'panels must be a list of panels'];
    spec.panels.forEach((panel, i) => {
      if (!Array.isArray(panel)) out.push(`panels[${i}] must be a list of bars`);
      else panel.forEach((bar, j) => { if (!isBar(bar)) out.push(`panels[${i}][${j}] must be [s, y, w, h, out] with w, h and out above 0`); });
    });
    return out;
  },
  points: (spec) => (['from', 'to'] as const).flatMap((name): PointCheck[] => (isPoint(spec[name]) ? [[name, spec[name], 'near']] : [])),
} satisfies PartDef<'reliefPanels'>;
