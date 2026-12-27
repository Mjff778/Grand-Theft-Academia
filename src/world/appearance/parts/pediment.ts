import type { Vec3 } from '../../building-geometry.ts';
import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { addOutward, pointFields, positive, positiveFields } from '../primitives.ts';
import { buildingWalls, isPoint, nearestWall } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * A triangular gable on the top of the wall nearest to `wall` (or at `y`), centred on that point but kept inside the wall:
     * `width` along the wall, `height` at the apex, `depth` (default 1 m) back over the roof.
     */
    pediment: { wall: LocalXZ; width: number; height: number; depth?: number; y?: number };
  }
}

const PROUD = 0.1;   // m the front stands out of the wall

export default {
  type: 'pediment',
  far: true,
  build(spec, ctx) {
    const depth = spec.depth ?? 1;
    if (!positive(spec.width, spec.height, depth) || !isPoint(spec.wall)) return;
    const p = ctx.at(spec.wall);
    const wall = nearestWall(buildingWalls(ctx.rb), p)?.wall;
    if (!wall) return;
    const dir = [(wall.b[0] - wall.a[0]) / wall.length, (wall.b[1] - wall.a[1]) / wall.length] as const;
    const [nx, nz] = wall.normal;
    const hw = spec.width / 2;
    const projected = (p[0] - wall.a[0]) * dir[0] + (p[1] - wall.a[1]) * dir[1];
    const u = hw > wall.length / 2 ? wall.length / 2 : Math.min(wall.length - hw, Math.max(hw, projected));
    const y0 = typeof spec.y === 'number' && Number.isFinite(spec.y) ? ctx.rb.baseY + spec.y : wall.top;
    /** s along the wall from the centre, d out of the wall, y world. */
    const at = (s: number, d: number, y: number): Vec3 => [wall.a[0] + dir[0] * (u + s) + nx * d, y, wall.a[1] + dir[1] * (u + s) + nz * d];
    const lf = at(-hw, PROUD, y0), rf = at(hw, PROUD, y0), af = at(0, PROUD, y0 + spec.height);
    const lb = at(-hw, -depth, y0), rb = at(hw, -depth, y0), ab = at(0, -depth, y0 + spec.height);
    const interior = at(0, (PROUD - depth) / 2, y0 + spec.height / 3);
    const colour = ctx.colour(spec, 'wall');
    const tri = (a: Vec3, b: Vec3, c: Vec3) => addOutward(ctx.builder, a, b, c, colour, interior);
    tri(lf, rf, af);                  // front
    tri(lb, ab, rb);                  // back
    tri(lf, af, ab); tri(lf, ab, lb); // left slope
    tri(rf, rb, ab); tri(rf, ab, af); // right slope
    tri(lf, lb, rb); tri(lf, rb, rf); // underside
  },
  check: (spec) => [...positiveFields(spec, ['width', 'height', 'depth']), ...pointFields(spec, ['wall'])],
  points: (spec) => (isPoint(spec.wall) ? [['wall', spec.wall, 'near']] : []),
} satisfies PartDef<'pediment'>;
