import type { RoofPart } from '../../appearance/profile.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import {
  bar, BAR, BAY, BAYS, box, CLER, CUT, DEEP, EAST, GATE, HEM, HEM_S, HEM_W, HIGH, LANE, LEN, LOW, north, poly, range, ROOF, SCREEN, slab, SOUTH, SOUTHF, STRIP, TOP, WIDE, type Front, type Solid,
} from './goldring-centre-plan.ts';
import { nearOnly } from './near-only.ts';


export const BLACK = '#222327';
export const PANEL = '#2b2d30';
export const LOUVRE = '#4a4a50', STRAP = '#1a1b1d';
export const SILL = '#8d9396';
export const DARKGLASS = '#46545a', SKYGLASS = '#71868d';

const PITCH = 0.165;
const louvre = ({ F }: Front, x0: number, x1: number, y: number): Solid =>
  ({ type: 'crystal', colour: LOUVRE, corners: [x0, x1].flatMap((x) => [F.at3(x, -0.1, y), F.at3(x, -0.005, y), F.at3(x, -0.005, y + 0.042), F.at3(x, -0.1, y + 0.09)]) });
function louvres(W: Front, y0: number, y1: number, spans: (y: number) => readonly (readonly [v0: number, v1: number])[]): Solid[] {
  const first = Math.ceil((y0 - 0.02) / PITCH), last = Math.floor((y1 - 0.08) / PITCH);
  return range(Math.max(0, last - first + 1)).flatMap((i) => {
    const y = (first + i) * PITCH;
    return spans(y + 0.045).filter(([a, b]) => Math.abs(b - a) > 0.1).map(([a, b]) => { const p = W.x(a), q = W.x(b); return louvre(W, Math.min(p, q), Math.max(p, q), y); });
  });
}
const strap = (W: Front, v: number, y0: number, y1: number): Solid => bar(W, v - 0.045, v + 0.045, y0, y1, -0.3, 0.03, STRAP);

function ribbon({ F, x }: Front, k0: number, k1: number, y0: number, y1: number, end: number): RoofPart {
  const windows = range(k1 - k0).map((i): StripWindow => {
    const a = x((k0 + i) * BAY), b = x(k0 + i + 1 === k1 ? end : (k0 + i + 1) * BAY), l = Math.min(a, b), r = Math.max(a, b);
    return { left: F.at(l, -0.3), right: F.at(r, -0.3), y: y0, height: +(y1 - y0).toFixed(2), lights: i % 3 === 1 ? [1.1, 1, 0.9] : [1.3, 1], glass: SKYGLASS };
  });
  return { type: 'stripWindows', windows, bar: 0.06, deep: 0.07, out: 0.03, colour: STRAP };
}

const cut = (y: number): number => (y >= CUT.y ? 0 : CUT.s0 + ((CUT.s - CUT.s0) * (CUT.y - y)) / CUT.y);

function walls(): RoofPart[] {
  const o = 0.3, w = WIDE - o, deep = WIDE - DEEP, e = DEEP + 0.05, lap = deep - 0.05, top = ROOF - 0.06;
  return [
    box(o, o, e, BAR.le, HEM, top, BLACK), box(o, BAR.le, e, LEN - 0.02, HEM, STRIP - 0.03, BLACK),
    box(e, o, lap, SOUTH + 0.05, HEM_S + 0.25, top, BLACK),
    box(lap, o, w, CUT.s, CUT.y, top, BLACK), box(lap, CUT.s, w, BAR.lw, HEM_W, top, BLACK),
    slab([[lap, BAR.lw], [w, BAR.lw], [w, north(w)], [lap, north(lap)]], HEM_W, STRIP - 0.03, BLACK),
    { ...poly(LANE, [[CUT.s0 - 0.35, CUT.y], [CUT.s + 0.02, CUT.y], [CUT.s + 0.02, 0], [CUT.s - 0.35, 0]], -DEEP - 0.05, -o, BLACK) },
    box(lap, CUT.s, w, GATE[0], 0, HEM_W, BLACK),
    box(lap, GATE[1], WIDE - 0.7, 21.6 * BAY, 0, HEM_W, BLACK), slab([[lap, 21.6 * BAY], [w, 21.6 * BAY], [w, north(w)], [lap, north(lap)]], 0, HEM_W, BLACK),
    box(o, 20.9 * BAY, e, LEN - 0.02, 0, HEM, BLACK), box(0.04, 20.55 * BAY, e, 20.9 * BAY, 0, HEM, PANEL),
  ];
}

function screens(): RoofPart[] {
  const rail = (W: Front, a: number, b: number): Solid => bar(W, a, b, TOP - 0.05, TOP, -0.16, 0, STRAP);
  return [
    ...louvres(EAST, SCREEN, TOP - 0.05, (y) => [[y > ROOF ? 0 : 5 * BAY, LEN]]),
    ...louvres(LANE, SCREEN, TOP - 0.05, (y) => [[y > ROOF ? 0 : BAR.lw, LEN + 0.3]]),
    ...louvres(SOUTHF, ROOF, TOP - 0.05, () => [[0, WIDE]]),
    rail(EAST, 0, LEN), rail(LANE, 0, LEN + 0.3), rail(SOUTHF, 0, WIDE),
    ...range(18).map((k) => strap(EAST, (k + 5) * BAY - (k === 17 ? 0.05 : 0), STRIP, TOP)), ...range(16).map((k) => strap(LANE, (k + 7) * BAY - (k === 15 ? 0.05 : 0), STRIP, TOP)),
    box(0, 0, 0.18, 0.18, HEM_S, TOP, STRAP), box(0, LEN - 0.2, 0.32, LEN, 0, TOP, STRAP), box(WIDE - 0.18, 0, WIDE, 0.18, HEM_S, TOP, STRAP), box(WIDE - 0.3, LEN - 0.1, WIDE, LEN + 0.3, 0, TOP, STRAP),
    box(0.3, LEN - 0.14, 4, LEN, STRIP, TOP, BLACK),
  ];
}

export const louvredBox = (): RoofPart[] => [
  ...walls(), ...screens(),
  ribbon(EAST, 3, 22, CLER[0], CLER[1], LEN - 0.25),
  bar(EAST, 3 * BAY, LEN - 0.2, CLER[0] - 0.05, CLER[0], -0.3, 0.02, SILL),
  ribbon(LANE, 5, 22, LOW[0], LOW[1], LEN - 0.4), ribbon(LANE, 4, 22, HIGH[0], HIGH[1], LEN - 0.4),
  ...nearOnly([
    ...louvres(EAST, HEM, SCREEN, (y) => (y > CLER[0] && y < CLER[1] ? [[0, 3 * BAY]] : [[0, LEN]])),
    ...louvres(EAST, SCREEN, ROOF, () => [[0, 5 * BAY]]),
    ...louvres(EAST, 0.05, HEM, () => [[20.95 * BAY, LEN]]),
    ...louvres(SOUTHF, HEM_S, ROOF, () => [[0, WIDE]]),
    ...louvres(LANE, SCREEN, ROOF, () => [[0, BAR.lw]]),
    ...louvres(LANE, HEM_W, SCREEN, (y) => (y > LOW[0] && y < LOW[1] ? [[cut(y), 5 * BAY]] : y > HIGH[0] && y < HIGH[1] ? [[cut(y), 4 * BAY]] : [[cut(y), LEN + 0.3]])),
    ...louvres(LANE, 0.05, HEM_W, (y) => (y < 2.25 ? [[cut(y), 4 * BAY], [6 * BAY, GATE[0]], [21.6 * BAY, LEN + 0.3]] : [[cut(y), GATE[0]], [21.6 * BAY, LEN + 0.3]])),
    ...range(23).flatMap((k) => { const v = Math.min(Math.max(k * BAY, 0.05), LEN - 0.05); return k < 3 ? [strap(EAST, v, HEM, TOP)] : [strap(EAST, v, HEM, CLER[0]), strap(EAST, v, CLER[1] - 0.3, k < 5 ? TOP : SCREEN)]; }),
    ...range(10).map((k) => strap(SOUTHF, (k + 1) * BAYS, HEM_S, TOP)),
    ...range(22).flatMap((k) => {
      const v = (k + 1) * BAY - (k === 21 ? 0.05 : 0), lo = v < CUT.s ? (CUT.y * (CUT.s - v)) / (CUT.s - CUT.s0) : k + 1 <= 7 ? 0 : HEM_W, hi = k + 1 >= 7 ? SCREEN : TOP;
      return k + 1 < 4 ? [strap(LANE, v, lo, hi)] : k + 1 < 5 ? [strap(LANE, v, lo, HIGH[0]), strap(LANE, v, HIGH[1], hi)] : [strap(LANE, v, k + 1 === 5 ? 2.25 : lo, LOW[0]), strap(LANE, v, LOW[1] - 0.25, HIGH[0]), strap(LANE, v, HIGH[1] - 0.3, hi)];
    }),
    ...range(12).map((i) => bar(LANE, 5 * BAY + 0.1, 6 * BAY - 0.1, 0.25 + i * 0.165, 0.34 + i * 0.165, -0.3, -0.24, LOUVRE)),
    bar(LANE, 4 * BAY + 0.3, 5 * BAY - 0.3, 0.05, 2.15, -0.3, -0.25, PANEL), bar(LANE, 4 * BAY + 1.3, 4 * BAY + 1.5, 1.02, 1.08, -0.3, -0.18, SILL),
  ]),
  poly(LANE, [[CUT.s0 - 0.35, CUT.y], [CUT.s0, CUT.y], [CUT.s, 0], [CUT.s - 0.35, 0]], -0.32, -0.02, PANEL),
];
