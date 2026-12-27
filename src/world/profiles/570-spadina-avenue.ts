import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, forward, GLASS, houseKit, IRON, nearOnly, range, ringStones, shrub, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';
import { H570 as H, NO_570 } from './kit/spadina-willcocks-plan.ts';

const BRICK = '#7f4639', SEAM = '#8f7d70', SOFT = '#8a4a3c', STONE = '#8d8570', ROUGH = '#8b8370', TILES = '#625b51', LINE = '#4c463e', EAVES = '#232426', FRAME = '#8a8478', TAN = '#8f8672', STRING = '#5d342b';
const K = houseKit(NO_570, { brick: BRICK, mortar: SEAM, frame: FRAME, sill: STONE, shade: '#4c2a23' }), { hull, slab, on } = K, A = H.arch, [C, D] = H.corner, E = K.front(H.party, C[0], 0), Q = K.side([...C], [...D]), q = Q.F.length / 2, cant = { F: Q.F, s: (x: number): number => x }, N = K.east(H.north, H.back, D[1]);
const x0 = A.a - A.half, x1 = A.a + A.half, right: [number, number][] = [[x1, 0], [...C], [...D], [H.north, H.back]], left: [number, number][] = [[H.party, 0], [x0, 0]], all: [number, number][] = [[H.party, 0], [...C], [...D], [H.north, H.back]];

const walls = (): RoofPart[] => {
  type S = typeof E;
  const head = (T: S, a: number, b: number, y: number): RoofPart[] => { const s0 = Math.min(T.s(a), T.s(b)) - 0.1, s1 = Math.max(T.s(a), T.s(b)) + 0.1, n = 9, w = (s1 - s0) / n; return nearOnly(range(n).map((i) => T.F.solid([[s0 + w * i + 0.01, y + 0.02], [s0 + w * (i + 1) - 0.01, y + 0.02], [s0 + w * (i + 1) - 0.01, y + 0.26], [s0 + w * i + 0.01, y + 0.26]], -0.03, 0.025, SOFT))); };
  const low = (T: S, a: number, b: number, y0 = 1.9, y1 = 3.9): RoofPart[] => { K.sash(T, a, b, y0, y1, { rail: 0.3 }); return [on(T, a - 0.14, b + 0.14, y1 + 0.03, y1 + 0.3, 0.05, STONE)]; }, up = (T: S, a: number, b: number, y0 = 5.32, y1 = 7.05): RoofPart[] => { K.sash(T, a, b, y0, y1, { rail: 0.3 }); return head(T, a, b, y1); };
  return [
    ...low(E, 7.38, 8.6), ...up(E, 7.42, 8.62), ...up(E, 4.72, 5.44), ...low(cant, q - 0.38, q + 0.38), ...up(cant, q - 0.38, q + 0.38), ...low(N, -5.6, -4.8, 2.2, 3.7), ...up(N, -8.2, -7.4), on(E, 7.45, 8.55, 0.14, 0.86, 0.1, '#3a3632'), on(E, 7.5, 8.5, 0.2, 0.8, 0.12, GLASS), on(N, -6.4, -5.4, 0.18, 0.82, 0.1, '#3a3632'),
    ...[left, right].flatMap((p) => [K.course(p, 0, 0.92, 0.09, ROUGH, 'rough-stone', '#5f594b'), K.course(p, 0.94, 1.24, 0.05, SOFT, 'brick', SEAM), K.course(p, 1.74, 1.88, 0.07, STONE)]), K.course(all, 4.28, 4.38, 0.06, STRING), K.course(all, 7.35, 7.44, 0.05, STRING), on(E, 3.25, 3.43, 0.92, 8.1, 0.05, BRICK),
    ...K.pipe(E, 9.25, 0.2, 8.0, EAVES, 0.35), ...K.pipe(N, -2.6, 0.9, 7.2, '#b5b4ae'), ...nearOnly([on(N, -4.6, -2.6, 0.95, 1.05, 0.14, '#b5b4ae'), on(E, 2.95, 9.4, 4.06, 4.09, 0.05, '#8d8a80'), on(E, 8.95, 9.15, 4.1, 4.28, 0.22, '#b9b8b2')]),
  ];
};
const entrance = (): RoofPart[] => {
  const F = E.F, c = E.s(A.a), r = A.half, n = 12, top = A.top + 0.06, rise = A.top - A.spring - 0.02, at = (i: number): Pt => { const t = (i * Math.PI) / n; return [c - r * Math.cos(t), A.spring + rise * Math.sin(t)]; }, W = K.front(x0, x1, A.b), f = H.floor, steps = 6;
  K.sash(W, 5.35, 6.1, 1.95, 3.35, { rail: 0.3 });
  return [
    ...range(n).map((i) => { const [s0, y0] = at(i), [s1, y1] = at(i + 1); return F.solid([[s0, y0], [s1, y1], [s1, top], [s0, top]], -0.3, 0.02, BRICK); }), ...[0.02, 0.27].flatMap((d) => nearOnly(ringStones(F, c, 2 * r + 2 * d, A.spring, SOFT, { deep: 0.22, out: 0.05, k: 25, t0: 0, rise: rise + d }))), F.solid([[c - 0.12, A.top - 0.12], [c + 0.12, A.top - 0.12], [c + 0.16, 4.2], [c - 0.16, 4.2]], 0, 0.14, STONE),
    slab(x0, A.b, x1, 0, 0, f, STONE), slab(x0 - 0.02, A.b, x1 + 0.02, -0.02, A.top + 0.02, A.top + 0.12, '#6f6a60'), ...K.door(W, 3.85, 4.85, f, 3.45, { frame: '#7d7058', leaf: '#8b7c60', panes: [[0.14, 0.12, 0.86, 0.94]], light: 0.3, knob: 'l' }), ...nearOnly([on(W, 4.95, 5.2, f, 3.4, 0.05, '#7d7058')]),
    ...K.flight(x0 + 0.1, x1 - 0.1, 0, f, steps, 0.3, STONE), ...houseNumber(forward(F, 0.055), E.s(3.38) + 0.02, 1.36, 0.22, '570', '#b5ab8d', 0.012, 0.13), ...nearOnly([hull(IRON, ...[x1 - 0.18, x1 - 0.14].flatMap((a): P3[] => [[a, 0, 2.05], [a, 1.4, 1.1], [a, 0, 2.1], [a, 1.4, 1.15]]))]), slab(x0 + 0.3, 1.45, x1 - 0.6, 1.8, 0, 0.04, CONCRETE), K.paving(4.0, 1.7, 6.1, 4.75, CONCRETE),
  ];
};
const roofs = (): RoofPart[] => {
  const y0 = 8.2, y1 = 11.6, d0 = -9.0, d1 = -5.2, p = H.party, e = H.north + 0.22, under = (b: number): number => Math.min(y1, y0 + (b > d1 ? (0.42 - b) / (0.42 - d1) : (b + 13) / (d0 + 13)) * (y1 - y0)) - 0.14, b0 = H.back + 0.05, b1 = D[1];
  for (const b of [-5.0, -9.2]) K.sash(N, b - 0.35, b + 0.35, 8.9, 10.2, { rail: 0.4 });
  const dormer = (at: number, w: number, foot: number, eave: number, peak: number, brick: boolean): RoofPart[] => {
    const v = 0.03, over = brick ? 0.32 : 0.24, S = K.front(at - w, at + w, v), face = brick ? BRICK : TAN, z = 0.3;
    return [
      hull(face, ...[v - 0.02, -3].flatMap((b): P3[] => [[at - w, b, foot], [at + w, b, foot], [at - w, b, eave], [at + w, b, eave], [at, b, peak - 0.14]])), ...(brick ? [K.course([[at - w, v], [at + w, v]], foot, eave, 0, BRICK, 'brick', SEAM, { depth: 0.2 })] : []),
      ...([-1, 1] as const).flatMap((j) => [...K.slope([[at + j * (w + over), v + z, eave - 0.2], [at, v + z, peak], [at, -3.2, peak], [at + j * (w + over), -3.2, eave - 0.2]], TILES, LINE, 0.1), hull(TAN, ...[v + z + 0.04, v + z - 0.02].flatMap((b): P3[] => [[at + j * (w + over), b, eave - 0.2], [at, b, peak + 0.02], [at + j * (w + over), b, eave - 0.44], [at, b, peak - 0.26]]))]),
      ...(brick ? K.arched(S, at, foot + 0.42, 0.95, 1.3, { ring: SOFT, sill: STONE, frame: '#a19d92' }) : (K.sash(S, at - 0.36, at + 0.36, foot + 0.35, eave - 0.05, { rail: 0.4, sill: TAN }), [])),
    ];
  };
  return [
    hull(TILES, ...[p, H.north - 0.1].flatMap((a): P3[] => [[a, 0.42, y0], [a, -13, y0], [a, 0.42, y0 - 0.12], [a, -13, y0 - 0.12], [a, d0, y1 - 0.02], [a, d1, y1 - 0.02]])), ...K.slope([[p, 0.42, y0], [e, 0.42, y0], [e, d1, y1], [p, d1, y1]], TILES, LINE, 0.12), ...K.slope([[p, -13, y0], [e, -13, y0], [e, d0, y1], [p, d0, y1]], TILES, LINE, 0.12), slab(p, d0 + 0.1, e - 0.05, d1 - 0.1, y1 - 0.02, y1 + 0.05, '#4a4c4e'),
    hull(BRICK, ...[H.north + 0.23, H.north - 0.2].flatMap((a): P3[] => [[a, b0, 7.9], [a, b1, 7.9], [a, b0, under(b0)], [a, b1, under(b1)], [a, d0, y1 - 0.12], [a, d1, y1 - 0.12]]).map(([a, b, y]): P3 => [Math.min(a, H.north + 0.02), b, y])), ...K.rows([H.north, 0], [H.north, H.back], 8.0, y1 - 0.15, 13, (y) => { const t = (y + 0.14 - y0) / (y1 - y0); return [Math.max(b0, -13 + t * (d0 + 13)), Math.min(b1, 0.42 - t * (0.42 - d1))]; }),
    slab(H.north, d0, e, d1, y1 - 0.14, y1 + 0.02, EAVES), hull(EAVES, ...[e + 0.03, e - 0.03].flatMap((a): P3[] => [[a, 0.42, y0 + 0.02], [a, d1, y1 + 0.03], [a, 0.42, y0 - 0.2], [a, d1, y1 - 0.2]])), hull(EAVES, ...[e + 0.03, e - 0.03].flatMap((a): P3[] => [[a, -13, y0 + 0.02], [a, d0, y1 + 0.03], [a, -13, y0 - 0.2], [a, d0, y1 - 0.2]])),
    slab(p, -0.05, C[0], 0.44, 8.02, y0 - 0.02, EAVES), hull(EAVES, ...[8.02, 8.18].flatMap((y): P3[] => [[C[0] - 0.1, 0.44, y], [e, 0.44, y], [e, D[1] - 0.1, y], [C[0] - 0.1, -0.1, y]])), K.course([[H.party, 0], [...C], [...D]], 7.78, 8.05, 0.16, EAVES),
    ...dormer(5.1, 0.58, 8.0, 9.35, 10.15, false), ...dormer(8.25, 0.86, 7.95, 9.55, 10.55, true), ...K.stack(H.north - 0.32, -6.0, 0.55, 0.95, 10.9, 12.8, '#8a7a5f', '#6f6350', '#77705f', 0), slab(9.3, -11.3, 10.1, -10.6, 10.0, 10.7, '#5a5d5f'),
  ];
};
const rear = (): RoofPart[] => {
  const R = H.rear, L = H.low, B = K.back(R.a0, R.a1, R.b), y = R.top + 0.1;
  K.sash(B, 4.4, 5.3, 4.9, 6.6); K.sash(B, 8.9, 9.8, 5.3, 6.8); K.sash(B, 4.4, 5.3, 1.6, 3.2); K.sash(K.back(L.a0, L.a1, L.b), 8.6, 9.7, 1.4, 2.7);
  return [
    ...deck(K, R.a0, R.b, R.a1, H.back - 0.05, R.top, '#55585b', '#4c3a33'), ...deck(K, L.a0, L.b, L.a1, R.b - 0.05, L.top, '#6d675d', '#4c3a33'), ...K.fence([[6.4, -13.4, y], [6.4, -18.9, y], [10.5, -18.9, y], [10.5, -13.4, y]], 1.0, '#8a7a62', { pitch: 0.15, width: 0.05, thick: 0.05 }), ...K.door(B, 6.2, 7.1, 0.1, 2.2, { frame: '#a5a299', leaf: '#6b655c' }),
    K.bed(8.7, 1.85), ...shrub(K, 8.7, 1.8, 0.5, 0.6, 5701, ['#5f7a35', '#74893c', '#4a612b']), slab(9.7, 0.2, 10.5, 0.75, 0, 0.6, '#8b9094'), slab(9.65, 0.15, 10.55, 0.8, 0.6, 0.68, '#9ca1a4'), ...dustbin(K, 11.6, -3.4, '#26324a'),
  ];
};

export default {
  osm: NO_570.osm, name: '570 Spadina Avenue',
  style: 'blank', wall: BRICK, roof: TILES, trim: STONE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(4.35, A.b), width: 0.9, height: 3.2, shape: 'rect' }],
  roofParts: [...walls(), ...entrance(), ...roofs(), ...rear(), ...K.joinery()],
} satisfies BuildingProfile;
