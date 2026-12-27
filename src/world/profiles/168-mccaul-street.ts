import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, letters, nearOnly, range, type Pt } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { H168 as H, NO_168 } from './kit/darcy-mccaul-plan.ts';
import { westHouse } from './kit/mccaul-west-pieces.ts';

const RED = '#a5462c', SEAM = '#8f3b25', BAND = '#8a5a46', COAL = '#4a4d53', DARK = '#33363b', FRAME = '#2a2c2f', GOLD = '#c2a25c';
const PAINT = { colour: RED, kind: 'painted-brick' as const, mortar: SEAM }, SMOOTH = { colour: COAL, kind: 'stucco' as const, mortar: COAL }, ROUGH = 'rough-stone' as const;
const T = westHouse(NO_168, { brick: RED, mortar: SEAM, frame: FRAME, sill: BAND, surface: 'painted-brick' }, { front: [H.wall, H.top], ridge: [0, H.top + 0.1], back: [H.back, H.top] }, [H.a0, H.a1]), { K, slab, hull, skin } = T, F = T.face(H.wall), A = H.arch, W = T.left(H.a0, 0.1);
const PAIRS = [[-96.93, -96.05], [-95.48, -94.6], [-93.2, -92.3], [-91.6, -90.7], [-89.2, -88.35], [-87.75, -86.9]] as const, PIERS = [[H.a0 + 0.04, -97.55], [-94.2, -93.6], [-90.3, -89.65], [-86.4, H.a1 - 0.04]] as const;

const upper = (): RoofPart[] => {
  for (const [p, q] of PAIRS) K.sash(F, p, q, 4.66, 6.42, { sill: false, rail: 0.24 });
  const gaps = [H.a0, ...PAIRS.flat(), H.a1];
  return [
    skin([[H.a0, H.back], [H.a0, H.wall], [H.a1, H.wall], [H.a1, H.back]], H.cornice - 0.1, H.top, PAINT), skin([[H.a1, H.back], [H.a0, H.back]], 0, H.top, PAINT),
    ...range(gaps.length / 2).map((i) => K.course([[gaps[i * 2]! + (i ? 0.05 : 0), H.wall], [gaps[i * 2 + 1]! - (i < 6 ? 0.05 : 0), H.wall]], 5.62, 5.8, 0.12, BAND, ROUGH)), K.course([[H.a0, H.wall], [H.a1, H.wall]], 6.46, 6.78, 0.13, BAND, ROUGH), K.course([[H.a0, H.wall], [H.a1, H.wall]], 7.26, 7.44, 0.14, BAND, ROUGH),
    { type: 'scoreLines', dir: 'ribs', pitch: 0.22, width: 0.07, out: 0.13, colour: '#7c3521', faces: [[K.at3(H.a0 + 0.1, H.wall, 6.88), K.at3(H.a1 - 0.1, H.wall, 6.88), K.at3(H.a1 - 0.1, H.wall, 7.18), K.at3(H.a0 + 0.1, H.wall, 7.18)]] },
    ...PAIRS.flatMap(([p, q]) => T.arched(F, (p + q) / 2, 7.46, 0.8, 1.72, { ring: '#8b3a25', sill: BAND, frame: FRAME })), ...PIERS.flatMap(([p, q]) => nearOnly([K.on(F, p, q, 7.5, 9.7, 0.05, RED), ...[(p + q) / 2].map((c) => K.on(F, c - 0.04, c + 0.04, 8.2, 8.9, 0.056, '#6a2c1b'))])),
    K.course([[H.a0, H.wall], [H.a1, H.wall]], 9.62, 9.82, 0.13, RED), ...nearOnly(range(33).map((i) => { const a = H.a0 + 0.25 + i * 0.388; return K.on(F, a, a + 0.2, 9.8, 10.02, 0.08, '#93402a'); })), K.course([[H.a0, H.back], [H.a0, H.wall], [H.a1, H.wall], [H.a1, H.back]], 10.0, 10.48, 0.17, RED, 'painted-brick', SEAM, { depth: 0.4 }), K.course([[H.a0, H.back], [H.a0, H.wall], [H.a1, H.wall], [H.a1, H.back]], 10.46, 10.54, 0.21, '#6f4337', undefined, undefined, { depth: 0.46 }),
    ...PIERS.map(([p, q]) => slab(p - 0.04, H.wall - 0.34, q + 0.04, H.wall + 0.24, 9.95, 10.74, RED)), slab(H.a0 + 0.3, H.back + 0.2, H.a1 - 0.3, H.wall - 0.3, H.top - 0.02, H.top + 0.05, '#6a6c6d'), slab(H.a0, H.back - 0.04, H.a1, H.back + 0.2, H.top - 0.05, H.top + 0.25, '#6f4337'),
    slab(-93.6, -1.6, -91.8, 0.2, H.top, H.top + 1.1, '#9a9d9e'), slab(-89.2, 0.8, -88.1, 1.9, H.top, H.top + 0.85, '#8c8f90'),
  ];
};
const ground = (): RoofPart[] => {
  const c = (A.a0 + A.a1) / 2, half = (A.a1 - A.a0) / 2, s = F.s(c), G = K.lift(K.front(H.a0, H.a1, H.wall), 0), D = K.lift(K.front(A.a0, A.a1, A.b), 0.02), rise = A.y - A.spring, at = (i: number): Pt => { const t = (i * Math.PI) / 12; return [half * Math.cos(t), A.spring + rise * Math.sin(t)]; }, y1 = H.cornice - 0.1;
  for (const [p, q] of [[-97.7, -97.0], [-96.57, -95.82], [-89.45, -88.7], [-88.45, -87.7], [-87.3, -86.55]] as const) K.sash(F, p, q, 1.58, 2.65, { sill: DARK });
  K.sash(F, -92.95, -92.3, 0.75, 2.65, { sill: DARK, rail: 0 });
  return [
    skin([[H.a0, H.back], [H.a0, H.wall], [A.a0, H.wall]], 0, y1, SMOOTH), skin([[A.a1, H.wall], [H.a1, H.wall], [H.a1, H.back]], 0, y1, SMOOTH), skin([[A.a0, H.wall], [A.a1, H.wall]], A.y - 0.02, y1, SMOOTH),
    ...([-1, 1] as const).flatMap((k) => range(6).map((i) => { const [x0, h0] = at(i), [x1, h1] = at(i + 1); return G.F.solid([[s + k * x0, h0], [s + k * x1, h1], [s + k * x1, A.y + 0.01], [s + k * x0, A.y + 0.01]], -1.15, 0.078, COAL); })),
    ...T.door(D, c - 0.52, c + 0.52, 0.1, 2.5, { frame: DARK, leaf: '#3a3230', knob: 'r' }), K.on(D, A.a0, A.a1, 2.5, 3.3, 0.02, DARK), ...nearOnly([[1.4, 2.3], [0.3, 1.2]].map(([u, v]) => K.on(D, c - 0.34, c + 0.34, u!, v!, 0.085, '#2e2826'))), ...letters(D.F, D.s(c), 1.75, 0.24, 'A', GOLD, 0.1, 0.4), slab(A.a0, A.b, A.a1, H.wall + 0.05, 0, 0.1, '#77787a'), slab(A.a0 - 0.02, A.b, A.a0 + 0.1, H.wall + 0.07, 0.05, A.y, COAL), slab(A.a1 - 0.1, A.b, A.a1 + 0.02, H.wall + 0.07, 0.05, A.y, COAL),
    K.course([[H.a0, 2.6], [H.a0, H.wall], [H.a1, H.wall]], 4.12, 4.3, 0.2, DARK), K.course([[H.a0, 2.6], [H.a0, H.wall], [H.a1, H.wall]], 4.28, 4.52, 0.34, DARK), ...nearOnly([H.a0 + 0.24, -90.02, H.a1 - 0.26].flatMap((a) => [K.on(F, a - 0.2, a + 0.2, 3.98, 4.4, 0.4, DARK), K.on(F, a - 0.15, a + 0.15, 3.62, 4.0, 0.2, DARK)])),
    ...nearOnly([-96.55, -94.45, -89.17, -86.87].flatMap((a) => [K.on(F, a - 0.015, a + 0.015, 3.72, 3.76, 0.4, FRAME), hull('#b9bcbc', ...[[0.05, 3.72], [0.16, 3.5]].flatMap(([r, y]) => range(6).map((i) => [a + r! * Math.cos(i * 1.047), H.wall + 0.45 + r! * Math.sin(i * 1.047), y!] as const)))])),
    K.on(F, -95.16, -93.37, 1.52, 2.7, 0.05, '#1d1e20'), ...letters(F.F, F.s(-94.27), 2.1, 0.25, 'THE MCCAUL', GOLD, 0.065, 1.55, 0.18), ...letters(F.F, F.s(-94.27), 1.76, 0.17, 'HOTEL', GOLD, 0.065, 1.2, 0.16), ...['1', '6', '8'].flatMap((n, i) => houseNumber(F.F, F.s(-89.82), 2.32 - i * 0.27, 0.22, n, GOLD, 0.03)),
  ];
};
const lane = (): RoofPart[] => {
  const w = H.wing, B = T.rearFace(H.back), R = T.rearFace(w.b);
  T.lights(W, [[3.6, 4.9, 6.3, 0.42], [-1.6, 4.9, 6.3, 0.42], [2.9, 7.7, 9.1, 0.42], [-1.6, 7.7, 9.1, 0.42], [-3.6, 1.4, 2.6, 0.4]], { sill: BAND }); for (const a of [-96.8, -93.8, -90.4, -87.2]) { K.sash(B, a - 0.42, a + 0.42, 7.6, 9.0, { sill: BAND }); K.sash(B, a - 0.42, a + 0.42, 4.75, 6.2, { sill: BAND }); }
  return [
    ...nearOnly([K.on(W, 4.55, 4.7, 1.5, 3.4, 0.14, '#b9bbb9'), K.on(W, 4.55, 5.5, 3.36, 3.5, 0.14, '#b9bbb9'), K.on(W, 5.4, 5.52, 2.5, 3.4, 0.14, '#b9bbb9'), K.on(W, 1.5, 1.6, 0.3, 9.6, 0.1, FRAME), K.on(W, 0.0, 0.9, 5.2, 5.9, 0.34, '#a9acab')]), ...T.door(W, -0.4, 0.6, 0.2, 2.35, { frame: FRAME, leaf: '#3b3f44' }), slab(H.a0 - 0.75, -0.6, H.a0, 0.8, 0, 0.18, '#8b8b88'),
    skin([[w.a0, H.back], [w.a0, w.b], [w.a1, w.b], [w.a1, H.back]].reverse() as [number, number][], 0, w.top, SMOOTH), slab(w.a0 + 0.05, w.b + 0.05, w.a1 - 0.05, H.back, w.top - 0.02, w.top + 0.08, '#7d6d5b'), ...K.fence([[w.a0 + 0.08, H.back - 0.1, w.top + 0.05], [w.a0 + 0.08, w.b + 0.08, w.top + 0.05], [w.a1 - 0.08, w.b + 0.08, w.top + 0.05], [w.a1 - 0.08, H.back - 0.1, w.top + 0.05]], 1.0, FRAME, { pitch: 0.18 }),
    ...T.door(B, -95.7, -94.8, w.top + 0.08, 6.4, { frame: FRAME, leaf: '#3b3f44', panes: [[0.15, 0.4, 0.85, 0.92]] }), ...T.door(R, -92.4, -91.5, 0.05, 2.2, { frame: FRAME, leaf: '#55585b' }), K.on(R, -97.6, -95.6, 1.4, 2.5, 0.03, FRAME),
  ];
};
export default {
  osm: NO_168.osm, name: '168 McCaul Street', style: 'blank', wall: RED, roof: '#6a6c6d', trim: DARK, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab((A.a0 + A.a1) / 2, A.b), width: 1.1, height: 2.5, shape: 'rect' }], roofParts: [...upper(), ...ground(), ...lane(), ...K.joinery()],
} satisfies BuildingProfile;
