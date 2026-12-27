import type { RunsFace, RunsOpening } from '../../appearance/parts/brick-runs.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { bar, band, box, brick, BRICK, BRICKS, chance, COPPER, COPPER_LINE, CREAM, DARK, HEAD, joinery, LEAD, PALE, PALE_LINE, range, sash, SHADE, STONE, TEAL, TEAL_FRAME, WEATHER, type Pt } from './odette-hall-pieces.ts';
import { COLUMNS, GABLE, GABLES, NORTHERN, RANGE, ROOF, ROWS, side, PITCH, world, type Side } from './odette-hall-plan.ts';
import { face, type Face } from './stonework.ts';

const { w: W, e: E, n: N, s: S } = RANGE, G = GABLE, [WEST, EAST] = GABLES;
export const GATE = side([WEST - G.half, G.front], [WEST + G.half, G.front]), MIDDLE = side([EAST - G.half, G.front], [EAST + G.half, G.front]);
const LINK = side(world(558.1, -378.4), world(569.1, -378.7)), REST = side(world(574.3, -378.8), [E, S]), BACK = side([E, N], [W, N]), END = side([E, S], [E, N]);
const CORNER = E - 1.35;
const runs: RunsFace[] = [];
const toned = (F: Face, u0: number, u1: number, y0: number, y1: number, open: RunsOpening[] = []): void => { runs.push({ left: F.at(u0, 0), right: F.at(u1, 0), y0, y1, open: open.map((o) => ({ ...o, u0: o.u0 - u0, u1: o.u1 - u0 })) }); };

function rows(w: Side, ats: readonly number[], names: readonly (keyof typeof ROWS)[], half = 0.53): RunsOpening[] {
  return names.flatMap((name) => ats.map((a): RunsOpening => {
    const s = w.s(a), h = name === 'cellar' ? half - 0.02 : half, [y0, y1] = ROWS[name];
    sash(w.F, s - h, s + h, [y0, y1], { rows: name === 'cellar' ? 2 : 4 });
    return { u0: s - h - 0.12, u1: s + h + 0.12, y0: y0 - 0.12, y1: y1 + 0.3 };
  }));
}

function buttress(F: Face, s0: number, s1: number): RoofPart[] {
  const out = 0.5, low = 0.66, cap = (y0: number, y1: number, t: number, e = 0.05): RoofPart => ({ type: 'crystal', colour: WEATHER, corners: [s0 - e, s1 + e].flatMap((s) => [F.at3(s, -0.02, y0 - 0.02), F.at3(s, t + 0.06, y0 - 0.02), F.at3(s, t + 0.06, y0 + 0.07), F.at3(s, -0.02, y1)]) });
  const pier = (t: number, y0: number, y1: number, e = 0): RoofPart => brick(F, [[s0 - e, -0.02], [s0 - e, t], [s1 + e, t], [s1 + e, -0.02]], y0, y1, 0.2, false);
  return [
    pier(out, 1.3, 4.68), pier(low, 0, 1.32, 0.03), cap(4.66, 5.32, out),
    { type: 'crystal', colour: WEATHER, corners: [s0 - 0.06, s1 + 0.06].flatMap((s) => [F.at3(s, 0.1, 1.28), F.at3(s, low + 0.05, 1.28), F.at3(s, low + 0.05, 1.36), F.at3(s, out - 0.03, 1.64), F.at3(s, 0.1, 1.64)]) },
    ...nearOnly([{ type: 'crystal', colour: SHADE, corners: [s0 - 0.055, s1 + 0.055].flatMap((s) => [F.at3(s, 0.24, 5.02), F.at3(s, 0.3, 4.95), F.at3(s, 0.32, 5.0), F.at3(s, 0.26, 5.07)]) }]),
  ];
}
function gableWall(F: Face): RoofPart[] {
  const mid = F.length / 2, half = G.half, k = (G.peak - G.top) / half, n = 15, h = (G.peak - G.top - 0.12) / n, y = G.top;
  const at = (v: number): number => (G.peak - v) / k, reach = half + 0.2, foot = G.peak - k * reach;
  return [
    F.solid([[0, y - 0.1], [F.length, y - 0.1], [F.length, y], [mid, G.peak], [0, y]], -0.28, 0.012, BRICK),
    ...range(n).map((i) => { const v = y + i * h, d = at(v + h * 0.5) - 0.02; return brick(F, [[mid - d, 0.03], [mid + d, 0.03]], v, v + h + 0.002, 0.06, false); }),
    ...[1, -1].map((q) => F.solid([[mid + q * reach, foot - 0.02], [mid + q * reach, foot + 0.2], [mid, G.peak + 0.24], [mid, G.peak - 0.06]], -0.36, 0.17, CREAM)),
    ...nearOnly([1, -1].flatMap((q) => [F.solid([[mid + q * (half - 0.02), y - 0.42], [mid + q * (half - 0.02), y + 0.02], [mid + q * (half - 0.42), y + 0.62], [mid + q * (half - 0.3), y + 0.05]], 0, 0.045, STONE), F.solid([[mid + q * reach, foot - 0.12], [mid + q * (half - 0.05), foot - 0.12], [mid + q * (half - 0.05), foot + 0.4], [mid + q * reach, foot + 0.02]], -0.3, 0.14, CREAM)])),
  ];
}
function oriel(F: Face, leaded: boolean): RoofPart[] {
  const c = F.length / 2, out = 0.72, ring = (w: number, f: number, t: number): Pt[] => [[c - w, -0.03], [c - f, t], [c + f, t], [c + w, -0.03]];
  const solid = (a: Pt[], y0: number, b: Pt[], y1: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [...a.map(([s, t]) => F.at3(s, t, y0)), ...b.map(([s, t]) => F.at3(s, t, y1))] });
  const [W0, F0] = [0.96, 0.5], body = ring(W0, F0, out), sides = [[0, 1], [1, 2], [2, 3]].map(([i, j]) => face(F.at(...body[i!]! as [number, number]), F.at(...body[j!]! as [number, number]), F.at(c, 0.1)));
  sides.forEach((Q, i) => { const m = i === 1 ? 0.15 : 0.13; sash(Q, m, Q.length - m, [6.55, 8.72], { lights: [1], rows: leaded ? 1 : i === 1 ? 2 : 4, head: false, sill: false, glass: leaded ? '#46555c' : '#39434c' }); });
  const lattice = leaded ? sides.flatMap((Q, i) => { const m = (i === 1 ? 0.15 : 0.13) + 0.08, w = Q.length - 2 * m, y0 = 6.64, h = 2, p = 0.36;
    return [1, -1].flatMap((d) => range(Math.ceil((h + w * 1.7) / p)).flatMap((j) => { const v = y0 - w * 1.7 + (j + 0.5) * p, u0 = Math.max(0, (y0 - v) / 1.7), u1 = Math.min(w, (y0 + h - v) / 1.7); if (u1 - u0 < 0.05) return []; const x = (u: number): number => (d > 0 ? m + u : m + w - u), at = (u: number): number => v + u * 1.7; return [Q.solid([[x(u0), at(u0) - 0.012], [x(u1), at(u1) - 0.012], [x(u1), at(u1) + 0.012], [x(u0), at(u0) + 0.012]], 0.03, 0.055, LEAD)]; })); }) : [];
  return [
    solid(body, 6.3, body, 8.95, STONE), solid(ring(1.13, 0.6, 0.88), 6.13, ring(1.13, 0.6, 0.88), 6.3, WEATHER), solid(ring(1.08, 0.57, 0.84), 6.3, ring(0.98, 0.5, 0.73), 6.42, WEATHER),
    ...([[1.04, 0.55, 0.8, 0.88, 6.13, 5.92], [0.84, 0.44, 0.6, 0.7, 5.93, 5.68], [0.62, 0.32, 0.4, 0.46, 5.69, 5.42], [0.36, 0.18, 0.22, 0.12, 5.43, 5.08]] as const).map(([w, f, t, u, y1, y0]) => solid(ring(w * (u / w) * 0.98, f * (u / w), t * 0.72), y0, ring(w, f, t), y1, STONE)),
    solid(ring(1.06, 0.56, 0.82), 8.93, ring(1.06, 0.56, 0.82), 9.06, STONE), solid(ring(1.14, 0.6, 0.9), 9.05, ring(0.5, 0.2, 0.05), 10.02, COPPER),
    ...nearOnly([
      ...lattice, ...[[0.29, 1.16], [0.62, 1.05]].map(([q, g]) => { const l = (a: number, b: number): number => a + (b - a) * q!, w = l(1.14, 0.5), f = l(0.6, 0.2), t = l(0.9, 0.05), y = 9.05 + 0.97 * q!; return solid(ring(w + 0.03, f + 0.02, t + 0.03), y - 0.03, ring(w + 0.02, f + 0.015, t + 0.02), y + 0.03 * g!, COPPER_LINE); }),
      ...([[1.06, 0.56, 0.82, 6.08], [0.86, 0.45, 0.62, 5.88], [0.64, 0.33, 0.42, 5.64]] as const).map(([w, f, t, y]) => solid(ring(w, f, t), y, ring(w, f, t), y + 0.05, WEATHER)),
      ...sides.flatMap((Q, i) => [bar(Q, 0, 0.09, 6.42, 8.93, 0.035, STONE), bar(Q, Q.length - 0.09, Q.length, 6.42, 8.93, 0.035, STONE), bar(Q, 0, Q.length, 8.76, 8.93, 0.03, STONE)]),
    ]),
  ];
}
function crown(F: Face, stones: boolean): RoofPart[] {
  const c = F.length / 2;
  sash(F, c - 0.99, c + 0.99, [10.32, 12.06], { lights: [1, 1, 1], rows: 2, head: false }); sash(F, c - 0.19, c + 0.19, [13.38, 14.42], { lights: [1], rows: 2, head: false });
  return nearOnly([
    bar(F, c - 1.22, c + 1.22, 12.1, 12.36, 0.05, STONE), ...[1, -1].map((k) => bar(F, ...([c + k * 1.0, c + k * 1.2].sort((p, q) => p - q) as [number, number]), 10.3, 12.1, 0.03, STONE)), bar(F, c - 1.22, c + 1.22, 10.12, 10.24, 0.11, STONE),
    ...band(F, c, [[0.24, 14.46], [0, 14.52]], [[0.3, 14.62], [0, 14.7]], 0, 0.045, HEAD),
    ...(stones ? [[0.02, 15.2], [-1.12, 13.62], [1.12, 13.62]].map(([d, y]) => bar(F, c + d! - 0.17, c + d! + 0.17, y! - 0.16, y! + 0.16, 0.05, '#6b5850')) : []),
  ]);
}

function fronts(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [];
  for (const [w, plain] of [[GATE, true], [MIDDLE, false]] as const) {
    const F = w.F, L = F.length;
    parts.push(...buttress(F, 0, 0.66), ...buttress(F, L - 0.66, L), ...gableWall(F), ...oriel(F, plain), ...crown(F, !plain));
    const c = L / 2, open: RunsOpening[] = [{ u0: c - 1.15, u1: c + 1.15, y0: 5, y1: 10.1 }, { u0: c - 1.25, u1: c + 1.25, y0: 10.1, y1: 12.4 }];
    if (plain) open.push({ u0: c - 1.3, u1: c + 1.3, y0: 0, y1: 4.4 });
    else {
      for (const d of [-0.76, 0.76]) { sash(F, c + d - 0.42, c + d + 0.42, [2.44, 4.4], { lights: [1], rows: 2, head: false }); sash(F, c + d - 0.4, c + d + 0.4, [0.12, 1.22], { lights: [1], rows: 2 }); }
      fine.push(bar(F, c - 1.36, c + 1.36, 4.45, 4.76, 0.05, STONE), ...range(3).map((i) => bar(F, c - 0.66 + i * 0.66 - 0.008, c - 0.66 + i * 0.66 + 0.008, 4.45, 4.76, 0.058, WEATHER)));
      open.push({ u0: c - 1.4, u1: c + 1.4, y0: 0, y1: 4.8 });
    }
    toned(F, 0.3, L - 0.3, 0, G.top - 0.1, open);
  }
  const link = rows(LINK, COLUMNS.middle, ['second', 'first']), rest = rows(REST, COLUMNS.east, ['second', 'first']);
  link.push(...rows(LINK, [-8.87, -6.2, -4.55, -1.55], ['cellar'])); rest.push(...rows(REST, [7, 10.75, 14.5], ['cellar']));
  toned(LINK.F, 0, LINK.F.length, 0, RANGE.top - 0.1, link); toned(REST.F, 0, REST.s(CORNER), 0, RANGE.top - 0.1, rest);
  for (const m of GABLES) for (const k of [-1, 1]) { const w = k < 0 ? side([m - G.half, S], [m - G.half, G.front]) : side([m + G.half, G.front], [m + G.half, S]); toned(w.F, 0.25, w.F.length - 0.25, 0, G.top - 0.3); }
  for (const [w, a] of [[LINK, WEST + G.half + 0.14], [LINK, EAST - G.half - 0.14], [REST, EAST + G.half + 0.14], [REST, CORNER - 0.12]] as const) fine.push(...pipe(w.F, w.s(a)));
  return [...parts, ...nearOnly(fine)];
}
const pipe = (F: Face, s: number): RoofPart[] => [bar(F, s - 0.05, s + 0.05, 0.05, 9.7, 0.14, '#75705f', 0.04), ...range(4).map((i) => bar(F, s - 0.08, s + 0.08, 1.4 + i * 2.4, 1.47 + i * 2.4, 0.15, '#75705f'))];

function north(): RoofPart[] {
  const w = BACK, F = w.F, parts: RoofPart[] = [], blind = 2.35;
  const open = [...rows(w, NORTHERN.filter((a) => Math.abs(a - 2.2) > 0.1), ['second']), ...rows(w, [-13.2], ['second']), ...rows(w, NORTHERN.filter((a) => a > -7 && Math.abs(a - 2.2) > 0.1), ['first', 'cellar'])];
  parts.push(bar(F, w.s(blind) - 0.53, w.s(blind) + 0.53, ROWS.second[0], ROWS.second[1], 0.02, '#9d9075'), bar(F, w.s(2.1) - 0.28, w.s(2.1) + 0.28, 8.95, 9.35, 0.3, DARK), ...[8.6, -3.4, -7.5].flatMap((a) => pipe(F, w.s(a))));
  open.push({ u0: w.s(blind) - 0.6, u1: w.s(blind) + 0.6, y0: 6.2, y1: 8.6 });
  toned(F, w.s(CORNER), F.length, 0, RANGE.top - 0.1, open);
  return nearOnly(parts);
}

function end(): RoofPart[] {
  const F = END.F, mid = END.s(ROOF.c), o = 0.05, parts: RoofPart[] = [], fine: RoofPart[] = [], L = F.length;
  const top = (s: number, lift = 0): number => ROOF.ridge + lift - PITCH * Math.abs(s - mid), corners: Pt[] = [[-0.05, -0.1], [L + 0.05, -0.1], [L + 0.05, top(L + 0.05, -0.12)], [mid, ROOF.ridge - 0.12], [-0.05, top(-0.05, -0.12)]];
  parts.push(F.solid(corners, -0.3, o, PALE));
  for (const [w, s0, s1] of [[REST, REST.s(CORNER), REST.F.length], [BACK, 0, BACK.s(CORNER)]] as const) parts.push(bar(w.F, s0, s1, -0.1, RANGE.top, o, PALE));
  const d = 0.36, half = 1.62, gap = 1.26, sill = 0.55, shoulder = 11.35, peak = 13.05;
  for (const k of [1, -1]) parts.push(F.solid([[mid + k * gap, 0], [mid + k * half, 0], [mid + k * half, shoulder], [mid + k * gap, shoulder]], 0, d, PALE), F.solid([[mid + k * gap, shoulder - 0.02], [mid + k * half, shoulder - 0.02], [mid, peak], [mid, peak - 0.5]], 0, d, PALE));
  parts.push(F.solid([[mid - gap, shoulder - 0.05], [mid + gap, shoulder - 0.05], [mid, peak - 0.42]], 0, 0.1, '#6f6456'), bar(F, mid - gap, mid + gap, -0.1, sill, d - 0.06, PALE));
  const step = (shoulder - 0.05 - sill) / 12;
  parts.push({ type: 'stripWindows', bar: 0.09, deep: 0.2, out: 0.14, colour: TEAL_FRAME, windows: [{ left: F.at(mid - gap, 0), right: F.at(mid + gap, 0), y: sill, height: step * 12, lights: [1, 1.42, 1], glass: TEAL }] });
  for (const i of range(11).map((k) => k + 1)) (i % 3 ? fine : parts).push(bar(F, mid - gap, mid + gap, sill + i * step - 0.035, sill + i * step + 0.035, 0.21, TEAL_FRAME, 0.1));
  for (const i of range(7)) { const y = shoulder + 0.05 + i * 0.16, w = gap * (1 - (y - shoulder) / 1.3); if (w > 0.1) fine.push(bar(F, mid - w, mid + w, y, y + 0.05, 0.13, SHADE)); }
  for (const [p, q] of [[1.7, 3.9], [-2.95, -5.35]] as const) { const s = [END.s(p), END.s(q)].sort((m, n) => m - n) as [number, number]; parts.push(F.solid(box(s[0], s[1], -0.1, 9.55), 0, d, PALE)); }
  for (const y of range(8).map((i) => 1.1 + i * 1.22)) fine.push(bar(F, 0, L, y - 0.008, y + 0.008, 0.058, PALE_LINE));
  for (const s of [1.05, 11.8]) fine.push(bar(F, s - 0.008, s + 0.008, 0, 10, 0.058, PALE_LINE));
  for (const k of [-1, 1]) { const s = k < 0 ? -0.36 : L + 0.36; parts.push(F.solid([[s, top(s, -0.42)], [s, top(s, -0.2)], [mid, ROOF.ridge - 0.2], [mid, ROOF.ridge - 0.48]], 0.03, 0.37, CREAM)); }
  return [...parts, ...nearOnly(fine)];
}

export function walls(): RoofPart[] {
  const parts = [...fronts(), ...north(), ...end()];
  return [...parts, ...joinery(), { type: 'brickRuns', faces: runs, share: 0.27, longest: 2, colours: [...BRICKS], out: 0.012, seed: Math.round(chance(3) * 100) }];
}
