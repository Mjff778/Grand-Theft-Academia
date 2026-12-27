/** A bike hoop: an inverted U of steel tube on two flange plates. It stands in the plane of the bikes, along z. */
import type { FurnitureModel } from '../model.ts';
import { bar, merged, round, sweep, turned, type Finish, type Vec3 } from '../shapes.ts';

/** Painted black or left galvanised: the instance's tint. */
const TUBE: Finish = { colour: '#ffffff', roughness: 0.42, metalness: 0.4, tint: 1 };
const HALF = 0.36, TOP = 0.86, BEND = 0.15, R = 0.025;

/** Up one leg, round the two bends and down the other. `steps` points a bend. */
function path(steps: number, foot: number): Vec3[] {
  const out: Vec3[] = [[0, foot, -HALF]];
  for (const side of [-1, 1] as const) {
    for (let k = 0; k <= steps; k++) {
      const a = side < 0 ? (k / steps) * (Math.PI / 2) : Math.PI / 2 + (k / steps) * (Math.PI / 2);
      out.push([0, TOP - BEND + Math.sin(a) * BEND, side * (HALF - BEND) - Math.cos(a) * BEND]);
    }
  }
  out.push([0, foot, HALF]);
  return out;
}

export default function bikeHoop(): FurnitureModel {
  const plate = (z: number) => [
    turned([[0.075, -0.06], [0.075, 0.008], [0.075, 0.008], [0.028, 0.012], [0.028, 0.012], [0.027, 0.03]], 12, TUBE).translate(0, 0, z),
    ...[-1, 1].map((s) => bar([s * 0.052, 0.005, z], [s * 0.052, 0.02, z], 0.009, 0.009, 6, { ...TUBE, roughness: 0.3 }, 'end')),
  ];
  return {
    near: merged([sweep(path(4, -0.06), round(R, 8), TUBE, { side: [1, 0, 0], caps: 'none' }), ...plate(-HALF), ...plate(HALF)]),
    far: merged([sweep(path(1, -0.06), round(R * 1.25, 4), TUBE, { side: [1, 0, 0], caps: 'none' })]),
    caster: null,
    tints: ['#8f9598', '#8f9598', '#1b1d1f'],
  };
}
