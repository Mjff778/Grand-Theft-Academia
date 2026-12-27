import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, disc, GLASS, houseKit, letters, nearOnly, painted, range, ringStones, roundWindow, stroke, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { NO_TS, STATION } from './kit/cecil-mansards-plan.ts';
import { arch } from './kit/holy-trinity-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';
import { squareWindow } from './kit/stonework.ts';

const TAN = '#8c7060', SEAM = '#806859', RED = '#6f4238', PALE = '#a3a29c', CAP = '#8e9391', DARK = '#33373a', STEEL = '#7c868c', FLAT = '#4b4d50', GRIT = '#7d7a74', LOUVRE = '#3b3f41';
const K = houseKit(NO_TS, { brick: TAN, mortar: SEAM, frame: DARK, sill: false }), { slab, hull, on } = K, { hall: H, west: W0, out: O, bay: B0, east: E0, plant: P, wall: L } = STATION, up = (S: Side): Side => K.lift(S, 0.045);
const N = up(K.front(-180, -120, H.b1)), W = up(K.west(W0.a0, W0.b0, W0.b1)), O1 = up(K.west(O.a, O.b0, O.b1)), Q = up(K.west(B0.a0, B0.b0, O.b0)), E = up(K.east(E0.a1, L.b, E0.b1)), T = up(K.back(E0.a0, E0.a1, E0.b0)), lane = up(K.back(L.a0, E0.a1, L.b));

const line = (S: Side, p: number, q: number, y: number, h = 0.1): RoofPart => on(S, p, q, y, y + h, 0.035, RED);
const belt = (S: Side, p: number, q: number, y = 3.42): RoofPart[] => [line(S, p, q, y), line(S, p, q, y + 0.27)];
const great = (S: Side, at: number, wide: number, y0 = 3.8, top = 9.5): RoofPart[] => {
  const F = S.F, s = S.s(at), r = wide / 2, spring = top - r;
  return [
    ...roundWindow(F, s, y0, wide, top - y0, DARK, GLASS, { out: 0.05, bar: 0.08, k: 10, rail: false }), ...ringStones(F, s, wide + 0.02, spring, RED, { deep: 0.17, out: 0.05, k: 10, t0: 0 }), ...[-1, 1].map((k) => bar(F, Math.min(s + k * r, s + k * (r + 0.17)), Math.max(s + k * r, s + k * (r + 0.17)), y0, spring, 0.05, RED)),
    ...nearOnly([...[-0.5, 0, 0.5].map((k) => bar(F, s + k * r - 0.03, s + k * r + 0.03, y0, spring, 0.12, DARK)), ...range(5).map((i) => bar(F, s - r + 0.05, s + r - 0.05, y0 + ((i + 1) * (spring - y0)) / 5 - 0.03, y0 + ((i + 1) * (spring - y0)) / 5 + 0.03, 0.12, DARK)), bar(F, s - r + 0.08, s + r - 0.08, spring - 0.72, spring - 0.06, 0.11, '#6c5a4e'), ...ringStones(F, s, r, spring, DARK, { deep: 0.06, out: 0.12, k: 8, t0: 0.05 }), ...[0.25, 0.5, 0.75].map((t) => F.solid(stroke([s + r * 0.5 * Math.cos(t * Math.PI), spring + r * 0.5 * Math.sin(t * Math.PI), s + r * 0.94 * Math.cos(t * Math.PI), spring + r * 0.94 * Math.sin(t * Math.PI), 0.05, 0.05]), 0.05, 0.12, DARK)),
      F.solid([[s - 0.13, top + 0.2], [s + 0.13, top + 0.2], [s + 0.2, top + 0.62], [s - 0.2, top + 0.62]], 0, 0.09, PALE)]),
  ];
};
const tall = (S: Side, at: number, wide = 1.46): RoofPart[] => { const s = S.s(at); return ([[3.86, 2.66], [6.95, 2.6]] as const).map(([y, h]) => squareWindow(S.F, s, y, wide, h, 2, 3, DARK, GLASS, { out: 0.05, bar: 0.07 })); };
const blind = (S: Side, at: number, wide = 1.66, lit = true, spring = 2.17): RoofPart[] => {
  const F = S.F, s = S.s(at), r = wide / 2;
  return [
    ...(lit ? [{ ...F.solid(arch(s, spring, wide - 0.04, spring + 0.001, 8), -0.05, 0.03, DARK), glass: GLASS, bands: [{ from: F.at3(s, 0.03, spring + 0.05), to: F.at3(s, 0.03, spring + r - 0.02), width: wide - 0.16 }] } satisfies RoofPart] : []), ...ringStones(F, s, wide, spring, RED, { deep: 0.13, out: 0.04, k: 8, t0: 0 }), ...[-1, 1].map((k) => bar(F, Math.min(s + k * r, s + k * (r + 0.13)), Math.max(s + k * r, s + k * (r + 0.13)), 0.02, spring, 0.04, RED)),
    ...nearOnly([F.solid([[s - 0.12, spring + r + 0.08], [s + 0.12, spring + r + 0.08], [s + 0.2, spring + r + 0.42], [s - 0.2, spring + r + 0.42]], 0, 0.09, PALE), ...(lit ? [bar(F, s - 0.025, s + 0.025, spring, spring + r - 0.04, 0.07, DARK)] : [])]),
  ];
};
const panel = (S: Side, p: number, q: number): RoofPart[] => nearOnly([2.84, 1.4, 0.76].map((y) => line(S, p, q, y, 0.08)));
const portal = (S: Side, at: number, half: number, door: number, leaves: number, base = 0): RoofPart[] => {
  const F = S.F, s = S.s(at), foot = half + 0.42, top = 3.4;
  return [
    bar(F, s - half, s + half, base, top, 0.13, PALE), bar(F, s - foot, s + foot, base, 0.82, 0.18, PALE), bar(F, s - door, s + door, base, 2.76, 0.19, '#5e666b'), bar(F, s - door + 0.05, s + door - 0.05, base + 0.02, 2.71, 0.205, STEEL),
    ...nearOnly([...range(leaves - 1).map((i) => { const u = s - door + ((i + 1) * 2 * door) / leaves; return bar(F, u - 0.012, u + 0.012, base, 2.2, 0.215, '#4c5358'); }), bar(F, s - door, s + door, 2.2, 2.25, 0.215, '#5e666b'), ...[1.25, 1.75, 2.25, 2.8].flatMap((y) => [-1, 1].map((k) => bar(F, Math.min(s + k * door, s + k * half), Math.max(s + k * door, s + k * half), y, y + 0.02, 0.135, '#84837d'))), bar(F, s + (leaves > 1 ? 0.12 : door - 0.2), s + (leaves > 1 ? 0.17 : door - 0.15), 0.95, 1.15, 0.27, '#b7bbbd')]),
  ];
};
const eye = (S: Side, at: number, y: number, r = 0.46): RoofPart[] => { const F = S.F, s = S.s(at); return [F.solid(disc(s, y, r + 0.12, 10), -0.05, 0.03, RED), F.solid(disc(s, y, r, 10), 0, 0.05, GLASS), ...nearOnly([bar(F, s - r, s + r, y - 0.025, y + 0.025, 0.08, DARK), bar(F, s - 0.025, s + 0.025, y - r, y + r, 0.08, DARK), ...[[0, 1], [0, -1], [1, 0], [-1, 0]].map(([u, v]) => bar(F, s + u! * (r + 0.14) - 0.09, s + u! * (r + 0.14) + 0.09, y + v! * (r + 0.14) - 0.09, y + v! * (r + 0.14) + 0.09, 0.07, PALE))])]; };
const louvre = (S: Side, at: number, wide: number, y0: number, spring: number): RoofPart[] => { const F = S.F, s = S.s(at), r = wide / 2, n = Math.round((spring + r - y0) / 0.24); return [F.solid(arch(s, y0, wide, spring, 8), -0.05, 0.02, LOUVRE), ...ringStones(F, s, wide, spring, RED, { deep: 0.15, out: 0.05, k: 8, t0: 0 }), ...[-1, 1].map((k) => bar(F, Math.min(s + k * r, s + k * (r + 0.15)), Math.max(s + k * r, s + k * (r + 0.15)), y0, spring, 0.05, RED)), ...nearOnly(range(n - 1).map((i) => { const y = y0 + 0.24 * (i + 1), h = y > spring ? Math.sqrt(Math.max(0, r * r - (y - spring) ** 2)) : r; return bar(F, s - h, s + h, y - 0.02, y + 0.02, 0.06, '#666c6e'); }))]; };
const arched = (S: Side, at: number, wide: number): RoofPart[] => { const F = S.F, s = S.s(at), y0 = 6.75, spring = 8.2, rise = 0.75; const q: Pt[] = [[s - wide / 2, y0], [s + wide / 2, y0], ...range(9).map((i): Pt => { const t = (i * Math.PI) / 8; return [s + (wide / 2) * Math.cos(t), spring + rise * Math.sin(t)]; })]; return [{ ...F.solid(q, -0.05, 0.05, DARK), glass: GLASS, bands: [{ from: F.at3(s, 0.05, y0 + 0.07), to: F.at3(s, 0.05, spring + rise - 0.06), width: wide - 0.16 }] }, ...ringStones(F, s, wide, spring, RED, { deep: 0.14, out: 0.04, k: 8, rise, t0: 0 }), ...nearOnly([bar(F, s - 0.03, s + 0.03, y0, spring + rise - 0.05, 0.1, DARK), bar(F, s - wide / 2, s + wide / 2, 7.95, 8.01, 0.1, DARK)])]; };

const front = (): RoofPart[] => {
  const G = [[-166.4, 2.75], [-144.15, 2.85], [-134.2, 2.6]] as const, red = (p: number, q: number, y0: number, y1: number): RoofPart => on(N, p, q, y0, y1, 0.02, RED);
  return [
    ...G.flatMap(([a, w]) => great(N, a, w)), ...[-161.8, -158.55, -155.3, -152.0, -148.7, -139.6, -128.9].flatMap((a) => tall(N, a)), ...[-161.7, -155.15, -148.75, -139.55, -128.95].flatMap((a) => blind(N, a)), ...panel(N, -160.2, -156.7), ...panel(N, -153.6, -150.2), ...panel(N, -138.0, -130.3),
    red(-169.5, -163.3, 0.02, 3.4), red(-147.1, -141.2, 0.02, 3.4), ...[[-169.5, -168.75], [-163.9, -163.35], [-147.1, -146.55], [-141.7, -141.2]].map(([p, q]) => red(p!, q!, 3.85, 8.2)), ...portal(N, -166.4, 1.12, 0.52, 1), ...portal(N, -144.15, 1.12, 0.52, 1), ...belt(N, W0.a0, E0.a1), line(N, W0.a0, -163.3, 2.05), ...[[-163.3, -162.7], [-160.75, -156.1], [-154.2, -149.7], [-147.8, -147.1], [-141.2, -140.5], [-138.6, -129.9], [-128, E0.a1]].map(([p, q]) => line(N, p!, q!, 2.05)),
    ...belt(N, -163.3, -147.1, 6.62), on(N, -169.55, -168.9, 9.64, 10.56, 0.07, PALE), on(N, -164.15, -146.6, 9.64, 10.56, 0.07, PALE), on(N, -141.7, H.a1, 9.64, 10.56, 0.07, PALE), ...eye(N, -166.55, 12.1), ...eye(N, -144.2, 12.1), ...belt(N, -162.5, -147.5, 11.85), ...nearOnly([on(N, -140.9, -138.4, 12.35, 12.82, 0.02, RED), on(N, -140.8, -138.5, 12.42, 12.75, 0.03, TAN)]),
    ...roundWindow(N.F, N.s(-139.65), 10.55, 1.4, 1.5, DARK, GLASS, { out: 0.05, bar: 0.07 }), ...arched(N, -172.75, 1.86), ...arched(N, -170.72, 1.86), ...[W0.a0 + 0.06, -171.74, -169.68].map((a) => on(N, a - 0.06, a + 0.06, 0.02, 6.5, 0.035, RED)), line(N, W0.a0, H.a0, 6.5), ...eye(N, -171.75, 9.45, 0.2).slice(0, 2),
    ...nearOnly([on(N, -168.95, -167.8, 1.55, 1.82, 0.05, '#b9bcbb'), ...[-161.7, -155.15, -148.75].map((a) => on(N, a - 0.15, a + 0.15, 1.5, 2.1, 0.05, '#c6c4bf')), ...[-161.7, -155.15, -148.75].map((a) => on(N, a - 0.1, a + 0.1, 1.86, 2.04, 0.06, '#a8453a'))]), ...[-166.4, -144.1].map((a) => K.paving(a - 1, H.b1, a + 1, -26.2, '#97938a', 0.11)),
  ];
};
const west = (): RoofPart[] => {
  const y = W0.top, bay = up(K.west(B0.a1, B0.b0, O.b0)), in0 = up(K.back(O.a, H.a0, O.b0));
  return [
    ...[-35.2, -32.85, -30.7, -28.55].flatMap((b) => arched(W, b, 1.88)), ...[-36.3, -34.02, -31.77, -29.62, W0.b1 - 0.06].flatMap((b) => [on(W, b - 0.06, b + 0.06, Math.abs(b + 33.2) < 2.2 ? 3.8 : 0.02, 6.5, 0.035, RED)]), line(W, W0.b0, W0.b1, 6.5), ...belt(W, W0.b0, W0.b1), line(W, W0.b0, -35.7, 2.05), line(W, -30.7, W0.b1, 2.05), ...portal(W, -33.2, 2.05, 1.62, 3), ...eye(O1, -41.2, 9.2), ...belt(O1, O.b0, O.b1), line(O1, O.b0, O.b1, 2.05), on(O1, -41.36, -41.24, 3.8, 6.7, 0.035, RED),
    ...arched(Q, -46.75, 1.86), ...arched(Q, -44.82, 1.66), line(Q, B0.b0, O.b0, 6.5), line(Q, B0.b0, O.b0, 5.56, 0.14), ...arched(up(K.back(B0.a0, H.a0, B0.b0)), -172.9, 1.8), ...arched(up(K.back(B0.a0, H.a0, B0.b0)), -170.9, 1.8), ...nearOnly([-32.6].map((b) => slab(-184.5, b - 1.2, W0.a0, b, 0, 0.11, '#97938a'))),
    K.block4(B0.a0, B0.b0, -172.5, B0.pier, 0, B0.clear + 0.05, TAN, 'brick', SEAM), ...belt(up(K.west(B0.a0, B0.b0, B0.pier)), B0.b0, B0.pier), line(up(K.west(B0.a0, B0.b0, B0.pier)), B0.b0, B0.pier, 2.05), slab(B0.a0, B0.b0, B0.a1, O.b0, B0.clear - 0.1, B0.clear + 0.02, '#8c93a6'), ...louvre(bay, -45.4, 1.5, 0.05, 2.1), ...belt(bay, B0.b0, O.b0), ...belt(in0, B0.a0, B0.a1),
    ...nearOnly([on(up(K.west(B0.a0, B0.b0, B0.pier)), -49.2, -48.3, 1.5, 2.1, 0.04, '#b7b5af'), on(up(K.west(B0.a0, B0.b0, B0.pier)), -49.2, -48.3, 1.1, 1.4, 0.04, '#9da3a6')]), ...deck(K, W0.a0, W0.b0, H.a0, W0.b1, y, GRIT, CAP, 0.12), ...deck(K, O.a, O.b0, H.a0, O.b1, y, GRIT, CAP, 0.12), ...deck(K, B0.a0, B0.b0, H.a0, O.b0, y, GRIT, CAP, 0.12), on(N, W0.a0 - 0.05, H.a0, y - 0.1, y + 0.12, 0.05, CAP),
    ...nearOnly(range(19).map((i) => { const b = L.b + 0.5 + i * 0.5; return slab(L.a0 - 0.05, b, L.a0 + 0.02, b + 0.08, 0.05, 3.95, '#5c6264'); })), slab(L.a0 - 0.03, L.b + 0.25, L.a0 + 0.38, B0.b0, 0, 3.94, '#6d7375'),
  ];
};
const east = (): RoofPart[] => {
  const R = up(K.east(E0.a1, L.b, E0.b0));
  return [
    ...portal(E, -39.0, 2.6, 1.75, 2), ...[-37.0, -40.95].flatMap((b) => tall(E, b, 2.05)), ...great(E, -49.65, 2.8), ...louvre(E, -49.4, 2.0, 0.05, 1.75), ...blind(E, -57.4, 2.1, false, 1.75), ...blind(E, -30.6), ...tall(E, -30.6), ...belt(E, E0.b0, E0.b1), line(E, L.b, -58.6, 1.7), line(E, -56.2, -50.6, 1.7), line(E, -48.2, -42.1, 1.7), line(E, -35.9, -31.6, 2.05), line(E, -29.6, E0.b1, 2.05), ...panel(E, -48, -42.2), ...panel(E, -56, -50.8), ...panel(E, -35.8, -31.8),
    on(R, L.b, E0.b0, 3.86, 4.14, 0.04, RED), K.course([[H.a1, E0.b1], [E0.a1, E0.b1], [E0.a1, E0.b0], [E0.a0, E0.b0], [E0.a0, H.b0]], 9.62, E0.top + 0.1, 0.07, PALE, 'panel', '#8b8a84'), ...louvre(T, -134.1, 2.5, 6.1, 8.25), line(T, E0.a0, -135.5, 8.0), line(T, -132.7, E0.a1, 8.0),
    ...nearOnly([on(E, -35.7, -35.5, 2.7, 3.0, 0.2, '#4a4d4f'), on(E, -42.4, -42.2, 2.7, 3.0, 0.2, '#4a4d4f')]),
  ];
};
const roofs = (): RoofPart[] => {
  const y = H.top, vent = (a: number, b: number, v: number, r = 0.28): RoofPart[] => nearOnly([K.prism(range(6).map((i): AB => [a + r * Math.cos(i * 1.047), b + r * Math.sin(i * 1.047)]), v, v + 0.7, '#c2c4c3')]), fr = { a0: -138.9, a1: -135.2, b0: -51.0, b1: -47.6 }, z = E0.top, post = (a: number, b: number): RoofPart => slab(a - 0.09, b - 0.09, a + 0.09, b + 0.09, z, z + 3.3, '#a5a8a7');
  return [
    ...deck(K, H.a0, H.b0, H.a1, H.b1, y, FLAT, CAP, 0.16), ...deck(K, H.a1, H.b0, E0.a1, E0.b1, z, GRIT, PALE, 0.12), ...deck(K, E0.a0, E0.b0, E0.a1, H.b0, z, GRIT, PALE, 0.12), ...deck(K, H.a0, P.b, E0.a0, H.b0, P.top, '#3d3f41', '#6b6d6e', 0.1), ...deck(K, E0.a0, L.b, E0.a1, E0.b0, L.top, '#5a5552', '#4a3d38', 0.1),
    ...[-165, -159, -153, -147, -141].flatMap((a, i) => [...vent(a, H.b0 + 1.1, y, 0.36), slab(a - 0.4, -34.5 + (i % 2) * 2.6, a + 0.4, -33.7 + (i % 2) * 2.6, y, y + 0.35, i % 2 ? '#b3b8bd' : '#7a6b55')]), ...vent(-172.4, -44.6, W0.top), ...vent(-171.4, -40.6, W0.top), ...vent(-131, -31.5, z), ...vent(-131.6, -38.2, z), ...K.fence([[-138.0, -28.0, z], [-134.0, -28.0, z]], 1.05, '#7c868c', { pitch: 1.3 }),
    ...[[fr.a0, fr.b0], [fr.a1, fr.b0], [fr.a0, fr.b1], [fr.a1, fr.b1]].map(([a, b]) => post(a!, b!)), ...[fr.b0, fr.b1].map((b) => slab(fr.a0, b - 0.08, fr.a1, b + 0.08, z + 3.15, z + 3.32, '#a5a8a7')), ...[fr.a0, fr.a1].map((a) => slab(a - 0.08, fr.b0, a + 0.08, fr.b1, z + 3.15, z + 3.32, '#a5a8a7')), ...nearOnly([fr.b0, fr.b1].flatMap((b) => [hull('#a5a8a7', [fr.a0, b, z], [fr.a0 + 0.14, b, z], [fr.a1, b, z + 3.2], [fr.a1 - 0.14, b, z + 3.2], [fr.a0, b + 0.06, z], [fr.a1, b + 0.06, z + 3.2])])), slab(-138.2, -50.3, -136.0, -48.4, z, z + 1.7, '#8d908f'),
    ...range(4).flatMap((i) => { const a = -166.5 + i * 6.6; return [slab(a, -48.9, a + 4.6, -47.3, P.top, P.top + 1.3, '#8b9092'), ...nearOnly(range(4).map((j) => slab(a + 0.2 + j * 1.1, -46.8, a + 0.9 + j * 1.1, -44.6, P.top, P.top + 1.0, '#55595b')))]; }),
    ...[-164.2, -156, -147.8].flatMap((a) => { const S = up(K.back(H.a0, H.a1, H.b0)), s = S.s(a); return [...ringStones(S.F, s, 5.6, 8.2, RED, { deep: 0.14, out: 0.03, k: 10, t0: 0 }), ...[-1, 1].map((k) => bar(S.F, s + k * 2.87 - 0.07, s + k * 2.87 + 0.07, P.top, 8.2, 0.03, RED))]; }),
    ...nearOnly([slab(-141.0, -56.9, -127.4, -56.8, L.top + 0.1, L.top + 0.26, '#6e4c3b'), slab(-141.0, -56.9, -127.4, -56.8, L.top + 1.0, L.top + 1.14, '#6e4c3b'), ...range(6).map((i) => slab(-140.8 + i * 2.6, -56.9, -140.68 + i * 2.6, -56.8, L.top + 0.1, L.top + 1.1, '#6e4c3b'))]),
  ];
};
const mural = (): RoofPart[] => {
  const F = lane.F, n = F.length, top = L.top, coat = ['#6b6fb0', '#4c4a86', '#8c8fa3', '#3f6fa8', '#5b8f8d', '#7f8f96', '#4e7f9c', '#8a6f8f', '#76789a', '#b06f45'], bright = ['#5fae4c', '#d07a3a', '#5aa7c9', '#c9b04a', '#b25a78', '#d3d0c6', '#c4553f', '#3f8f74'];
  let q = 4177; const rnd = (): number => { q = (q * 48271) % 2147483647; return q / 2147483647; };
  const LETTERS = [[[0.15, 0, 0.2, 1], [0.8, 0, 0.8, 1], [0.15, 0.5, 0.8, 0.55]], [[0.2, 0, 0.15, 1], [0.15, 0.95, 0.85, 0.8], [0.85, 0.8, 0.2, 0.45], [0.2, 0.45, 0.85, 0]], [[0.8, 0.95, 0.2, 0.75], [0.2, 0.75, 0.8, 0.35], [0.8, 0.35, 0.1, 0.05]], [[0.1, 0, 0.45, 1], [0.45, 1, 0.9, 0], [0.25, 0.35, 0.75, 0.35]], [[0.85, 0.9, 0.2, 0.7], [0.2, 0.7, 0.2, 0.2], [0.2, 0.2, 0.85, 0.05]], [[0.15, 1, 0.45, 0], [0.45, 0, 0.9, 1]]] as const;
  const tag = (s: number, y: number, size: number, k: number): RoofPart[] => {
    const ink = bright[k % bright.length]!, rim = k % 3 ? '#26242b' : '#d9d6cd', wide = size * 0.62, arms = range(4 + (k % 2)).flatMap((i) => { const lean = (rnd() - 0.5) * 0.25 * size, up1 = y + rnd() * 0.18 * size; return LETTERS[Math.floor(rnd() * LETTERS.length)]!.map(([u0, v0, u1, v1]): [number, number, number, number, number, number] => [s + (i + u0) * wide + lean * v0, up1 + v0 * size, s + (i + u1) * wide + lean * v1, up1 + v1 * size, size * 0.2, size * 0.24]); }).filter((p) => Math.max(p[1], p[3]) < top - 0.75 && Math.max(p[0], p[2]) < n - 0.4);
    return [...painted(F, arms.map((p) => stroke(p, 0.08)), rim, 0.022), ...painted(F, arms.map((p) => stroke(p)), ink, 0.03)];
  };
  const m = 14, w = n / m;
  return [
    K.course([[E0.a1, L.b], [L.a0, L.b]], top - 0.3, top + 0.06, 0.06, '#40322f', 'brick', '#2f2624'), ...range(m).flatMap((i) => [bar(F, w * i, w * (i + 1), 0.15, 1.9, 0.004, coat[(i * 3 + 1) % coat.length]!, -0.03), bar(F, w * i, w * (i + 1), 1.9, top - 0.62 - (i % 3) * 0.18, 0.004, coat[(i * 7 + 2) % coat.length]!, -0.03)]), bar(F, 0, n, top - 0.62, top - 0.3, 0.003, '#7a4538', -0.03),
    ...range(12).flatMap((i) => tag(0.8 + i * (n / 12.4), 0.45 + rnd() * 0.5, 1.45 + rnd() * 0.75, i)), ...painted(F, range(12).map((i): Pt[] => disc(3.2 + i * 3.3, 2.75 + rnd() * 0.4, 0.1 + rnd() * 0.16, 8)), '#dcd9d0', 0.034),
  ];
};
const park = (): RoofPart[] => {
  const F = K.front(-129.0, -127.7, -18.0).F, gym = (a: number, b: number): RoofPart[] => { const g = '#2f6b4a', bar3 = (p: P3, r: P3, t = 0.05): RoofPart => hull(g, ...[p, r].flatMap(([x, z, y]): P3[] => [[x - t, z, y], [x + t, z, y], [x, z - t, y], [x, z + t, y], [x, z, y + t]])); return [slab(a - 0.85, b - 0.55, a + 0.85, b + 0.55, 0, 0.11, '#6a4d3f'), slab(a - 0.05, b - 0.05, a + 0.05, b + 0.05, 0.1, 1.35, '#2a2c2e'), bar3([a - 0.6, b, 0.45], [a, b, 0.95]), bar3([a, b, 0.95], [a + 0.65, b, 0.55]), slab(a - 0.8, b - 0.18, a - 0.42, b + 0.18, 0.45, 0.52, '#c08a35'), slab(a + 0.45, b - 0.2, a + 0.75, b + 0.2, 0.55, 0.62, '#c08a35'), ...nearOnly([bar3([a, b - 0.3, 1.3], [a, b + 0.3, 1.3], 0.03)])]; };
  return [
    slab(-128.9, -18.45, -127.8, -17.65, 0, 0.11, '#97938a'), ...[-128.95, -127.75].map((a) => slab(a - 0.07, -18.1, a + 0.07, -17.96, a < -128 ? 0 : 0, 1.9, '#2b4f8c')), bar(F, 0.05, 1.25, 0.95, 1.9, 0.02, '#2b4f8c', -0.04), ...painted(F, [[[0.12, 1.32], [1.18, 1.32], [1.18, 1.86], [0.12, 1.86]]], '#cfccc0', 0.03), ...letters(F, 0.65, 1.62, 0.13, 'JULIUS DEUTSCH', '#2f4a7a', 0.04, 1.0), ...letters(F, 0.65, 1.42, 0.13, 'PARK', '#2f4a7a', 0.04, 1.0), ...gym(-158, -20), ...gym(-137, -20),
  ];
};
export default {
  osm: NO_TS.osm, name: 'Cecil Street Transformer Station', style: 'blank', wall: TAN, roof: FLAT, trim: PALE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [], roofParts: [...front(), ...west(), ...east(), ...roofs(), ...mural(), ...park(), ...K.joinery()],
} satisfies BuildingProfile;
