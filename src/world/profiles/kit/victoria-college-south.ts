import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { archTable } from './stonework.ts';
import { E, GUT, H2, H3, PAV, PORCH, SKIN, TABLE, TOWER, VB, VC, VE, VP, VR, VS, W } from './victoria-college-plan.ts';
import {
  arched, archHoles, bar, box, carved, drum, first, gableFront, gableRoof, ground, gutter, hull, LEDGE, masonry, pane, PALE, PINK, pipe, post, quoins, range, RED, roll, sash, shaftOn, slits, SMOOTH, STRING, string, storeys, voussoirs, wall, type Wall,
} from './victoria-college-walls.ts';


function pavilion(): RoofPart[] {
  const out: RoofPart[] = [], M = wall([PAV.u0, VS], [PAV.u1, VS]), CW = wall([W, PAV.back], [PAV.u0, VS]), CE = wall([PAV.u1, VS], [PAV.e, PAV.back]);
  out.push(...ground(M, [[-16.9, -15.65], [-14.75, -13.45]].map(([a, b]) => [M.s(a!), M.s(b!)] as const)), ...first(M, [[-17.05, -15.95], [-14.55, -13.45]].map(([a, b]) => [M.s(a!), M.s(b!)] as const)));
  for (const C of [CW, CE]) { const m = C.L / 2; out.push(...ground(C, [[m - 0.6, m + 0.6]]), ...first(C, [[m - 0.6, m + 0.6]]), ...storeys(C, 0, C.L, { upper: false, ends: [0.05, 0.05] })); }
  out.push(...storeys(M, 0, M.L, { upper: false, ends: [0.05, 0.05] }));
  const [a, b] = [W + SKIN, PAV.e - SKIN], v = VS - SKIN;
  for (const [x, p] of [[a, PAV.u0 + 0.1], [b, PAV.u1 - 0.1]] as const) {
    out.push(hull(PALE, ...[H3, 15.9].flatMap((h) => [[x, v, h], [p, v, h], [x, PAV.back - 0.1, h]] as const)), hull(RED, ...[H3 - 0.42, H3].flatMap((h) => [[x, v + 0.12, h], [p, v + 0.12, h], [x, PAV.back - 0.1, h]] as const)));
    const k = x < p ? 1 : -1; for (const i of range(4)) out.push(box(Math.min(x - k * 0.2, x + k * 0.38), PAV.back - 0.2, Math.max(x - k * 0.2, x + k * 0.38), PAV.back + 0.55 * (i + 1) - 0.05, 10.72 + i * 0.32, 11.04 + i * 0.32, i % 2 ? RED : SMOOTH));
    out.push(drum([x + k * 0.1, PAV.back + 0.3], 0.13, H2 + 0.35, 0.13, 10.5, PINK, 10), ...nearOnly([drum([x + k * 0.1, PAV.back + 0.3], 0.24, H2 + 0.1, 0.16, H2 + 0.38, STRING, 10), drum([x + k * 0.1, PAV.back + 0.3], 0.14, 10.42, 0.27, 10.74, SMOOTH, 10)]));
  }
  const U = wall([W, VS], [PAV.e, VS]), SE = wall([PAV.e, VS], [PAV.e, VR]), SW = wall([W, PAV.back - 0.4], [W, VS]), c = U.s(-15.2);
  out.push(...masonry(SE, 0.012, SE.L, H3, 15.9, LEDGE), ...masonry(SW, 0, SW.L - 0.012, H3, 15.9, LEDGE), string(SE.F, 0, SE.L, H3), string(SW.F, 0, SW.L, H3), string(U.F, -0.05, U.L + 0.05, H3));
  const F = U.F, at = [U.s(-16.93), U.s(-15.03), U.s(-13.13)], r = 0.66, sill = 13.95, spring = 16.12;
  at.forEach((s, i) => {
    U.holes.push(...archHoles(s, r + 0.3, spring, spring, r + 0.3, 4)); const lo = i ? s - 0.95 : -9, hi = i < 2 ? s + 0.95 : 99;
    out.push(...arched(F, s, r * 2, sill, spring, { k: 10 }), ...voussoirs(F, s, r, spring, 0.88, 11, { clip: [lo, hi] }), ...nearOnly([...roll(F, s, r - 0.02, spring, 0.12, SKIN + 0.07, STRING, 10), bar(F, s - r, s + r, spring - 0.12, spring + 0.06, SKIN + 0.02, SMOOTH), bar(F, s - r + 0.05, s + r - 0.05, 14.98, 15.06, 0.15, '#bfaea1')]));
  });
  U.holes.push({ s0: at[0]! - r, s1: at[2]! + r, h0: sill, h1: spring + 0.02 });
  out.push(...post(F, at[0]! + r, at[1]! - r, sill, spring, true), ...post(F, at[1]! + r, at[2]! - r, sill, spring, true), ...quoins(F, at[0]! - r, -1, sill, spring, { long: 0.44 }), ...quoins(F, at[2]! + r, 1, sill, spring, { long: 0.44 }));
  out.push(string(F, 0.4, U.L - 0.4, sill - 0.1, { tall: 0.22 }), string(F, 0.4, at[0]! - r - 0.2, spring + 0.08), string(F, at[2]! + r + 0.2, U.L - 0.4, spring + 0.08));
  out.push(...slits(U, [-15.98, -15.2, -14.42].map(U.s), 0.4, 18.4, 19.65), ...gableFront(U, { s: c, half: 5.0, foot: 16.66, apex: 21.66, from: H3 }));
  out.push(...gableRoof(F, { s: c, half: 5.02, foot: 16.0, apex: 21.0 }, { reach: 7, cheek: PALE }));
  for (const u of [W - 0.05, PAV.e + 0.05]) out.push(...shaftOn([u, VS + 0.05], 0.52, { foot: 12.85, cone: 18, tip: 20.7, rings: [16.2], red: [[14.75, 15.3], [16.9, 17.5]] }));
  return out;
}

function between(): RoofPart[] {
  const out: RoofPart[] = [], R = wall([PAV.e, VR], [-5.0, VR]), s = R.s, F = R.F;
  out.push(...ground(R, [[s(-8.55), s(-7)]]), ...first(R, [[s(-9.11), s(-7.74)], [s(-7.5), s(-6.17)]], { shafts: true }));
  const m = s(-7.79); R.holes.push({ s0: m - 1.45, s1: m + 1.45, h0: 13.83, h1: 15.2 }, ...archHoles(m, 0.85, 15.2, 15.2, 0.85, 3));
  out.push(...arched(F, m, 1.14, 13.83, 15.2, { k: 8 }), ...voussoirs(F, m, 0.57, 15.2, 0.78, 9), ...[-1, 1].flatMap((k) => { const [p, q] = [m + k * 0.82, m + k * 1.42]; return [...sash(F, Math.min(p, q), Math.max(p, q), 13.83, 15.2), ...post(F, Math.min(m + k * 0.57, p), Math.max(m + k * 0.57, p), 13.83, 15.2)]; }));
  out.push(...quoins(F, m - 1.42, -1, 13.83, 15.2, { long: 0.4 }), ...quoins(F, m + 1.42, 1, 13.83, 15.2, { long: 0.4 }), bar(F, m - 1.7, m - 0.6, 15.2, 15.5, SKIN + 0.03, SMOOTH, 0), bar(F, m + 0.6, m + 1.7, 15.2, 15.5, SKIN + 0.03, SMOOTH, 0), string(F, 0, R.L, 13.74, { tall: 0.2 }));
  out.push(...storeys(R, 0, R.L, { ends: [0, 0], top: 15.7 }));
  const G = wall([-20, VR], [-5.2, VR]), g = { s: G.s(-12.67), half: 7.42, foot: 15.7, apex: 23.12 };
  out.push(...slits(G, [-12.98, -12.36].map(G.s), 0.38, 20.35, 21.3), ...gableFront(G, { ...g, from: 15.7, finial: 'block', teeth: true, kneel: false, coping: '#50443e' }));
  out.push(...shaftOn([-5.05, VR + 0.08], 0.46, { foot: 11.2, cone: 17.75, tip: 20.64, rings: [14.1, 16], red: [[13, 13.6], [16.5, 17.1]] }), ...pipe(F, 0.35, 0, GUT + 0.4));
  out.push(bar(F, R.L - 0.75, R.L, H2, 11.4, SKIN + 0.1, RED, 0));
  return out;
}
function centre(): RoofPart[] {
  const out: RoofPart[] = [], B = wall([-5, VB], [TOWER.w, VB]), C = wall([-3.6, VC], [2.6, VC]), F = C.F, c = C.s(-0.5);
  out.push(...storeys(B, 0, B.L, { base: false, red: false }), ...gutter(B.F, 0, B.s(-3.7)), ...gutter(B.F, B.s(2.7), B.L), ...pipe(B.F, B.s(3.0), H2, GUT + 0.4, '#7d9a8c'));
  const low = [[-2.78, -1.7], [-1.04, 0.04], [0.7, 1.78]].map(([a, b]) => [C.s(a!), C.s(b!)] as const);
  out.push(...first(C, low, { h0: 9.5, h1: 11.08, lintel: 11.8, quoin: false }), string(F, 0.4, C.L - 0.4, 9.42), string(F, 0.4, C.L - 0.4, 11.9, { tall: 0.16 }), ...carved(F, C.s(-2.9), c - 0.03, 12.05, 13.1, SKIN + 0.02), ...carved(F, c + 0.03, C.s(1.9), 12.05, 13.1, SKIN + 0.02), string(F, 0.4, C.L - 0.4, 13.28, { tall: 0.26, out: SKIN + 0.17 }));
  const [s0, s1] = [c - 1.38, c + 1.38], spring = 16.35;
  C.holes.push({ s0, s1, h0: 13.42, h1: spring }, ...archHoles(c, 1.8, spring, spring, 1.8, 5));
  out.push(...sash(F, s0, c - 0.28, 13.42, 15.98), ...sash(F, c + 0.28, s1, 13.42, 15.98), ...post(F, c - 0.28, c + 0.28, 13.42, 15.98, true), bar(F, s0, s1, 15.98, spring, SKIN + 0.02, SMOOTH));
  out.push(...arched(F, c, 2.72, spring, spring, { cuts: [-0.42, 0.42], k: 12, rise: 1.36 }), ...voussoirs(F, c, 1.36, spring, 0.95, 17), ...nearOnly(roll(F, c, 1.34, spring, 0.12, SKIN + 0.08, STRING, 14)), ...quoins(F, s0, -1, 13.42, spring), ...quoins(F, s1, 1, 13.42, spring), string(F, 0.5, s0 - 0.25, spring + 0.02), string(F, s1 + 0.25, C.L - 0.5, spring + 0.02));
  out.push(...masonry(C, 0.012, C.L - 0.012, 7.5, 18.16, LEDGE), string(F, 0, C.L, H2), ...gableFront(C, { s: c, half: 3.1, foot: 18.16, apex: 21.26, from: 18.16, finial: 'block', coping: '#4b4f55', teeth: false, kneel: false }), ...gableRoof(F, { s: c, half: 3.12, foot: 18.1, apex: 21.3 }, { reach: 6 }));
  out.push(bar(F, 0.02, C.L - 0.02, 7.5, 18.16, 0, PALE, -0.6));
  for (const k of [-1, 1]) { const p = [-0.5 + k * 2.86, VC + 0.02] as const; out.push(drum(p, 0.27, 9.5, 0.27, 17.75, RED, 12), drum(p, 0.29, 17.75, 0.42, 18.2, '#4b5a52', 12), ...nearOnly([drum(p, 0.4, 9.2, 0.29, 9.55, STRING, 12), ...[11.9, 13.3, 16.36].map((h) => drum(p, 0.33, h - 0.07, 0.33, h + 0.07, STRING, 12))])); }
  return out;
}

export function great(Q: Wall, c: number, r: number, spring: number, x: number, o: { deep: number; sill?: number; through?: boolean }): RoofPart[] {
  const F = Q.F, out: RoofPart[] = [], sill = o.sill ?? 13.78, d = 0.2;
  Q.holes.push(...archHoles(c, r + o.deep * 0.45, spring, spring, r + o.deep * 0.45, 6), { s0: c - r, s1: c + r, h0: sill, h1: spring });
  out.push(...arched(F, c, r * 2, sill, spring, { cuts: [-x, x], k: 16 }), ...voussoirs(F, c, r, spring, o.deep, 21), ...nearOnly([...roll(F, c, r - 0.03, spring, 0.14, SKIN + 0.09, STRING, 18), ...roll(F, c, r + o.deep - 0.02, spring, 0.12, SKIN + 0.11, STRING, 22, SKIN)]));
  for (const k of [-1, 1]) {
    const top = spring + Math.sqrt(r * r - x * x) + 0.02; out.push(bar(F, c + k * x - d, c + k * x + d, sill, top, SKIN - 0.02, SMOOTH));
    out.push(...nearOnly([F.solid([[c + k * x - 0.1, (o.through ? H2 : sill) + 0.1], [c + k * x + 0.1, (o.through ? H2 : sill) + 0.1], [c + k * x + 0.1, top - 0.1], [c + k * x - 0.1, top - 0.1]], 0, SKIN + 0.12, SMOOTH)]));
    out.push(...quoins(F, c + k * r, k as 1 | -1, sill, spring));
  }
  out.push(bar(F, c - x, c + x, 16.05, 16.28, SKIN - 0.03, SMOOTH), ...nearOnly([...[-1, 0, 1].map((k) => bar(F, c + k * (r + x) / 2 - (r - x) / 2 + 0.1, c + k * (r + x) / 2 + (r - x) / 2 - 0.1, 14.88, 14.96, 0.15, '#bfaea1'))]), string(F, c - r - 0.3, c + r + 0.3, sill - 0.1, { tall: 0.22, out: SKIN + 0.15 }));
  return out;
}
function southEast(): RoofPart[] {
  const Q = wall([TOWER.e, VE], [E, VE]), F = Q.F, out: RoofPart[] = [], s = Q.s, c = s(16.6);
  out.push(...ground(Q, [[s(13.69), s(14.97)], [s(15.64), s(17.04)], [s(17.72), s(18.99)]]), ...first(Q, [[c - 2.65, c - 1.22], [c - 0.72, c + 0.72], [c + 1.22, c + 2.65]], { lintel: 12.25 }));
  out.push(...great(Q, c, 2.65, 14.62, 0.97, { deep: 1.25, through: true }));
  for (const [a, b] of [[-2.6, -1.22], [-0.72, 0.72], [1.22, 2.6]] as const) out.push(...carved(F, c + a, c + b, 12.55, 13.55, SKIN + 0.03));
  out.push(...storeys(Q, 0, Q.L, { top: 17.05, ends: [0, 0.03] }), ...slits(Q, [16.22, 16.64, 17.06, 17.48].map(s), 0.24, 19.2, 20.5));
  const g = { s: s(16.85), half: 4.95, foot: 17.05, apex: 21.95 };
  out.push(...gableFront(Q, { ...g, from: 17.05 }), ...gableRoof(F, { ...g, foot: 16.5, apex: 21.4, half: 4.95 }, { reach: 7, cheek: PALE }));
  out.push(...shaftOn([E + 0.02, VE + 0.02], 0.48, { foot: 11.6, cone: 17.65, tip: 21.1, rings: [13.85, 16.1], red: [[14.6, 15.2], [16.6, 17.15]] }));
  return out;
}

export const south = (): RoofPart[] => [...pavilion(), ...between(), ...centre(), ...southEast()];
void [pane, archTable, TABLE, VP, PORCH];
