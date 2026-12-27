import type { RoofPart } from '../../appearance/profile.ts';
import { CRESCENT, frame, range, ROOF, SCREEN, slab, sweep, west, type XZ } from './jackman-law-building-plan.ts';
import { drum } from './jackman-law-building-walls.ts';
import { nearOnly } from './near-only.ts';

const LOUVRE = '#a5a8a7', SHADOW = '#777b7c', POST = '#5f6568', UNIT = '#a9aca9', DARK = '#4b4f51';
export const YARD: readonly XZ[] = [[141.5, -335.2], [157.2, -329.6], [152.3, -322.9], [147.7, -315.6], [143.4, -307.6], [140.1, -300.3], [130.9, -304], [137.9, -321.6]];

function screen(): RoofPart[] {
  const out: RoofPart[] = [], near: RoofPart[] = [];
  YARD.forEach((p, i) => {
    const q = YARD[(i + 1) % YARD.length]!, F = frame(CRESCENT, q, p), n = Math.max(2, Math.round(F.len / 1.6));
    out.push(F.box(0, F.len, -0.08, -0.03, ROOF, SCREEN - 0.05, SHADOW), F.box(-0.02, F.len + 0.02, -0.12, 0.08, SCREEN - 0.12, SCREEN, LOUVRE));
    near.push(...range(15).map((k): RoofPart => { const y = ROOF + 0.35 + k * 0.255; return { type: 'crystal', colour: LOUVRE, corners: [0, F.len].flatMap((s) => [F.p(s, -0.02, y + 0.19), F.p(s, 0.07, y), F.p(s, 0.05, y - 0.02), F.p(s, -0.03, y + 0.16)]) }; }));
    near.push(...range(n + 1).map((k) => F.box((k * F.len) / n - 0.035, (k * F.len) / n + 0.035, 0.03, 0.1, ROOF, SCREEN, POST)));
  });
  return [...out, ...nearOnly(near)];
}

export function roof(): RoofPart[] {
  const F = frame(CRESCENT, [139.5, -324.5], [146.5, -321.7]), out: RoofPart[] = [...screen()], near: RoofPart[] = [], y = ROOF;
  for (const s of [0.4, 4]) out.push(F.box(s, s + 3.2, -4.4, -0.6, y, y + 2.9, UNIT), drum(CRESCENT, F.w(s + 1.6, -2.5), 1.25, y + 2.9, y + 3.3, '#8f9392', 14), drum(CRESCENT, F.w(s + 1.6, -2.5), 1.05, y + 3.3, y + 3.34, DARK, 14));
  const H = frame(CRESCENT, [144.5, -328.8], [153, -325.7]), B = frame(CRESCENT, [134, -304.5], [139.6, -302.3]), D = frame(CRESCENT, [138.6, -316], [146, -313]);
  out.push(H.box(0, H.len, -2.4, 0, y, y + 2.2, '#b3b5b1'), B.box(0, B.len, -5, 0, y, y + 2.4, '#8b7f73'), D.box(0, 5.5, -2.6, 0, y, y + 1.9, UNIT), D.box(5.5, 7.4, -1.8, -0.8, y + 0.4, y + 1.3, '#9da09e'));
  for (const s of [1.4, 4.2, 7]) near.push(H.box(s, s + 1.5, -0.01, 0.03, y + 0.4, y + 1.8, SHADOW));
  const P = frame(CRESCENT, [143, -337.9], [161, -332.6]);
  for (const t of [0, -2.4]) out.push(P.box(0, P.len, t - 0.05, t + 0.05, y + 1.9, y + 2.02, POST));
  for (const i of range(7)) near.push(P.box((i * P.len) / 6 - 0.05, (i * P.len) / 6 + 0.05, -0.05, 0.05, y, y + 1.9, POST), P.box((i * P.len) / 6 - 0.05, (i * P.len) / 6 + 0.05, -2.45, -2.35, y, y + 1.9, POST), P.box((i * P.len) / 6 - 0.04, (i * P.len) / 6 + 0.04, -2.4, 0, y + 1.92, y + 2, POST));
  for (const p of [sweep(11, -5), sweep(15, -9), west(6, -5)]) out.push(slab(CRESCENT, [[p[0] - 0.6, p[1] - 0.5], [p[0] + 0.6, p[1] - 0.5], [p[0] + 0.6, p[1] + 0.5], [p[0] - 0.6, p[1] + 0.5]], y, y + 0.5, UNIT));
  const G = frame(CRESCENT, [130.5, -345.9], [137, -347.9]);
  out.push(G.box(0, G.len, -0.5, 0.5, 7.7, 8.6, '#a4a9a8'), G.box(0.4, 1.5, 0.5, 2.6, 7.7, 8.5, '#a4a9a8'), G.box(3.2, 4.2, -0.4, 0.4, 8.6, 9.7, '#a4a9a8'));
  return [...out, ...nearOnly(near)];
}
