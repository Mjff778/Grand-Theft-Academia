import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import { p3, rect, WIDE, type SD, type Solid } from './health-sciences-building-plan.ts';
import { nearOnly } from './near-only.ts';
import { face, type Face } from './stonework.ts';

const HOME = [236.85, 424.25] as const;
export interface Bridge { centre: LocalXZ; s0: number; s1: number; d0: number; d1: number;  y0: number; y1: number; rise: number }
export const GLAZED: Bridge = { centre: [240.0691379921895, 446.82747625239995], s0: 37.35, s1: 39.85, d0: WIDE - 0.3, d1: 44.62, y0: 4.65, y1: 8.5, rise: 0 };
export const LATTICE: Bridge = { centre: [218.07826853927554, 453.27623990777965], s0: 14.45, s1: 17.35, d0: WIDE - 0.3, d1: 44.2, y0: 8.5, y1: 12.15, rise: 0.45 };

export const onBridge = (b: Bridge, s: number, d: number, y: number): CrystalPoint => { const p = p3(s, d, y); return [p[0] + HOME[0] - b.centre[0], y, p[2] + HOME[1] - b.centre[1]]; };
const flat = (b: Bridge, s: number, d: number): LocalXZ => { const p = onBridge(b, s, d, 0); return [p[0], p[2]]; };
export const core = (b: Bridge): LocalXZ[] => rect(b.s0 + 0.2, b.d0 + 0.05, b.s1 - 0.2, b.d1 - 0.05).map(([s, d]: SD) => { const p = flat(b, s, d); return [Math.round((p[0] + b.centre[0]) * 10) / 10 - b.centre[0], Math.round((p[1] + b.centre[1]) * 10) / 10 - b.centre[1]]; });
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

const block = (b: Bridge, s0: number, s1: number, d0: number, d1: number, y0: number, y1: number, colour: string): Solid => {
  const up = (d: number): number => b.y0 + (b.rise * (d - b.d0)) / (b.d1 - b.d0);
  return { type: 'crystal', colour, corners: [[s0, d0], [s1, d0], [s1, d1], [s0, d1]].flatMap(([s, d]) => [onBridge(b, s!, d!, up(d!) + y0), onBridge(b, s!, d!, up(d!) + y1)]) };
};
const fronts = (b: Bridge): { F: Face; d(x: number): number; x(d: number): number; at(d: number, t: number): LocalXZ }[] => {
  const inside = flat(b, (b.s0 + b.s1) / 2, (b.d0 + b.d1) / 2);
  return [
    { F: face(flat(b, b.s0, b.d0), flat(b, b.s0, b.d1), inside), d: (x: number) => b.d0 + x, x: (d: number) => d - b.d0, at: (d: number, t: number) => flat(b, b.s0 - t, d) },
    { F: face(flat(b, b.s1, b.d1), flat(b, b.s1, b.d0), inside), d: (x: number) => b.d1 - x, x: (d: number) => b.d1 - d, at: (d: number, t: number) => flat(b, b.s1 + t, d) },
  ];
};

export function glazedBridge(): RoofPart[] {
  const b = GLAZED, h = b.y1 - b.y0, BAR = '#cfd2cd', GLASS = ['#1c232b', '#202831', '#1a2028'] as const, RIB = '#6f6455', n = 12, a = WIDE + 0.02, bay = (b.d1 - 0.22 - a) / n, mid = 0.16 + (h - 0.3) * 0.41;
  const parts: RoofPart[] = [], small: RoofPart[] = [], windows: StripWindow[] = [];
  for (const { at, x } of fronts(b)) {
    for (const i of range(n)) {
      const p = at(a + i * bay, 0), q = at(a + (i + 1) * bay, 0), [left, right] = x(a) < x(a + 1) ? [p, q] : [q, p];
      windows.push({ left, right, y: b.y0 + 0.09, height: mid - 0.09, glass: GLASS[i % 3]! }, { left, right, y: b.y0 + mid, height: h - 0.1 - mid, glass: GLASS[(i + 1) % 3]! });
    }
  }
  parts.push({ type: 'stripWindows', windows, colour: BAR, bar: 0.05, deep: 0.08, out: 0.02 });
  parts.push(block(b, b.s0 - 0.04, b.s1 + 0.04, b.d0, b.d1, 0, 0.1, '#b4b7b1'), block(b, b.s0 + 0.01, b.s1 - 0.01, b.d0, b.d1, 0.15, h - 0.16, '#1a2026'), block(b, b.s0 - 0.05, b.s1 + 0.05, b.d0, b.d1, h - 0.12, h - 0.05, BAR), block(b, b.s0 + 0.08, b.s1 - 0.08, b.d0, b.d1, h - 0.2, h - 0.03, '#27323b'));
  for (const i of range(n + 1)) small.push(block(b, b.s0, b.s1, a + i * bay - 0.03, a + i * bay + 0.03, h - 0.08, h + 0.01, BAR), block(b, b.s0 + 0.02, b.s1 - 0.02, a + i * bay - 0.04, a + i * bay + 0.04, -0.05, 0.02, RIB));
  small.push(block(b, (b.s0 + b.s1) / 2 - 0.03, (b.s0 + b.s1) / 2 + 0.03, b.d0, b.d1, h - 0.08, h + 0.01, BAR), block(b, b.s0 + 0.08, b.s1 - 0.08, b.d0, b.d1, -0.025, 0.02, '#23262a'));
  for (const { F, x } of fronts(b)) for (const i of [2, 9]) {
    const u = [x(a + i * bay), x(a + (i + 1) * bay)].sort((p, q) => p - q) as [number, number], v0 = b.y0 + mid + 0.03, v1 = v0 + 0.68;
    for (const [p, q, r, s] of [[u[0] + 0.03, u[1] - 0.03, v1 - 0.06, v1], [u[0] + 0.03, u[0] + 0.12, v0, v1], [u[1] - 0.12, u[1] - 0.03, v0, v1], [u[0] + 0.03, u[1] - 0.03, v0, v0 + 0.06]] as const) small.push(F.solid([[p, r], [q, r], [q, s], [p, s]], 0, 0.1, BAR));
  }
  return [...parts, ...nearOnly(small)];
}

export function latticeBridge(): RoofPart[] {
  const b = LATTICE, h = b.y1 - b.y0, CONCRETE = '#c9cac3', n = 10, solid = 0.95, foot = 0.42, head = h - 0.38, thick = 0.2, set = 0.24;
  const a = WIDE + solid, c = 44 - solid, p = (c - a) / n, tall = head - foot, up = (d: number): number => b.y0 + (b.rise * (d - b.d0)) / (b.d1 - b.d0);
  const parts: RoofPart[] = [], small: RoofPart[] = [], windows: StripWindow[] = [];
  parts.push(block(b, b.s0 + set, b.s1 - set, b.d0, b.d1, 0.1, h - 0.1, '#5f686b'), block(b, b.s0, b.s1, b.d0, b.d1, 0, foot, CONCRETE), block(b, b.s0, b.s1, b.d0, b.d1, head, h - 0.05, CONCRETE), block(b, b.s0 - 0.04, b.s1 + 0.04, b.d0, b.d1, h - 0.07, h, '#4d5250'));
  for (const { F, x, at } of fronts(b)) {
    const w = 0.1, quad = (d0: number, y0: number, d1: number, y1: number, half: number): Solid => {
      const pts = ([[d0 - half, y0], [d0 + half, y0], [d1 + half, y1], [d1 - half, y1]] as const).map(([d, y]) => [x(d), up(d) + y] as const);
      return F.solid(pts, -thick, 0, CONCRETE);
    };
    parts.push(quad(b.d0 + (a - b.d0) / 2, foot - 0.02, b.d0 + (a - b.d0) / 2, head + 0.02, (a - b.d0) / 2), quad((c + b.d1) / 2, foot - 0.02, (c + b.d1) / 2, head + 0.02, (b.d1 - c) / 2));
    for (const i of range(n + 1)) {
      const m = a + i * p;
      for (const dir of [1, -1] as const) {
        const lean = (y: number): number => m + (dir * p * (y - tall / 2)) / tall, cutLow = lean(0) < a ? tall / 2 : lean(0) > c ? tall / 2 : 0, cutHigh = lean(tall) < a || lean(tall) > c ? tall / 2 : tall;
        if (cutHigh > cutLow) parts.push(quad(lean(cutLow), foot + cutLow, lean(cutHigh), foot + cutHigh, w * 1.12));
      }
    }
    for (const f of [1 / 3, 2 / 3]) { const y = foot + tall * f; parts.push(F.solid([[x(a), up(a) + y - 0.07], [x(c), up(c) + y - 0.07], [x(c), up(c) + y + 0.07], [x(a), up(a) + y + 0.07]], -thick, -0.012, CONCRETE)); }
    for (const i of range(n)) {
      const q0 = at(a + i * p, -set), q1 = at(a + (i + 1) * p, -set), [left, right] = x(a) < x(c) ? [q0, q1] : [q1, q0];
      windows.push({ left, right, y: up(a + (i + 0.5) * p) + foot - 0.05, height: tall + 0.1, glass: i % 3 === 1 ? '#7e8a8c' : '#6c787b' });
      if (i % 2) small.push(F.solid([[x(a + (i + 0.12) * p), up(a) + foot + tall * 0.47], [x(a + (i + 0.88) * p), up(a) + foot + tall * 0.47], [x(a + (i + 0.88) * p), up(a) + foot + tall * 0.47 + 0.05], [x(a + (i + 0.12) * p), up(a) + foot + tall * 0.47 + 0.05]], -set, -set + 0.07, '#4d5455'));
    }
  }
  parts.push({ type: 'stripWindows', windows, colour: '#7f8684', bar: 0.05, deep: 0.04, out: 0.02 });
  small.push(block(b, b.s0 + 0.1, b.s1 - 0.1, b.d0, b.d1, -0.02, 0.02, '#8e93ac'));
  for (const i of range(54)) { const d = WIDE + 0.15 + i * 0.3; small.push(block(b, b.s0 + 0.1, b.s1 - 0.1, d, d + 0.1, -0.05, 0, '#a3a8c0')); }
  return [...parts, ...nearOnly(small)];
}
