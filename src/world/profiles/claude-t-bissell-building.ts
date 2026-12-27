import type { BuildingProfile } from '../appearance/profile.ts';
import { lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { CONCRETE, inset, MEMBRANE, PANEL, shell, SMOOTH, STRIP } from './kit/robarts-base.ts';
import { BLOCK, DRUM, FRONT_N, MODULE, ORIGIN, type ST, TURRET } from './kit/robarts-plan.ts';

const S = shell(ORIGIN.bissell);
const BAY = MODULE / 2, TOP = 30.5, N = 82.5;
const HOME: ST = [0, 68];
const onWall = (a: ST, b: ST) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l;
  let n: ST = [y, -x];
  if ((a[0] - HOME[0]) * n[0] + (a[1] - HOME[1]) * n[1] < 0) n = [-y, x];
  const p = (u: number, d: number): ST => [a[0] + x * u + n[0] * d, a[1] + y * u + n[1] * d];
  return { l, p, box: (u0: number, u1: number, d: number, d0 = -0.05): ST[] => [p(u0, d0), p(u1, d0), p(u1, d), p(u0, d)] };
};

for (const s of [-2.5 * BAY, -1.5 * BAY, -0.5 * BAY, 0.5 * BAY, 1.5 * BAY, 2.5 * BAY]) {
  const end = Math.abs(s) > 13, m = Math.sign(s), e = m * 12.85;
  S.poured(0, end ? [[e - m * 0.4, FRONT_N], [m * 13.25, FRONT_N], [m * 14.2, 80.4], [e, N], [e - m * 0.4, N]] : [[s - 0.7, FRONT_N], [s + 0.7, FRONT_N], [s + 0.7, N - 0.25], [s + 0.45, N], [s - 0.45, N], [s - 0.7, N - 0.25]], 0, 24.85);
}
for (const c of [-2, -1, 0, 1, 2].map((n) => n * BAY)) {
  S.poured(0, [[c - 2.1, FRONT_N], [c + 2.1, FRONT_N], [c + 2.1, N - 0.08], [c - 2.1, N - 0.08]], 0, 1.95, [2]);
  S.hull(0, [[c - 2.1, FRONT_N, 1.9], [c + 2.1, FRONT_N, 1.9], [c - 2.1, N - 0.08, 1.9], [c + 2.1, N - 0.08, 1.9], [c - 2.1, FRONT_N, 4.2], [c + 2.1, FRONT_N, 4.2]], CONCRETE);
  S.pane(0, [c - 1.65, FRONT_N + 0.1], [c + 1.65, FRONT_N + 0.1], 4.2, 7.7, { bars: 1, rails: 1, bar: 0.14 });
  S.block(0, [[c - 2.1, FRONT_N], [c + 2.1, FRONT_N], [c + 2.1, N - 0.4], [c - 2.1, N - 0.4]], 7.7, 9.3, SMOOTH);
  S.pane(0, [c - 1.65, FRONT_N + 0.1], [c + 1.65, FRONT_N + 0.1], 9.3, 11.4, { bars: 1, bar: 0.14 });
  const box: ST[] = [[c + 2.08, FRONT_N], [c + 2.08, 82.35], [c + 1.53, 83.4], [c - 1.53, 83.4], [c - 2.08, 82.35], [c - 2.08, FRONT_N]];
  S.hull(0, [...box.map(([s, t]) => [s, t, 23.1] as const), ...box.slice(1, 5).map(([s, t]) => [s, t, 13.1] as const), [c - 2.08, FRONT_N, 11.5], [c + 2.08, FRONT_N, 11.5]], SMOOTH,
    { glass: '#4a5a66', bands: S.inset(0, [c - 0.98, 83.4], [c + 0.98, 83.4], 14.5, 22, { rows: 2, rails: 3 }) });
  S.pane(0, [c - 2.05, FRONT_N + 0.1], [c + 2.05, FRONT_N + 0.1], 23.1, 24.85, { bars: 1, bar: 0.12 });
}
const beam: ST[] = [[-12.95, 82.6], [12.95, 82.6], [15.75, 78.05], [15.2, 77.9], [12.6, 82], [-12.6, 82], [-15.2, 77.9], [-15.75, 78.05]];
S.block(0, [[-12.95, 82.6], [12.95, 82.6], [13.6, 81.5], [-13.6, 81.5]], 24.8, 26.6, CONCRETE);
for (const m of [-1, 1]) S.block(0, [[m * 13.6, 81.5], [m * 15.75, 78.05], [m * 15.2, 77.8], [m * 13, 81.5]], 24.8, 26.6, CONCRETE);
S.lines('joints', S.sides(0, beam, 24.8, 26.6, [0, 1, 7]));
S.lines('wallJoints', S.sides(0, [[-15.7, 78], [15.7, 78], [13.2, FRONT_N], [-13.2, FRONT_N]], 0, 24.8, [1, 3]));
for (let i = 0; i < 8; i++) S.pane(0, [-14 + i * 3.5, 78.06], [-10.6 + i * 3.5, 78.06], 26.3, 28.9, { bars: 1 });

const outer = inset(BLOCK, -0.9);
for (const m of [1, -1]) {
  const at = (i: number): ST => BLOCK[m > 0 ? i : 9 - i]!, far = (i: number): ST => outer[m > 0 ? i : 9 - i]!;
  const A = onWall(at(2), at(3)), B = onWall(at(1), at(2)), C = onWall(at(0), at(1));
  const battered = (w: ReturnType<typeof onWall>, u0: number, u1: number, d0: number, y0: number, d1: number, y1: number): void => {
    const f = [S.p(0, ...w.p(u0, d0), y0), S.p(0, ...w.p(u1, d0), y0), S.p(0, ...w.p(u1, d1), y1), S.p(0, ...w.p(u0, d1), y1)];
    S.lines({ dir: 'courses', pitch: 0.34, width: 0.03, colour: '#7b7568', out: 0.02 }, [m > 0 ? f : [f[1]!, f[0]!, f[3]!, f[2]!]]);
  };
  for (const [w, v, corner] of [[A, B, 2], [B, C, 1]] as const) {
    const post = [w.p(0, 0), w.p(1.5, -0.05), w.p(1.5, 0.55), w.p(1.1, 0.9), far(corner), v.p(v.l - 1.1, 0.9), v.p(v.l - 1.5, 0.55), v.p(v.l - 1.5, -0.05)];
    S.poured(0, post, 0, TOP - 1.2, [2, 3, 4, 5, 1, 6]);
  }
  for (const [w, u0, u1] of [[A, 1.55, A.l - 0.2], [C, 0.2, C.l - 1.55]] as const) {
    const mid = (u0 + u1) / 2;
    for (const [a, b] of [[u0 + 0.15, mid - 0.13], [mid + 0.13, u1 - 0.15]] as const) {
      S.block(0, w.box(a, b, 0.25), 2.4, 28.5, PANEL);
      S.lines('flutes', S.sides(0, w.box(a, b, 0.25), 2.45, 28.4, [2]));
      for (let i = 1; i < 7; i++) S.block(0, w.box(a, b, 0.3), 2.4 + i * 3.73 - 0.5, 2.4 + i * 3.73, STRIP);
    }
    S.block(0, w.box(u0, u1, 0.03), 2.4, 28.5, '#2b3136');
    S.hull(0, [...w.box(u0, u1, 0.95).map(([s, t]) => [s, t, 0] as const), ...w.box(u0, u1, 0.3).map(([s, t]) => [s, t, 2.45] as const)], CONCRETE);
    battered(w, u0, u1, 0.95, 0, 0.3, 2.45);
    S.poured(0, w.box(u0 - 0.3, w === A ? w.l + 0.1 : u1, 0.92), 28.4, TOP, [2]);
  }
  const [b0, b1] = [1.5, B.l - 1.5], bc = B.l / 2;
  S.poured(0, B.box(-0.2, B.l + 0.2, 0.92), TOP - 1.25, TOP, [2]);
  for (const [y0, y1] of [[26.8, 29.25], [23.1, 24.95]] as const) S.pane(0, B.p(b0, 0.1), B.p(b1, 0.1), y0, y1, { bars: 3, bar: 0.12, inside: HOME });
  S.block(0, B.box(b0, b1, 0.35), 24.95, 26.8, SMOOTH);
  const box = [B.p(b0, 0), B.p(b0, 0.8), B.p(b0 + 0.75, 1.75), B.p(b1 - 0.75, 1.75), B.p(b1, 0.8), B.p(b1, 0)];
  S.hull(0, [...box.map(([s, t]) => [s, t, 23.1] as const), ...box.slice(1, 5).map(([s, t]) => [s, t, 13.1] as const), [...box[0]!, 11.6], [...box[5]!, 11.6]], SMOOTH,
    { glass: '#4a5a66', bands: [-1.4, 1.4].flatMap((e) => S.inset(0, B.p(bc + e - 0.75, 1.75), B.p(bc + e + 0.75, 1.75), 14.3, 21.9, { rows: 2, rails: 3, inside: HOME })) });
  S.block(0, B.box(b0, b1, 0.12), 4.2, 11.8, PANEL);
  S.lines('flutes', S.sides(0, B.box(b0, b1, 0.12), 4.25, 11.7, [2]));
  S.hull(0, [...B.box(b0 - 0.4, b1 + 0.4, 0.85).map(([s, t]) => [s, t, 2.2] as const), ...B.box(b0 - 0.4, b1 + 0.4, 0.16).map(([s, t]) => [s, t, 4.3] as const)], CONCRETE);
  battered(B, b0, b1, 0.85, 2.2, 0.16, 4.3);
  S.poured(0, B.box(b0 - 0.4, b1 + 0.4, 0.86), 0, 2.22, [2]);
  const turret = TURRET.map(([s, t]): ST => [m * s, t]);
  S.lines('wallJoints', S.sides(0, turret, 0, 31.9));
  S.hull(0, turret.flatMap(([s, t]) => [[s, t, 31.9], [s, t, 32 + (Math.abs(s) - 13.7) * 0.2]] as const), SMOOTH);
}
S.rim(0, inset(BLOCK, -0.1), 0.45, 29.7, TOP, SMOOTH, [4, 9]);
S.rim(0, inset(BLOCK, -0.3), 0.6, 29.7, TOP + 0.02, SMOOTH, [0, 1, 2, 3, 5, 6, 7, 8]);
S.block(0, [[-12, 72.6], [-8.2, 72.6], [-8.2, 76], [-12, 76]], 29.7, 32.3, SMOOTH);
S.block(0, [[12, 72.6], [8.2, 72.6], [8.2, 76], [12, 76]], 29.7, 32.3, SMOOTH);
S.lines('wallJoints', S.sides(0, DRUM, 0, 32.6));
S.coping(0, inset(DRUM, -0.06), 0.3, 1, 32.6, 34.1, SMOOTH);

const SIGN = onWall(BLOCK[1]!, BLOCK[2]!), sign = S.frame(0, SIGN.p(0, 0.14), SIGN.p(SIGN.l, 0.14), HOME);
S.push(...nearOnly([...lettering(sign, 2, 5.5, 0.27, 'FACULTY OF INFORMATION', '#33332f', { t: 0.02, bold: 0.17 }), ...lettering(sign, 2, 5.05, 0.27, 'ISCHOOL', '#33332f', { t: 0.02, bold: 0.17 })]));

export default {
  osm: 'w10334995',
  name: 'Claude T. Bissell Building',
  wall: CONCRETE,
  roof: MEMBRANE,
  trim: '#3b3e41',
  glass: '#2c3339',
  style: 'blank',
  roofParts: S.parts(),
} satisfies BuildingProfile;
