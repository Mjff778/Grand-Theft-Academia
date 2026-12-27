import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { fineNear, gridWindow, railing, shade } from '../profiles/kit/facade-pieces.ts';
import { lettering, textWidth } from '../profiles/kit/lettering.ts';
import { atCorner as at, C57 as P, glassStrip, joined, planWall, type PlanWall } from '../profiles/kit/charles-corner-plan.ts';

const BRICK = '#97705a', CAP = '#55585a', METAL = '#3d4043', PANE = '#56636c', SLAB = '#cdc8be', RAIL = '#2e3032', STONE = '#aba69b';
const N = planWall(at, 'n', P.north, P.west, P.eastNorth), EN = planWall(at, 'e', P.eastNorth, P.north, P.step), E = planWall(at, 'e', P.east, P.step, P.south);
const W = planWall(at, 'w', P.west, P.north, P.turn), WS = planWall(at, 'w', P.westSouth, P.turn, P.south), S = planWall(at, 's', P.south, P.westSouth, P.east);
const NECK = planWall(at, 's', P.step, P.east, P.eastNorth), HEEL = planWall(at, 's', P.turn, P.west, P.westSouth);
const last = P.firstSlab + P.floor * (P.floors - 1);
const strip = { sill: P.firstSlab + 0.35, floor: P.floor, height: 1.95, metal: METAL, glass: PANE };

function balconies(w: PlanWall, c0: number, c1: number, out: number): { far: RoofPart[]; near: RoofPart[] } {
  const glass = glassStrip(w, c0 + 0.1, c1 - 0.1, P.firstSlab + 0.1, 55.8, { ...strip, height: 2.1, sill: P.firstSlab + 0.2, lights: 3, fine: 0, out: 0.08 });
  const floors = Array.from({ length: P.floors }, (_, k) => +(P.firstSlab + k * P.floor).toFixed(2));
  return {
    far: [...glass.far, ...floors.map((y) => w.slab(c0, c1, -0.04, out, y - 0.2, y, SLAB)), w.slab(c0 - 0.1, c1 + 0.1, -0.1, out, 55.75, P.top + 0.3, CAP)],
    near: floors.flatMap((y, k) => [
      w.slab(c0 + 0.03, c1 - 0.03, out - 0.1, out - 0.03, y + 0.08, y + 1.02, RAIL),
      ...(k < 5 ? [w.slab(c0 + 0.03, c0 + 0.1, 0.02, out - 0.1, y + 0.08, y + 1.02, RAIL), w.slab(c1 - 0.1, c1 - 0.03, 0.02, out - 0.1, y + 0.08, y + 1.02, RAIL)] : []),
      ...(k < 3 ? [w.slab(c0, c1, out - 0.14, out + 0.01, y + 1.02, y + 1.09, '#1f2122')] : []),
    ]),
  };
}
const columns = [
  balconies(N, 0.7, 6.5, 2.1), balconies(EN, -22.7, -19.2, 1.7), balconies(E, -10.4, -6.8, 1.7), balconies(E, -0.1, 3.3, 1.7), balconies(E, 9.2, 13.9, 1.7),
  balconies(W, -17.2, -13.8, 1.6), balconies(W, -8.6, -4.3, 1.6), balconies(W, 1.9, 8, 1.6), balconies(S, -6.5, -3.5, 1.3), balconies(S, 3, 7.6, 1.5),
];
const strips = joined([
  glassStrip(N, 10.2, 11.1, 5, 55.8, { ...strip, lights: 1 }), glassStrip(N, -3.6, -0.3, 5, 55.8, strip), glassStrip(EN, -18.6, -17, 5, 55.8, { ...strip, lights: 1 }),
  glassStrip(S, -3.3, -2.3, 5, 55.8, { ...strip, lights: 1 }), glassStrip(S, 1.7, 2.9, 5, 55.8, { ...strip, lights: 1 }),
]);
function sign(s: number, y: number, size: number): RoofPart[] {
  const text = 'CHARLES AT BA', colour = '#e9e6de', at = s + textWidth(text, size) + 0.22 * size, h = 0.1 * size;
  const stroke = (u0: number, v0: number, u1: number, v1: number): RoofPart => {
    const l = Math.hypot(u1 - u0, v1 - v0), du = ((u1 - u0) / l) * h, dv = ((v1 - v0) / l) * h;
    return { type: 'crystal', colour, corners: [0.4, 0.45].flatMap((t) => ([[u0, v0, -1], [u1, v1, -1], [u1, v1, 1], [u0, v0, 1]] as const).map(([u, v, d]) => N.F.at3(at + u * size + d * dv, t, y + v * size - d * du))) };
  };
  return [...lettering(N.F, s, y, size, text, colour, { bold: 0.2, t: 0.4, deep: 0.05 }), stroke(0, 1, 0.35, 0.5), stroke(0.7, 1, 0.35, 0.5), stroke(0.35, 0, 0.35, 0.5)];
}
const SMALL = '#4a4d4e';
const yardS = planWall(at, 's', 41.5, -12.4, 10.8), yardW = planWall(at, 'w', -12.4, 31, 41.5), yardE = planWall(at, 'e', 10.8, 31, 41.5);
const parts: RoofPart[] = [
  ...columns.flatMap((c) => c.far), ...strips.far,
  ...[N, EN, E, W, WS, S, NECK, HEEL].map((w) => w.F.slab(0, w.F.length, -0.35, 0.1, P.top - 1.5, 1.8, CAP)),
  ...(['n', 'e', 's', 'w'] as const).map((side) => { const [a0, a1, b0, b1] = [-7.6, 4.1, -20.8, -1.7]; const w = side === 'n' || side === 's' ? planWall(at, side, side === 'n' ? b0 : b1, a0, a1) : planWall(at, side, side === 'w' ? a0 : a1, b0, b1); return w.F.slab(0, w.F.length, -0.3, 0.08, P.plant.top - 0.4, 0.6, CAP); }),
  yardS.slab(-6.4, 10.8, -0.14, -0.02, 1.1, 3.9, '#a67c52'), yardW.slab(31, 41.4, -0.14, -0.02, 1.1, 2.9, '#a67c52'), yardE.slab(31, 41.4, -0.14, -0.02, 1.1, 2.9, '#a67c52'),
  ...fineNear([
    ...columns.flatMap((c) => c.near), ...strips.near,
    ...[0, 1, 2, 3].flatMap((k) => [E.F.window(E.s(-3.5), 6.6 + k * P.floor, 0.7, 1.2, SMALL, PANE), E.F.window(E.s(6.2), 6.6 + k * P.floor, 0.7, 1.2, SMALL, PANE), W.F.window(W.s(-1.2), 6.6 + k * P.floor, 0.7, 1.2, SMALL, PANE), W.F.window(W.s(12.5), 6.6 + k * P.floor, 0.9, 1.2, SMALL, PANE)]),
    shade(N.F, N.s(10.6), N.s(1.6), 0.02, 3.5, '#3b322d'), ...[10.9, 7.4, 4.2, 1.3].map((a) => N.slab(a - 0.35, a + 0.35, -0.02, 0.32, 0, 3.5, BRICK)), N.slab(1, 11.3, -0.02, 0.4, 3.5, 4.4, '#2b2d2f'), ...sign(N.s(10.7), 3.72, 0.46),
    ...gridWindow(N.F, N.s(5.8), 0.1, 2.4, 2.9, 3, 1, METAL, PANE), ...gridWindow(N.F, N.s(2.8), 0.5, 2.0, 2.4, 2, 1, METAL, PANE),
    N.slab(-3.8, -0.7, -0.02, 0.1, 0.05, 3.1, '#5b4436'), N.slab(-2.3, -2.2, 0.08, 0.14, 0.05, 3.1, '#3f2f26'), ...[0, 1, 2, 3].map((i) => N.slab(-7.4, -5.6, -0.02, 0.09, 2.2 + i * 0.2, 2.32 + i * 0.2, '#5a5d5d')),
    N.slab(4.8, 11.2, 1.3, 2.9, 0, 0.75, STONE), N.slab(5, 11, 1.45, 2.75, 0.75, 1.05, '#587042'), N.slab(5.6, 6.5, 1.9, 2.3, 1.0, 3.3, '#dcd9d1'),
    shade(EN.F, EN.s(-13.2), EN.s(-18.8), 0.02, 3.5, '#3b322d'), EN.slab(-19.4, -18.6, -0.02, 0.3, 0, 3.5, BRICK), EN.slab(-15.9, -15.1, -0.02, 0.3, 0, 3.5, BRICK), shade(EN.F, EN.s(-19.6), EN.s(-24.6), 0.02, 3.5, '#3b322d'),
    ...[-10.8, -6, 0.2, 6.2].map((b) => E.F.window(E.s(b), 1.5, 2.2, 1.5, SMALL, PANE)), ...railing(E.F, E.s(12), E.s(-2), 1.6, 0, 1.0, RAIL, 0.6), E.slab(14.5, 18, -0.02, 0.1, 0.05, 3.2, '#4f4a45'),
    W.slab(10, 15, -0.02, 0.1, 0.05, 3.2, '#6a6762'), ...[-21.5, -11, -1].map((b) => W.F.window(W.s(b), 1.6, 1.4, 1.2, SMALL, PANE)), ...gridWindow(S.F, S.F.length / 2, 0.2, 3.2, 2.6, 3, 1, METAL, PANE),
    yardS.slab(-12.3, -6.5, -0.02, 0.08, 0, 1.5, BRICK), ...[yardS, yardW, yardE].map((w) => w.F.slab(0, w.F.length, -0.3, 0.08, 1.02, 0.14, STONE)),
  ], 4.8),
];

const entries: StreetEntry[] = [
  {
    osm: 'w108249737', archetype: 'tower', front: at(1, P.north), note: '57 Charles Street West',
    wall: BRICK, roof: '#7a746d', trim: CAP, glass: PANE, material: 'brick',
    bands: [{ material: 'brick', mortar: '#ab8b78', window: 'none' }], roofShape: { shape: 'flat' },
    parts,
  },
];

export default entries;
