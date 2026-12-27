import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, GLASS, nearOnly, painted, range, shrub, stroke, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { H206 as H, NO_206 } from './kit/mccaul-west-plan.ts';
import { westHouse } from './kit/mccaul-west-pieces.ts';

const BRICK = '#9a5540', SEAM = '#844735', STONE = '#b7ae9c', WHITE = '#cbcac5', IRON = '#232528', METAL = '#7e7b78', RIB = '#716e6b', CHEEK = '#8d9092', LEAD = '#5b6266', BEIGE = '#b9ab91';
const COAT = { colour: BRICK, kind: 'brick' as const, mortar: SEAM }, HALL = H.hall, C = H.axis;
const T = westHouse(NO_206, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: STONE }, { front: [H.wall, H.top], ridge: [-3, H.top], back: [H.back, H.top] }, [H.a0, H.a1]), { K, slab, hull, skin } = T, F = T.face(H.wall);

const pointed = (s: number, y0: number, w: number, spring: number, head: number, g = 0): Pt[] => {
  const h = w / 2 + g, rise = head + g * 1.2 - spring, side = range(5).map((i): Pt => { const t = i / 4; return [h * (1 - t ** 1.7), spring + rise * (1 - (1 - t) ** 1.35)]; });
  return [[s - h, y0 - g], [s + h, y0 - g], ...side.map(([x, y]): Pt => [s + x, y]), ...[...side].reverse().slice(1).map(([x, y]): Pt => [s - x, y])];
};
function lancet(S: Side, a: number, y0: number, spring: number, head: number): RoofPart[] {
  const s = S.s(a), w = 0.74, G = S.F;
  return [
    { ...G.solid(pointed(s, y0, w, spring, head), -0.05, 0.05, WHITE), glass: GLASS, bands: [{ from: G.at3(s, 0.05, y0 + 0.07), to: G.at3(s, 0.05, spring + 0.05), width: w - 0.18 }] }, ...painted(G, [pointed(s, spring, w - 0.2, spring + 0.02, head - 0.16).slice(0)], '#2d333a', 0.056),
    ...nearOnly([
      ...painted(G, range(7).flatMap((i) => { const y = y0 + 0.1 + i * 0.22, x = (w - 0.2) / 2; return ([1, -1] as const).filter(() => y + 0.36 < head - 0.3).map((k) => stroke([s - k * x, y, s + k * x, y + 0.36, 0.02, 0.02])); }), LEAD, 0.062), G.solid([[s - 0.08, head + 0.02], [s + 0.08, head + 0.02], [s + 0.13, head + 0.3], [s - 0.13, head + 0.3]], -0.03, 0.05, STONE),
      ...([-1, 1] as const).map((k) => bar(G, Math.min(s + k * (w / 2 + 0.03), s + k * (w / 2 + 0.26)), Math.max(s + k * (w / 2 + 0.03), s + k * (w / 2 + 0.26)), spring - 0.1, spring + 0.08, 0.05, STONE)), bar(G, s - w / 2 - 0.1, s + w / 2 + 0.1, y0 - 0.14, y0, 0.12, STONE),
    ]),
  ];
}
const front = (): RoofPart[] => {
  const s = (a: number): number => F.s(a), top: Pt[] = [[s(H.a0), 10.2], [s(56.35), 10.35], [s(56.35), 10.55], [s(57.7), 10.62], [s(C), 10.95], [s(61.45), 10.6], [s(62.75), 10.5], [s(62.75), 10.05], [s(H.a1), 9.95]], flat = T.face(H.wall, 0);
  const steps = [[H.a0, 56.35, 10.2, 10.3], [56.35, 57.75, 10.55, 10.6], [57.75, C, 10.62, 10.92], [C, 61.4, 10.92, 10.62], [61.4, 62.75, 10.6, 10.5], [62.75, H.a1, 10.1, 9.98]] as const;
  return [
    skin([[H.a0, H.wall], [H.a1, H.wall]], 0, 10.0, COAT), flat.F.solid([[s(H.a0), 9.9], [s(H.a1), 9.9], ...[...top].reverse()], -0.3, 0.08, BRICK), ...steps.map(([p, q, u, v]) => { const l = s(p), r = s(q); return flat.F.solid([[l - 0.03, u - 0.02], [r + 0.03, v - 0.02], [r + 0.03, v + 0.09], [l - 0.03, u + 0.09]], -0.36, 0.14, '#8d7466'); }),
    ...[58.2, 61.05].flatMap((a) => [slab(a - 0.4, H.wall, a + 0.4, H.wall + 0.38, 0, 9.55, BRICK), skin([[a - 0.4, H.wall], [a - 0.4, H.wall + 0.38], [a + 0.4, H.wall + 0.38], [a + 0.4, H.wall]], 0, 9.5, COAT, 0.02), hull('#8d7466', [a - 0.42, H.wall + 0.42, 9.5], [a + 0.42, H.wall + 0.42, 9.5], [a - 0.42, H.wall, 9.5], [a + 0.42, H.wall, 9.5], [a - 0.42, H.wall, 9.98], [a + 0.42, H.wall, 9.98])]),
    skin([[H.a0, H.wall], [H.a1, H.wall]], 5.72, 5.84, { ...COAT, colour: '#8c4a37' }, 0.11), skin([[H.a0, H.wall], [H.a1, H.wall]], 0, 0.5, { colour: '#8c8579', kind: 'stone', mortar: '#7b7469' }, 0.11),
    ...[56.6, 62.48].flatMap((a) => [...lancet(F, a, 6.7, 7.6, 8.4), ...lancet(F, a, 2.75, 3.65, 4.4)]), K.on(F, C - 0.07, C + 0.07, 7.8, 10.3, 0.12, WHITE), K.on(F, C - 0.62, C + 0.62, 9.42, 9.56, 0.12, WHITE),
  ];
};
const doorway = (): RoofPart[] => {
  const s = F.s(C), G = F.F, y = H.floor, w = 1.75;
  return [
    G.solid(pointed(s, y, w + 0.2, 4.0, 5.3), -0.05, 0.06, WHITE), ...painted(G, [pointed(s, 4.02, w - 0.05, 4.04, 5.12)], '#2d333a', 0.066), bar(G, s - w / 2, s + w / 2, y + 0.02, 3.9, 0.08, '#2a2623'), ...nearOnly([bar(G, s - 0.012, s + 0.012, y, 3.9, 0.09, '#4d4843'), bar(G, s - w / 2, s + w / 2, 3.88, 4.04, 0.11, WHITE), ...[-0.62, -0.31, 0, 0.31, 0.62].map((d) => bar(G, s + d - 0.03, s + d + 0.03, 4.0, 5.16 - Math.abs(d) * 0.95, 0.09, WHITE)), ...range(4).map((i) => { const x = s - 0.62 + i * 0.31; return G.solid([[x, 4.55], [x + 0.31, 4.55], [x + 0.2, 4.72], [x + 0.155, 4.82], [x + 0.11, 4.72]], 0.066, 0.085, WHITE); }), ...[-0.44, 0.44].flatMap((d) => [bar(G, s + d - 0.28, s + d + 0.28, y + 0.2, y + 0.95, 0.092, '#38332f'), bar(G, s + d - 0.28, s + d + 0.28, y + 1.08, y + 1.95, 0.092, '#38332f')]), ...[-0.07, 0.07].map((d) => bar(G, s + d - 0.015, s + d + 0.015, y + 0.95, y + 1.2, 0.13, '#8d8465'))]),
    K.on(F, 61.52, 61.88, 3.2, 3.42, 0.03, WHITE), ...houseNumber(F.F, F.s(61.7), 3.25, 0.13, '206', '#232323', 0.036), K.on(F, 63.35, 64.35, 2.0, 2.75, 0.05, '#2c2a29'), ...nearOnly(range(4).map((i) => K.on(F, 63.5, 64.2 - (i % 2) * 0.12, 2.56 - i * 0.14, 2.6 - i * 0.14, 0.056, '#a5a29a'))),
  ];
};
const stair = (): RoofPart[] => {
  const [p, q] = H.stair, e = H.landing, foot = 3.42;
  return [
    slab(p, H.wall, q, e, 0, H.floor, '#97938b'), ...T.flight(p, q, e, H.floor, 9, (foot - e) / 8.2, '#9d9991'),
    ...[p - 0.18, q + 0.18].flatMap((a) => { const side: AB[] = [[H.wall, 0], [foot, 0], [foot, 0.95], [e, 2.6], [H.wall, 2.6]], cap = (t: number): P3[] => [[foot + 0.03, 0.95], [e, 2.6], [H.wall, 2.6]].flatMap(([b, y]) => [a - 0.2, a + 0.2].map((u): P3 => [u, b!, y! + t])); return [hull(CHEEK, ...[a - 0.15, a + 0.15].flatMap((u) => side.map(([b, y]): P3 => [u, b, y]))), hull(WHITE, ...cap(0).slice(0, 4), ...cap(0.09).slice(0, 4)), hull(WHITE, ...cap(0).slice(2), ...cap(0.09).slice(2))]; }),
  ];
};
const sides = (): RoofPart[] => {
  const E = T.right(H.a1), D = T.door(E, -2.42, -0.86, 0.1, 2.3, { frame: BEIGE, leaf: BEIGE });
  T.lights(E, [[-4.25, 6.5, 7.7, 0.46]]);
  return [
    skin([[H.a1, H.wall], [H.a1, H.back]], 0, 9.95, COAT), skin([[H.a0, H.back], [H.a0, H.wall]], 0, 10.1, COAT), skin([[H.a1, H.back], [H.a0, H.back]], 0, 10.0, COAT), ...([[H.a0, 0.1], [H.a1, -0.1]] as const).map(([a, d]) => slab(Math.min(a, a + d * 2.4), H.back, Math.max(a, a + d * 2.4), H.wall, 9.9, 10.12, '#8d7466')), slab(H.a0, H.back, H.a1, H.back + 0.25, 9.9, 10.14, '#8d7466'), slab(H.a0 + 0.2, H.back + 0.2, H.a1 - 0.2, H.wall - 0.25, 9.95, 10.06, '#55534f'),
    slab(57.6, -4.2, 60.0, -2.3, 10.05, 11.0, '#c3c5c4'), ...D, ...nearOnly([K.on(E, -1.65, -1.63, 0.12, 2.22, 0.09, '#8f836d'), ...[-2.0, -1.28].map((b) => K.on(E, b - 0.07, b + 0.07, 1.55, 1.78, 0.09, GLASS))]), K.on(E, -3.0, -2.75, 1.1, 1.55, 0.14, '#34383a'), ...K.pipe(E, -5.7, 0.2, 9.5, '#8a5a48'),
  ];
};
const hall = (): RoofPart[] => {
  const { a0, a1, b, eave, ridge } = HALL, c = (a0 + a1) / 2, stucco = { colour: '#9b7565', kind: 'brick' as const, mortar: '#87645a' };
  for (const S of [T.right(a1), T.left(a0)]) T.lights(S, range(6).map((i) => [-8.6 - i * 3.7, 2.4, 4.7, 0.5] as const)); T.lights(T.rearFace(b), [[c - 2.2, 2.2, 4.0, 0.5], [c + 2.2, 2.2, 4.0, 0.5]]);
  return [
    ...K.pitched('b', c, a0 - 0.25, a1 + 0.25, b - 0.25, H.back + 0.02, ridge, eave - 0.05, METAL, RIB, { thick: 0.14, ribs: true, pitch: 0.55 }), skin([[a1, H.back], [a1, b], [a0, b], [a0, H.back]], 0, eave, stucco), hull(stucco.colour, ...[b - 0.05, b + 0.3].flatMap((v): P3[] => [[a0, v, eave - 0.1], [a1, v, eave - 0.1], [c, v, ridge - 0.2]])), ...K.barge(a0 - 0.25, a1 + 0.25, eave - 0.05, [c, ridge], b - 0.24, WHITE, 0.2),
    ...T.door(T.rearFace(b), c - 0.5, c + 0.5, 0.1, 2.3, { frame: WHITE, leaf: '#6d6a65' }),
  ];
};
const yard = (): RoofPart[] => {
  const run = (p: number, q: number): RoofPart[] => [slab(p, 3.42, q, 3.58, 0, 0.38, '#8f8b83'), ...K.fence([[p, 3.5, 0.36], [q, 3.5, 0.36]], 1.35, IRON, { pitch: 0.13, width: 0.022 }), ...nearOnly(range(Math.floor((q - p) / 1.6) + 1).map((i) => { const a = p + (i * (q - p)) / Math.floor((q - p) / 1.6); return slab(a - 0.04, 3.46, a + 0.04, 3.54, 0.3, 1.85, IRON); }))];
  return [...run(54.8, 58.05), ...run(61.05, 64.65), slab(64.58, -0.3, 64.72, 3.5, 0, 0.38, '#8f8b83'), ...K.fence([[64.65, 3.5, 0.36], [64.65, -0.3, 0.36]], 1.35, IRON, { pitch: 0.13, width: 0.022 }), slab(54.9, 0, 57.9, 3.4, 0, 0.09, '#5f5443'), slab(61.2, 0, 64.5, 3.4, 0, 0.09, '#5f5443'), ...[55.6, 57.0, 62.2, 63.7].flatMap((a, i) => shrub(K, a, 1.9 + (i % 2) * 0.4, 0.55, 1.0 + (i % 2) * 0.2, 2060 + i))];
};
export default {
  osm: NO_206.osm, name: '206 McCaul Street', style: 'blank', wall: BRICK, roof: METAL, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(C, H.wall), width: 1.7, height: 2.1, shape: 'rect' }], roofParts: [...front(), ...doorway(), ...stair(), ...sides(), ...hall(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
