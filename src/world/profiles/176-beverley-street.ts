import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { dormer, type Slopes } from './kit/baldwin-north-gables.ts';
import { disc, GLASS, nearOnly, painted, shrub, WHITE, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { terraceHouse } from './kit/beverley-terrace.ts';
import { chainLink } from './kit/huron-baldwin-yard.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { NO_176, ORIELS, TERRACE as T } from './kit/huron-beverley-darcy-plan.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#7b3a36', SEAM = '#8b4c46', SIDE = '#96483d', TILES = '#5b4f49', LINE = '#4a403b', TRIM = '#c6c5be', E = T.end;
const S: Slopes = { front: [T.eave.b, T.eave.y], back: [E.b, E.y], ridge: [T.ridge.b, T.ridge.y] };
const h = terraceHouse(NO_176, T.south, T.party[0], { brick: BRICK, mortar: SEAM, frame: WHITE, sill: '#8f8a80', surface: 'painted-brick' }, { tiles: TILES, line: LINE, eaves: TRIM, beam: '#bfbeb7', column: '#c6c5be', floor: '#77736a' }, S), { K, F, a0, a1 } = h, P = T.porch, f = P.floor;

const back = (): RoofPart[] => {
  const q = (b0: number, y0: number, b1: number, y1: number): P3[] => [[a0, b0, y0], [a1, b0, y0], [a1, b1, y1], [a0, b1, y1]];
  return [...K.slope(q(E.b1, E.y1, E.b + 0.02, E.y), TILES, LINE, 0.12), ...deck(K, a0, E.back, -1.0, E.b1 + 0.2, E.y2 + 0.05, '#8d9092', '#b7b5ad', 0.1), K.hull(BRICK, [a1 - 0.03, T.mid, 7.1], [a1 - 0.2, T.mid, 7.1], [a1 - 0.03, 79, 7.1], [a1 - 0.2, 79, 7.1], [a1 - 0.03, E.b, E.y - 0.15], [a1 - 0.2, E.b, E.y - 0.15], [a1 - 0.03, 78, T.ridge.y - 0.15], [a1 - 0.2, 78, T.ridge.y - 0.15])];
};
const side = (): RoofPart[] => {
  const line: AB[] = [[E.back, E.y2 + 0.1], [E.b1, E.y1 + 0.05], [E.b, E.y + 0.05], [T.ridge.b, T.ridge.y + 0.05], [T.eave.b, T.eave.y + 0.05]], W = K.west(a0, E.back, T.wall), top = (b: number): number => { const i = Math.max(1, line.findIndex(([v]) => v >= b)), [b0, y0] = line[i - 1]!, [b1, y1] = line[i]!; return y0 + ((b - b0) / (b1 - b0)) * (y1 - y0); };
  const rows = 14, y0 = 6.4, up = T.ridge.y - 0.1, reach = (y: number): [number, number] => { let p: number = T.ridge.b, q: number = T.ridge.b; while (p > E.back && top(p - 0.05) > y) p -= 0.05; while (q < T.wall && top(q + 0.05) > y) q += 0.05; return [Math.max(E.back, p), Math.min(T.wall, q)]; };
  for (const [p, q, u, v] of [[70.4, 71.3, 4.6, 5.9], [73.5, 74.4, 4.75, 6.1], [73.1, 74.6, 2.5, 3.1], [76.6, 77.4, 2.1, 3.25]] as const) K.sash(W, p, q, u, v);
  return [
    ...K.rows([a0, E.back], [a0, T.wall], y0, up, rows, reach, { out: 0.014, colour: SIDE, kind: 'painted-brick', mortar: '#a3584c', depth: 0.3 }), K.course([[a0, E.back], [a0, T.wall]], 0, y0, 0.014, SIDE, 'painted-brick', '#a3584c'),
    ...line.slice(1).flatMap(([b1, y1], i): RoofPart[] => { const [b0, v0] = line[i]!; return [K.hull(SIDE, ...[a0 + 0.02, a0 + 0.24].flatMap((a): P3[] => [[a, b0, y0], [a, Math.min(b1, T.wall), y0], [a, b0, v0 - 0.06], [a, Math.min(b1, T.wall), (b1 > T.wall ? top(T.wall) : y1) - 0.06]])), K.hull(TRIM, ...[a0 - 0.09, a0 + 0.26].flatMap((a): P3[] => [[a, b0, v0 - 0.08], [a, b1, y1 - 0.08], [a, b0, v0 + 0.06], [a, b1, y1 + 0.06]]))]; }),
    ...K.stack(a0 + 0.36, 80.1, 0.62, 1.1, 8.6, 11.9, '#7c4a3e', SEAM, '#6d443a', 0), ...nearOnly(painted(W.F, scrawl(0.9, 5.0, 3.55, 4.1, 5, 0.06, 101), '#c1bfb8', 0.022)),
  ];
};
const porchRoof = (): RoofPart[] => {
  const y = P.deck - 0.12, e = P.b + 0.22, w = T.wall, c = -1.7, r = 1.15, Y = 5.1, p: P3[] = [[a0 - 0.25, e, y], [a1, e, y], [a1, w, 5.0], [a0 - 0.05, w, 5.0]];
  return [
    K.hull(TILES, ...p, [a0 - 0.25, w, y], [a1, w, y]), K.slates([p], 0.18, LINE), K.slab(a0 - 0.25, e - 0.06, a1, e + 0.02, y - 0.2, y - 0.01, TRIM), K.hull(TRIM, ...[a0 - 0.2, a0 - 0.12].flatMap((a): P3[] => [[a, w, y - 0.2], [a, P.b, y - 0.2], [a, P.b, y + 0.02], [a, w, 4.95]])), K.gutter(a0 - 0.25, a1, e + 0.02, y, TRIM),
    ...K.pitched('b', c, c - r, c + r, w + 0.4, e + 0.14, Y, y - 0.02, TILES, LINE, { thick: 0.08 }), K.hull(TRIM, ...[e - 0.02, e + 0.05].flatMap((b): P3[] => [[c - r + 0.1, b, y - 0.03], [c + r - 0.1, b, y - 0.03], [c, b, Y - 0.12]])), ...K.barge(c - r - 0.02, c + r + 0.02, y - 0.04, [c, Y + 0.01], e + 0.18, TRIM, 0.13),
  ];
};
const openings = (): RoofPart[] => {
  K.sash(F, -4.45, -2.25, 2.1, 3.62, { lights: 3, rail: 0.5 });
  return [...K.door(F, -1.5, -0.5, f, 3.45, { frame: TRIM, leaf: '#c3c2bb' }), ...nearOnly([F.F.solid(disc(F.s(-1.0), 2.85, 0.17, 10), 0, 0.1, GLASS), ...painted(F.F, [disc(F.s(-1.0), 2.85, 0.24, 10)], '#8f8d85', 0.085)])];
};
const attic = (): RoofPart[] => {
  const c = -3.2, w = 1.15, b = 82.0, D = K.lift(K.front(c - w, c + w, b), 0.02); K.sash(D, c - 0.72, c - 0.04, 8.62, 9.42, { sill: false }); K.sash(D, c + 0.04, c + 0.72, 8.62, 9.42, { sill: false });
  const tri: Pt[] = [[w - 0.95, 9.72], [w + 0.95, 9.72], [w, 10.55]];
  return [...dormer(K, c - w, c + w, b, T.ridge.b, h.up(b) - 0.1, 9.55, 10.95, { side: '#54433d', face: '#5f4540', tiles: TILES, line: LINE, trim: TRIM, over: 0.62 }), K.on(D, c - 0.84, c + 0.84, 8.5, 9.54, 0.02, TRIM), D.F.solid(tri, 0, 0.36, '#b3aea5')];
};
const yard = (): RoofPart[] => [K.paving(-2.35, 86.9, -1.05, 88.0, '#a19d93'), K.bed(-4.1, 86.5), ...dustbin(K, -0.45, 86.2, '#2f6a50'), ...dustbin(K, 0.15, 86.2, '#2c3138'), ...shrub(K, -4.6, 86.3, 0.55, 0.9, 51), ...chainLink(K, [[a0 - 0.25, 84.0, 0.02], [a0 - 0.25, 88.0, 0.02]])];
const rear = (): RoofPart[] => { const B = K.back(a0, -1.0, E.back), L = K.back(a0, -2.7, 62.8); K.sash(B, -4.4, -3.5, 4.3, 5.7); K.sash(B, -2.4, -1.6, 4.3, 5.7); K.sash(L, -4.6, -3.6, 1.2, 2.2); return [K.course([[-2.7, E.back], [-2.7, 62.8], [a0, 62.8], [a0, E.back]], 0, 2.8, 0.016, '#b9b8b1', 'siding', '#97968f'), ...deck(K, a0, 62.8, -2.7, E.back, 2.9, '#7f8284', TRIM, 0.05)]; };

export default {
  osm: NO_176.osm, name: '176 Beverley Street',
  style: 'blank', wall: BRICK, roof: TILES, trim: TRIM, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(-1.0, T.wall), width: 0.95, height: 3.4, shape: 'rect' }],
  roofParts: [
    ...h.roof(a0 + 0.02, a1), ...back(), ...side(), ...h.oriel(ORIELS.n176, 5.0, 7.08, '#bfbeb7', '#c6c5be'), ...h.porch({ cols: [[a0 + 0.25, false], [-2.6, false], [-0.8, false]], skirt: '#5b5148', lattice: '#77736a', pier: [BRICK, SEAM, '#a29c8f'], stair: T.stairs[0], steps: '#7d8277', rail: '#5f6a5c' }), ...porchRoof(), ...openings(), ...attic(), ...yard(), ...rear(), ...K.joinery(),
  ],
} satisfies BuildingProfile;
