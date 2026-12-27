import type { Vec3 } from '../../building-geometry.ts';
import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { addOutward, addPrism, addPyramid, nonNegativeFields, pointListFields, positive, positiveFields, regularPolygon } from '../primitives.ts';
import { isPoint, pointList } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * Round turrets, one on each `at` point: a 12-sided shaft `radius` wide and `height` tall from `y` (default the
     * roof under the point), a ring band round its top and a 12-sided cone `cap` metres tall over the band. A turret
     * hung on a corner can stand on a `corbel`: a cone tapering `corbel` metres down under the shaft's foot. Every
     * face that can be seen from below is closed: the corbel's tip, the shaft's foot, and the undersides of the band
     * and the cone. The shaft, band and corbel take the part's colour (default the wall's), the cone `capColour`
     * (default the roof's).
     */
    turret: { at: LocalXZ[]; radius: number; height: number; cap: number; y?: number; corbel?: number; capColour?: string };
  }
}

const SIDES = 12;
const BAND = 0.3;            // the ring band's height
const BAND_OUT = 1.12;       // the band's radius as a multiple of the shaft's
const CAP_OUT = 1.04;        // the cone's foot as a multiple of the band's radius
const CORBEL_TIP = 0.45;     // the corbel's lower end as a multiple of the shaft's radius
const isColour = (v: unknown) => /^#[0-9a-f]{6}$/i.test(String(v));

export default {
  type: 'turret',
  far: true,
  build(spec, ctx) {
    const corbel = spec.corbel ?? 0;
    if (!positive(spec.radius, spec.height, spec.cap) || !Number.isFinite(corbel) || corbel < 0) return;
    const wall = ctx.colour(spec, 'wall');
    const roof = ctx.colour(spec.capColour !== undefined ? { colour: spec.capColour } : {}, 'roof');
    const b = ctx.builder;
    for (const p of pointList(spec.at)) {
      const centre = ctx.at(p);
      const y0 = ctx.y(spec, p);
      const y1 = y0 + spec.height;
      const shaft = regularPolygon(centre, spec.radius, SIDES);
      addPrism(b, shaft, y0, y1, wall, false, corbel === 0);
      if (corbel > 0) {
        // A frustum from the shaft's foot down to a small closed tip.
        const tip = regularPolygon(centre, spec.radius * CORBEL_TIP, SIDES);
        const yt = y0 - corbel;
        const inside: Vec3 = [centre[0], y0 - corbel / 2, centre[1]];
        for (let i = 0; i < SIDES; i++) {
          const j = (i + 1) % SIDES;
          const a: Vec3 = [shaft[i]![0], y0, shaft[i]![1]], c: Vec3 = [shaft[j]![0], y0, shaft[j]![1]];
          const d: Vec3 = [tip[i]![0], yt, tip[i]![1]], e: Vec3 = [tip[j]![0], yt, tip[j]![1]];
          addOutward(b, a, c, d, wall, inside);
          addOutward(b, c, e, d, wall, inside);
        }
        b.addRoof(tip, [], yt, wall, -1);
      }
      const band = regularPolygon(centre, spec.radius * BAND_OUT, SIDES);
      addPrism(b, band, y1, y1 + BAND, wall, false, true);
      const foot = regularPolygon(centre, spec.radius * BAND_OUT * CAP_OUT, SIDES);
      const capY = y1 + BAND;
      addPyramid(b, foot, capY, [centre[0], capY + spec.cap, centre[1]], roof);
      b.addRoof(foot, [], capY, roof, -1);
    }
  },
  check: (spec) => [
    ...positiveFields(spec, ['radius', 'height', 'cap']),
    ...nonNegativeFields(spec, ['corbel']),
    ...pointListFields(spec, ['at']),
    ...(spec.capColour !== undefined && !isColour(spec.capColour) ? [`capColour "${String(spec.capColour)}" must be a colour like #a1b2c3`] : []),
  ],
  points: (spec) => pointList(spec.at).filter(isPoint).map((p, i) => [`at[${i}]`, p, 'near']),
} satisfies PartDef<'turret'>;
