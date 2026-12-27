import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { nearOnly } from './kit/near-only.ts';


const CONCRETE = '#9a978f', STEEL = '#a9aba8', SEAM = '#7f8280', ROOF = '#c3c5c2', FRAME = '#3c4143', GLASS = '#46565c', DOOR = '#5d6164';

const up = ([x, z]: LocalXZ, y: number): CrystalPoint => [x, y, z];
const mix = (p: LocalXZ, q: LocalXZ, u: number): LocalXZ => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

const A: LocalXZ = [-8.1, 0.5], B: LocalXZ = [1.8, -9.4], ALONG: LocalXZ = [0.707, -0.707], IN: LocalXZ = [0.707, 0.707];
const off = (p: LocalXZ, s: number, t: number): LocalXZ => [p[0] + ALONG[0] * s + IN[0] * t, p[1] + ALONG[1] * s + IN[1] * t];
const slab: RoofPart[] = [
  { type: 'crystal', colour: CONCRETE, corners: [up(A, 0), up(B, 0), up(off(A, 0.5, 0.5), 0), up(off(B, -0.1, 0.5), 0), up(off(A, 3, 1.35), 4.9), up(off(B, -1, 1.35), 5.3), up(off(A, 3, 1.75), 4.9), up(off(B, -1, 1.75), 5.3)] },
  ...nearOnly(range(5).map((i): RoofPart => {
    const s = 2.2 + i * 2.3, q = (y: number, t: number) => up(off(A, s, (1.35 * y) / 5 - t), y);
    return { type: 'crystal', colour: '#8a877f', corners: [[0.2, -0.02], [0.2, 0.03], [4.3, -0.02], [4.3, 0.03]].flatMap(([y, t]) => { const p = q(y!, t!); return [p, [p[0] + 0.04, p[1], p[2] - 0.04] as CrystalPoint]; }) };
  })),
];
const G0: LocalXZ = [1.6, -8.2], G1: LocalXZ = [4.2, -5.5], OUT: LocalXZ = [0.72, -0.694];
const onGarage = (u0: number, u1: number, y0: number, y1: number, t: number, colour: string): RoofPart => ({
  type: 'crystal', colour, corners: [u0, u1].flatMap((u) => [y0, y1].flatMap((y) => [-0.1, t].map((d): CrystalPoint => { const p = mix(G0, G1, u); return [p[0] + OUT[0] * d, y, p[1] + OUT[1] * d]; }))),
});
const garage: RoofPart[] = [onGarage(0.22, 0.86, 0, 2.9, 0.04, DOOR), ...nearOnly(range(9).map((i) => onGarage(0.22, 0.86, 0.3 + i * 0.29, 0.34 + i * 0.29, 0.07, '#4b4f52'))), ...nearOnly([onGarage(0.48, 0.6, 3.2, 3.4, 0.3, '#d8d2bd')])];

const FOOT: [LocalXZ, LocalXZ][] = [
  [[4.25, -5.5], [5.1, -6.1]], [[6.1, -4.9], [7.2, -5.5]], [[7.65, -4.0], [8.8, -4.4]], [[8.85, -2.4], [10.0, -2.6]], [[9.65, -1.0], [10.7, -0.9]], [[9.95, 0.3], [10.9, 0.5]],
  [[7.95, 3.65], [8.5, 4.0]], [[4.4, 6.35], [4.6, 6.8]], [[-2.65, 2.95], [-2.8, 3.1]], [[-2.6, 1.45], [-2.6, 1.4]],
];
const HEAD = 4.5;
const steel: RoofPart[] = [
  { type: 'crystal', colour: STEEL, corners: FOOT.flatMap(([f, h]) => [up(f, 0), up(h, HEAD)]) },
  ...nearOnly(FOOT.slice(0, 5).flatMap(([f0, h0], i) => {
    const [f1, h1] = FOOT[i + 1]!, dx = f1[0] - f0[0], dz = f1[1] - f0[1], l = Math.hypot(dx, dz), n: LocalXZ = [dz / l, -dx / l];
    return range(4).map((k): RoofPart => {
      const u = (k + 0.5) / 4, d = 0.02 / l, p = (v: number, w: number, y: number): CrystalPoint => { const q = y ? mix(h0, h1, v) : mix(f0, f1, v); return [q[0] + n[0] * w, y, q[1] + n[1] * w]; };
      return { type: 'crystal', colour: SEAM, corners: [0, HEAD].flatMap((y) => [p(u - d, -0.05, y), p(u + d, -0.05, y), p(u + d, 0.05, y), p(u - d, 0.05, y)]) };
    });
  })),
];
const front = (a: LocalXZ, b: LocalXZ, panes: number, y1: number): RoofPart[] => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: LocalXZ = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
  const q = (u: number, t: number, y: number): CrystalPoint => { const p = mix(a, b, u); return [p[0] + n[0] * t, y, p[1] + n[1] * t]; };
  return [{
    type: 'crystal', colour: FRAME, glass: GLASS, corners: [0, y1].flatMap((y) => [q(0, -0.3, y), q(1, -0.3, y), q(1, 0.12, y), q(0, 0.12, y)]),
    bands: range(panes).flatMap((i) => { const u = (i + 0.5) / panes; return [{ from: q(u, 0.12, 0.15), to: q(u, 0.12, 2.5), width: l / panes - 0.14 }, { from: q(u, 0.12, 2.65), to: q(u, 0.12, y1 - 0.1), width: l / panes - 0.14 }]; }),
  }];
};
const RIM: CrystalPoint[] = [[-3.7, 5.7, 3.4], [-3.0, 5.2, 1.1], [5.3, 4.95, -6.4], [7.5, 4.75, -5.75], [9.2, 4.65, -4.6], [10.45, 4.6, -2.75], [11.1, 4.6, 0.45], [8.8, 4.85, 4.3], [4.9, 5.2, 7.35]];
const roof: RoofPart[] = [
  { type: 'crystal', colour: ROOF, corners: RIM.flatMap(([x, y, z]): CrystalPoint[] => [[x, y, z], [x, y - 0.28, z]]) },
  { type: 'crystal', colour: STEEL, corners: [[-3.6, 5.45, 3.35], [-3.0, 5.0, 1.2], [-2.6, 0, 1.4], [-2.2, 0, 3.0], [-3.2, 5.45, 3.6], [-1.9, 0, 3.3]] },
];

export default {
  osm: 'w61760312',
  name: 'Barbara Ann Scott Park Pavilion',
  style: 'blank', wall: CONCRETE, roof: '#8f8d86', trim: FRAME, glass: GLASS,
  roofParts: [...slab, ...garage, ...steel, ...front([4.4, 6.35], [-2.65, 2.95], 6, 4.4), ...front([7.95, 3.65], [4.4, 6.35], 4, 4.3), ...roof],
} satisfies BuildingProfile;
