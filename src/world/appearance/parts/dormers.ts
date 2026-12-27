import type { Vec3 } from '../../building-geometry.ts';
import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { addOutward, oneOf, pointListFields, positive, positiveFields } from '../primitives.ts';
import { buildingWalls, nearestWall, pointList } from '../walls.ts';
import { wallFrame } from '../wall-features.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * Wall dormers: gabled dormers whose fronts carry the wall on up past the eaves, one centred on each `at` point
     * on the wall nearest to it (kept inside the wall). Each is `width` across; its front rises `body` metres above the
     * wall top and then a gable `gable` metres high; it runs `depth` (default 3 m) back into the roof. Front and sides
     * take the part's colour (default the wall's), the two small slopes the roof colour. An optional `window` sits in
     * the front, `sill` (default 0.3 m) above the wall top: a pane in `glass` (default the trim colour).
     */
    dormers: {
      at: LocalXZ[]; width: number; body: number; gable: number; depth?: number;
      window?: { width: number; height: number; shape?: 'rect' | 'pointed'; sill?: number; glass?: string };
    };
  }
}

const PROUD = 0.05;   // m the front stands out of the wall
const EAVE = 0.15;    // m the little roof reaches past the front and sides
const GLASS_PROUD = 0.02;
const WINDOW_SHAPES = ['rect', 'pointed'];

export default {
  type: 'dormers',
  far: true,
  build(spec, ctx) {
    const depth = spec.depth ?? 3;
    if (!positive(spec.width, spec.gable, depth) || !(Number.isFinite(spec.body) && spec.body >= 0)) return;
    const walls = buildingWalls(ctx.rb);
    const wallColour = ctx.colour(spec, 'wall');
    const roofColour = ctx.colour({}, 'roof');
    const win = spec.window;
    const glass = ctx.colour(win?.glass !== undefined ? { colour: win.glass } : {}, 'trim');
    const hw = spec.width / 2;
    for (const p of pointList(spec.at)) {
      const w = ctx.at(p);
      const wall = nearestWall(walls, w)?.wall;
      if (!wall || wall.length < spec.width) continue;
      const along = ((w[0] - wall.a[0]) * (wall.b[0] - wall.a[0]) + (w[1] - wall.a[1]) * (wall.b[1] - wall.a[1])) / wall.length;
      const at = wallFrame(wall, Math.min(wall.length - hw, Math.max(hw, along)));
      const y0 = wall.top, y1 = y0 + spec.body, apex = y1 + spec.gable;
      const interior = at(0, (y0 + apex) / 2, -depth / 2);
      const tri = (a: Vec3, b: Vec3, c: Vec3, colour = wallColour) => addOutward(ctx.builder, a, b, c, colour, interior);
      const quad = (a: Vec3, b: Vec3, c: Vec3, d: Vec3, colour = wallColour) => { tri(a, b, c, colour); tri(a, c, d, colour); };
      // Front, sides and the two gable ends.
      if (spec.body > 0) {
        quad(at(-hw, y0, PROUD), at(hw, y0, PROUD), at(hw, y1, PROUD), at(-hw, y1, PROUD));
        for (const s of [-1, 1]) quad(at(s * hw, y0, PROUD), at(s * hw, y0, -depth), at(s * hw, y1, -depth), at(s * hw, y1, PROUD));
      }
      tri(at(-hw, y1, PROUD), at(hw, y1, PROUD), at(0, apex, PROUD));
      tri(at(-hw, y1, -depth), at(hw, y1, -depth), at(0, apex, -depth));
      // The two slopes, reaching EAVE past the front and the sides.
      const drop = (EAVE * spec.gable) / hw;
      for (const s of [-1, 1]) {
        quad(at(s * (hw + EAVE), y1 - drop, PROUD + EAVE), at(0, apex, PROUD + EAVE), at(0, apex, -depth), at(s * (hw + EAVE), y1 - drop, -depth), roofColour);
      }
      if (!win || !positive(win.width, win.height)) continue;
      // The pane, kept 0.3 m under the apex and inside the front.
      const ww = Math.min(win.width, spec.width - 0.4) / 2;
      const b = y0 + (win.sill ?? 0.3);
      const t = Math.min(b + win.height, apex - 0.3);
      if (!(ww > 0) || !(t > b)) continue;
      const behind = at(0, (b + t) / 2, -1);
      const pane = (a: Vec3, c: Vec3, d: Vec3) => addOutward(ctx.builder, a, c, d, glass, behind);
      const shoulder = win.shape === 'pointed' ? Math.max(b, t - ww) : t;
      ctx.builder.glass(() => {
        pane(at(-ww, b, PROUD + GLASS_PROUD), at(ww, b, PROUD + GLASS_PROUD), at(ww, shoulder, PROUD + GLASS_PROUD));
        pane(at(-ww, b, PROUD + GLASS_PROUD), at(ww, shoulder, PROUD + GLASS_PROUD), at(-ww, shoulder, PROUD + GLASS_PROUD));
        if (shoulder < t) pane(at(-ww, shoulder, PROUD + GLASS_PROUD), at(ww, shoulder, PROUD + GLASS_PROUD), at(0, t, PROUD + GLASS_PROUD));
      });
    }
  },
  check: (spec) => {
    const out = [...positiveFields(spec, ['width', 'gable', 'depth']), ...pointListFields(spec, ['at'])];
    if (!(Number.isFinite(spec.body) && spec.body >= 0)) out.push(`body ${String(spec.body)} must not be negative`);
    if (spec.window !== undefined) {
      if (typeof spec.window !== 'object' || spec.window === null) out.push('window must be { width, height }');
      else out.push(...positiveFields(spec.window, ['width', 'height'], 'window.'), ...oneOf(spec.window, 'shape', WINDOW_SHAPES).map((m) => `window.${m}`));
    }
    return out;
  },
  points: (spec) => pointList(spec.at).map((p, i) => [`at[${i}]`, p, 'near']),
} satisfies PartDef<'dormers'>;
