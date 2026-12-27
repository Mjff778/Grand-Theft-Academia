/** The other ground of a street tree: a cast-iron grate of rings let into the paving, open round the trunk. */
import { FURNITURE_DIMS } from '../../furniture-types.ts';
import type { FurnitureModel } from '../model.ts';
import { box, flat, merged, type Finish, type Vec3 } from '../shapes.ts';
import { PIT_SKIRT } from './pit-soil.ts';

const { side } = FURNITURE_DIMS.pit;
const IRON: Finish = { colour: '#3b3431', roughness: 0.62, metalness: 0.35 };
const GAP: Finish = { colour: '#0d0b0a', roughness: 1 };
const SOIL: Finish = { colour: '#33261c', roughness: 0.96, grain: 1 };
const H = side / 2, TOP = 0.018, FLOOR = 0.008;
/** The iron rings, inner and outer radius. */
const RINGS = [[0.24, 0.29], [0.33, 0.385], [0.425, 0.48], [0.52, 0.575], [0.615, 0.66]] as const;
const STEPS = 20, RIBS = 10;

export default function pitGrate(): FurnitureModel {
  type Tri = readonly [Vec3, Vec3, Vec3];
  const at = (r: number, a: number, y = TOP): Vec3 => [Math.cos(a) * r, y, Math.sin(a) * r];
  const iron: Tri[] = [];
  const quad = (a: Vec3, b: Vec3, c: Vec3, d: Vec3) => { iron.push([a, b, c], [a, c, d]); };
  for (let k = 0; k < STEPS; k++) {
    const a = (k / STEPS) * Math.PI * 2, b = ((k + 1) / STEPS) * Math.PI * 2;
    for (const [r0, r1] of RINGS) quad(at(r0, a), at(r1, a), at(r1, b), at(r0, b));
    // From the last ring's gap out to the square frame.
    const edge = (t: number): Vec3 => { const m = H / Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t))); return at(m, t); };
    const mid = (a + b) / 2, corner = Math.abs(Math.abs(Math.tan(mid)) - 1) < 0.35;
    if (corner) iron.push([at(0.7, a), edge(a), edge(mid)], [at(0.7, a), edge(mid), at(0.7, b)], [at(0.7, b), edge(mid), edge(b)]);
    else quad(at(0.7, a), edge(a), edge(b), at(0.7, b));
  }
  for (let k = 0; k < RIBS; k++) {
    const a = ((k + 0.5) / RIBS) * Math.PI * 2, ox = -Math.sin(a) * 0.014, oz = Math.cos(a) * 0.014;
    const p = at(0.25, a), q = at(0.71, a);
    quad([p[0] - ox, TOP, p[2] - oz], [q[0] - ox, TOP, q[2] - oz], [q[0] + ox, TOP, q[2] + oz], [p[0] + ox, TOP, p[2] + oz]);
  }
  const disc = (r: number, y: number, n: number, finish: Finish) => flat(Array.from({ length: n }, (_, k): Tri => [[0, y, 0], at(r, ((k + 1) / n) * Math.PI * 2, y), at(r, (k / n) * Math.PI * 2, y)]), [0, 1, 0], finish);
  const plate = (half: number, y: number, finish: Finish) => flat([[[-half, y, -half], [half, y, -half], [half, y, half]], [[-half, y, -half], [half, y, half], [-half, y, half]]], [0, 1, 0], finish);
  // The frame's outside, down as far as a soil pit's edge reaches (pit-soil.ts).
  const frame = (finish: Finish) => box([0, (TOP - PIT_SKIRT) / 2, 0], [side, TOP + PIT_SKIRT, side], finish, ['+y', '-y']);
  const near = merged([
    flat(iron, [0, 1, 0], IRON), plate(H - 0.02, FLOOR, GAP), disc(0.25, FLOOR + 0.002, 16, SOIL),
    frame(IRON),
  ]);
  // From afar iron and gaps run together.
  const far = merged([plate(H, TOP, { ...IRON, colour: '#2a2523' }), disc(0.24, TOP + 0.006, 6, SOIL), frame(IRON)]);
  return { near, far, caster: null, tints: [] };
}
