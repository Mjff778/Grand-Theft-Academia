import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { bar, box, forward, range } from './newman-centre-pieces.ts';
import { BASIL, BED, GARAGE, KERB, MARY, side, SOIL, type AB } from './st-basils-church-plan.ts';
import { arch, course, hull, IRON, prism, rake, SLATE, SLATE2, slates, STONE, strokes } from './st-basils-church-stone.ts';
import type { Face } from './stonework.ts';

const RUBBLE = '#8f8478', JOINT = '#a89f92', TRIM = '#b5a88f', PANEL = '#d5cbb4';
const rubble = (F: Face, s0: number, s1: number, y0: number, y1: number, out = 0.03, depth = 0.2): RoofPart => ({ type: 'wallCourse', path: [F.at(s0, out), F.at(s1, out)], y: y0, height: y1 - y0, depth, colour: RUBBLE, surface: 'rough-stone', mortar: JOINT });
const TONES = ['#a59a8b', '#786857', '#6c6660', '#9a8468', '#b3aa9c'];
const LONG = [0.22, 0.34, 0.5];
const stray = (walls: readonly (readonly [F: Face, s0: number, s1: number, y1: number, open?: readonly [s0: number, s1: number, y1: number]])[]): RoofPart[] => {
  let seed = 11; const next = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const sets = TONES.flatMap((colour) => LONG.map((w) => ({ colour, w, faces: [] as [number, number, number][][] })));
  for (const [F, s0, s1, y1, open] of walls) for (let i = Math.round((s1 - s0) * y1 * 6.5); i > 0; i--) {
    const set = sets[Math.floor(next() * sets.length)]!, h = 0.09 + next() * 0.15, s = s0 + next() * (s1 - s0 - set.w), y = next() * (y1 - h);
    if (open && s + set.w > open[0] && s < open[1] && y < open[2]) continue;
    set.faces.push([[s, y], [s + set.w, y], [s + set.w, y + h], [s, y + h]].map(([u, v]) => [...F.at3(u!, 0, v!)] as [number, number, number]));
  }
  return sets.filter((q) => q.faces.length > 0).map((q, i): RoofPart => ({ type: 'scoreLines', faces: q.faces, dir: 'ribs', pitch: 9, width: q.w - 0.01, out: 0.045 + i * 0.0006, colour: q.colour }));
};
export const garage = (): RoofPart[] => {
  const G = GARAGE, c = (G.w + G.e) / 2, S = side([G.w, G.s], [G.e, G.s]), N = side([G.e, G.n], [G.w, G.n]), E = side([G.e, G.s], [G.e, G.n]), W = side([G.w, G.n], [G.w, G.s]), half = (G.e - G.w) / 2, m = half;
  const gable = (F: Face): RoofPart[] => { const n = 6, h = (G.peak - 0.1 - G.top) / n; return range(n).map((i) => { const w = half * (1 - (i + 0.5) / n); return rubble(F, m - w, m + w, G.top + i * h, G.top + (i + 1) * h, 0.03, 0.3); }); };
  const b0 = G.n - 0.35, b1 = G.s + 0.4, eave = G.top - 0.22, out = half + 0.3, slopes = [-1, 1].map((k) => [[c, b0, G.peak + 0.12], [c, b1, G.peak + 0.12], [c + k * out, b1, eave], [c + k * out, b0, eave]] as [number, number, number][]);
  const F = S.F, w = 1.18, spring = 1.95, rise = 0.42, head = range(7).map((i): [number, number] => { const q = -1 + i / 3; return [m + q * w, spring + rise * (1 - q * q)]; });
  return [
    ...[S, N, E, W].map(({ F: f }) => rubble(f, 0, f.length, 0, G.top)), ...gable(S.F), ...gable(N.F),
    ...slopes.map((q) => hull(SLATE, ...q, ...q.map(([a, b, y]) => [a, b, y - 0.12] as const))), slates(slopes, 0.2, SLATE2),
    ...[forward(S.F, 0.32), forward(N.F, 0.27)].flatMap((f) => rake(f, [[m - out, eave], [m, G.peak + 0.12], [m + out, eave]], -0.0, TRIM, 0, 0.2)),
    F.solid([...head, [m + w, 0.02], [m - w, 0.02]], -0.05, 0.06, PANEL),
    ...nearOnly([
      ...strokes(F, head.map(([x, y]) => [m + (x - m) * 1.06, y + 0.16]), 0.3, 0, 0.12, '#a2968a'), F.solid([[m - 0.12, spring + rise + 0.02], [m + 0.12, spring + rise + 0.02], [m + 0.18, spring + rise + 0.42], [m - 0.18, spring + rise + 0.42]], 0, 0.16, STONE),
      ...range(4).map((i) => bar(F, m - w + 0.02, m + w - 0.02, 0.46 + i * 0.44, 0.485 + i * 0.44, 0.075, '#b3a993')), ...[-1, 1].map((k) => bar(F, m + k * 0.85 - 0.09, m + k * 0.85 + 0.09, 2.78, 2.94, 0.22, '#d8d8d2')), bar(F, m - 0.1, m + 0.1, 0.3, 0.36, 0.1, IRON),
      N.F.solid([...arch(m, 0.26, 3.05, 0.4, 0, 3), [m + 0.26, 2.72], [m - 0.26, 2.72]], 0, 0.06, '#4a4a48'), ...strokes(N.F, [...arch(m, 0.3, 3.05, 0.46, 0, 3), [m + 0.3, 2.68], [m - 0.3, 2.68], [m - 0.3, 3.05]], 0.08, 0, 0.1, TRIM), ...strokes(N.F, [[m - half + 0.05, 2.55], [m, 1.95], [m + half - 0.05, 2.55]], 0.1, 0, 0.12, '#8c7d68'), bar(N.F, m - 0.05, m + 0.05, 0.1, 2.0, 0.1, '#8c7d68'),
    ]),
    ...stray([[S.F, 0.02, m - w - 0.02, 1.95], [S.F, m + w + 0.02, S.F.length - 0.02, 1.95], [S.F, m - 1.05, m + 1.05, G.top + 0.75, [0, 9, 2.95]], [N.F, 0, N.F.length, G.top - 0.1, [m - 0.5, m + 0.5, 9]], [E.F, 0, E.F.length, G.top - 0.1], [W.F, 0, W.F.length, G.top - 0.1],
      [side([G.e, G.wall.s], [-11.6, G.wall.s]).F, 0, -11.6 - G.e, G.wall.top - 0.1], [side([-11.6, G.wall.n], [G.e, G.wall.n]).F, 0, -11.6 - G.e, G.wall.top - 0.1], [side([G.west.w, G.west.s], [G.w, G.west.s]).F, 0, G.w - G.west.w, G.west.top - 0.1], [side([G.w, G.west.n], [G.west.w, G.west.n]).F, 0, G.w - G.west.w, G.west.top - 0.1]]),
    ...([[G.wall.n, G.wall.s, G.e, -11.6, G.wall.top], [G.west.n, G.west.s, G.west.w, G.w, G.west.top]] as const).flatMap(([n, s, a0, a1, top]) => [rubble(side([a0, s], [a1, s]).F, 0, a1 - a0, 0, top, 0.02, 0.1), rubble(side([a1, n], [a0, n]).F, 0, a1 - a0, 0, top, 0.02, 0.1), prism([[a0 - 0.02, n - 0.08], [a1, n - 0.08], [a1, s + 0.08], [a0 - 0.02, s + 0.08]], top - 0.04, top + 0.07, '#3f4043')]),
    rubble(side([G.west.w, G.west.n], [G.west.w, G.west.s]).F, 0, G.west.s - G.west.n, 0, G.west.top, 0.02, 0.1),
  ];
};
const statue = ([a, b]: AB, faces: number, h: number, stands = 0): RoofPart[] => {
  const white = '#d9d7cf', ring = (r: number, d: number, y: number, n = 6): (readonly [number, number, number])[] => range(n).map((i) => { const q = faces + (2 * Math.PI * i) / n; return [a + r * Math.cos(q) + 0 * d, b + r * Math.sin(q), y] as const; }), u = h / 1.5, y = stands || 0.98;
  return [
    ...(stands ? [prism([[a - 0.3, b - 0.3], [a + 0.3, b - 0.3], [a + 0.3, b + 0.3], [a - 0.3, b + 0.3]], 0.4, y, '#b7b1a4')] : [prism([[a - 0.46, b - 0.46], [a + 0.46, b - 0.46], [a + 0.46, b + 0.46], [a - 0.46, b + 0.46]], 0, 0.56, '#a7a093'), prism([[a - 0.33, b - 0.33], [a + 0.33, b - 0.33], [a + 0.33, b + 0.33], [a - 0.33, b + 0.33]], 0.56, y, '#b7b1a4')]),
    hull(white, ...ring(0.24 * u, 0, y), ...ring(0.17 * u, 0, y + 0.85 * u)), hull(white, ...ring(0.17 * u, 0, y + 0.85 * u), ...ring(0.21 * u, 0, y + 1.15 * u), ...ring(0.09 * u, 0, y + 1.27 * u)), hull(white, ...ring(0.09 * u, 0, y + 1.24 * u), ...ring(0.105 * u, 0, y + 1.38 * u), ...ring(0.05 * u, 0, y + 1.5 * u)),
    ...nearOnly([-1, 1].map((k) => { const p = faces + Math.PI / 2, x = Math.cos(faces), z = Math.sin(faces), l = Math.cos(p) * k, t = Math.sin(p) * k, r = 0.045 * u; return hull(white, ...[-r, r].flatMap((d) => [[a + 0.18 * u * l, b + 0.18 * u * t, y + 1.12 * u + d], [a + 0.2 * u * l + 0.05 * x, b + 0.2 * u * t + 0.05 * z, y + 0.86 * u + d], [a + 0.05 * l + 0.26 * u * x, b + 0.05 * t + 0.26 * u * z, y + 0.96 * u + d]] as const)); })),
  ];
};
export const beds = (): RoofPart[] => {
  const path = [...BED].map(([a, b]): AB => [a, b]);
  const bush = (a: number, b: number, r: number, h: number, foot = 0, tone = '#33452f'): RoofPart[] => nearOnly(([[0, 0, 1, 1], [0.55, 0.25, 0.66, 0.66], [-0.4, 0.5, 0.62, 0.74], [-0.15, -0.58, 0.64, 0.6]] as const).map(([x, z, k, u], i) => hull(['#2f412c', tone, '#3a4d34', '#2b3b29'][i]!, ...([[0, 0.72], [0.3, 1], [0.66, 0.74], [0.92, 0.3], [1, 0.08]] as const).flatMap(([y, w]) => range(6).map((j) => { const q = (Math.PI * (j + i * 0.4 + y)) / 3, d = r * k * w; return [a + x * r + d * Math.cos(q), b + z * r + d * Math.sin(q), foot + y * h * u] as const; })))));
  return [
    ...[0, 0.17, 0.34].map((y, i) => course([...path].reverse(), y, y + 0.165, 0.01 * (i % 2), i % 2 ? '#978c78' : '#a39882', undefined, undefined, { depth: 0.24 })), course([...path].reverse(), 0.505, 0.58, 0.04, '#b0a692', undefined, undefined, { depth: 0.32 }),
    ...([[[4.65, 20.0], ...BED.map(([x, z]): AB => [x - 0.14, z]), [4.65, 14.75]], [[4.65, 14.8], [7.24, 14.8], [7.24, 8.05], [4.65, 8.05]]] as AB[][]).map((o) => prism(o, 0.02, SOIL, '#5d5244')), prism([[7.2, 8.05], [15.4, 8.05], [15.4, 11.7], [7.2, 11.7]], 0.01, 0.13, '#5d5244'), ...bush(9.7, 9.6, 0.6, 0.8, 0.1), ...bush(13.1, 9.4, 0.7, 0.95, 0.1, '#4b6137'),
    ...nearOnly(KERB.slice(1).map((q, i) => { const p = KERB[i]!; return prism([[p[0], p[1] - 0.09], [q[0], q[1] - 0.09], [Math.max(-11.8, Math.min(5.4, q[0])), 24.9], [Math.max(-11.8, Math.min(5.4, p[0])), 24.9]], 0.01, 0.13, '#5d5244'); })),
    course(KERB, 0, 0.19, 0.02, '#b9b1a0', undefined, undefined, { depth: 0.16 }),
    ...statue(BASIL, 0.35, 1.85, 0.62), ...statue(MARY, Math.PI, 1.55),
    ...bush(5.85, 18.75, 1.0, 3.1, SOIL), ...bush(5.5, 16.2, 0.6, 1.5, SOIL, '#5b4a35'), ...bush(5.6, 13.2, 0.42, 1.9, SOIL), ...bush(5.8, 10.6, 0.6, 0.9, SOIL), ...bush(6.5, 11.6, 0.4, 0.5, SOIL, '#4b6137'),
    ...bush(-9.9, 26.2, 0.75, 2.5), ...bush(-5.4, 27.1, 0.5, 1.4), ...bush(-1.6, 27.2, 0.6, 0.95, 0, '#4b6137'), ...bush(2.4, 26.8, 0.5, 1.6), ...bush(6.6, 26.3, 0.5, 1.1, 0, '#4b6137'), ...bush(-8.9, 27.3, 0.4, 0.6, 0, '#5c6b3f'),
  ];
};

