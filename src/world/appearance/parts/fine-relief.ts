import type { PartDef, PointCheck } from '../part-registry.ts';
import crystal, { type CrystalPoint } from './crystal.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * Small solid pieces too fine to see from afar (raised letters, sills, arch stones, stray pale bricks), each the convex
     * hull of its `corners` as a crystal is. They are drawn near the camera only: the simplified body leaves them out, so
     * nothing that shapes the skyline belongs here, and no glass (its windows would be numbered differently far off). Nobody
     * bumps into them: what should stop people is a crystal.
     */
    fineRelief: { solids: { corners: CrystalPoint[]; colour: string }[] };
  }
}

const isSolid = (s: unknown): s is { corners: CrystalPoint[]; colour: string } => typeof s === 'object' && s !== null;

export default {
  type: 'fineRelief',
  solid: false,
  build(spec, ctx) {
    if (!Array.isArray(spec.solids)) return;
    for (const s of spec.solids) if (isSolid(s)) crystal.build({ corners: s.corners, colour: s.colour }, ctx);
  },
  check(spec) {
    if (!Array.isArray(spec.solids)) return ['solids must be a list'];
    return spec.solids.flatMap((s, i) => {
      if (!isSolid(s)) return [`solids[${i}] must be an object`];
      const problems = crystal.check({ corners: s.corners }).map((p) => `solids[${i}].${p}`);
      if ('bands' in s) problems.push(`solids[${i}].bands: glass is not allowed here, use a crystal`);
      return problems;
    });
  },
  points(spec) {
    if (!Array.isArray(spec.solids)) return [];
    return spec.solids.flatMap((s, i) => (isSolid(s) ? crystal.points({ corners: s.corners }).map(([label, p, mode]): PointCheck => [`solids[${i}].${label}`, p, mode]) : []));
  },
} satisfies PartDef<'fineRelief'>;
