import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { crown, surround } from './kit/baldwin-north-gables.ts';
import { GLASS, LINING, nearOnly, painted, range, shrub, stroke, type Pt } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { chainLink } from './kit/huron-baldwin-yard.ts';
import { HURON_ROW as R, NO_107 } from './kit/huron-beverley-darcy-plan.ts';
import { rowHouse } from './kit/huron-row.ts';
import { number } from './kit/spadina-bloor-signs.ts';

const BRICK = '#77493b', SEAM = '#8d7a6c', BROWN = '#3d2d28', BOARD = '#7d5549', GROOVE = '#5c3d34', RED = '#94453d', TRIM = '#bcbbb4';
const h = rowHouse(NO_107, R.party[2], R.party[3], { brick: BRICK, mortar: SEAM, frame: BROWN, sill: '#4b3630' }, { tiles: '#4b4845', line: '#3b3937', board: '#4c3530', gutter: '#4c3530', soffit: '#77706a' }), { K, F, a0, a1 } = h, P = R.porch;

const upper = (): RoofPart[] => [[17.95, 19.05], [20.25, 21.35]].flatMap(([p, q]) => { K.sash(F, p! + 0.12, q! - 0.12, 3.68, 5.15, { rail: 0.33 }); return [surround(F, p!, q!, 3.62, 5.17, 0.04, BROWN, 0.026), ...crown(F, p!, q!, 5.17, 0.17, BROWN, '#6b4034', { deep: 0.16, out: 0.05 })]; });
const porch = (): RoofPart[] => {
  const e = P.b, y = P.y; K.sash(F, 19.3, 21.6, 1.0, 2.45, { rail: 0.45, lights: 2 });
  return [
    K.slab(a0 - 0.02, R.front, a1 + 0.25, e, y - 0.02, y + 0.06, '#4b4f4c'), K.hull('#565a57', [a0, R.front, y + 0.32], [a1 + 0.2, R.front, y + 0.32], [a0, e - 0.05, y + 0.06], [a1 + 0.2, e - 0.05, y + 0.06], [a0, R.front, y + 0.05], [a1 + 0.2, R.front, y + 0.05]), K.slab(a0 - 0.02, e - 0.08, a1 + 0.25, e + 0.02, y - 0.24, y - 0.02, TRIM), K.slab(a1 + 0.15, R.front, a1 + 0.25, e, y - 0.24, y - 0.02, TRIM), K.slab(a0, R.front, a1 + 0.15, e - 0.08, y - 0.1, y - 0.04, LINING), K.gutter(a0, a1 + 0.25, e + 0.02, y + 0.05, BROWN),
    ...[a0 + 0.16, a1 - 0.06].flatMap((a) => [K.slab(a - 0.1, e - 0.32, a + 0.1, e - 0.12, 1.2, y - 0.2, TRIM), K.block4(a - 0.24, e - 0.46, a + 0.24, e + 0.02, 0, 1.12, BRICK, 'brick', SEAM), K.slab(a - 0.28, e - 0.5, a + 0.28, e + 0.06, 1.1, 1.2, '#a39d90')]), K.slab(a0, R.front - 0.02, a1, e, 0, P.floor, '#9a968d'),
    surround(F, 17.55, 18.55, 0.2, 2.42, 0.07, '#b1a78f', 0.02), ...crown(F, 17.55, 18.55, 2.42, 0.17, GLASS, '#b1a78f', { deep: 0.12, out: 0.06 }), ...K.door(F, 17.55, 18.55, 0.2, 2.42, { frame: '#2f2724', leaf: '#4b4a47', panes: [[0.16, 0.12, 0.84, 0.92]], light: 0.36 }), ...number(F.F, F.s(17.88), 2.68, 0.12, '107', '#33302c', 0.03),
  ];
};
const side = (): RoofPart[] => {
  const E = K.east(a1, R.back, R.front), w = 1.25;
  return [
    K.course([[a1, R.front], [a1, R.back]], 1.9, 5.66, 0.016, BOARD, 'siding', GROOVE), K.course([[a1, R.front], [a1, R.back]], 0, 1.92, 0.018, RED, 'siding', '#76342e'), ...nearOnly([...painted(E.F, [...scrawl(0.6, 4.4, 0.5, 1.9, 4, 0.07, 11), ...scrawl(4.6, 8.0, 0.4, 1.8, 5, 0.06, 15)], '#c1bfb8', 0.024), ...painted(E.F, scrawl(3.2, 5.0, 0.7, 1.4, 2, 0.08, 19), '#232425', 0.028)]),
    ...K.pipe(F, a1 - 0.08, 0.1, 5.5, '#5d3a30'), ...K.pipe(E, R.front - w * 0.1, 0.1, 5.4, '#5d3a30'),
  ];
};
const rear = (): RoofPart[] => {
  const { wing: W, lean: L } = R, E = K.east(W.a107, W.b107, R.back), Y = K.side([a1, R.back], [a1, 63.9]), n = Math.round(Y.F.length / 2.2), t = Y.F.length, lattice: Pt[][] = range(Math.floor(t / 0.2)).flatMap((i) => [stroke([i * 0.2, 1.62, i * 0.2 + 0.3, 1.92, 0.025, 0.025]), stroke([i * 0.2 + 0.3, 1.62, i * 0.2, 1.92, 0.025, 0.025])]);
  K.sash(E, 74.7, 75.3, 3.55, 4.85, { sill: BROWN }); K.sash(E, 72.9, 73.8, 3.3, 4.9, { sill: BROWN, rail: 0.35 }); K.sash(K.back(a0, W.a107, W.b107), 18.6, 19.6, 3.5, 4.8, { sill: BROWN });
  return [
    ...h.wing(a0, W.a107, W.b107, '#8b8d8c', BROWN), K.course([[W.a107, R.back], [W.a107, W.b107], [a0, W.b107]], 0, W.top - 0.1, 0.016, BOARD, 'siding', GROOVE), K.course([[a1, R.back], [W.a107, R.back]], 0, 5.66, 0.016, BOARD, 'siding', GROOVE),
    ...K.slope([[L.a0 - 0.1, L.b - 0.25, L.low], [L.a1 + 0.2, L.b - 0.25, L.low], [L.a1 + 0.2, W.b107 + 0.05, L.high], [L.a0 - 0.1, W.b107 + 0.05, L.high]], '#7d8180', '#6c706f', 0.1), K.hull(BOARD, ...[L.a1 - 0.02, L.a1 - 0.2].flatMap((a) => [[a, L.b, 2.0], [a, W.b107, 2.0], [a, L.b, L.low], [a, W.b107, L.high - 0.05]] as const)), K.gutter(L.a0 - 0.1, L.a1 + 0.2, L.b - 0.25, L.low, BROWN, -1),
    ...K.boards([a1, R.back], [a1, 63.9], 1.6, '#8b8169', '#665e4c'), Y.F.solid([[0, 1.92], [t, 1.92], [t, 2.0], [0, 2.0]], -0.05, 0.05, '#7d735d'), ...nearOnly([...range(n + 1).map((i) => { const s = 0.05 + (i * (t - 0.1)) / n; return Y.F.solid([[s - 0.05, 0], [s + 0.05, 0], [s + 0.05, 2.02], [s - 0.05, 2.02]], -0.05, 0.06, '#7d735d'); }), ...painted(Y.F, lattice, '#8b8169', 0.02), ...painted(Y.F, scrawl(7.4, 10.4, 0.7, 1.5, 3, 0.05, 23), '#c1bfb8', 0.045)]),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(17.5, P.b, 18.75, 89.2, '#a19d93'), ...chainLink(K, [[18.95, 89.25, 0.02], [a1 + 0.3, 89.25, 0.02], [a1 + 0.3, 86.8, 0.02]]), ...chainLink(K, [[17.35, 89.25, 0.02], [17.35, 87.2, 0.02]]), ...dustbin(K, 19.5, 88.5, '#3a4346'), ...dustbin(K, 20.3, 88.5, '#26364a'), ...dustbin(K, 22.1, 88.7, '#2f6a50'),
  ...shrub(K, a1 - 0.35, 87.45, 0.8, 2.0, 12), ...shrub(K, 21.4, 87.4, 0.55, 1.2, 14),
];

export default {
  osm: NO_107.osm, name: '107 Huron Street',
  style: 'blank', wall: BRICK, roof: '#4b4845', trim: BROWN, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(18.05, R.front), width: 0.9, height: 2.1, shape: 'rect' }],
  roofParts: [...h.roof({ k: 1, over: 0.25, colour: BOARD, kind: 'siding', mortar: GROOVE, board: TRIM }), ...upper(), ...porch(), ...side(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
