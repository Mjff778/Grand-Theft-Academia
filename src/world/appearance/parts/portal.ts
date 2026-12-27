import type { Vec3 } from '../../building-geometry.ts';
import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { addOutward, nonNegativeFields, pointFields, positive, positiveFields } from '../primitives.ts';
import { buildingWalls, isPoint, nearestWall } from '../walls.ts';
import { wallFrame } from '../wall-features.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * A Romanesque portal: a gabled porch standing `depth` out of the wall nearest to `wall`, centred on that point,
     * `width` across and `height` to its eaves, from the ground at the wall (or from `y`), under a gable `gable`
     * (default 0) metres high. Its front is cut by a round arch `arch.width` wide whose crown is `arch.height` above the
     * foot; behind it the opening steps in `arch.orders` (default 3) times, each order `arch.step` (default 0.25 m)
     * narrower and lower than the one before and set further back, to a pair of doors in `door` (default dark oak)
     * under a stone tympanum. The stone takes the part's colour (default the wall's). Optional `turrets`: a square
     * shaft `width` across at each front corner, `height` tall from the foot, under a pyramid cap `cap` (default twice
     * its width) high.
     */
    portal: {
      wall: LocalXZ; width: number; depth: number; height: number; gable?: number; y?: number;
      arch: { width: number; height: number; orders?: number; step?: number };
      door?: string;
      turrets?: { width: number; height: number; cap?: number };
    };
  }
}

const ARC = 12;            // segments in each semicircle
const BACK = 0.15;         // m out of the wall where the doors stand
const SINK = 0.5;          // m the porch's walls reach below the ground, for sloping streets
const PROUD = 0.12;        // m a turret stands out of the porch's front
const DOOR = '#5a3d28';
const isColour = (v: unknown) => /^#[0-9a-f]{6}$/i.test(String(v));

type P2 = readonly [u: number, h: number];

/** The outline of a round-arched opening r wide each side with its crown at `crown`: up one jamb, over the arch, down the other. */
function opening(r: number, crown: number): P2[] {
  const spring = crown - r;
  const out: P2[] = [[-r, 0], [-r, spring]];
  for (let k = 1; k < ARC; k++) {
    const a = Math.PI - (k * Math.PI) / ARC;
    out.push([r * Math.cos(a), spring + r * Math.sin(a)]);
  }
  out.push([r, spring], [r, 0]);
  return out;
}

/** checkProfile messages for an arch that does not fit the porch, or orders that close it up; [] when it fits. */
function archFits(spec: { width: number; height: number; arch: { width: number; height: number; orders?: number; step?: number } }): string[] {
  const { arch } = spec;
  if (!positive(spec.width, spec.height, arch.width, arch.height)) return [];
  const out: string[] = [];
  const orders = arch.orders ?? 3, step = arch.step ?? 0.25;
  if (arch.width >= spec.width) out.push(`arch.width ${arch.width} must be less than width ${spec.width}`);
  if (arch.height >= spec.height) out.push(`arch.height ${arch.height} must be less than height ${spec.height}`);
  if (arch.height < arch.width / 2) out.push(`arch.height ${arch.height} must be at least half arch.width (${arch.width / 2})`);
  if (Number.isInteger(orders) && orders > 0 && step >= 0 && arch.width / 2 - (orders - 1) * step < 0.3) {
    out.push(`arch.orders ${orders} × arch.step ${step} close the opening up: keep the innermost order at least 0.6 m wide`);
  }
  return out;
}

export default {
  type: 'portal',
  far: true,
  build(spec, ctx) {
    const arch = spec.arch;
    const gable = spec.gable ?? 0;
    const orders = arch?.orders ?? 3, step = arch?.step ?? 0.25;
    if (!arch || !positive(spec.width, spec.depth, spec.height, arch.width, arch.height) || !isPoint(spec.wall)) return;
    if (!(gable >= 0) || !Number.isInteger(orders) || orders < 1 || !(step >= 0) || !(spec.depth > BACK)) return;
    if (archFits(spec).length > 0) return;
    const p = ctx.at(spec.wall);
    const wall = nearestWall(buildingWalls(ctx.rb), p)?.wall;
    if (!wall) return;
    const along = ((p[0] - wall.a[0]) * (wall.b[0] - wall.a[0]) + (p[1] - wall.a[1]) * (wall.b[1] - wall.a[1])) / wall.length;
    const f = wallFrame(wall, Math.min(wall.length, Math.max(0, along)));
    const y0 = typeof spec.y === 'number' && Number.isFinite(spec.y) ? ctx.rb.baseY + spec.y : ctx.groundOf(wall);
    const at = (u: number, h: number, d: number) => f(u, y0 + h, d);
    const stone = ctx.colour(spec, 'wall');
    const door = ctx.colour({ colour: spec.door ?? DOOR }, 'trim');
    const hw = spec.width / 2, D = spec.depth, H = spec.height, foot = -SINK;
    const tri = (a: Vec3, b: Vec3, c: Vec3, interior: Vec3, colour = stone) => addOutward(ctx.builder, a, b, c, colour, interior);
    const quad = (a: Vec3, b: Vec3, c: Vec3, d: Vec3, interior: Vec3, colour = stone) => { tri(a, b, c, interior, colour); tri(a, c, d, interior, colour); };
    /** For faces looking out of the wall at depth d. */
    const behind = (d: number): Vec3 => at(0, H / 2, d - 1);

    // The orders: outlines from the front's opening inwards, and the depths each runs between (the last to the doors).
    const outlines = Array.from({ length: orders }, (_, i) => opening(arch.width / 2 - i * step, arch.height - i * step));
    const depths = Array.from({ length: orders + 1 }, (_, i) => D - (i * (D - BACK)) / orders);

    // The front: two piers beside the opening and the spandrel over the arch.
    const o0 = outlines[0]!, r0 = arch.width / 2;
    const inFront = behind(D);
    quad(at(-hw, foot, D), at(-r0, foot, D), at(-r0, H, D), at(-hw, H, D), inFront);
    quad(at(r0, foot, D), at(hw, foot, D), at(hw, H, D), at(r0, H, D), inFront);
    for (let j = 1; j + 2 < o0.length; j++) {
      const [ua, ha] = o0[j]!, [ub, hb] = o0[j + 1]!;
      quad(at(ua, ha, D), at(ub, hb, D), at(ub, H, D), at(ua, H, D), inFront);
    }
    // Each order: the step face between it and the order outside it, then its soffit back to the next.
    outlines.forEach((o, i) => {
      const dFront = depths[i]!, dBack = depths[i + 1]!;
      if (i > 0) {
        const outer = outlines[i - 1]!, inStep = behind(dFront);
        for (let j = 0; j + 1 < o.length; j++) quad(at(...outer[j]!, dFront), at(...outer[j + 1]!, dFront), at(...o[j + 1]!, dFront), at(...o[j]!, dFront), inStep);
      }
      const spring = o[1]![1];
      for (let j = 0; j + 1 < o.length; j++) {
        const [ua, ha] = o[j]!, [ub, hb] = o[j + 1]!;
        // Facing the opening's axis: the solid is on the far side of the soffit from the arch's centre (or the jamb's).
        const mu = (ua + ub) / 2, mh = (ha + hb) / 2, ch = Math.min(mh, spring), l = Math.hypot(mu, mh - ch) || 1;
        const solid = at(mu + mu / l, mh + (mh - ch) / l, (dFront + dBack) / 2);
        quad(at(ua, ha, dFront), at(ub, hb, dFront), at(ub, hb, dBack), at(ua, ha, dBack), solid);
      }
    });
    // The doors up to the springing, the tympanum over them.
    const inner = outlines[orders - 1]!, ri = inner[inner.length - 1]![0], si = inner[1]![1], inDoor = behind(BACK);
    quad(at(-ri, 0, BACK), at(ri, 0, BACK), at(ri, si, BACK), at(-ri, si, BACK), inDoor, door);
    for (let j = 1; j + 2 < inner.length; j++) tri(at(0, si, BACK), at(...inner[j]!, BACK), at(...inner[j + 1]!, BACK), inDoor);
    // The porch's sides, back to the wall.
    const inBox = at(0, H / 2, D / 2);
    for (const s of [-1, 1]) quad(at(s * hw, foot, 0), at(s * hw, foot, D), at(s * hw, H, D), at(s * hw, H, 0), inBox);
    // The gable: its front, and the two slopes back to the wall.
    if (gable > 0) {
      const inGable = at(0, H, D / 2);
      tri(at(-hw, H, D), at(hw, H, D), at(0, H + gable, D), inGable);
      for (const s of [-1, 1]) quad(at(s * hw, H, D), at(0, H + gable, D), at(0, H + gable, 0), at(s * hw, H, 0), inGable);
    } else {
      const inTop = at(0, H - 1, D / 2);
      quad(at(-hw, H, 0), at(hw, H, 0), at(hw, H, D), at(-hw, H, D), inTop);
    }
    // The turrets at the front corners.
    const t = spec.turrets;
    if (t && positive(t.width, t.height)) {
      const tw = t.width / 2, cap = positive(t.cap ?? 0) ? t.cap! : 2 * t.width, dc = D + PROUD - tw;
      for (const s of [-1, 1]) {
        const uc = s * hw, mid = at(uc, t.height / 2, dc);
        const corners: [number, number][] = [[-tw, -tw], [tw, -tw], [tw, tw], [-tw, tw]];
        for (let k = 0; k < 4; k++) {
          const [a, b] = [corners[k]!, corners[(k + 1) % 4]!];
          quad(at(uc + a[0], foot, dc + a[1]), at(uc + b[0], foot, dc + b[1]), at(uc + b[0], t.height, dc + b[1]), at(uc + a[0], t.height, dc + a[1]), mid);
          tri(at(uc + a[0], t.height, dc + a[1]), at(uc + b[0], t.height, dc + b[1]), at(uc, t.height + cap, dc), at(uc, t.height, dc));
        }
      }
    }
  },
  check: (spec) => {
    const out = [...positiveFields(spec, ['width', 'depth', 'height']), ...nonNegativeFields(spec, ['gable']), ...pointFields(spec, ['wall'])];
    if (typeof spec.depth === 'number' && spec.depth > 0 && spec.depth <= BACK) out.push(`depth ${spec.depth} must be more than ${BACK} m`);
    if (typeof spec.arch !== 'object' || spec.arch === null) out.push('arch must be { width, height }');
    else {
      out.push(...positiveFields(spec.arch, ['width', 'height'], 'arch.'), ...nonNegativeFields(spec.arch, ['step'], 'arch.'));
      if (spec.arch.orders !== undefined && !(Number.isInteger(spec.arch.orders) && spec.arch.orders > 0)) out.push(`arch.orders ${String(spec.arch.orders)} must be a whole number above 0`);
      out.push(...archFits(spec));
    }
    if (spec.door !== undefined && !isColour(spec.door)) out.push(`door "${String(spec.door)}" must be a colour like #a1b2c3`);
    if (spec.turrets !== undefined) {
      if (typeof spec.turrets !== 'object' || spec.turrets === null) out.push('turrets must be { width, height }');
      else out.push(...positiveFields(spec.turrets, ['width', 'height', 'cap'], 'turrets.'));
    }
    return out;
  },
  points: (spec) => (isPoint(spec.wall) ? [['wall', spec.wall, 'near']] : []),
} satisfies PartDef<'portal'>;
