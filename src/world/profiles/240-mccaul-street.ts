import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import { turned } from './kit/baldwin-north-gables.ts';
import { GLASS, houseKit, nearOnly, range, shrub, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { lettering } from './kit/lettering.ts';
import { BAR, CLEAR, EDGES, GARDEN, HUT, LINK, NO_240, NORTH, PORCH, REAR, ROOM, SKYLIGHT, SOUTH, STAIR, TOP, WALL, WING } from './kit/mccaul-240-plan.ts';
import { slatted } from './kit/spadina-crescent-pieces.ts';

const BRICK = '#753b2f', JOINT = '#967b6b', WHITE = '#c9cbca', METAL = '#a7adaf', STONE = '#b0a897', CONCRETE = '#9a978f', BLACK = '#26292b', COPE = '#b9c2c8', BRONZE = '#4a453d', ROOF = '#a9aaa5', SOFFIT = '#b3aebe', PAVE = '#a5a39d', EARTH = '#4f3d30', BOARD = '#c3c6c4';
const K = houseKit(NO_240, { brick: BRICK, mortar: JOINT, frame: WHITE, sill: WHITE }), { slab, hull } = K;
const ROWS = [[4.5, 1.75], [7.3, 1.7], [10.0, 1.8]] as const, side = (l: AB, r: AB): Side => K.side(l, r), panes: StripWindow[] = [];
function rooms(S: Side, list: readonly (readonly [p: number, q: number, lights?: readonly number[]])[], rows: readonly (readonly [number, number])[] = ROWS, brick = true): RoofPart[] {
  return list.flatMap(([p, q, lights]) => rows.flatMap(([y, h]) => {
    const s = Math.min(S.s(p), S.s(q)), t = Math.max(S.s(p), S.s(q)), n = Math.round((t - s) / 0.24);
    panes.push({ left: S.F.at(s, 0.03), right: S.F.at(t, 0.03), y, height: h, ...(lights ? { lights } : {}) });
    return brick ? nearOnly([S.F.solid([[s - 0.05, y - 0.08], [t + 0.05, y - 0.08], [t + 0.05, y], [s - 0.05, y]], 0, 0.14, WHITE), ...range(n + 1).map((i) => { const u = s + (i * (t - s)) / n; return S.F.solid([[u - 0.012, y - 0.62], [u + 0.012, y - 0.62], [u + 0.012, y - 0.1], [u - 0.012, y - 0.1]], 0, 0.012, '#6c3325'); })]) : [];
  }));
}
function corner(L: Side, u: number, R: Side, v: number, rows: readonly (readonly [number, number])[] = ROWS): RoofPart[] {
  const l = L.F.length;
  return rows.flatMap(([y, h]) => { panes.push({ left: L.F.at(l - u, 0.05), right: L.F.at(l + 0.05, 0.05), y, height: h }, { left: R.F.at(-0.05, 0.05), right: R.F.at(v, 0.05), y, height: h }); return nearOnly([L.F.solid([[l - u, y - 0.08], [l + 0.16, y - 0.08], [l + 0.16, y], [l - u, y]], 0, 0.16, WHITE), R.F.solid([[-0.16, y - 0.08], [v, y - 0.08], [v, y], [-0.16, y]], 0, 0.16, WHITE)]); });
}
function gallery(l: AB, r: AB): RoofPart[] {
  const S = side(l, r), L = S.F.length, n = Math.max(1, Math.round(L / 3.4)), bar = (s: number, t: number, y0: number, y1: number, out: number, c: string, back = -0.02): RoofPart => S.F.solid([[s, y0], [t, y0], [t, y1], [s, y1]], back, out, c);
  for (const [y, h] of [[0.45, 2.15], [4.1, 1.75], [7.15, 1.75], [10.2, 1.5]] as const) for (const i of range(n)) panes.push({ left: S.F.at((i * L) / n + 0.06, 0.12), right: S.F.at(((i + 1) * L) / n - 0.06, 0.12), y, height: h, lights: i % 2 ? [1, 1, 0.4] : [0.4, 1, 1] });
  return [bar(0, L, 0, TOP - 0.05, 0.1, WHITE), ...[[2.75, 3.95], [5.98, 7.0], [9.02, 10.05], [11.8, TOP]].map(([y0, y1]) => bar(0, L, y0!, y1!, 0.2, BOARD)), ...nearOnly([3.15, 3.55, 6.32, 6.66, 9.36, 9.7].map((y) => bar(0, L, y - 0.008, y + 0.008, 0.208, '#a3a7a6', 0.19)))];
}
const street = (): RoofPart[] => {
  const S = side(...SOUTH), N = K.front(NORTH.a0, NORTH.a1, NORTH.b1), on = (s: number): number => SOUTH[0][0] + s, G = K.front(LINK.a0, LINK.a1, LINK.b), V = K.front(PORCH.a0, PORCH.a1, PORCH.b);
  panes.push({ left: N.F.at(N.s(192.8), 0.03), right: N.F.at(N.s(193.8), 0.03), y: 0.95, height: 1.6, lights: [1, 1.5] }); for (const [y, h] of [[3.95, 1.85], [6.65, 1.9], [9.3, 1.9]] as const) panes.push({ left: G.F.at(G.s(186.3), 0.1), right: G.F.at(G.s(189.3), 0.1), y, height: h, lights: [2, 1] });
  panes.push({ left: V.F.at(V.s(186.15), 0.05), right: V.F.at(V.s(189.0), 0.05), y: 1.6, height: 0.95, lights: [1, 1] });
  return [
    ...rooms(S, [[on(1.9), on(2.95), [1, 1]], [on(4.7), on(6.8), [3, 1]]]), ...corner(side(GARDEN[1]!, GARDEN[0]!), 1.05, S, 0.45), ...rooms(N, [[191.6, 193.75, [3, 1]], [195.8, 196.7, [1, 1]]]), ...corner(K.west(NORTH.a0, LINK.b, NORTH.b1), 1.0, N, 1.1),
    ...corner(N, 1.45, K.east(NORTH.a1, NORTH.b0, NORTH.b1), 0.95, [[0.8, 1.75]]),
    K.on(G, 186.1, 189.35, PORCH.top, LINK.top, 0.06, WHITE), ...[[5.9, 6.6], [8.6, 9.25], [11.25, LINK.top]].map(([y0, y1]) => K.on(G, 186.1, 189.35, y0!, y1!, 0.12, METAL)),
    K.course([[PORCH.a0, LINK.b], [PORCH.a0, PORCH.b], [PORCH.a1, PORCH.b], [PORCH.a1, -0.8]], 2.56, PORCH.top, 0.1, METAL), K.course([[PORCH.a0, LINK.b], [PORCH.a0, PORCH.b], [PORCH.a1, PORCH.b], [PORCH.a1, -0.8]], 0, 1.52, 0.1, STONE, 'rough-stone', '#8f8878'), slab(PORCH.a0 - 0.14, LINK.b, PORCH.a1 + 0.1, PORCH.b + 0.14, PORCH.top - 0.03, PORCH.top + 0.07, COPE),
  ];
};
const under = (): RoofPart[] => {
  const D = K.west(ROOM.a0, ROOM.b0, ROOM.b1), F = K.front(ROOM.a0, 186, ROOM.b1), post = (a: number, b: number): RoofPart[] => turned(K, a, b, [[0, 0.24], [CLEAR, 0.24]], '#cbc8bf', 10);
  for (const [p, q] of [[181.62, 182.9], [183.0, 184.3], [184.4, 185.8]]) panes.push({ left: F.F.at(F.s(p!), 0.05), right: F.F.at(F.s(q!), 0.05), y: 1.62, height: 0.98 }); for (const [p, q] of [[-13.6, -10.4], [-10.3, -7.2], [-3.9, -2.4]]) panes.push({ left: D.F.at(D.s(p!), 0.05), right: D.F.at(D.s(q!), 0.05), y: 0.3, height: 2.3, lights: q === -2.4 ? [1] : [1, 1, 1] });
  return [
    slab(ROOM.a0, ROOM.b0, 186.0, ROOM.b1, 0, CLEAR, STONE), K.course([[ROOM.a0, -4.0], [ROOM.a0, ROOM.b1], [186, ROOM.b1]], 0, ROOM.stone, 0.06, STONE, 'rough-stone', '#8f8878'), hull(SOFFIT, ...[CLEAR - 0.1, CLEAR].flatMap((y): P3[] => [[178.0, -1.86, y], [186.0, -0.38, y], [186.0, -13.8, y], [180.0, -13.8, y]])),
    ...post(178.75, -2.45), ...post(184.15, -1.3), ...post(185.15, -1.12), ...post(179.7, -8.2), ...post(180.3, -13.0), K.on(D, -7.05, -4.05, 0.04, 2.62, 0.05, WHITE), ...[[-6.95, -5.6], [-5.5, -4.15]].map(([p, q]) => K.on(D, p!, q!, 0.1, 2.3, 0.075, '#39424a')), ...nearOnly([K.on(D, -5.72, -5.68, 0.8, 1.6, 0.13, '#b9bcbd'), K.on(D, -5.42, -5.38, 0.8, 1.6, 0.13, '#b9bcbd'), K.on(F, 181.9, 183.2, 0.75, 1.35, 0.1, '#8e8a80'), K.on(F, 181.96, 183.14, 0.8, 1.3, 0.11, '#a29d91')]), slab(182.0, -5.0, 183.0, -4.0, CLEAR - 0.14, CLEAR - 0.1, '#d8d6ce'),
  ];
};
const walls = (): RoofPart[] => {
  const W0 = side(GARDEN[1]!, GARDEN[0]!), W1 = side(GARDEN[3]!, GARDEN[2]!), N = K.east(NORTH.a1, NORTH.b0, NORTH.b1), R = K.west(REAR.a0, BAR.b1, STAIR.b0), T = K.west(STAIR.a, STAIR.b0, STAIR.b1), B = K.back(NORTH.a0, NORTH.a1, NORTH.b0), wide = [3, 1] as const, two = [1, 1] as const;
  for (const [y, h] of [[0.5, 2.3], [3.4, 2.3], [6.4, 2.3], [9.4, 2.3]] as const) panes.push({ left: T.F.at(0.25, 0.1), right: T.F.at(T.F.length - 0.25, 0.1), y, height: h, lights: [1, 1, 1, 1] });
  panes.push(...[[-33.0, -28.2], [-27.6, -22.8], [-22.2, -18.0]].map(([p, q]): StripWindow => ({ left: W1.F.at(W1.s(p!), 0.05), right: W1.F.at(W1.s(q!), 0.05), y: 0.45, height: 2.05, lights: [1, 1, 1, 1] })), ...[[-62.0, -56.6], [-55.8, -50.4], [-49.6, -44.2]].map(([p, q]): StripWindow => ({ left: R.F.at(R.s(p!), 0.05), right: R.F.at(R.s(q!), 0.05), y: 0.45, height: 2.05, lights: [1, 1, 1, 1] })));
  return [
    ...rooms(W0, [[-12.4, -11.4, two], [-8.9, -7.0, wide]]), ...rooms(W1, [[-32.6, -30.7, wide], [-28.3, -27.3, two], [-24.6, -22.7, wide], [-20.4, -19.4, two]]), ...rooms(R, [[-61.6, -60.6, two], [-57.4, -56.4, two], [-52.6, -51.0, wide], [-48.3, -47.3, two], [-43.8, -42.2, wide]]),
    K.on(T, STAIR.b0 + 0.05, STAIR.b1 - 0.05, 0, TOP - 0.2, 0.06, WHITE), ...rooms(N, [[-6.6, -4.4, wide], [-13.4, -12.3, two], [-19.6, -17.4, wide], [-26.6, -24.4, wide], [-32.4, -30.2, wide], [-39.8, -38.2, wide], [-42.0, -41.1, two]]), K.on(N, -44.3, -43.0, 9.6, 11.7, 0.08, '#8f979b'), ...nearOnly(range(10).map((i) => K.on(N, -44.25, -43.05, 9.68 + i * 0.2, 9.74 + i * 0.2, 0.11, '#6c7478'))), ...rooms(B, [[192.6, 193.6, two], [195.4, 196.4, two]]),
    ...[-36.3, -36.75, -37.2].flatMap((b) => turned(K, NORTH.a1 + 0.35, b, [[0.4, 0.17], [16.2, 0.17]], '#a9b0b3', 8)), ...[4.0, 7.6, 11.2].map((y) => slab(NORTH.a1, -37.45, NORTH.a1 + 0.55, -36.05, y, y + 0.09, '#7f878a')), slab(NORTH.a1, -43.6, NORTH.a1 + 1.0, -39.6, 2.5, 2.66, METAL), K.on(N, -43.2, -40.0, 0.05, 2.4, 0.04, BLACK),
    ...gallery([REAR.a1, BAR.b1], [WING.a0, BAR.b1]), ...gallery([WING.a0, -62.2], [WING.a0, -47.2]), ...gallery([BAR.a0 + 1.4, BAR.b1], [REAR.a0, BAR.b1]), ...rooms(K.front(WING.a0, BAR.a1, WING.b1), [[227.4, 229.4, wide], [232.0, 233.0, two]]), ...rooms(K.west(BAR.a0, BAR.b0, BAR.b1), [[-71.0, -70.0, two]]), ...rooms(K.east(BAR.a1, BAR.b0, WING.b1), [[-69.4, -67.6, wide], [-60.0, -59.0, two], [-54.6, -52.8, wide], [-47.0, -46.0, two]]),
    ...gallery([REAR.a1, STAIR.b0 - 4.6], [REAR.a1, BAR.b1]),
  ];
};
const henry = (): RoofPart[] => {
  const S = K.back(BAR.a0, BAR.a1, BAR.b0), n = 17, step = (BAR.a1 - BAR.a0) / n, wall: AB[] = [[BAR.a1, BAR.b0], [BAR.a0, BAR.b0]], doors = [5, 15], out: RoofPart[] = [K.course(wall, 0, 2.75, 0.06, CONCRETE, 'stone', '#8b8880'), K.course(wall, 2.75, 9.55, 0.06, BOARD, 'siding', '#a9adab'), K.course(wall, 9.55, TOP - 0.04, 0.06, METAL, 'siding', '#959b9d')];
  for (const i of range(n)) {
    const a = BAR.a0 + i * step, w = i % 2 ? 2.0 : 2.5, p = a + w, q = a + step, door = doors.includes(i), tall = i % 3 === 0 || i === n - 1;
    if (!door) out.push(slab(a + 0.02, BAR.b0 - 0.34, p, BAR.b0 + 0.02, i % 5 === 3 ? 0 : 2.75, tall ? TOP - 0.02 : 9.55, BRICK), K.course([[p, BAR.b0], [p, BAR.b0 - 0.34], [a + 0.02, BAR.b0 - 0.34], [a + 0.02, BAR.b0]], i % 5 === 3 ? 0 : 2.75, tall ? TOP - 0.04 : 9.52, 0.02, BRICK, 'brick', JOINT));
    for (const [y, h] of [[3.95, 1.85], [6.95, 1.85], [10.0, 1.75]] as const) panes.push({ left: S.F.at(S.s(q - 0.08), 0.1), right: S.F.at(S.s(p + 0.08), 0.1), y, height: h, lights: i % 2 ? [1, 2] : [2, 1] });
    if (door) { panes.push(...([[3.95, 1.85], [6.95, 1.85]] as const).map(([y, h]): StripWindow => ({ left: S.F.at(S.s(p - 0.5), 0.1), right: S.F.at(S.s(a + 0.4), 0.1), y, height: h, lights: [1, 1] }))); out.push(K.on(S, a + 1.1, a + 2.1, 0.05, 2.35, 0.1, '#8a5e38'), ...nearOnly([K.on(S, a + 1.0, a + 2.2, 0.02, 2.45, 0.08, '#5d5a54')]), slab(a + 0.4, BAR.b0 - 1.3, a + 3.2, BAR.b0, 2.62, 2.75, METAL)); }
    else if (i % 5 !== 3) { panes.push({ left: S.F.at(S.s(q - 0.1), 0.1), right: S.F.at(S.s(p - 0.4), 0.1), y: 1.0, height: 1.2, lights: [1, 1, 1] }); if (i % 2 === 0) out.push(slab(a + 0.1, BAR.b0 - 0.5, p - 0.5, BAR.b0 - 0.42, 0.1, 2.72, BLACK), ...nearOnly(range(9).map((j) => slab(a + 0.05, BAR.b0 - 0.55, p - 0.45, BAR.b0 - 0.5, 0.2 + j * 0.28, 0.36 + j * 0.28, '#34383a')))); }
  }
  return out;
};
const roofs = (): RoofPart[] => {
  const cope = (path: readonly AB[], y = TOP): RoofPart => K.course(path, y - 0.1, y + 0.08, 0.09, COPE), panel = (a: number, p: number, q: number): RoofPart => hull('#2c4467', ...[p, q].flatMap((b): P3[] => [[a, b, TOP + 0.35], [a + 2.2, b, TOP + 0.95], [a + 2.2, b, TOP + 1.02], [a, b, TOP + 0.42]]));
  return [
    cope([GARDEN[3]!, GARDEN[2]!, GARDEN[0]!, SOUTH[1], [186.0, LINK.b]]), cope([[LINK.a0, LINK.b], [LINK.a1, LINK.b]], LINK.top), cope([[NORTH.a0, LINK.b], [NORTH.a0, NORTH.b1], [NORTH.a1, NORTH.b1], [NORTH.a1, NORTH.b0], [REAR.a1, NORTH.b0], [REAR.a1, BAR.b1], [WING.a0, BAR.b1], [WING.a0, WING.b1], [BAR.a1, WING.b1], [BAR.a1, BAR.b0], [BAR.a0, BAR.b0], [BAR.a0, BAR.b1], [REAR.a0, BAR.b1], [REAR.a0, STAIR.b0]]),
    ...[[-20.6, -9.4], [-32.2, -21.4], [-52.4, -39.8]].flatMap(([p, q]) => [panel(183.1, p!, q!), panel(188.3, p!, q!)]), ...[183.2, 185.1, 188.4, 190.3].map((a) => slab(a, -52.3, a + 0.06, -9.5, TOP, TOP + 0.4, '#8c9396')),
    slab(191.6, -21.6, 197.0, -17.4, TOP, TOP + 2.6, '#b4b9ba'), slab(191.6, -33.2, 196.6, -24.6, TOP, TOP + 2.9, '#b0b6b8'), slab(192.6, -32.0, 195.4, -26.0, TOP + 2.9, TOP + 3.05, '#5f676b'), slab(192.0, -39.9, 194.6, -34.9, TOP, TOP + 2.8, '#b9bdbd'), ...[[193.6, -5.4], [232.4, -47.0], [230.6, -66.5], [214.0, -69.0], [193.4, -66.0], [172.8, -68.0]].map(([a, b]) => slab(a! - 0.4, b! - 0.4, a! + 0.4, b! + 0.4, TOP, TOP + 0.55, '#c0c3c2')),
  ];
};
const forecourt = (): RoofPart[] => {
  const { a0, a1, b, top, gate } = WALL, F = K.front(a0, a1, b + 0.22), kerb = (p: number, c: number, q: number, d: number): RoofPart[] => [slab(p, c, q, d, 0, 0.18, '#a29f96'), slab(p + 0.16, c + 0.16, q - 0.16, d - 0.16, 0.1, 0.21, EARTH)], leaf = (h: AB, t: AB): RoofPart[] => [...K.fence([[h[0], h[1], 0.06], [(h[0] + t[0]) / 2, (h[1] + t[1]) / 2, 0.06], [t[0], t[1], 0.06]], 2.0, BLACK, { pitch: 0.13, width: 0.022 })], twig = ['#54403a', '#614b42', '#483631'] as const, leafy = ['#5f6a3c', '#717b49', '#4f5a33'] as const;
  return [
    slab(a0, b - 0.22, a1, b + 0.22, 0, top - 0.08, STONE), K.course([[a0, b + 0.22], [a1, b + 0.22]], 0, top - 0.1, 0.03, STONE, 'rough-stone', '#8f8878'), slab(a0 - 0.05, b - 0.27, a1 + 0.05, b + 0.27, top - 0.1, top, '#c0b9a9'), ...lettering(F.F, F.s(169.7), 1.2, 0.185, 'RONALD MCDONALD HOUSE TORONTO', BRONZE, { t: 0.06 }), ...lettering(F.F, F.s(176.5), 1.18, 0.26, '240', '#2b2a28', { bold: 0.2, t: 0.06 }), ...nearOnly([K.on(F, 175.9, 176.1, 1.2, 1.42, 0.05, '#7d7f7e'), K.on(F, 176.75, 176.9, 0.85, 1.02, 0.05, '#3b3d3e')]),
    ...leaf([gate[0] + 0.12, b - 0.1], [gate[0] + 0.3, b - 1.7]), ...leaf([gate[1] - 0.12, b - 0.1], [gate[1] - 0.05, b - 1.7]), ...[gate[0] + 0.12, gate[1] - 0.12].map((a) => slab(a - 0.06, b - 0.16, a + 0.06, b - 0.04, 0, 2.2, BLACK)),
    K.paving(176.35, -1.1, 189.0, 3.45, PAVE), K.paving(177.8, -13.6, 181.45, -1.1, PAVE), ...kerb(166.3, 0.2, 176.3, 3.42), ...kerb(189.9, 1.2, 197.9, 3.42), ...[[167.2, 2.3, 0.7, 0.9], [168.7, 1.8, 0.85, 1.25], [170.2, 1.9, 0.85, 1.2]].flatMap(([a, c, r, h], i) => shrub(K, a!, c!, r!, h!, 2400 + i, i ? twig : leafy)), ...[173.0, 174.6].flatMap((a, i) => shrub(K, a, 2.4, 0.35, 0.4, 2405 + i, leafy)), ...[[194.2, 2.3, 0.7, 1.1], [195.8, 2.3, 0.8, 1.2], [197.1, 2.5, 0.65, 0.8]].flatMap(([a, c, r, h], i) => shrub(K, a!, c!, r!, h!, 2410 + i, i === 2 ? leafy : twig)),
    ...nearOnly(range(5).flatMap((i) => { const c = 0.4 + i * 0.6, P = [[185.95, 0.02], [186.05, 0.65], [186.3, 0.86], [186.55, 0.65], [186.65, 0.02]] as const; return P.slice(1).map(([a, y], j) => { const [u, v] = P[j]!; return hull('#a5abad', ...[c - 0.025, c + 0.025].flatMap((b): P3[] => [[u - 0.025, b, v], [u + 0.025, b, v + 0.02], [a - 0.025, b, y], [a + 0.025, b, y + 0.02]])); }); })),
    ...slatted(K, [198.0, -0.9], [199.7, -0.9], 2.1, 12, BLACK), slab(199.7, -1.1, 200.1, -0.7, 0, 2.2, CONCRETE),
  ];
};
const grounds = (): RoofPart[] => {
  const E = EDGES, s = SKYLIGHT, c: AB = [(s.a0 + s.a1) / 2, (s.b0 + s.b1) / 2], run = (p: AB, q: AB, h: number, n: number): RoofPart[] => [slab(Math.min(p[0], q[0]) - 0.26, Math.min(p[1], q[1]) - 0.26, Math.max(p[0], q[0]) + 0.26, Math.max(p[1], q[1]) + 0.26, 0, 0.1, '#8d8a82'), ...slatted(K, p, q, h, n, BLACK)];
  return [
    ...run(E.parking[1], E.parking[0], 2.0, 10), slab(E.lane[0][0] - 0.2, E.lane[1][1], E.lane[0][0] + 0.2, E.lane[0][1], 0, 0.5, CONCRETE), ...run([200.2, E.lane[1][1]], [200.2, E.lane[0][1]], 1.95, 9), slab(E.court[0][0], E.court[0][1] - 0.2, E.court[1][0], E.court[0][1] + 0.2, 0, 2.1, CONCRETE), ...nearOnly(range(8).map((i) => slab(E.court[0][0], E.court[0][1] + 0.19, E.court[1][0], E.court[0][1] + 0.21, 0.24 * (i + 1), 0.24 * (i + 1) + 0.015, '#85827a'))), ...run(E.lawn[0], E.lawn[1], 1.8, 9),
    ...[0, 2, 4].flatMap((i) => run(E.henry[i + 1]!, E.henry[i]!, 0.95, 5)), slab(HUT.a0 - 0.04, HUT.b0 - 0.04, HUT.a1 + 0.04, HUT.b1 + 0.04, 0, HUT.top, '#2d3133'), slab(HUT.a0 - 0.12, HUT.b0 - 0.12, HUT.a1 + 0.12, HUT.b1 + 0.12, HUT.top - 0.02, HUT.top + 0.1, COPE), ...nearOnly(range(9).map((i) => slab(HUT.a0 - 0.06, HUT.b0 - 0.06, HUT.a1 + 0.06, HUT.b1 + 0.06, 0.2 + i * 0.25, 0.22 + i * 0.25, '#1d2022'))),
    hull(WHITE, [s.a0, s.b0, s.top], [s.a1, s.b0, s.top], [s.a0, s.b1, s.top], [s.a1, s.b1, s.top], ...[[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]].map(([u, v]): P3 => [c[0] + u!, c[1] + v!, s.peak])), slab(c[0] - 0.6, c[1] - 0.6, c[0] + 0.6, c[1] + 0.6, s.peak, s.peak + 0.06, GLASS), slab(s.a0 - 0.1, s.b0 - 0.1, s.a1 + 0.1, s.b1 + 0.1, 0, s.top + 0.02, CONCRETE),
  ];
};
const parts = [...street(), ...under(), ...walls(), ...henry(), ...roofs(), ...forecourt(), ...grounds()];
export default {
  osm: NO_240.osm, name: 'Ronald McDonald House', style: 'blank', wall: BRICK, roof: ROOF, trim: WHITE, glass: GLASS, surface: 'brick', mortar: JOINT,
  doors: [5, 15].map((i) => ({ wall: K.ab(BAR.a0 + (i * (BAR.a1 - BAR.a0)) / 17 + 1.6, BAR.b0), width: 1.0, height: 2.3, shape: 'rect' as const })), roofParts: [...parts, { type: 'stripWindows', windows: panes, bar: 0.07, deep: 0.06 }, ...K.joinery()],
} satisfies BuildingProfile;
