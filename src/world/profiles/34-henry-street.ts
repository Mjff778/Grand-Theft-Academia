import type { BuildingProfile } from '../appearance/profile.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { bar, disc, GLASS, nearOnly, painted, range, shrub, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { carved, dots } from './kit/baldwin-north-gables.ts';
import { wireFence } from './kit/baldwin-south-pieces.ts';
import { henryHouse } from './kit/henry-west-bays.ts';
import { buffArch, flank, groundBay, ledge, quoins, rear, slanted, soil } from './kit/henry-west-ground.ts';
import { BAY_34 as B, H34 as H, NO_34, WING_34 as W } from './kit/henry-west-south-plan.ts';
import { fan } from './kit/spadina-crescent-pieces.ts';

const RED = '#93614a', SEAM = '#7f513c', BUFF = '#ad977a', HEAD = '#94513d', BROWN = '#4a2f29', WHITE = '#bfbcb5', TILES = '#816b58', LINE = '#6d5948', DARKER = '#745448', WOOD = '#5e4a3b', PLANK = '#7f715f', SHINGLE = '#675850';
const h = henryHouse(NO_34, H, { brick: RED, mortar: SEAM, relief: HEAD, trim: WHITE, gutter: '#46332d', tiles: TILES, line: LINE, frame: BROWN, sill: BROWN, base: '#9b8b74' }), { K, X, H: hull, slab, hung, c, entry } = h, E = H.end, q = groundBay(h.T, B, H.wall), side = K.lift(h.T.outside(E, -20, 20), 0.09), y = H.floor, wall = K.lift(h.T.frontOf(0, E, H.wall), 0.06);
const windows = () => {
  const m = (B.f0 + B.f1) / 2, [n0, n1] = slanted(q.near, 0.42), [f0, f1] = slanted(q.far, 0.42), up = (d: number, w: number) => { K.sash(wall, X(d - w / 2), X(d + w / 2), 4.65, 6.42, { rail: 0.3 }); return buffArch(wall, X(d - w / 2), X(d + w / 2), 6.42, 0.13, BROWN, HEAD, BUFF, 0.4); };
  K.sash(q.mid, X(m - 0.47), X(m + 0.47), 1.22, 3.08, { rail: 0.27 }); K.sash(q.near, n0, n1, 1.22, 3.08, { rail: 0 }); K.sash(q.far, f0, f1, 1.22, 3.08, { rail: 0 });
  return [...up(1.38, 0.92), ...up(3.42, 0.7), ...up(4.84, 0.7), ...buffArch(q.mid, X(m - 0.47), X(m + 0.47), 3.08, 0.14, BROWN, HEAD, BUFF, 0.5), ...buffArch(q.near, n0, n1, 3.08, 0.12, BROWN, HEAD, BUFF, 0.5), ...buffArch(q.far, f0, f1, 3.08, 0.12, BROWN, HEAD, BUFF, 0.5)];
};
const lancet = () => {
  const S = h.attic, s = S.s(X(c)), shape = (r: number, foot: number): Pt[] => [[s - r, foot], [s + r, foot], ...range(6).map((i): Pt => { const t = i / 5; return [s + r * (1 - t * t), 8.05 + (r + 0.38) * Math.sin((t * Math.PI) / 2)]; }), ...range(5).map((i): Pt => { const t = 1 - (i + 1) / 5; return [s - r * (1 - t * t), 8.05 + (r + 0.38) * Math.sin((t * Math.PI) / 2)]; })];
  return [S.F.solid(shape(0.56, 7.72), -0.03, 0.02, BUFF), { ...S.F.solid(shape(0.36, 7.4), -0.03, 0.06, BROWN), glass: GLASS, bands: [{ from: S.F.at3(s, 0.06, 7.48), to: S.F.at3(s, 0.06, 8.72), width: 0.5 }] }, bar(S.F, s - 0.5, s + 0.5, 7.26, 7.4, 0.12, BROWN)];
};
const boards = () => {
  const F = hung.F, s = hung.s(X(c)), at = [-1, 1] as const, wheel = (x: number, v: number, r: number) => at.flatMap((j) => { const m = s + j * x; return [F.solid(disc(m, v, r, 10), -0.03, 0.025, WHITE), ...nearOnly(painted(F, range(6).map((i): Pt[] => { const t = i * 1.047; return disc(m + r * 0.56 * Math.cos(t), v + r * 0.56 * Math.sin(t), r * 0.2, 6); }), '#6b4a40', 0.03))]; });
  return [
    ...carved(F, s, { a: 0, ...H.gable }, 0.22, [[0, 1.42], [0.1, 1.2], [0.26, 1.26], [0.44, 1.5], [0.62, 1.86], [0.78, 2.2], [0.94, 2.5], [1.1, 2.72], [1.22, 3.1], [1.34, 3.5], [1.52, 3.62]], -0.03, 0.03, WHITE), F.solid([[s - 0.05, H.gable.y - 0.3], [s + 0.05, H.gable.y - 0.3], [s + 0.05, 8.72], [s - 0.05, 8.72]], -0.04, 0.05, WHITE), ...wheel(1.5, 6.62, 0.2), ...wheel(0.2, 9.32, 0.1),
    ...nearOnly(dots(F, s, H.gable.y, [[0.34, 1.12, 0.05], [0.5, 1.4, 0.05], [0.66, 1.74, 0.05], [0.84, 2.12, 0.06], [1.02, 2.46, 0.05], [1.2, 2.8, 0.05], [1.32, 3.14, 0.05]], '#6b4a40', 0.034)),
  ];
};
const cecil = () => {
  flank(h.T, E, [[-0.35, 1.3, 3.3, 0.95], [-0.2, 4.55, 6.05, 0.85], [0.75, 7.75, 8.95, 0.8]], 0.08);
  const chequer = (y0: number, b0: number, b1: number): Pt[][] => range(Math.floor((b1 - b0) / 0.115)).map((i) => { const s = side.s(b1) < side.s(b0) ? side.s(b1) : side.s(b0), u = s + i * 0.115, v = y0 + (i % 2 ? 0.13 : 0); return [[u, v], [u + 0.115, v], [u + 0.115, v + 0.12], [u, v + 0.12]]; });
  const band = (y0: number, y1: number, b0: number, b1: number) => K.on(side, b0, b1, y0, y1, 0.012, BUFF);
  return [
    ...quoins(side, H.wall + 0.05, -1, 0.45, 6.9, BUFF, 1), ...quoins(side, H.back, 1, 0.45, 6.9, BUFF), band(2.72, 2.84, -3.4, 4.3), band(5.15, 5.27, -3.4, 4.3), band(7.7, 7.8, -2.2, 3.4), ...[[3.68, -3.0, 3.9], [6.58, -3.0, 3.9]].flatMap(([v, b0, b1]) => [band(v! - 0.09, v! - 0.02, -3.4, 4.3), band(v! + 0.27, v! + 0.34, -3.4, 4.3), ...nearOnly(painted(side.F, chequer(v!, b0!, b1!), BUFF, 0.012))]), band(0.02, 0.45, -3.45, 4.4),
    K.on(side, 3.0, 3.7, 1.5, 2.1, 0.16, '#8b8d8b'), K.on(side, 2.95, 3.75, 0.1, 1.45, 0.05, '#7b7468'), ...K.pipe(side, 3.95, 0.3, 6.8, '#9a9a95', 0.2), ...[-1.9, 1.6].map((b) => K.on(side, b - 0.55, b + 0.55, 0.1, 0.4, 0.02, '#2c2f31')),
  ];
};
const doorway = () => {
  const b = H.wall + 0.32, F = K.lift(h.T.frontOf(0.4, 2.2, b), 0.02);
  return [
    slab(0.42, H.wall - 0.05, 0.72, b, 0.5, 3.86, WOOD), slab(1.92, H.wall - 0.05, 2.22, b, 0.5, 3.86, WOOD), slab(0.42, H.wall - 0.05, 2.22, b, 2.86, 3.86, WOOD), ...fan(F, X(1.32), 3.0, 1.1, 3.42, 0.24, { frame: '#6b5645', posts: [-0.28, 0, 0.28], light: '#8f8a80' }), ...h.door(0.8, 1.84, 2.84, '#81553a', { frame: WOOD, panes: [[0.4, 0.28, 0.6, 0.86]] }),
    ...nearOnly([0.57, 2.07].flatMap((d) => [K.on(F, X(d - 0.05), X(d + 0.05), 1.0, 2.7, 0.03, '#4c3b2f'), K.on(F, X(d - 0.17), X(d + 0.17), 2.72, 2.86, 0.07, '#6b5645')])),
  ];
};
const behind = () => {
  const { d1, b: b0, eave, knee, y: top } = W, b1 = H.back + 0.6, k = d1 - 0.65, r = 1.7;
  rear(h.T, b0, 7, [[1.3, 3.9, 5.4], [3.7, 3.9, 5.4], [3.4, 1.1, 2.7, 1.3], [2.0, 6.9, 8.2, 1.0]]); flank(h.T, d1, [[-5.2, 3.9, 5.5, 1.0], [-9.4, 3.9, 5.5, 1.0], [-13.6, 3.9, 5.5, 1.0], [-7.0, 1.1, 2.8, 1.5], [-12.6, 1.1, 2.8, 1.5]], 0.1);
  const D = K.lift(h.T.outside(d1 - 0.05, -20, 20), 0.03); for (const b of [-10.6, -14.6]) K.sash(D, b - 0.45, b + 0.45, 6.7, 8.2, { frame: '#8d8a84', sill: '#8d8a84' });
  return [
    h.coat(0, b0, d1, H.back, 0, eave, DARKER, 'brick', '#64473c'), hull(SHINGLE, ...[b0 - 0.1, b1].flatMap((b): P3[] => [[0, b, eave - 0.05], [d1 + 0.15, b, eave - 0.05], [0, b, knee], [k, b, knee]])), ...h.slopeOf([[d1 + 0.15, b0 - 0.1, eave], [k, b0 - 0.1, knee], [k, b1 - 0.6, knee], [d1 + 0.15, b1 - 0.6, eave]], SHINGLE, '#554740', 0.05), ...h.slopeOf([[k + 0.05, b0 - 0.2, knee], [r, b0 - 0.2, top], [r, 0, top], [k + 0.05, -1.2, knee]], TILES, LINE), ...h.slopeOf([[-0.15, b0 - 0.2, knee], [r, b0 - 0.2, top], [r, 0, top], [-0.15, -1.2, knee]], TILES, LINE), hull(TILES, ...[b0 - 0.08, b0 + 0.1].flatMap((b): P3[] => [[0, b, knee - 0.02], [k, b, knee - 0.02], [r, b, top - 0.1]])),
    ...[-10.6, -14.6].flatMap((b) => [slab(k - 0.6, b - 0.62, d1 - 0.05, b + 0.62, 6.5, 8.35, '#7a6656'), slab(k - 0.8, b - 0.75, d1 + 0.12, b + 0.75, 8.35, 8.47, LINE)]), slab(k - 0.4, -7.6, d1 + 0.7, -4.2, 5.95, 6.1, '#6b5c4e'), ...K.fence([[X(d1 + 0.1), -7.55, 6.1], [X(d1 + 0.65), -7.55, 6.1], [X(d1 + 0.65), -4.25, 6.1], [X(d1 + 0.1), -4.25, 6.1]], 0.95, '#6b5c4e', { pitch: 0.13, width: 0.045 }), ...K.door(D, -6.4, -5.4, 6.12, 8.1, { frame: '#8d8a84', leaf: '#77736c', panes: [[0.1, 0.1, 0.9, 0.92]] }), ...K.stack(X(0.5), -6.5, 0.5, 0.6, 8.8, 11.0, '#8f5e4d', '#7b4f40', '#6f5342', 1),
  ];
};
const FENCE: AB[] = [[-88.2, -1.9], [-88.2, 2.9]];

export default {
  osm: NO_34.osm, name: '34 Henry Street', style: 'blank', wall: RED, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: h.doorAt(1.32), width: 1.0, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.walls(), K.course(q.path, 0.4, B.top, 0.06, RED, 'brick', SEAM), K.course(q.path, 0, 0.45, 0.09, '#9b8b74', 'brick', '#87785f'), K.course(q.path, 2.58, 3.3, 0.066, BUFF, 'brick', '#98836a'), ...h.roof({ ends: [true, true], attic: 1.7, deep: 0.26 }), ...windows(), ...lancet(), ...boards(), K.course(h.line([0, H.wall], [E, H.wall]), 5.95, 6.07, 0.072, BUFF),
    ...quoins(entry, X(E + 0.05), 1, 0.45, 6.9, BUFF), ...quoins(entry, X(-0.05), -1, 0.45, 6.9, BUFF), ...ledge(h.T, [[-0.1, 5.3], [3.1, B.b + 0.36], [B.f1 + 0.15, B.b + 0.36], [E + 0.1, H.wall + 0.34], [E + 0.1, H.wall]], H.wall, { y0: 3.86, y1: 4.06, high: 4.34 }, { trim: '#a8977f', tiles: '#5d5048', lip: '#46332d', soffit: '#a99c87' }),
    ...cecil(), ...doorway(), ...behind(), ...h.light('front', 0.95, 1.5, 8.4, 9.2), ...K.pipe(entry, X(2.32), 4.4, 6.8, '#5d3d34', 0.3),
    ...h.steps(0.62, 2.02, 0.85, 6, 0.28, PLANK, '#8f816e'), ...[0.66, 1.98].flatMap((d) => h.banister(d, 0.85, 6, 0.28, PLANK, { pitch: 0.15, width: 0.045, from: H.wall + 0.4 })), slab(0.45, 6.75, 2.15, 8.2, 0, 0.16, '#8a8175'), K.paving(X(0.55), 8.1, X(2.05), 11.85, '#8d8378'),
    soil(h.T, 2.8, 6.9, 5.7, 8.5), ...range(3).flatMap((i) => shrub(K, X(3.3 + i * 0.85), 7.1, 0.45, 0.6, 340 + i)), ...shrub(K, X(2.95), 7.9, 0.3, 0.4, 347, ['#7b5a45', '#8a674f', '#69503d']), hull('#a3937c', ...range(8).flatMap((i): P3[] => { const t = i * 0.785; return [[3.95 + 0.26 * Math.cos(t), 8.1 + 0.26 * Math.sin(t), 0], [3.95 + 0.29 * Math.cos(t), 8.1 + 0.29 * Math.sin(t), 0.78]]; })), hull('#3f4a44', ...range(8).flatMap((i): P3[] => { const t = i * 0.785; return [[4.6, 8.0 + 0.24 * Math.cos(t), 0.26 + 0.24 * Math.sin(t)], [5.5, 8.0 + 0.27 * Math.cos(t), 0.29 + 0.27 * Math.sin(t)]]; })),
    slab(7.3, -2.0, 8.7, 3.0, 0, 0.11, '#66593f'), ...wireFence(K, FENCE, 1.2, '#6f7b74'), ...[-1.2, 0.6, 2.2].flatMap((b, i) => shrub(K, X(7.9), b, 0.42, 0.7 + i * 0.1, 350 + i)), ...K.joinery(),
  ],
} satisfies BuildingProfile;
