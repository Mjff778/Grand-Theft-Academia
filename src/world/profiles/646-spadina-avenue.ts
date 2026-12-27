import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, forward, GLASS, IRON, nearOnly, range, shrub, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { cellar } from './kit/spadina-harbord-arches.ts';
import { NO_646, T646 as T } from './kit/spadina-harbord-corner-plan.ts';
import { twinKit } from './kit/spadina-harbord-twins.ts';
import { backWall, BARE, BLACK, GREY, SEAM, SLATE_LINE as LINE, SLATES, WHITE_BRICK, whiteLook } from './kit/spadina-harbord-white-pair.ts';
import { hedge } from './kit/spadina-harbord-yards.ts';

const h = twinKit(NO_646, T, whiteLook), { K, X } = h, { slab, hull, on } = K, f = T.front, N: Side = h.side, a = X(T.end), STONE = '#a3a199';
const own = (): RoofPart[] => {
  const p = h.porch({ floor: STONE, lining: '#9b9c94', door: [0.6, 1.62], top: 4.0, frame: '#232425', leaf: '#2a2b2c', sash: [2.05, 2.6, 2.2, 3.5] }), B = p.B, x0 = X(h.d0), x1 = X(h.d1) - 0.35, s0 = B.s(X(0.68)), s1 = B.s(X(1.54)), w = (s1 - s0) / 3;
  return [
    ...p.parts, ...nearOnly(range(4).flatMap((r) => range(3).map((i) => on({ F: B.F, s: (x) => x }, s0 + w * i + 0.05, s0 + w * (i + 1) - 0.05, T.floor + 0.18 + r * 0.6, T.floor + 0.64 + r * 0.6, 0.095, '#363839')))), ...houseNumber(forward(B.F, 0.1), B.s(X(1.1)), 2.75, 0.16, '646', '#b9b9b2', 0.004), ...h.middle({ w: 2.25, b: -0.35, y0: 9.2, y1: 11.0, peak: 12.25, face: '#8c8b80' }),
    ...nearOnly(range(7).map((i) => { const t = ((i + 0.5) * Math.PI) / 7, F = K.front(6, 8.4, -0.35).F, s = 1.2; return F.solid([[s - 0.025, 11.12], [s + 0.025, 11.12], [s - 0.55 * Math.cos(t) + 0.03, 11.12 + 0.5 * Math.sin(t)], [s - 0.55 * Math.cos(t) - 0.03, 11.12 + 0.5 * Math.sin(t)]], 0, 0.05, '#a3a296'); })),
    ...K.flight(x0, x1, f, T.floor, 7, 0.29, STONE, '#b5b3aa'), slab(x0 - 0.05, f, X(h.d1), f + 0.05, 0, T.floor, STONE), ...[x0 + 0.04, x1 - 0.04].flatMap((v) => K.fence([[v, f + 0.05, T.floor], [v, f + 1.7, 0.19]], 0.9, IRON, { pitch: 0.14 })), ...cellar(h.wall, 11.6, 12.8, 0.4, 1.0, '#6d6257', '#33383a', false),
  ];
};
const harbord = (): RoofPart[] => {
  const line: AB[] = [[a, f], [a, T.back]], F = N.F, s = N.s(-9.85), r = 1.25, y = 2.7, n = 7, arc = (t: number, q: number): [number, number] => [s - q * Math.cos(t), y + q * 0.92 * Math.sin(t)];
  for (const [p, q, y0, y1] of [[-1.8, -0.9, 5.5, 7.4], [-4.6, -3.8, 2.05, 3.65], [-6.1, -5.3, 2.05, 3.65], [-8.15, -7.7, 2.1, 3.5], [-12.5, -11.45, 1.7, 4.1], [-15.5, -14.5, 1.7, 4.1], [-13.65, -13.15, 2.1, 4.0], [-13.75, -12.65, 5.5, 7.4], [-18.4, -17.3, 5.5, 7.4]] as const) { K.sash(N, p, q, y0, y1, { frame: BLACK, sill: '#a9aaa2' }); }
  return [
    K.course(line, 0, 1.0, 0.09, GREY, 'rough-stone', '#7a8285'), K.course(line, 1.0, 2.55, 0.025, '#9ba2a4', 'painted-brick', '#868c8e'), ...nearOnly([K.course(line, 4.28, 4.4, 0.06, '#a5a69d'), K.course(line, 7.85, 7.95, 0.05, '#a5a69d'), K.course(line, 8.35, 8.47, 0.07, '#a5a69d')]),
    ...[-3.0, -8.6, -12.0, -15.0].flatMap((b) => cellar(N, b - 0.5, b + 0.5, 0.25, 0.75, '#6d6257', '#33383a', false)), ...K.door(N, -10.35, -9.35, 0.2, 2.75, { frame: '#7f888c', leaf: '#8d969a', knob: 'l', out: 0.1 }), F.solid(range(9).map((i): [number, number] => { const t = (i * Math.PI) / 8; return [s - 0.5 * Math.cos(t), 2.72 + 0.5 * Math.sin(t)]; }), 0, 0.12, '#7f888c'), slab(a, -10.6, a + 0.35, -9.1, 0, 0.18, STONE),
    ...range(n).map((i) => { const t0 = (i * Math.PI) / n, t1 = ((i + 1) * Math.PI) / n; return hull(BLACK, ...[arc(t0, r), arc(t1, r), arc(t1, r - 0.07), arc(t0, r - 0.07)].flatMap(([u, v]): P3[] => [[a, f - u, v], [a + 0.95, f - u, v - 0.12]])); }), ...[-1, 1].flatMap((k) => nearOnly([hull(IRON, ...[0.02, 0.06].flatMap((d): P3[] => [[a, f - s - k * (r - d), 1.95], [a, f - s - k * (r - d), 2.02], [a + 0.9, f - s - k * (r - d), 2.56], [a + 0.9, f - s - k * (r - d), 2.63]]))])),
    ...K.pipe(N, -7.25, 0.4, 7.4, '#8a8c86'), ...K.pipe(N, -0.15, 0.3, 8.8, '#4b4d4d'), ...K.stack(a + 0.02, -2.7, 0.55, 0.85, 0, 12.2, WHITE_BRICK, SEAM, '#8b8c86', 1), ...K.stack(a - 0.02, -15.8, 0.55, 1.2, 0, 12.3, WHITE_BRICK, SEAM, '#8b8c86', 0),
    hull(BARE, ...[a - 0.1, a + 0.12].flatMap((v): P3[] => [[v, -4.55, 9.1], [v, -0.85, 9.1], [v, -2.7, 10.75]])), ...([1, -1] as const).flatMap((j) => K.slope([[a + 0.32, -2.7 + j * 2.05, 9.05], [a + 0.32, -2.7, 10.95], [a - 1.9, -2.7, 10.95], [a - 0.2, -2.7 + j * 2.05, 9.05]], SLATES, LINE, 0.1)),
  ];
};
const oriel = (): RoofPart[] => {
  const z = a + 0.7, c = -9.7, path: AB[] = [[a, -8.2], [z, -8.75], [z, -10.65], [a, -11.2]], S = range(3).map((i): Side => ({ F: K.side(path[i]!, path[i + 1]!).F, s: (x) => x })), T1 = K.east(z + 0.1, -11.15, -8.25), y = 8.7, G = { y: 12.05, foot: 9.7, half: 2.0 }, over = z + 0.42;
  S.forEach((V) => { const L = V.F.length, n = L > 1 ? 1 : 1; range(n).forEach(() => K.sash(V, 0.12, L - 0.12, 5.65, 7.5, { frame: BLACK, sill: false })); }); K.sash(T1, -10.75, -9.8, 8.95, 10.15, { frame: BLACK, sill: false }); K.sash(T1, -9.6, -8.65, 8.95, 10.15, { frame: BLACK, sill: false });
  const m = (G.y - G.foot) / G.half;
  return [
    hull(BARE, ...path.flatMap(([p, q]): P3[] => [[p, q, 4.75], [p, q, 7.75]])), K.course(path, 4.65, 5.5, 0.06, BARE, 'siding', '#5f5e55'), K.course(path, 5.48, 5.6, 0.1, BARE), K.course(path, 7.6, 7.78, 0.1, BARE),
    hull(BARE, ...[a - 0.3, z + 0.1].flatMap((v): P3[] => [[v, -11.15, 7.75], [v, -8.25, 7.75], [v, -11.15, G.foot + 0.35], [v, -8.25, G.foot + 0.35], [v, c, G.y - 0.15]])), K.course([[a, -8.25], [z + 0.1, -8.25], [z + 0.1, -11.15], [a, -11.15]], 7.8, y, 0.03, BARE, 'siding', '#5f5e55'), K.course([[a, -8.25], [z + 0.1, -8.25], [z + 0.1, -11.15], [a, -11.15]], y, y + 0.12, 0.1, BARE),
    ...([1, -1] as const).flatMap((j) => [...K.slope([[over, c + j * G.half, G.foot], [over, c, G.y], [a - 2.9, c, G.y], [a - 0.6, c + j * G.half, G.foot]], SLATES, LINE, 0.1), hull(BARE, ...[over + 0.04, over - 0.03].flatMap((v): P3[] => [[v, c + j * G.half, G.foot + 0.02], [v, c, G.y + 0.02], [v, c + j * G.half, G.foot - 0.24], [v, c, G.y - 0.3]]))]),
    ...nearOnly([...range(5).map((i) => { const b = c - 0.8 + i * 0.4, t = G.y - 0.25 - m * Math.abs(b - c); return on(T1, b - 0.03, b + 0.03, 10.35, Math.max(10.5, t), 0.05, '#5f5e55'); }), on(T1, -10.95, -8.45, 10.24, 10.36, 0.1, BARE), hull('#4b5250', ...[G.y, G.y + 0.45].flatMap((v): P3[] => [[over, c - 0.03, v], [over, c + 0.03, v], [over - 0.06, c, v]]))]),
  ];
};
const rest = (): RoofPart[] => {
  const B = h.back;
  K.sash(B, 8.0, 8.9, 5.2, 6.9); K.sash(B, 12.0, 12.9, 5.2, 6.9); K.sash(B, 12.4, 13.3, 1.9, 3.6); K.sash(B, 8.6, 9.3, 9.6, 10.9);
  return [...backWall(h, T), slab(9.5, -21.8, 12.0, T.back, 2.68, 2.84, '#55595a'), ...K.door(K.back(9.6, 11.9, -21.7), 10.2, 11.2, 0.1, 2.2, { frame: '#a3a49c', leaf: '#8f938f' }), K.paving(7.75, 1.8, 9.8, 3.6, CONCRETE), ...hedge(K, 10.3, 0.85, 12.2, 0.7, 0.85, 6461), ...shrub(K, 10.1, 1.5, 0.45, 0.8, 6462), ...shrub(K, 13.1, 0.62, 0.38, 0.75, 6463)];
};

export default {
  osm: NO_646.osm, name: '646 Spadina Avenue',
  style: 'blank', wall: WHITE_BRICK, roof: SLATES, trim: whiteLook.wood, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.11), T.arch.b), width: 0.95, height: 3.8, shape: 'rect' }, { wall: K.ab(a, -9.85), width: 0.95, height: 2.9, shape: 'arch' }],
  roofParts: [...h.walls({ deep: 0.05, posts: [], rail: undefined, impost: '#868e90' }), ...h.oriel(), ...h.attic({ open: 11.0, screens: '#2f302f', finial: '#4b5250' }), ...h.roof({ gutter: '#686a62' }), ...own(), ...harbord(), ...oriel(), ...rest(), ...K.joinery()],
} satisfies BuildingProfile;
