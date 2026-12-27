import type { BuildingProfile, RoofPart } from '../../appearance/profile.ts';
import { endWall, gable, mainRoof } from './baldwin-north-gables.ts';
import { CONCRETE, GLASS, houseKit, nearOnly, range, shrub, type P3 } from './baldwin-north-pieces.ts';
import { houseNumber } from './baldwin-south-pieces.ts';
import { BLOCK as B, NO_239, NO_241 } from './beverley-east-plan.ts';
import { WALK, yards } from './beverley-west-pieces.ts';
import { verge } from './spadina-crescent-pieces.ts';

const BRICK = '#70533f', SEAM = '#665045', DEEP = '#634535', BROWN = '#53372d', TILES = '#5f4b3e', LINE = '#4e3d33', FRAME = '#6e5a4c', RAIL = '#443630', FLAT = '#5d6165', VEIL = '#8b8d88';
export interface BlockHalf { k: 1 | -1; no: string;  upper: readonly (readonly [number, number])[]; attic: readonly (readonly [number, number])[]; ground: readonly [number, number]; cellar: readonly (readonly [number, number])[]; doors: readonly (readonly [number, number])[]; pipes: readonly number[]; flat?: string }
export function blockHalf(h: BlockHalf): BuildingProfile {
  const house = h.k < 0 ? NO_241 : NO_239, K = houseKit(house, { brick: BRICK, mortar: SEAM, frame: FRAME, sill: DEEP, shade: '#3c2a22' }), { slab, hull } = K, { party, wall, back, slopes: S, porch: P, steps: Q, tower: T, balcony: V } = B, end = h.k < 0 ? B.a0 : B.a1, lo = Math.min(end, party), hi = Math.max(end, party), side = (p: number, q: number): [number, number] => (h.k < 0 ? [p, party] : [party, q]);
  const F = K.lift(K.front(lo, hi, wall), 0.03), D = K.lift(K.front(lo, hi, P.b), 0.03), E = K.lift(K.back(lo, hi, back), 0.03), O = K.lift(h.k < 0 ? K.west(end, back, wall) : K.east(end, back, wall), 0.03), W = K.lift(K.back(...side(T.a0, T.a1), T.b), 0.03), over = h.k * 0.14, outer = Math.min(end + over, party), inner = Math.max(end + over, party), flat = h.flat ?? FLAT;
  const [p0, p1] = side(P.a0, P.a1), [s0, s1] = side(Q.a0, Q.a1), [t0, t1] = side(T.a0, T.a1), jamb = h.k < 0 ? P.a0 : P.a1, twin = (p: number, q: number, y0: number, y1: number, rail: number, tint?: string): RoofPart[] => { K.sash(F, p, q, y0, y1, { rail, tint }); return nearOnly([K.on(F, (p + q) / 2 - 0.025, (p + q) / 2 + 0.025, y0, y0 + (y1 - y0) * (rail || 1), 0.075, FRAME, 0), K.on(F, p - 0.08, q + 0.08, y1 + 0.04, y1 + 0.24, 0.012, DEEP)]); };

  const roof = (): RoofPart[] => [
    ...mainRoof(K, outer, inner, S, TILES, LINE), ...B.gables.filter((a) => (a < party) === (h.k < 0)).flatMap((a) => { const G = { a, ...B.gable }; return [...gable(K, G, wall, G.foot - 0.1, [Math.max(lo, a - 1.5), Math.min(hi, a + 1.5)], S, TILES, LINE, 0.42), ...verge(K, a, G.half + 0.02, G.foot, G.y + 0.02, wall + 0.47, wall, BROWN, 0.2, '#6d5a4e')]; }),
    ...endWall(K, end, h.k, P.b, wall, 6.8, S), ...[outer, inner].filter((a) => a !== party).map((a) => hull(BROWN, ...[a, a + h.k * 0.05].flatMap((v): P3[] => [[v, S.front[0], S.front[1]], [v, S.ridge[0], S.ridge[1] + 0.03], [v, S.front[0], S.front[1] - 0.24], [v, S.ridge[0], S.ridge[1] - 0.3]]))),
    slab(lo, back - 0.12, hi, S.back[0], B.top - 0.02, B.top + 0.06, flat), slab(lo, back - 0.18, hi, back + 0.06, B.top - 0.18, B.top + 0.12, BROWN), slab(Math.min(end + h.k * 0.12, end - h.k * 0.1), back - 0.18, Math.max(end + h.k * 0.12, end - h.k * 0.1), S.back[0], B.top - 0.18, B.top + 0.12, BROWN),
    slab(t0 - 0.12, T.b - 0.15, t1 + 0.12, back, T.top - 0.02, T.top + 0.14, BROWN), slab(t0, T.b - 0.02, t1, back, T.top + 0.12, T.top + 0.18, flat), ...[-8.6].map((b) => slab(party + h.k * 2.9 - 0.45, b - 0.45, party + h.k * 2.9 + 0.45, b + 0.45, B.top, B.top + 0.32, '#b7bab8')), slab(party + h.k * 1.2 - 0.4, -19.0, party + h.k * 1.2 + 0.4, -18.2, T.top + 0.1, T.top + 0.36, '#b7bab8'),
    ...K.stack(end - h.k * 0.45, -10.0, 0.5, 1.5, B.top - 0.1, B.top + 1.1, BRICK, SEAM, DEEP, 0), ...nearOnly(B.gables.filter((a) => (a < party) === (h.k < 0)).map((a) => slab(a + 1.42, -3.62, a + 1.66, -3.4, 10.05, 10.5, '#b4b3ad'))),
    ...h.pipes.flatMap((a) => K.pipe(F, a, 0.1, 6.8, BROWN, 0.3)),
  ];
  const front = (): RoofPart[] => [
    ...h.upper.flatMap(([p, q]) => twin(p, q, 4.36, 6.2, 0.27, VEIL)), ...h.attic.flatMap(([p, q]) => twin(p, q, 7.45, 8.6, 0)), ...twin(...h.ground, 1.36, 3.23, 0.27, VEIL), ...h.cellar.flatMap(([p, q]) => twin(p, q, 0.12, 0.52, 0)),
    slab(p0, P.b, p1, P.edge, 0, P.floor, CONCRETE), slab(p0, P.b, p1, wall, P.clear - 0.06, P.clear, '#5d4c41'), K.course([[p0, P.b], [p1, P.b]], P.floor, P.clear, 0.02, BRICK, 'brick', SEAM), slab(Math.min(jamb, jamb - h.k * 0.05), P.b, Math.max(jamb, jamb - h.k * 0.05), wall, P.floor, P.clear, DEEP),
    slab(p0 - (h.k < 0 ? 0.12 : 0), wall - 0.05, p1 + (h.k > 0 ? 0.12 : 0), P.edge + 0.12, P.clear + 0.02, P.clear + 0.16, BROWN), slab(p0, wall - 0.02, p1, wall + 0.05, P.clear - 0.08, P.clear + 0.3, DEEP),
    ...h.doors.flatMap(([p, q]) => K.door(D, p, q, P.floor, 3.2, { frame: '#4b3a31', leaf: '#3a2b25', knob: h.k < 0 ? 'r' : 'l' })), ...houseNumber(D.F, D.s(h.k < 0 ? 11.2 : 15.95), 2.5, 0.14, h.no, '#c9c6ba', 0.02), ...nearOnly(range(2).map((i) => { const a = h.k < 0 ? 11.12 : 15.85; return K.on(D, a + i * 0.16 - 0.06, a + i * 0.16 + 0.08, 1.9, 2.25, 0.12, '#2b2624'); })),
    ...K.flight(s0, s1, P.edge, P.floor, Q.n, Q.tread, CONCRETE), ...K.fence([[jamb - h.k * 0.04, P.edge - 0.04, P.floor], [h.k < 0 ? s0 : s1, P.edge - 0.04, P.floor], [h.k < 0 ? s0 : s1, P.edge + Q.tread * 5, 0.2]], 0.92, RAIL, { pitch: 0.13 }),
    ...(() => { const [u, v] = h.k < 0 ? [end + 0.1, 11.3] : [15.05, end - 0.1]; return [...K.fence([[u, wall + 0.1, 0.12], [u, 0.6, 0.12], [v, 0.6, 0.12], [v, -0.35, 0.12]], 0.95, RAIL, { pitch: 0.13 }), slab(u - 0.08, 0.5, v + 0.08, 0.72, 0, 0.16, CONCRETE)]; })(),
  ];
  const yard = (): RoofPart[] => {
    const [u, v] = h.k < 0 ? [7.6, 11.35] : [15.4, 20.0], wood = '#7b6850';
    return [slab(u, 0.85, v, 2.1, 0, 0.2, '#5a4c3c'), ...([[u - 0.05, 0.78, v + 0.05, 0.9], [u - 0.05, 2.05, v + 0.05, 2.18], [u - 0.05, 0.8, u + 0.07, 2.16], [v - 0.07, 0.8, v + 0.05, 2.16]] as const).map(([a, b, c, d]) => slab(a, b, c, d, 0, 0.27, wood)), ...range(6).flatMap((i) => shrub(K, u + 0.45 + ((v - u - 0.9) * i) / 5, 1.35 + (i % 2) * 0.3, 0.26 + (i % 3) * 0.04, 0.55 + (i % 2) * 0.12, 2390 + i + (h.k > 0 ? 9 : 0), i % 2 ? ['#6f7a40', '#7c874c', '#586235'] : ['#5b7a3a', '#6f8c48', '#48622f']))];
  };
  const rear = (): RoofPart[] => {
    const [u, v] = h.k < 0 ? [end + 0.45, T.a0] : [T.a1, end - 0.45], pier = h.k < 0 ? u : v, a = party + h.k * 1.55;
    for (const [y0, y1] of [[3.5, 4.6], [6.3, 7.4]] as const) K.sash(W, a - 0.45, a + 0.45, y0, y1, { rail: 0 });
    for (const y of V.floors) K.sash(E, (u + v) / 2 - 1.0, (u + v) / 2 + 1.0, y + 0.08, y + 2.15, { rail: 0, sill: false, lights: 2 });
    for (const b of [-7.5, -12.8]) for (const y of [1.6, 4.5, 7.4]) K.sash(O, b - 0.4, b + 0.4, y, y + 1.2, { rail: 0 });
    return [
      ...V.floors.flatMap((y) => [slab(u, V.b, v, back, y - 0.18, y, '#8a867d'), ...K.fence([[u + 0.1, V.b + 0.06, y], [v, V.b + 0.06, y]], 1.0, RAIL, { pitch: 0.13 })]), K.block4(pier - 0.25, V.b - 0.1, pier + 0.25, V.b + 0.9, 0, 9.3, BRICK, 'brick', SEAM), hull(BROWN, [u - 0.3, V.b - 0.35, 9.1], [v, V.b - 0.35, 9.1], [u - 0.3, back, 9.6], [v, back, 9.6], [u - 0.3, V.b - 0.35, 9.26], [v, V.b - 0.35, 9.26], [u - 0.3, back, 9.76], [v, back, 9.76]),
      ...K.door(W, party + h.k * 1.0 - 0.45, party + h.k * 1.0 + 0.45, 0.05, 2.2, { frame: BROWN, leaf: '#5a3a30' }),
    ];
  };
  return {
    osm: house.osm, name: `${h.no} Beverley Street`, style: 'blank', wall: BRICK, roof: flat, trim: BROWN, glass: GLASS, surface: 'brick', mortar: SEAM,
    doors: h.doors.map(([p, q]) => ({ wall: K.ab((p + q) / 2, P.b), width: 0.8, height: 2.05, shape: 'rect' as const })), roofParts: [...roof(), ...front(), ...yard(), ...rear(), ...yards(K, house, [WALK, '#837f77', false, '#8a867d']), ...K.joinery()],
  };
}
