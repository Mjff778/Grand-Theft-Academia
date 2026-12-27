import type { Vec3 } from '../../building-geometry.ts';
import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { addOutward, oneOf, pointFields, positive, positiveFields } from '../primitives.ts';
import { buildingWalls, isPoint, nearestWall } from '../walls.ts';
import { wallFrame } from '../wall-features.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * A shaped (Flemish) gable: a slab standing on the top of the wall nearest to `wall` (or at `y`), centred on that
     * point but kept inside the wall, `width` across at its foot, `height` tall and `depth` (default 0.6 m) thick back
     * over the roof. Its outline steps in over a short kneeler at each foot, climbs straight to a waist about 60 % of
     * the way up, and swells there into a round bell under the apex. The face takes the part's colour (default the
     * wall's); a band of `coping` (default the trim colour) runs round the outline on the face and over the top. An
     * optional `window` sits on the axis, `sill` (default 0.4 m) above the foot: a pane in `glass` (default the trim
     * colour), kept inside the coping.
     */
    curvedGable: {
      wall: LocalXZ; width: number; height: number; depth?: number; y?: number; coping?: string;
      window?: { width: number; height: number; shape?: 'rect' | 'pointed'; sill?: number; glass?: string };
    };
  }
}

/** The right half of the outline, foot to apex: [half-width, height] as fractions of the gable's; heights strictly rise. */
export const BELL: readonly (readonly [number, number])[] = [
  [1, 0], [1, 0.06], [0.88, 0.08], [0.47, 0.55], [0.41, 0.61], [0.37, 0.65], [0.385, 0.7],
  [0.36, 0.78], [0.3, 0.86], [0.21, 0.93], [0.11, 0.98], [0, 1],
];
const PROUD = 0.05;          // m the face stands out of the wall
const COPING = 0.2;          // m the coping band is wide on the face
const COPING_PROUD = 0.03;   // m the coping band stands out of the face
const GLASS_PROUD = 0.02;
const WINDOW_SHAPES = ['rect', 'pointed'];
const isColour = (v: unknown) => /^#[0-9a-f]{6}$/i.test(String(v));

type P2 = readonly [s: number, h: number];

/** The outline moved `d` inwards: each point along the mean of its two edges' inward normals (the foot moves sideways only). */
function inset(half: readonly P2[], d: number): P2[] {
  return half.map(([s, h], i) => {
    if (i === 0) return [s - d, h] as const;
    if (i === half.length - 1) return [0, h - d] as const;
    const normal = (a: P2, b: P2): [number, number] => {
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
      return [-dy / l, dx / l];   // left of a→b, which for the right half climbing to the apex is inwards
    };
    const n1 = normal(half[i - 1]!, half[i]!), n2 = normal(half[i]!, half[i + 1]!);
    const nx = n1[0] + n2[0], ny = n1[1] + n2[1], l = Math.hypot(nx, ny) || 1;
    return [Math.max(0, s + (nx / l) * d), h + (ny / l) * d] as const;
  });
}

export default {
  type: 'curvedGable',
  far: true,
  build(spec, ctx) {
    const depth = spec.depth ?? 0.6;
    if (!positive(spec.width, spec.height, depth) || !isPoint(spec.wall)) return;
    const p = ctx.at(spec.wall);
    const wall = nearestWall(buildingWalls(ctx.rb), p)?.wall;
    if (!wall || wall.length < spec.width) return;
    const hw = spec.width / 2;
    const along = ((p[0] - wall.a[0]) * (wall.b[0] - wall.a[0]) + (p[1] - wall.a[1]) * (wall.b[1] - wall.a[1])) / wall.length;
    const at = wallFrame(wall, Math.min(wall.length - hw, Math.max(hw, along)));
    const y0 = typeof spec.y === 'number' && Number.isFinite(spec.y) ? ctx.rb.baseY + spec.y : wall.top;
    const face = ctx.colour(spec, 'wall');
    const coping = ctx.colour(spec.coping !== undefined ? { colour: spec.coping } : {}, 'trim');
    const outer: P2[] = BELL.map(([u, v]) => [u * hw, v * spec.height] as const);
    const inner = inset(outer, Math.min(COPING, hw / 3, spec.height / 6));
    const mid = (PROUD - depth) / 2;
    const centre = at(0, y0 + spec.height * 0.4, mid);
    const tri = (a: Vec3, b: Vec3, c: Vec3, colour = face, interior = centre) => addOutward(ctx.builder, a, b, c, colour, interior);
    /** A band between two mirrored half-outlines at depth d: strips across the axis, a triangle where both meet at the apex. */
    const fill = (half: readonly P2[], d: number, colour = face) => {
      for (let i = 0; i + 1 < half.length; i++) {
        const [s0, h0] = half[i]!, [s1, h1] = half[i + 1]!;
        const l0 = at(-s0, y0 + h0, d), r0 = at(s0, y0 + h0, d), l1 = at(-s1, y0 + h1, d), r1 = at(s1, y0 + h1, d);
        tri(l0, r0, r1, colour);
        if (s1 > 0) tri(l0, r1, l1, colour);
      }
    };
    fill(inner, PROUD);       // the face inside the coping
    fill(outer, -depth);      // the back
    // The coping on the face, and the slab's top edge, both halves.
    for (const side of [-1, 1]) {
      for (let i = 0; i + 1 < outer.length; i++) {
        const o0 = outer[i]!, o1 = outer[i + 1]!, n0 = inner[i]!, n1 = inner[i + 1]!;
        const pt = (q: P2, d: number) => at(side * q[0], y0 + q[1], d);
        const below = at(0, y0 + (o0[1] + o1[1]) / 2 - 0.3, mid);
        tri(pt(o0, PROUD + COPING_PROUD), pt(o1, PROUD + COPING_PROUD), pt(n1, PROUD + COPING_PROUD), coping);
        tri(pt(o0, PROUD + COPING_PROUD), pt(n1, PROUD + COPING_PROUD), pt(n0, PROUD + COPING_PROUD), coping);
        tri(pt(o0, PROUD + COPING_PROUD), pt(o0, -depth), pt(o1, -depth), coping, below);
        tri(pt(o0, PROUD + COPING_PROUD), pt(o1, -depth), pt(o1, PROUD + COPING_PROUD), coping, below);
      }
    }
    const win = spec.window;
    if (!win || !positive(win.width, win.height)) return;
    // The pane, kept inside the coping: as wide as the inset outline allows at its top.
    const b = y0 + (win.sill ?? 0.4);
    const topLimit = y0 + inner[inner.length - 1]![1] - 0.2;
    const t = Math.min(b + win.height, topLimit);
    const widthAt = (y: number) => {
      const h = y - y0;
      for (let i = 0; i + 1 < inner.length; i++) {
        const [s0, h0] = inner[i]!, [s1, h1] = inner[i + 1]!;
        if (h >= h0 && h <= h1) return s0 + ((s1 - s0) * (h - h0)) / (h1 - h0 || 1);
      }
      return 0;
    };
    const ww = Math.min(win.width / 2, widthAt(t) - 0.1, widthAt(b) - 0.1);
    if (!(ww > 0) || !(t > b)) return;
    const glass = ctx.colour(win.glass !== undefined ? { colour: win.glass } : {}, 'trim');
    const behind = at(0, (b + t) / 2, -1);
    const pane = (a: Vec3, c: Vec3, d: Vec3) => addOutward(ctx.builder, a, c, d, glass, behind);
    const z = PROUD + GLASS_PROUD;
    const shoulder = win.shape === 'pointed' ? Math.max(b, t - ww) : t;
    ctx.builder.glass(() => {
      pane(at(-ww, b, z), at(ww, b, z), at(ww, shoulder, z));
      pane(at(-ww, b, z), at(ww, shoulder, z), at(-ww, shoulder, z));
      if (shoulder < t) pane(at(-ww, shoulder, z), at(ww, shoulder, z), at(0, t, z));
    });
  },
  check: (spec) => {
    const out = [...positiveFields(spec, ['width', 'height', 'depth']), ...pointFields(spec, ['wall'])];
    if (spec.coping !== undefined && !isColour(spec.coping)) out.push(`coping "${String(spec.coping)}" must be a colour like #a1b2c3`);
    if (spec.window !== undefined) {
      if (typeof spec.window !== 'object' || spec.window === null) out.push('window must be { width, height }');
      else out.push(...positiveFields(spec.window, ['width', 'height'], 'window.'), ...oneOf(spec.window, 'shape', WINDOW_SHAPES).map((m) => `window.${m}`));
    }
    return out;
  },
  points: (spec) => (isPoint(spec.wall) ? [['wall', spec.wall, 'near']] : []),
} satisfies PartDef<'curvedGable'>;
