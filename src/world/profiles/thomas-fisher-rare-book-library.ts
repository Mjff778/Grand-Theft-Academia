import type { BuildingProfile } from '../appearance/profile.ts';
import { lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { CONCRETE, DARK, inset, PANEL, shell, SMOOTH } from './kit/robarts-base.ts';
import { BAND, CORE, ORIGIN, SHAFT, type ST, VAULT } from './kit/robarts-plan.ts';

const PALE = '#aeaaa0';
const S = shell(ORIGIN.fisher);
const minus = (o: readonly ST[]): ST[] => o.map(([s, t]) => [-s, t]);
const along = (a: ST, b: ST, u: number): ST => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + ((b[0] - a[0]) * u) / l, a[1] + ((b[1] - a[1]) * u) / l]; };
const FACES = [0, 1, 2, 4, 5], FRONT = 0;
const edge = (o: readonly ST[], i: number): [ST, ST] => [o[i]!, o[(i + 1) % o.length]!];

S.lines('wallJoints', S.sides(1, VAULT, 0, 4.6, FACES));
for (const i of FACES) {
  const [a, b] = edge(VAULT, i), l = Math.hypot(b[0] - a[0], b[1] - a[1]), out = inset(VAULT, -0.75), [c, d] = edge(out, i), k = Math.hypot(d[0] - c[0], d[1] - c[1]);
  const n = Math.floor(l / 2.7);
  for (let j = 0; j < n; j++) {
    const u = (l * (j + 0.5)) / n;
    if (i === FRONT && Math.abs(u - l / 2) < 6) continue;
    S.block(1, [along(a, b, u - 0.85), along(a, b, u + 0.85), along(c, d, u + (k - l) / 2 + 0.85), along(c, d, u + (k - l) / 2 - 0.85)], 3.75, 4.65, SMOOTH);
  }
}
const skin = inset(VAULT, -0.18);
S.block(1, skin, 4.6, 16.7, PALE);
for (const start of [7, 7.3]) S.lines({ dir: 'courses', pitch: 2.44, start, width: 0.06, colour: '#8f8b82', out: 0.02 }, S.sides(1, skin, 4.7, 16.6, FACES));
S.lines({ dir: 'ribs', pitch: 3.2, width: 0.04, colour: '#98948b', out: 0.02 }, S.sides(1, skin, 4.7, 16.6, FACES));
for (const i of [1, 2, 4, 5]) S.pane(1, ...edge(inset(VAULT, -0.04), i), 16.72, 17.5, { rows: 1, bars: 3, bar: 0.06, inside: [0, 61.3] });
for (const m of [-1, 1]) S.pane(1, [m * 14.6, 68.4], [m * 4.3, 68.4], 16.72, 17.5, { bars: 5, bar: 0.06 });
S.hull(1, [...VAULT.map(([s, t]) => [s, t, 17.48] as const), ...BAND.map(([s, t]) => [s, t, 19.32] as const)], CONCRETE);
S.poured(1, inset(BAND, -0.06), 19.3, 20.4, FACES, SMOOTH);
S.block(1, BAND, 20.4, 23.98, PANEL);
S.lines('flutes', S.sides(1, BAND, 20.45, 23.92, FACES));
S.poured(1, inset(BAND, -0.06), 23.95, 24.95, FACES, SMOOTH);
S.block(1, inset(BAND, 0.5), 24.9, 25.32, '#6a6b69');
S.coping(1, inset(BAND, -0.06), 0.4, 0.95, 24.9, 25.75, SMOOTH, [0, 1, 2, 3, 4, 5]);
for (const i of FACES) {
  const [a, b] = edge(inset(BAND, -0.02), i), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const middles = i === FRONT ? [2.4, 5.7, 9, l - 9, l - 5.7, l - 2.4] : [l / 2 - 3.1, l / 2, l / 2 + 3.1];
  for (const u of middles) for (const e of [-0.5, 0.5]) S.pane(1, along(a, b, u + e - 0.2), along(a, b, u + e + 0.2), 20.45, 23.92, { bar: 0.05, rails: 1, glass: DARK, inside: [0, 61.3] });
}

for (const o of [CORE, minus(CORE)]) {
  S.lines('wallJoints', S.sides(1, o, 0, 28.6));
  S.coping(1, inset(o, -0.05), 0.35, 0.9, 28.5, 29.45, SMOOTH);
}
S.pane(1, [-0.9, 45.45], [0.9, 45.45], 21.6, 24.4, { bars: 1, rails: 1, inside: [0, 60] });

S.lines('wallJoints', S.sides(1, SHAFT, 19.4, 32, [1, 2, 3, 4, 5]));
const spread = (d: number): ST[] => [[-3.95 - d, 68.3], [3.95 + d, 68.3], [3.95 + d, 70.4 + d * 0.3], [2.1 + d * 0.15, 72.6 + d * 0.3], [-2.1 - d * 0.15, 72.6 + d * 0.3], [-3.95 - d, 70.4 + d * 0.3]];
S.poured(1, spread(0.8), 0, 14, [1, 2, 3, 4, 5]);
S.hull(1, [...spread(0.8).map(([s, t]) => [s, t, 14] as const), ...spread(0.02).map(([s, t]) => [s, t, 19.4] as const)], CONCRETE);
{
  const low = spread(0.8), high = spread(0.02);
  S.lines('joints', [1, 2, 3, 4, 5].flatMap((i) => {
    const j = (i + 1) % 6, a = S.p(1, ...low[i]!, 14), b = S.p(1, ...low[j]!, 14), c = S.p(1, ...high[j]!, 19.4);
    return [[a, b, c], [a, c, S.p(1, ...high[i]!, 19.4)]];
  }));
}
for (const m of [-1, 1]) {
  const side: ST[] = [[m * 3.95, 67.4], [m * 3.95, 70.1], [m * 3.5, 70.1], [m * 3.5, 67.4]];
  S.poured(1, side, 31.9, 41, [0, 1, 2]);
  const wall = [[3.95, 70], [1.15, 75.1], [0.72, 74.9], [3.5, 69.9]] as const, low = [29.6, 33.8, 33.8, 29.6], high = [41, 38.7, 38.7, 41];
  S.hull(1, wall.flatMap(([s, t], i) => [[m * s, t, low[i]!], [m * s, t, high[i]!]] as const), CONCRETE);
  const face = (i: number, j: number) => [S.p(1, m * wall[i]![0], wall[i]![1], low[i]!), S.p(1, m * wall[j]![0], wall[j]![1], low[j]!), S.p(1, m * wall[j]![0], wall[j]![1], high[j]!), S.p(1, m * wall[i]![0], wall[i]![1], high[i]!)];
  S.lines('joints', [m > 0 ? face(1, 0) : face(0, 1), m > 0 ? face(3, 2) : face(2, 3)]);
  S.poured(1, [[m * 0.65, 67.35], [m * 3.95, 67.35], [m * 3.95, 67.8], [m * 0.65, 67.8]], 31.9, 41);
}
S.poured(1, [[-0.66, 67.35], [0.66, 67.35], [0.66, 67.8], [-0.66, 67.8]], 31.9, 33.6);
S.poured(1, [[-0.66, 67.35], [0.66, 67.35], [0.66, 67.8], [-0.66, 67.8]], 39.7, 41);
S.hull(1, [[-3.95, 67.35, 40.85], [3.95, 67.35, 40.85], [-3.95, 70, 40.85], [3.95, 70, 40.85], [-3.95, 67.35, 41.2], [3.95, 67.35, 41.2], [-3.95, 70, 41.2], [3.95, 70, 41.2],
  [-1.15, 75.1, 38.5], [1.15, 75.1, 38.5], [-1.15, 75.1, 38.85], [1.15, 75.1, 38.85]], SMOOTH);

for (const m of [-1, 1]) {
  const [a, b]: [ST, ST] = [[m * 18.75, 61.3], [m * 14.7, 68.35]], o = (u: number, d: number): ST => { const p = along(a, b, u); return [p[0] + m * d * 0.867, p[1] + d * 0.498]; };
  S.block(1, [o(1.7, 0), o(6.5, 0), o(6.5, 1.3), o(1.7, 1.3)], 0, 0.17, '#8d8a82');
  for (const u of [2, 3.05, 4.1, 5.15]) S.pane(1, o(u, 0.1), o(u + 1.02, 0.1), 0.17, 3.1, { rails: 1, inside: [0, 61.3], bar: 0.08, deep: 0.3 });
  S.block(1, [o(1.8, 0), o(6.35, 0), o(6.35, 0.3), o(1.8, 0.3)], 3.1, 3.4, '#2b3035');
}
const sign = S.frame(1, edge(skin, 4)[1], edge(skin, 4)[0], [0, 61.3]);
S.push(...nearOnly(lettering(sign, 1.6, 6.15, 0.27, 'FISHER RARE BOOK LIBRARY', '#33332f', { t: 0.03, bold: 0.2 })));

export default {
  osm: 'w9916090',
  name: 'Thomas Fisher Rare Book Library',
  wall: CONCRETE,
  roof: '#6a6b69',
  trim: '#2f3337',
  glass: '#2a3036',
  style: 'blank',
  roofParts: S.parts(),
} satisfies BuildingProfile;
