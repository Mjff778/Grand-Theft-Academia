import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bayOf, tall } from './kit/baldwin-north-end.ts';
import { halfHouse } from './kit/baldwin-north-halves.ts';
import { bar, GLASS, IRON, nearOnly, painted, range, shrub, stroke, WHITE, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { backWindows, pickets } from './kit/baldwin-south-east.ts';
import { BAYS_CORNER, CORNER as T, SO_CORNER, TURRET } from './kit/baldwin-south-end-plan.ts';

const BRICK = '#7f4631', SEAM = '#693a2a', STONE = '#a59a83', ROUGH = '#7d7566', ROUGH_SEAM = '#5f594d', CREAM = '#ab9f8b', BROWN = '#4a352d', TILES = '#6e5c52', LINE = '#584840', COPPER = '#75947a', SIDING = '#9b9187', { a0, a1, b0, b1 } = T;
const h = halfHouse(SO_CORNER, 0, 1, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: STONE, surface: 'brick' }), { K, slab, H } = h, front = h.frontOf(-186.85, a1, b1), street = h.inside(a0, b0, 1.65);

const leads = (S: Side, s0: number, s1: number, y0: number, y1: number): RoofPart[] => { const w = (s1 - s0) / 3, d = (y1 - y0) / 2; return nearOnly(painted(S.F, range(3).flatMap((i) => range(2).flatMap((j) => { const s = s0 + i * w, y = y0 + j * d; return [stroke([s, y, s + w, y + d, 0.012, 0.012]), stroke([s, y + d, s + w, y, 0.012, 0.012])]; })), '#8f918b', 0.05)); };
const bays = (): RoofPart[] => BAYS_CORNER.flatMap((Y, n): RoofPart[] => {
  const B = bayOf(h, Y), p = Y[1][0], q = Y[2][0], m = (p + q) / 2, line = h.line(...Y), w = (q - p) / 2, out: RoofPart[] = [];
  K.sash(B.mid, m - 0.5 + (n === 2 ? 0.12 : 0), m + 0.5 + (n === 2 ? 0.12 : 0), 0.08, 0.78, { rail: 0, lights: 2, sill: false });
  for (const i of [0, 1]) { const l = p + i * w + 0.07, r = l + w - 0.14; K.sash(B.mid, l, r, 2.28, 3.14, { rail: 0.5, sill: false }); K.sash(B.mid, l, r, 3.26, 3.68, { rail: 0, sill: false }); out.push(...leads(B.mid, B.mid.s(l) + 0.07, B.mid.s(r) - 0.07, 3.33, 3.62)); }
  for (const S of [B.near, B.far]) { const c = S.F.length / 2; K.sash(S, c - 0.2, c + 0.2, 2.28, 3.14, { rail: 0.5, sill: false }); K.sash(S, c - 0.2, c + 0.2, 3.26, 3.68, { rail: 0, sill: false }); out.push(...leads(S, c - 0.14, c + 0.14, 3.33, 3.62)); }
  return [...out, K.course(line, 0, 2.06, 0.02, ROUGH, 'rough-stone', ROUGH_SEAM), K.course(line, 0.9, 1.14, 0.035, STONE), K.course(line, 2.06, 2.2, 0.08, STONE), K.course(line, 2.2, 3.78, 0.012, '#c4c4bf'), K.course(line, 3.16, 3.24, 0.05, WHITE)];
});
const shed = (): RoofPart[] => { const l = -184.45, r = -175.5, e = 5.1, y = 3.84, q: P3[] = [[l, e, y], [r, e, y], [r - 0.35, b1, 4.55], [l + 0.35, b1, 4.55]]; return [H('#7f6a58', ...q, [l, b1, y], [r, b1, y], [l, e, y - 0.06], [r, e, y - 0.06], [l, b1, y - 0.06], [r, b1, y - 0.06]), K.slates([q], 0.3, '#6a5748'), slab(l + 0.1, b1, r - 0.1, e - 0.1, y - 0.1, y - 0.06, CREAM), K.gutter(l, r, e, y + 0.02, BROWN)]; };
const corner = (): RoofPart[] => {
  const path = h.line(...TURRET), sides = TURRET.slice(1).map((q, i): Side => { const p = TURRET[i]!, S = K.side(p, q); return { F: S.F, s: (x) => x }; }), { a, b } = T.dome, ring: AB[] = [...TURRET, [-186.85, 1.65]];
  sides.slice(0, 3).forEach((S) => { const c = S.F.length / 2, w = Math.min(0.62, c - 0.28); K.sash(S, c - w, c + w, 1.98, 3.48, { rail: 0.5, sill: false }); K.sash(S, c - w, c + w, 5.0, 6.52, { rail: 0.5 }); K.sash(S, c - w * 0.85, c + w * 0.85, 0.12, 0.8, { rail: 0, lights: 2, sill: false }); });
  const dome = (g: number, y: number): P3[] => ring.map(([p, q]): P3 => [a + (p - a) * g, b + (q - b) * g, y]);
  return [
    K.course(path, 0, 1.62, 0.03, ROUGH, 'rough-stone', ROUGH_SEAM), K.course(path, 1.62, 1.86, 0.06, STONE), K.course(path, 3.56, 3.88, 0.04, STONE), K.course(path, 2.7, 2.88, 0.02, STONE), K.course(path, 5.68, 5.84, 0.02, STONE), K.course(path, 4.74, 4.86, 0.05, STONE),
    K.course(path, 6.7, 6.95, 0.1, '#6b4a40'), K.course(path, 6.95, 7.22, 0.06, '#77503f'), K.course(path, 7.22, 7.5, 0.28, BROWN), H(COPPER, ...dome(1.15, 7.5), ...dome(1.15, 7.58), ...dome(0.95, 8.2)), H(COPPER, ...dome(0.96, 8.19), ...dome(0.76, 8.85), ...dome(0.48, 9.3)), H(COPPER, ...dome(0.5, 9.28), ...dome(0.2, 9.56), ...dome(0.05, 9.64)), H('#6d8b73', ...dome(0.09, 9.55), ...dome(0.03, 10.3), [a, b, 10.8]),
    ...nearOnly(ring.slice(0, 5).map(([p, q]) => H('#6d8b73', ...([[1.15, 7.6], [0.96, 8.22], [0.76, 8.87]] as const).flatMap(([g, y]): P3[] => [-0.03, 0.03].map((d): P3 => [a + (p - a) * g + d, b + (q - b) * g, y + 0.03]))))),
  ];
};
const roof = (): RoofPart[] => {
  const o = T.over, R = T.ridge, y = T.eave, q: P3[] = [[-186.7, b1 + o, y], [a1 + o, b1 + o, y], [a1 + o, b0 - 0.45, y], [a0 - o, b0 - 0.45, y], [a0 - o, 1.5, y]], l: P3 = [R.a0, R.b, R.y], r: P3 = [R.a1, R.b, R.y], c = -181.6, w = 2.05, f = 3.62, s = h.frontOf(c - w, c + w, f), E = h.inside(a0 + 0.3, -1.3, 1.1), g = -0.1;
  K.sash(s, c - 0.78, c + 0.78, 8.22, 9.18, { rail: 0, lights: 2, sill: WHITE }); K.sash(E, -1.06, 0.86, 7.86, 8.96, { rail: 0.45, sill: WHITE });
  return [
    H(TILES, ...q, ...q.map(([p, b, v]): P3 => [p, b, v - 0.12]), l, r), K.slates([[q[0]!, q[1]!, r, l], [q[1]!, q[2]!, r], [q[2]!, q[3]!, l, r], [q[3]!, q[4]!, l]], 0.24, LINE), K.gutter(-186.7, a1 + o, b1 + o, y + 0.02, BROWN), slab(a0 - o - 0.09, b0 - 0.45, a0 - o + 0.02, 1.4, y - 0.1, y + 0.03, BROWN), slab(a1 + o - 0.02, b0 - 0.45, a1 + o + 0.09, b1 + o, y - 0.1, y + 0.03, BROWN),
    H(CREAM, [-186.85, b1, 6.84], [a1, b1, 6.84], [a1 + 0.12, b1 + 0.12, 6.9], [-186.85, b1 + 0.12, 6.9], [a1 + o - 0.08, b1 + o - 0.08, y - 0.12], [-186.85, b1 + o - 0.08, y - 0.12], [-186.85, b1, y - 0.12], [a1, b1, y - 0.12]), H(CREAM, [a1, b1, 6.84], [a1, b0, 6.84], [a1 + 0.12, b1 + 0.12, 6.9], [a1 + 0.12, b0, 6.9], [a1 + o - 0.08, b1 + o - 0.08, y - 0.12], [a1 + o - 0.08, b0, y - 0.12], [a1, b1, y - 0.12], [a1, b0, y - 0.12]),
    H(CREAM, [a0, 1.65, 6.84], [a0, b0, 6.84], [a0 - 0.12, 1.65, 6.9], [a0 - 0.12, b0, 6.9], [a0 - o + 0.08, 1.65, y - 0.12], [a0 - o + 0.08, b0, y - 0.12], [a0, 1.65, y - 0.12], [a0, b0, y - 0.12]),
    H('#4e463e', ...[f, 0.9].flatMap((b): P3[] => [[c - w, b, 8.0], [c + w, b, 8.0], [c + 0.98, b, 9.38], [c - 0.98, b, 9.38]])), s.F.solid([[w - 0.96, 8.06], [w + 0.96, 8.06], [w + 0.96, 9.36], [w - 0.96, 9.36]], -0.05, 0.02, WHITE),
    ...[-1, 1].map((j) => H(TILES, ...[f + 0.3, 0.6].flatMap((b): P3[] => [[c + j * 2.62, b, 8.02], [c + j * 2.62, b, 8.12], [c + j * 1.16, b, 9.4], [c + j * 1.16, b, 9.52]]))), H(TILES, ...([[f + 0.3, 1.16], [0.6, 1.16]] as const).flatMap(([b, d]): P3[] => [[c - d, b, 9.4], [c + d, b, 9.4], [c - d, b, 9.52], [c + d, b, 9.52]]), [c, 2.95, 10.1], [c, 0.6, 10.1]),
    ...[-1, 1].map((j) => H('#b8ad95', ...[f + 0.3, f + 0.34].flatMap((b): P3[] => [[c + j * 2.62, b, 8.0], [c + j * 2.38, b, 7.98], [c + j * 1.16, b, 9.5], [c + j * 1.08, b, 9.3]]))), slab(c - 1.16, f + 0.3, c + 1.16, f + 0.34, 9.3, 9.5, '#b8ad95'), slab(c - 1.1, f, c + 1.1, f + 0.3, 9.32, 9.4, '#a39a86'),
    H('#c1c1bb', ...[a0 + 0.32, -187.6].flatMap((d): P3[] => [[d, -1.3, 7.7], [d, 1.1, 7.7], [d, -1.3, 9.42], [d, 1.1, 9.42]])), H(TILES, ...[9.42, 9.56].flatMap((v): P3[] => [[a0 - 0.15, -1.8, v], [a0 - 0.15, 1.6, v], [-187.4, -1.8, v], [-187.4, 1.6, v]]), [-188.85, g, 10.75], [-186.8, g, 10.75]),
  ];
};
const chimney = (): RoofPart[] => { const c = -185.75, w = 0.5; return [...range(4).map((i) => K.slab(c - w, b1 - 0.1, c + w, b1 + 0.08 + i * 0.075, 3.28 + i * 0.09, 3.37 + i * 0.09, i % 2 ? '#6e3c2b' : BRICK)), K.block4(c - w, b1 - 0.3, c + w, b1 + 0.32, 3.64, 12.1, BRICK, 'brick', SEAM), K.slab(c - w - 0.05, b1 - 0.35, c + w + 0.05, b1 + 0.37, 11.55, 11.7, '#6e3c2b'), K.slab(c - w - 0.07, b1 - 0.37, c + w + 0.07, b1 + 0.39, 12.1, 12.4, '#6e3c2b'), K.slab(c - 0.16, b1 - 0.15, c + 0.16, b1 + 0.17, 12.4, 12.65, '#5a4a42')]; };
const walls = (): RoofPart[] => [
  ...tall(h, front, -182.3, -180.74, 5.12, 6.7, { transom: 5.72, frame: WHITE, plate: WHITE, sill: STONE }), bar(front.F, front.s(-181.52) - 0.04, front.s(-181.52) + 0.04, 5.16, 5.7, 0.1, WHITE, 0), K.course(h.line([-186.85, b1], [-184.12, b1]), 0, 0.12, 0.05, '#8f8a80'), ...K.pipe(front, -178.45, 4.6, 6.95, BROWN), ...K.pipe(front, -186.72, 0.1, 6.85, BROWN),
  ...nearOnly([K.on(front, -185.05, -184.6, 0.28, 0.72, 0.05, '#a9aaa6'), K.on(front, -186.1, -185.75, 0.12, 0.55, 0.22, '#8d908e'), K.on(front, -186.5, -185.8, 0.55, 0.62, 0.1, '#5a4a42'), ...painted(front.F, range(16).map((i): Pt[] => { const s = front.s(-186.1) + ((i * 0.618) % 1) * 0.55, y = 1.9 + i * 0.1; return [[s, y], [s + 0.24, y], [s + 0.24, y + 0.07], [s, y + 0.07]]; }), '#94705a', 0.008)]),
];
const west = (): RoofPart[] => {
  const e = T.ext.a, y = T.ext.top, U = h.outside(e, b0, T.ext.b1);
  K.sash(U, 0.2, 0.9, 1.9, 3.5); K.sash(U, -2.6, -1.8, 1.9, 3.5);
  return [
    K.course(h.line([a1, T.ext.b1], [e, T.ext.b1], [e, b0]), 0, y - 0.1, 0.012, '#663f33', 'brick', '#52332a'), slab(a1, T.ext.b1 - 0.3, e + 0.05, T.ext.b1 + 0.06, y - 0.06, y + 0.12, '#3a3a3a'), slab(e - 0.3, b0, e + 0.05, T.ext.b1 - 0.3, y - 0.06, y + 0.08, '#3a3a3a'), slab(a1, b0 + 0.05, e - 0.3, T.ext.b1 - 0.3, y - 0.06, y + 0.03, '#8a7457'),
    ...pickets(K, [[e - 0.1, 1.9], [e - 0.1, b0 + 0.1], [a1 + 0.1, b0 + 0.1]], y + 0.03, 0.95, '#94774c', { pitch: 0.16, width: 0.13 }), H('#b9b9b3', ...[-179.6, -177.5].flatMap((d): P3[] => [[d, -0.75, 6.9], [d, 0.75, 6.9], [d, -0.75, 8.85], [d, 0.75, 8.85]])), ...K.door(h.outside(-177.5, -0.75, 0.75), -0.45, 0.45, 6.92, 8.75, { frame: WHITE, leaf: '#6d6f6c', panes: [[0.15, 0.1, 0.85, 0.92]] }),
    slab(-177.6, -1.1, -175.5, 1.1, 6.72, 6.86, '#2c2e30'), H('#5a4f49', ...[0, 0.08].flatMap((t): P3[] => [[-179.7, -1.15, 8.95 + t], [-179.7, 1.15, 8.95 + t], [-175.4, -1.15, 8.7 + t], [-175.4, 1.15, 8.7 + t]])), ...K.fence([[-177.05, 1.05, 6.86], [-175.55, 1.05, 6.86], [-175.55, -1.05, 6.86], [-177.05, -1.05, 6.86]], 1.0, IRON, { pitch: 0.13, width: 0.02, thick: 0.02, rail: 0.05 }), ...[-1.05, 1.05].map((b) => slab(-175.58, b - 0.03, -175.52, b + 0.03, 6.86, 8.72, IRON)), ...[-1.0, 1.0].map((b) => H('#2c2e30', ...[-0.03, 0.03].flatMap((t): P3[] => [[-175.6, b + t, 6.74], [-175.6, b + t, 6.64], [a1, b + t, 5.6], [a1, b + t, 5.45]]))),
  ];
};
const porch = (): RoofPart[] => {
  const B = T.box, S = h.inside(B.a, B.b0, B.b1), path = h.line([a0, B.b0], [B.a, B.b0], [B.a, B.b1], [a0, B.b1]), l = B.b0 - 0.35, r = B.b1 + 0.14, y = 3.98, e = B.a - 0.35, F = S.F, fl = B.floor, up = fl / 6, s0 = -2.12, s1 = -1.02;
  K.sash(S, -3.08, -2.62, 2.2, 3.35, { rail: 0, sill: false }); K.sash(S, -2.55, -2.25, 0.25, 0.75, { rail: 0, sill: false });
  return [
    K.course(path, 0, 0.82, 0.02, '#77503f', 'brick', '#a08a78'), K.course(path, 0.82, B.top, 0.035, SIDING, 'siding', '#7d746b'), H(TILES, [e, l, y], [e, r, y], [e, l, y - 0.08], [e, r, y - 0.08], [a0, l, y], [a0, r, y], [a0, l, y - 0.08], [a0, r, y - 0.08], [e, B.c, B.peak], [a0, B.c, B.peak]), K.slates([[[e, l, y], [a0, l, y], [a0, B.c, B.peak], [e, B.c, B.peak]], [[e, r, y], [a0, r, y], [a0, B.c, B.peak], [e, B.c, B.peak]]], 0.22, LINE),
    H('#b0a690', ...[e - 0.02, e + 0.02].flatMap((d): P3[] => [[d, l + 0.3, y], [d, r - 0.3, y], [d, B.c, B.peak - 0.14]])), H(CREAM, ...[e - 0.05, e].flatMap((d): P3[] => [[d, l, y - 0.02], [d, l, y + 0.1], [d, B.c, B.peak + 0.02], [d, B.c, B.peak - 0.14]])), H(CREAM, ...[e - 0.05, e].flatMap((d): P3[] => [[d, r, y - 0.02], [d, r, y + 0.1], [d, B.c, B.peak + 0.02], [d, B.c, B.peak - 0.14]])), slab(e - 0.09, l, e + 0.03, r, y - 0.13, y, BROWN),
    ...K.door(S, -2.02, -1.13, fl, 3.2, { frame: WHITE, leaf: '#c4c4c0', out: 0.07, knob: 'l' }), ...K.door(S, -0.32, 0.6, 0.03, 2.08, { frame: WHITE, leaf: '#c4c4c0', out: 0.07, knob: 'l' }), ...nearOnly([K.on(S, -4.0, -3.7, 0.5, 0.72, 0.16, '#262728'), ...painted(F, [fl, 0.03].flatMap((f, i) => range(6).map((j): Pt[] => { const s = S.s(i ? -0.18 : -1.88) + (j % 2) * 0.36, v = f + 0.2 + Math.floor(j / 2) * 0.6; return [[s, v], [s + 0.28, v], [s + 0.28, v + 0.45], [s, v + 0.45]]; })), '#b3b3af', 0.108)]),
    slab(B.a - 0.45, s0, B.a, s1, 0, fl, '#8c877b'), ...range(5).map((i) => slab(B.a - 0.45 - 0.28 * (i + 1), s0, B.a - 0.3 - 0.28 * i, s1, 0, fl - up * (i + 1), '#8c877b')), ...[s0 + 0.03, s1 - 0.03].flatMap((b) => K.fence([[B.a - 0.02, b, fl], [B.a - 0.45, b, fl], [B.a - 1.75, b, up]], 0.92, IRON, { pitch: 0.13, width: 0.02, thick: 0.02, rail: 0.05 })),
  ];
};
const upstairs = (): RoofPart[] => {
  const at = (g: number, y: number): P3[] => [[a0 + 0.05, -2.75 - g, y], [a0 - 0.4 - g, -2.2, y], [a0 - 0.4 - g, -0.85, y], [a0 + 0.05, -0.3 + g, y]], S = h.inside(a0 - 0.4, -2.2, -0.85); K.sash(S, -2.05, -1.0, 5.25, 6.3, { sill: false });
  backWindows(h, h.backOf(a0, a1, b0), [[-189.6, 0.9, 5.1, 6.5], [-186.0, 0.9, 5.1, 6.5], [-182.0, 0.9, 5.1, 6.5]]); K.sash(street, -3.4, -2.95, 5.2, 6.4, { sill: false });
  return [H('#c4c4bf', ...at(0, 5.0), ...at(0, 6.42)), H(BROWN, ...at(0.12, 6.42), ...at(0.05, 6.6))];
};
const garden = (): RoofPart[] => [
  ...K.fence([[-176.6, 8.35], [-181.5, 8.35], [-186.6, 8.35], [-191.4, 8.3], [-194.9, 6.0], [-195.9, 3.2], [-195.6, 1.35], [-193.75, 1.3]].map(([a, b]): P3 => [a!, b!, 0.02]), 0.95, IRON, { pitch: 0.15, width: 0.022, thick: 0.02, rail: 0.05 }), slab(-197.7, -2.25, -195.55, -0.9, 0, 0.12, '#928d82'), ...[[-179.0, 7.7], [-184.5, 7.7], [-190.0, 7.6], [-194.6, 4.2]].map(([a, b]) => K.bed(a!, b!)),
  ...shrub(K, -192.2, 2.9, 0.6, 1.1, 3), ...shrub(K, -194.6, 4.2, 0.5, 0.8, 5),
];

export default {
  osm: SO_CORNER.osm, name: 'Baldwin Street at Beverley Street',
  style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(T.box.a, -1.57), width: 0.85, height: 3.1, shape: 'rect' }, { wall: K.ab(T.box.a, 0.14), width: 0.85, height: 2.0, shape: 'rect' }],
  roofParts: [...bays(), ...shed(), ...corner(), ...roof(), ...chimney(), ...walls(), ...west(), ...porch(), ...upstairs(), ...garden(), ...K.joinery()],
} satisfies BuildingProfile;
