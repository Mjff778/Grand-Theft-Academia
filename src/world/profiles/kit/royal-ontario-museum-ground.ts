import type { RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { lettering } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { bar, BENCHES, benchOutline, box, EAST, HEDGES, LIONS, PLAZA, pt, range, rect, STEPS, TOWER, treads, wall, type UV } from './royal-ontario-museum-plan.ts';

const LIGHT = '#a3a4a1', BLACK = '#4b4e50';
const BENCH = '#2b2d2f', STEP = '#b9b1a3', RAIL = '#4b443a', MARBLE = '#d4cfc4', HEDGE = '#4a5a35', SIGN = '#5a1f20';

const pave = (outline: readonly UV[], colour: string): RoofPart => box(outline, 0.05, PLAZA.y + 0.04, colour);
const plaza = (): RoofPart[] => {
  const P = PLAZA, top = rect(P.u0 + 1, P.u1 - 0.6, P.v0 + 1, P.v1).map(([u, v]) => pt(u, v, P.y)), foot = rect(P.u0, P.u1, P.v0, P.v1).map(([u, v]) => pt(u, v, 0));
  return [
    { type: 'crystal', colour: LIGHT, corners: [...top, ...foot] },
    ...[
      [[10.8, -63.5], [4.5, -71.5], [0, -75.4], [5.2, -79.7], [21.6, -79.7], [15.5, -71]], [[-7.6, -65.2], [4.3, -71.5], [0, -75.4]], [[-12, -66.3], [-35, -70.8], [-33.6, -79.7], [-29, -79.7]], [[24, -67], [19, -64.8], [24.5, -71.4], [37.6, -79.7], [45.6, -71.8], [38.7, -70.2]],
    ].map((o) => pave(o.map(([u, v]): UV => [u!, v!]), BLACK)),
    ...nearOnly(range(11).map((i): RoofPart => { const u = -35 + i * 7.4; return pave([[u, PLAZA.v0 + 1.1], [u + 0.04, PLAZA.v0 + 1.1], [u + 5.04, -71], [u + 5, -71]], '#8b8d8b'); })),
    ...BENCHES.map((b) => box(benchOutline(b), 0, PLAZA.y + 0.46, BENCH)),
    { type: 'crystal', colour: SIGN, corners: ([[6.2, -74.4], [8.2, -75.8]] as const).flatMap(([u, v], i) => [0.05, -0.05].flatMap((d) => [pt(u + d, v + d, 0), pt(u + d + (i ? 0.2 : 0.7), v + d - (i ? 0.1 : 0.5), i ? 2 : 3.2)])) },
    box(rect(-37.3, -36.1, -77.5, -77), 0, 3.6, BENCH), ...nearOnly((['MAIN', 'ENTRANCE', 'ENTREE', 'PRINCIPALE'] as const).flatMap((t, i) => lettering(wall('n', -77.5, -36.7, 1.2).F, -0.5, 2.4 - i * 0.26 - (i > 1 ? 0.1 : 0), 0.15, t, '#e8eaea', { t: 0, deep: 0.05, bold: 0.22 }))),
  ];
};

const steps = (): RoofPart[] => {
  const S = STEPS, end = S.edge + (S.n - 1) * S.tread;
  const rail = (v: number): RoofPart[] => {
    const line = (h: number): RoofPart => ({ type: 'crystal', colour: RAIL, corners: ([[S.edge, S.landing], [end + 0.2, 0.05]] as const).flatMap(([u, y]) => [-0.03, 0.03].flatMap((d) => [pt(u, v + d, y + h - 0.03), pt(u, v + d, y + h + 0.03)])) });
    return [line(0.92), ...nearOnly([line(0.5), ...[0, 0.5, 1].map((k) => { const u = S.edge + (end + 0.2 - S.edge) * k, y = S.landing * (1 - k); return box(rect(u - 0.03, u + 0.03, v - 0.03, v + 0.03), Math.max(0, y - 0.1), y + 0.93, RAIL); })])];
  };
  return [
    box(rect(TOWER.front - 0.1, S.edge + 0.08, S.north, S.south), 0, S.landing, STEP), ...treads().map(({ u0, u1, y }, i) => box(rect(u0 - (i === S.n - 1 ? 0.02 : 0.15), u1, S.north, S.south), y === 0.02 ? -0.2 : 0, y, STEP)),
    ...[S.north - 0.4, S.south].map((v) => box(rect(TOWER.front - 0.1, S.edge + 0.1, v, v + 0.4), 0, S.landing + 0.12, STEP)),
    ...nearOnly(treads().slice(1).map(({ u1, y }) => box(rect(u1 - 0.07, u1 + 0.015, S.north, S.south), y - 0.035, y + 0.006, '#a39b8d'))),
    ...[-4.3, 1.8, 5.9].flatMap((v) => [v - 0.25, v + 0.25].flatMap(rail)),
  ];
};

const lion = ([u, v]: UV): RoofPart[] => {
  const y = 1.1, ball = (du: number, dv: number, h: number, a: number, b: number, c: number, colour = MARBLE): RoofPart => ({
    type: 'crystal', colour, corners: [[-1, 0.55], [-0.5, 0.92], [0.5, 0.92], [1, 0.55]].flatMap(([k, r]) => range(8).map((i): CrystalPoint => { const q = (Math.PI / 4) * i; return pt(u + du + a * r! * Math.cos(q), v + dv + b * r! * Math.sin(q), y + h + c * k!); })) });
  return [
    box(rect(u - 1, u + 1, v - 0.72, v + 0.72), 0, 0.35, STEP), box(rect(u - 0.9, u + 0.9, v - 0.62, v + 0.62), 0, y - 0.1, STEP), box(rect(u - 1, u + 1, v - 0.7, v + 0.7), y - 0.1, y, STEP),
    ball(-0.35, 0, 0.42, 0.55, 0.46, 0.42), ball(0, 0, 0.85, 0.42, 0.4, 0.55), ball(0.2, 0, 1.55, 0.46, 0.46, 0.42), ball(0.55, 0, 1.42, 0.24, 0.27, 0.2), ...[-0.24, 0.24].flatMap((d) => [ball(0.42, d, 0.5, 0.15, 0.14, 0.5), ball(0.58, d, 0.1, 0.24, 0.17, 0.1)]),
    ...nearOnly([...range(9).map((i) => { const q = (Math.PI * 2 * i) / 9; return ball(0.1 + 0.05 * Math.cos(q), 0.42 * Math.sin(q), 1.6 + 0.4 * Math.cos(q), 0.13, 0.13, 0.13); }), ball(-0.75, 0, 0.9, 0.14, 0.12, 0.45)]),
  ];
};
const hedge = (outline: readonly UV[]): RoofPart[] => {
  const us = outline.map((p) => p[0]), vs = outline.map((p) => p[1]), [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)], n = Math.round((v1 - v0) / 0.9);
  return range(n).map((i): RoofPart => { const p = v0 + ((v1 - v0) * i) / n, q = v0 + ((v1 - v0) * (i + 1)) / n, h = 1.05 + 0.07 * Math.sin(i * 2.4), w = 0.05 * Math.sin(i * 1.7); return { type: 'crystal', colour: i % 3 ? HEDGE : '#43532f', corners: [[0, 0], [0.75, 0.02], [h, 0.18]].flatMap(([y, k]) => rect(u0 + k! + w, u1 - k! + w, p - 0.02, q + 0.02).map(([u, v]) => pt(u, v, y!))) }; });
};
export const groundParts = (): RoofPart[] => [...plaza(), ...steps(), ...LIONS.flatMap(lion), ...HEDGES.flatMap((h) => hedge(h)), bar(wall('n', EAST.north, 45.2, 3).F, -1.3, 1.3, 0, 1.1, 0.12, '#25282a')];
