import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { ab, BLOCK, exact, HALL, NECK, plane, SHAFT, SLOT } from './kit/munk-school-link-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, loft, type Face } from './kit/stonework.ts';

const PANEL = '#bfb6a6', LIGHT = '#cfcbc1', CREAM = '#c3b493', SEAM = '#a29a8c', FLASH = '#6b6d6c', COPPER = '#a5703f', ROOF = '#7b7e7e', FASCIA = '#777a79', WOOD = '#6b4d36', STEEL = '#8b9091', MULLION = '#b9bfc0', GLASS = '#4a565c', SCREEN = '#7f9195', FRAME = '#d7d8d4', DOOR = '#6d3b2c';

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: [exact(a0, b0), exact(a1, b0), exact(a1, b1), exact(a0, b1)], y: y0, height: y1 - y0, colour });
const B = BLOCK, S = SHAFT, H = HALL, R = HALL.roof, END = 17.3;
const north = plane([B.a1, B.b], [B.a0, B.b]), west = plane([B.a0, B.b], [B.a0, END]), shaftN = plane([S.a1, S.b], [S.a0, S.b]), shaftE = plane([S.a1, END], [S.a1, S.b]), hallE = plane([H.a1, END], [H.a1, H.b]);

const panels = (F: Face, y0: number, y1: number, strips: readonly (readonly [s: number, w: number, y0: number, y1: number, colour: string])[]): RoofPart[] => [
  ...nearOnly(strips.map(([s, w, p, q, c]) => bar(F, s, s + w, Math.max(y0, p), Math.min(y1, q), 0.015, c))),
  ...nearOnly([5.6, 9.5].filter((y) => y > y0 && y < y1).map((y) => bar(F, 0.02, F.length - 0.02, y - 0.012, y + 0.012, 0.02, SEAM))),
  { type: 'scoreLines', faces: [[F.at3(0, 0, y0), F.at3(F.length, 0, y0), F.at3(F.length, 0, y1), F.at3(0, 0, y1)]], dir: 'ribs', pitch: 1.22, width: 0.02, out: 0.018, colour: SEAM },
];
const windows: StripWindow[] = [], curtain: StripWindow[] = [];
const pane = (list: StripWindow[], F: Face, s0: number, s1: number, y0: number, y1: number, lights?: number[]): void => { list.push({ left: F.at(s0, 0), right: F.at(s1, 0), y: y0, height: y1 - y0, ...(lights ? { lights } : {}) }); };

const blocks = (): RoofPart[] => {
  const out: RoofPart[] = [], n = (a: number): number => B.a1 - a;
  out.push(...panels(north, 0, B.top - 0.3, [[1.1, 0.6, 5.6, 14, LIGHT], [3, 0.35, 0, 14, CREAM]]), ...panels(west, 0, B.top - 0.3, [[1.0, 0.5, 0, 9.5, LIGHT], [2.7, 0.9, 5.6, 14, CREAM], [4.4, 0.45, 0, 14, LIGHT]]));
  pane(windows, north, n(-15), n(-16.8), 1, 10.35); pane(windows, north, n(-15), n(-16.8), 10.35, 12.47); pane(windows, north, n(-15), n(-16.8), 12.47, 13.2);
  out.push(...nearOnly(range(3).map((i) => bar(north, n(-15), n(-16.8), 3.2 + i * 2.35, 3.28 + i * 2.35, 0.1, FRAME))), bar(north, n(-14.4), n(-15), 0, 13.25, 0.06, FRAME), bar(north, n(-13), n(-14.3), 0.05, 12.5, 0.02, '#4b3f39'));
  for (const F of [north, west]) out.push(bar(F, -0.02, F.length + 0.02, B.top - 0.05, B.top + 0.12, 0.06, FLASH, -0.2));
  const c = [B.a0 + 0.12, B.b + 0.12, B.a1 - 0.1, END - 0.1] as const, y0 = B.top + 0.2, y1 = B.screen;
  for (const [l, r] of [[[c[2], c[1]], [c[0], c[1]]], [[c[0], c[1]], [c[0], c[3]]], [[c[0], c[3]], [c[2], c[3]]], [[c[2], c[3]], [c[2], c[1]]]] as const) {
    const F = plane(l, r), k = Math.round(F.length / 1.2), w = F.length / k;
    out.push(bar(F, 0, F.length, y0, y1, 0.02, SCREEN, -0.03), ...nearOnly([bar(F, 0, F.length, y1, y1 + 0.06, 0.05, STEEL, -0.06)]), ...nearOnly(range(k + 1).map((i) => bar(F, i * w - 0.025, i * w + 0.025, B.top, y1, 0.05, STEEL))), { type: 'scoreLines', faces: [[F.at3(0, 0, y0), F.at3(F.length, 0, y0), F.at3(F.length, 0, y1), F.at3(0, 0, y1)]], dir: 'courses', pitch: 0.62, start: y0, width: 0.03, out: 0.03, colour: STEEL });
  }
  out.push(slab(-15.7, 14.2, -12.6, 16.5, B.top, B.top + 1.3, '#c4c2ba'), slab(-12.2, 14.6, -9.4, 15.9, B.top, B.top + 1.1, '#aeb1af'), slab(-12.4, 12.5, -10.4, 13.6, B.top, B.top + 1.45, '#9b9f9e'), slab(-15.4, 12.4, -13.4, 13.4, B.top, B.top + 0.9, '#8f9494'));
  const slot = plane([SLOT.a1, SLOT.b], [SLOT.a0, SLOT.b]); out.push(bar(slot, 0, slot.length, 0, SLOT.top, 0.02, COPPER));
  out.push(slab(NECK.a0, NECK.b, NECK.a1, SHAFT.b, NECK.top, NECK.top + 0.12, ROOF), slab(-6.65, 11.15, -4.35, SHAFT.b + 0.05, 9.9, 13.9, '#b9b6ae'));
  out.push(...panels(shaftN, 0, S.top, [[0.7, 0.55, 0, 16, LIGHT], [2.9, 0.4, 9.5, 16, CREAM]]), ...panels(shaftE, H.top, S.top, [[1.2, 0.7, 5, 16, LIGHT], [2.2, 0.35, 5, 16, CREAM], [3.6, 0.5, 9.5, 16, LIGHT]]));
  out.push(slab(S.a0 - 0.08, S.b - 0.08, S.a1 + 0.08, END, S.top, S.top + 0.14, FLASH), slab(S.a0 + 0.12, S.b + 0.12, S.a1 - 0.12, END - 0.1, S.top + 0.02, S.top + 0.16, '#b3b2aa'));
  for (const a of [-5.6, -4.7]) out.push(...nearOnly([loft(circle(exact(a, 15.4), 0.14, 8), S.top, circle(exact(a, 15.4), 0.14, 8), S.top + 1, STEEL), loft(circle(exact(a, 15.4), 0.34, 8), S.top + 1, circle(exact(a, 15.4), 0.3, 8), S.top + 1.14, STEEL)]));
  return out;
};

const hall = (): RoofPart[] => {
  const F = hallE, L = F.length, s = (b: number): number => END - b, out: RoofPart[] = [], fine: RoofPart[] = [], N = plane([H.a1, H.b], [H.a0, H.b]);
  const p1 = s(16.85);
  pane(curtain, F, p1, s(14.9), 3.17, 4.95); pane(curtain, F, s(14.9), s(12.85), 3.17, 4.95); pane(curtain, F, s(12.85), L, 3.17, 4.95);
  pane(curtain, F, p1, s(14.9), 4.95, 8.45); pane(curtain, F, s(14.9), s(12.85), 4.95, 8.45); pane(curtain, F, s(12.85), L, 4.95, 8.45);
  pane(curtain, F, p1, s(15.75), 0.12, 2.94); pane(curtain, F, s(14.75), s(12.85), 0.12, 2.94); pane(curtain, F, s(12.85), L, 0.12, 2.94);
  out.push(bar(F, 0, p1, 0, 8.5, 0.05, PANEL), bar(F, 0, L, 2.94, 3.17, 0.16, STEEL)); fine.push(bar(F, p1, L, 0, 0.12, 0.08, STEEL));
  const D = [s(15.75), s(14.75)] as const; out.push(bar(F, ...D, 0.03, 2.5, 0.06, DOOR), bar(F, ...D, 2.5, 2.94, 0.04, GLASS));
  fine.push(bar(F, D[0], D[0] + 0.07, 0, 2.94, 0.11, STEEL), bar(F, D[1] - 0.07, D[1], 0, 2.94, 0.11, STEEL), bar(F, ...D, 2.46, 2.53, 0.11, STEEL), bar(F, D[1] - 0.2, D[1] - 0.16, 0.8, 1.7, 0.13, '#c3c6c6'));
  out.push(slab(R.a0 - 0.5, H.b + 0.02, R.a1, END + 0.02, R.y0 + 0.12, R.y1, FASCIA), slab(H.a1 - 0.05, H.b + 0.1, R.a1 - 0.1, END, R.y0, R.y0 + 0.13, WOOD), slab(H.a0 + 0.05, H.b + 0.25, R.a1 - 0.18, END, R.y1, R.y1 + 0.03, ROOF));
  fine.push(...range(8).map((i) => slab(H.a1, H.b + 0.45 + i * 0.8, R.a1 - 0.1, H.b + 0.47 + i * 0.8, R.y0 - 0.012, R.y0 + 0.02, '#553c2a')));
  out.push({ type: 'crystal', colour: STEEL, corners: [16.75, 16.95].flatMap((b) => [[H.a1, 7.7], [H.a1, 8.5], [R.a1 - 0.25, 8.5], [R.a1 - 0.25, 8.3]].map(([a, y]) => { const [x, z] = exact(a!, b); return [x, y!, z] as const; })) });
  out.push(bar(N, 0, 0.12, 0, 8.5, 0.02, STEEL));
  out.push(...nearOnly([slab(-1.4, 13.4, -0.7, 14.1, R.y1, R.y1 + 0.35, '#55595a'), slab(-1, 15, -0.4, 15.6, R.y1, R.y1 + 0.3, '#55595a')]));
  return [...out, ...nearOnly(fine)];
};

const parts = [...blocks(), ...hall()];
export default {
  osm: 'w258167658',
  name: 'Munk School link to the Academic Wood Tower',
  wall: PANEL, roof: ROOF, trim: FLASH, glass: GLASS, style: 'blank',
  doors: [{ wall: ab(H.a1, 15.25), width: 0.95, height: 2.3, shape: 'rect' }],
  roofParts: [
    ...parts,
    { type: 'stripWindows', windows: curtain, bar: 0.06, deep: 0.1, out: 0.03, glass: GLASS, colour: MULLION },
    { type: 'stripWindows', windows, bar: 0.09, deep: 0.1, out: 0.03, glass: '#39444a', colour: FRAME },
  ],
} satisfies BuildingProfile;
