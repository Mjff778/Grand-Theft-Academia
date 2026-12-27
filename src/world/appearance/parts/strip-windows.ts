import { Color } from 'three';
import type { Vec3 } from '../../building-geometry.ts';
import { DEFAULT_GLASS, parseColour } from '../palette.ts';
import type { PartContext, PartDef } from '../part-registry.ts';
import type { LocalXZ, RoofPartBase, RoofPartTypes } from '../profile.ts';
import { addOutward, positive, positiveFields } from '../primitives.ts';
import { isPoint } from '../walls.ts';

/** One window: its sides on the plan (left first, as seen from outside), its sill and height, and the widths of its lights in proportion (default one). */
export interface StripWindow { left: LocalXZ; right: LocalXZ; y: number; height: number; lights?: readonly number[]; glass?: string }

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * Windows given one by one, for fronts whose rhythm no facade rule can give: each a pane `out` (default 0.03) m in
     * front of the line between its sides, in a frame of the part's colour (default the trim's) whose bars are `bar` wide
     * (default 0.07) and stand `deep` m (default 0.1) out of that line, with a post between every two lights. `y` counts from
     * the building's base. The simplified body draws each window as its pane alone.
     */
    stripWindows: { windows: StripWindow[]; bar?: number; deep?: number; out?: number; glass?: string };
  }
}

type Spec = RoofPartTypes['stripWindows'] & RoofPartBase;
const colourOk = (c: unknown): boolean => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
const usable = (w: unknown): w is StripWindow => typeof w === 'object' && w !== null && isPoint((w as StripWindow).left) && isPoint((w as StripWindow).right)
  && positive((w as StripWindow).height) && Number.isFinite((w as StripWindow).y) && Math.hypot((w as StripWindow).right[0] - (w as StripWindow).left[0], (w as StripWindow).right[1] - (w as StripWindow).left[1]) > 0.01;

function draw(spec: Spec, ctx: PartContext, far: boolean): void {
  if (!Array.isArray(spec.windows)) return;
  const bar = spec.bar ?? 0.07, deep = spec.deep ?? 0.1, out = spec.out ?? 0.03, frame = ctx.colour(spec, 'trim');
  if (!positive(bar, deep, out)) return;
  for (const w of spec.windows) {
    if (!usable(w)) continue;
    const l = ctx.at(w.left), r = ctx.at(w.right), width = Math.hypot(r[0] - l[0], r[1] - l[1]), ux = (r[0] - l[0]) / width, uz = (r[1] - l[1]) / width;
    // Seen from outside, left to right, out of the wall is (−uz, ux) in x and z.
    const pane = w.glass ?? spec.glass, y0 = ctx.rb.baseY + w.y, at = (u: number, v: number, t: number): Vec3 => [l[0] + ux * u - uz * t, y0 + v, l[1] + uz * u + ux * t];
    const glass = new Color((typeof pane === 'string' ? parseColour(pane) : null) ?? DEFAULT_GLASS), inside = at(width / 2, w.height / 2, -1);
    const quad = (a: Vec3, b: Vec3, c: Vec3, d: Vec3, colour = frame, from = inside): void => { addOutward(ctx.builder, a, b, c, colour, from); addOutward(ctx.builder, a, c, d, colour, from); };
    ctx.builder.glass(() => quad(at(0, 0, out), at(width, 0, out), at(width, w.height, out), at(0, w.height, out), glass));
    if (far) continue;
    // Each bar shows its face and the two sides that look along or down the window.
    const upright = (u: number): void => {
      const c = at(u, w.height / 2, 0), a = u - bar / 2, b = u + bar / 2;
      quad(at(a, 0, deep), at(b, 0, deep), at(b, w.height, deep), at(a, w.height, deep));
      quad(at(a, 0, 0), at(a, 0, deep), at(a, w.height, deep), at(a, w.height, 0), frame, c);
      quad(at(b, 0, 0), at(b, 0, deep), at(b, w.height, deep), at(b, w.height, 0), frame, c);
    };
    const level = (v: number): void => {
      const c = at(width / 2, v, 0);
      quad(at(0, v - bar / 2, deep), at(width, v - bar / 2, deep), at(width, v + bar / 2, deep), at(0, v + bar / 2, deep));
      for (const e of [v - bar / 2, v + bar / 2]) quad(at(0, e, 0), at(width, e, 0), at(width, e, deep), at(0, e, deep), frame, c);
    };
    const lights = Array.isArray(w.lights) && w.lights.length > 0 && positive(...w.lights) ? w.lights : [1], sum = lights.reduce((p, q) => p + q, 0);
    level(bar / 2); level(w.height - bar / 2);
    upright(bar / 2); upright(width - bar / 2);
    let u = 0;
    for (const part of lights.slice(0, -1)) { u += (part / sum) * width; upright(u); }
  }
}

export default {
  type: 'stripWindows',
  solid: false,
  build: (spec, ctx) => draw(spec, ctx, false),
  buildFar: (spec, ctx) => draw(spec, ctx, true),
  check: (spec) => {
    const out = positiveFields(spec, ['bar', 'deep', 'out']);
    if (spec.glass !== undefined && !colourOk(spec.glass)) out.push(`glass "${String(spec.glass)}" must be #rrggbb`);
    if (!Array.isArray(spec.windows)) return [...out, 'windows must be a list'];
    spec.windows.forEach((w: unknown, i) => {
      if (!usable(w)) out.push(`windows[${i}] must have left and right as [x, z] points apart from each other, a number y and a positive height`);
      else {
        if (w.lights !== undefined && !(Array.isArray(w.lights) && w.lights.length > 0 && positive(...w.lights))) out.push(`windows[${i}].lights must be positive numbers`);
        if (w.glass !== undefined && !colourOk(w.glass)) out.push(`windows[${i}].glass "${String(w.glass)}" must be #rrggbb`);
      }
    });
    return out;
  },
  points: (spec) => (Array.isArray(spec.windows) ? spec.windows : []).flatMap((w, i) => (usable(w) ? [[`windows[${i}].left`, w.left, 'near'], [`windows[${i}].right`, w.right, 'near']] as [string, LocalXZ, 'near'][] : [])),
} satisfies PartDef<'stripWindows'>;
