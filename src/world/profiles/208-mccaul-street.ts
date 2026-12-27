import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, range } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { spindles } from './kit/huron-gabled.ts';
import { NO_208, P208 as H } from './kit/mccaul-west-plan.ts';
import { arched, westHouse } from './kit/mccaul-west-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const PAINT = '#8f3a34', SEAM = '#7c302b', WHITE = '#cfcdc7', STONE = '#a99a80', RED = '#6d3c33', RUST = { tiles: RED, line: '#5b3029' }, GREY = { tiles: '#51565a', line: '#43484b' }, DARK = '#332a26', BEIGE = '#b9b096', PAVING = '#865244';
const COAT = { colour: PAINT, kind: 'painted-brick' as const, mortar: SEAM }, SIDING = { colour: BEIGE, kind: 'siding' as const, mortar: '#a79e85' };
const T = westHouse(NO_208, { brick: PAINT, mortar: SEAM, frame: WHITE, sill: STONE, surface: 'painted-brick' }, H.S, [H.a0, H.a1]), { K, slab, skin } = T, F = T.face(H.face), Q = T.face(H.side);

const front = (): RoofPart[] => {
  const box = ([p, q]: readonly [number, number], b: number): RoofPart => skin([[p, H.wall], [p, b], [q, b], [q, H.wall]], 0, 6.4, COAT), [g0, g1, g2] = H.gables as readonly [typeof H.gables[number], typeof H.gables[number], typeof H.gables[number]];
  const zigzag = (p: number, q: number, y0: number, y1: number): RoofPart[] => { const n = 9, w = (q - p) / n; return nearOnly([K.on(Q, p, q, y0, y1, 0.045, '#4c4a45', 0), ...[0, 0.24].flatMap((d) => range(n).map((i) => { const s = Q.s(p + i * w), t = s + w, u = i % 2 ? 0.14 : 0, v = i % 2 ? 0 : 0.14, y = y0 + 0.06 + d; return Q.F.solid([[s, y + u], [t, y + v], [t, y + v + 0.06], [s, y + u + 0.06]], 0.04, 0.06, '#a9a08a'); }))]); };
  return [
    skin([[H.a0, H.wall], [H.a1, H.wall]], 0, 6.4, COAT), box(H.left, H.side), box(H.right, H.side), box(H.mid, H.face), ...([[H.left, H.side], [H.right, H.side], [H.mid, H.face]] as const).map(([[p, q], b]) => K.course([[p, H.wall], [p, b], [q, b], [q, H.wall]], 0, 0.32, 0.11, '#7a6f68')),
    ...T.twin(Q, 68.24, 69.9, 4.36, 6.18, 0.16, WHITE, STONE), K.on(Q, 67.95, 70.2, 6.24, 6.52, 0.05, STONE), ...T.twin(Q, 75.72, 77.4, 4.42, 6.24, 0.16, WHITE, RED), K.course([[H.left[0], H.wall], [H.left[0], H.side], [H.left[1], H.side], [H.left[1], H.wall]], 3.24, 3.5, 0.12, STONE),
    ...T.twin(Q, 68.14, 69.92, 1.12, 3.16, 0.14, WHITE, STONE), ...zigzag(68.22, 69.84, 2.68, 3.1), ...T.twin(Q, 75.42, 77.22, 1.05, 3.12, 0.14, DARK, RED), ...zigzag(75.5, 77.14, 2.64, 3.06), Q.F.solid([[Q.s(76.0), 3.62], [Q.s(76.65), 3.62], [Q.s(76.5), 3.36], [Q.s(76.33), 3.28], [Q.s(76.15), 3.36]], -0.03, 0.05, STONE),
    ...[[71.66, 72.32], [73.62, 74.34]].flatMap(([p, q]) => { K.sash(F, p!, q!, 4.44, 6.32, { rail: 0, sill: STONE }); return []; }), K.on(F, 71.45, 72.55, 6.36, 6.66, 0.05, STONE), K.on(F, 72.68, 72.9, 6.5, 6.72, 0.05, '#c9c4b8'),
    ...[g0, g1, g2].flatMap((G, i) => { const b = i === 1 ? H.face : H.side; return [...T.crest(G, b, RUST, { board: WHITE, deep: 0.2, over: 0.42, fill: COAT, ledge: false }), ...arched(K, G, b + 0.4, i === 1 ? 1.62 : 1.02, i === 1 ? 1.75 : 0.95, { board: WHITE, cut: '#8a8781', brackets: i === 1 ? 0.62 : 0.5 }), slab(G.a - G.half + 0.05, b - 0.05, G.a - G.half + 0.42, b + 0.38, G.foot - 0.12, G.foot + 0.05, WHITE), slab(G.a + G.half - 0.42, b - 0.05, G.a + G.half - 0.05, b + 0.38, G.foot - 0.12, G.foot + 0.05, WHITE)]; }),
  ];
};
const doors = (): RoofPart[] => {
  const m = H.party, y = H.floor, S = H.stoop, half = (p: number, q: number, t: { tiles: string; line: string }): RoofPart[] => [...K.slope([[p, 0.12, 3.32], [q, 0.12, 3.32], [q, H.face, 4.22], [p, H.face, 4.22]], t.tiles, t.line, 0.1), slab(p, 0.06, q, 0.14, 3.18, 3.34, p < m ? WHITE : '#6d6a66')];
  const leaf = (p: number, q: number, k: 'l' | 'r', tint: string): RoofPart[] => [...T.door(F, p, q, y, 3.2, { frame: DARK, leaf: tint, light: 0.36, panes: [[0.18, 0.5, 0.82, 0.84]], knob: k }), ...nearOnly([[0.12, 0.44], [0.56, 0.88]].flatMap(([u, v]) => { const w = q - p; return [K.on(F, p + w * u!, p + w * v!, y + 0.18, y + 0.62, 0.105, '#54463d'), K.on(F, p + w * u!, p + w * v!, y + 0.72, y + 1.12, 0.105, '#54463d')]; }))];
  return [
    ...leaf(71.42, 72.66, 'l', '#3b312b'), ...leaf(73.28, 74.46, 'r', '#28231f'), ...half(70.7, m, RUST), ...half(m, 75.0, GREY), K.hull(PAINT, ...[70.76, 74.94].flatMap((a): [number, number, number][] => [[a, 0, 3.24], [a, H.face, 3.24], [a, H.face, 4.1]])), slab(70.75, H.face, 74.95, 0.08, 3.2, 3.24, '#a9a398'),
    ...[71.0, 74.72].flatMap((a) => [slab(a - 0.05, H.face, a + 0.05, H.face + 0.1, 2.2, 3.22, a < m ? WHITE : DARK), K.hull(a < m ? WHITE : DARK, ...[a - 0.04, a + 0.04].flatMap((v): [number, number, number][] => [[v, H.face + 0.05, 2.25], [v, H.face + 0.05, 2.5], [v, H.face + 0.8, 3.22], [v, H.face + 0.55, 3.22]]))]),
    slab(S.a0, H.face, S.a1, S.b, 0, y, '#99958b'), slab(S.a0, S.b - 0.1, S.a1, S.b + 0.34, 0, y / 2, '#a5a198'), ...houseNumber(F.F, F.s(72.04), 2.93, 0.15, '208', '#c9b98d', 0.1), ...houseNumber(F.F, F.s(73.87), 2.93, 0.15, '210', '#c9b98d', 0.1), ...nearOnly([K.on(F, 72.78, 72.98, 1.75, 2.05, 0.05, '#c2b69b'), K.on(F, 72.8, 73.05, 1.3, 1.6, 0.09, '#1f2022'), K.on(F, 74.56, 74.76, 1.25, 1.6, 0.09, '#1f2022')]),
  ];
};
const roofs = (): RoofPart[] => {
  const L = H.lift, [r, z] = H.S.back, y = 7.0;
  T.lights(T.rearFace(L.b0), [[69.3, 7.2, 8.6, 0.5], [71.6, 7.2, 8.6, 0.6]]);
  return [
    ...T.slopes(H.a0 - 0.12, H.a1 + 0.12, H.wall, RUST, WHITE, WHITE), skin([[H.a0, H.back], [H.a0, H.wall]], 0, 6.4, COAT), skin([[H.a1, H.wall], [H.a1, H.back]], 0, 6.4, SIDING), ...T.end(H.a0, -1, H.back, H.wall, SIDING), ...T.end(H.a1, 1, H.back, H.wall, SIDING), ...T.rake(H.a0 - 0.12, -1, WHITE), ...T.rake(H.a1 + 0.12, 1, '#4a4e52'), skin([[H.a1, H.back], [H.a0, H.back]], 0, 6.3, SIDING),
    ...deck(K, L.a0, L.b0, L.a1, L.b1, L.top, '#585d60', '#7d7a74', 0.1), skin([[L.a1, L.b1], [L.a1, L.b0], [L.a0, L.b0], [L.a0, L.b1]], 6.0, L.top - 0.05, { colour: '#6f7478', kind: 'siding', mortar: '#62676b' }), ...[69.4, 71.0].map((a) => slab(a, -8.6, a + 0.95, -7.5, L.top, L.top + 0.14, GLASS)), ...T.skylight(74.6, 75.4, -8.6, -7.7), ...T.skylight(75.8, 76.6, -8.6, -7.7), ...T.skylight(74.6, 75.4, -10.9, -10.2), ...K.stack(68.3, -4.9, 0.5, 0.7, 7.6, 9.9, '#7a4538', '#673a2f', STONE, 1), slab(H.a0, r, H.a1, r + 0.05, z - 0.3, z - 0.1, WHITE), ...nearOnly([slab(77.4, -5.2, 77.7, -4.9, y, 10.4, '#8d9194')]),
  ];
};
const behind = (): RoofPart[] => {
  const D = H.deck, R = H.rear, y = D.top + 0.05, W = '#9b7a5c'; T.lights(T.right(R.a1), [[-18.6, 3.9, 5.2, 0.42], [-18.6, 1.1, 2.5, 0.42]]); T.lights(T.right(D.a1), [[-13.6, 3.9, 5.3, 0.42]]);
  return [
    ...T.rear(D.a0, D.a1, D.b, D.top, SIDING, { deck: '#8b7a66', rim: '#8d8478', from: H.back }), ...T.rear(R.a0, R.a1, R.b, R.top, SIDING, { deck: '#6b5247', rim: '#8d8478', from: D.b, at: [70.8, 74.4], rows: [[3.8, 5.2], [1.0, 2.6]] }), ...spindles(K, D.a0 + 0.05, D.a1 - 0.05, D.b + 0.08, y, y + 1.0, W), slab(72.35, D.b, 72.43, H.back, y, y + 1.6, W),
    ...([D.a0 + 0.06, D.a1 - 0.06] as const).map((a) => slab(a - 0.03, D.b, a + 0.03, H.back, y + 0.1, y + 1.0, W)), slab(69.0, -13.6, 70.6, -12.4, y, y + 0.45, '#6d7f64'), ...nearOnly([slab(73.6, -14.8, 74.3, -14.1, y, y + 0.7, '#6f5a47')]),
  ];
};
const yard = (): RoofPart[] => [slab(H.a0, -1.6, 78.7, 3.65, 0, 0.1, PAVING), ...nearOnly([...range(11).map((i) => slab(H.a0 + 0.05, -1.2 + i * 0.44, 78.65, -1.18 + i * 0.44, 0.09, 0.105, '#744639')), ...range(24).map((i) => slab(H.a0 + 0.3 + i * 0.45, 0.6, H.a0 + 0.32 + i * 0.45, 3.6, 0.09, 0.105, '#744639'))]), ...[[67.95, '#26364a'], [68.65, '#33373a'], [69.35, '#26364a'], [70.05, '#26364a']].flatMap(([a, c]) => dustbin(K, a as number, -0.5, c as string)), slab(76.0, -1.2, 77.4, -0.3, 0, 0.3, '#8b8a87')];
export default {
  osm: NO_208.osm, name: '208-210 McCaul Street', style: 'blank', wall: PAINT, roof: RED, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(72.04, H.face), width: 1.15, height: 3.2, shape: 'rect' }, { wall: K.ab(73.87, H.face), width: 1.1, height: 3.2, shape: 'rect' }], roofParts: [...front(), ...doors(), ...roofs(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
