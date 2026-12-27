import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit } from './kit/baldwin-north-pieces.ts';
import { peak } from './kit/spadina-crescent-pieces.ts';
import { NO_S592, S592 as G } from './kit/spadina-willcocks-plan.ts';

const SHINGLE = '#85796a', LINE = '#6b6054', BOARD = '#6a3d31', TILES = '#5b5d5e', LATTICE = '#8f8371';
const K = houseKit(NO_S592, { brick: SHINGLE, mortar: LINE, frame: BOARD, sill: false, surface: 'shingle' }), c = (G.a0 + G.a1) / 2, half = (G.a1 - G.a0) / 2 + 0.2, P = { at: c, half, foot: G.eave, y: G.ridge };
const parts = (): RoofPart[] => {
  const F = K.back(30.0, 32.6, G.b0).F, f = [F.at3(0, 0, 0.1), F.at3(2.6, 0, 0.1), F.at3(2.6, 0, 1.7), F.at3(0, 0, 1.7)];
  K.sash(K.back(G.a0, G.a1, G.b0), c - 0.45, c + 0.45, 1.2, 1.9, { rail: 0, lights: 2 });
  return [
    ...K.pitched('b', c, c - half, c + half, G.b0 - 0.2, G.b1 + 0.2, G.ridge, G.eave, TILES, '#4a4c4d', { thick: 0.1, pitch: 0.16 }), ...peak(K, [G.a1, G.b0], [G.a0, G.b0], P, G.eave - 0.08, SHINGLE, 'shingle', LINE), ...peak(K, [G.a0, G.b1], [G.a1, G.b1], P, G.eave - 0.08, SHINGLE, 'shingle', LINE),
    ...([-1, 1] as const).flatMap((j) => ([[G.b0, -1], [G.b1, 1]] as const).map(([b, k]) => K.hull(BOARD, ...[b + k * 0.18, b + k * 0.23].flatMap((v): [number, number, number][] => [[c + j * half, v, G.eave + 0.02], [c, v, G.ridge + 0.02], [c + j * half, v, G.eave - 0.14], [c, v, G.ridge - 0.15]])))), ...K.door(K.front(G.a0, G.a1, G.b1), c - 0.45, c + 0.45, 0.05, 2.0, { frame: BOARD, leaf: '#7a4a3c' }),
    { type: 'scoreLines', dir: 'ribs', pitch: 0.12, width: 0.04, out: 0.01, colour: LATTICE, faces: [f, [...f].reverse()] }, { type: 'scoreLines', dir: 'courses', pitch: 0.12, width: 0.04, out: 0.012, colour: LATTICE, faces: [f, [...f].reverse()] }, K.slab(30.0, G.b0 - 0.04, 32.6, G.b0 + 0.04, 1.66, 1.76, LATTICE), ...[30.05, 31.3, 32.55].map((a) => K.slab(a - 0.05, G.b0 - 0.05, a + 0.05, G.b0 + 0.05, 0, 1.85, LATTICE)),
  ];
};

export default { osm: NO_S592.osm, name: '592 Spadina Avenue, shed', style: 'blank', wall: SHINGLE, roof: TILES, trim: BOARD, glass: GLASS, surface: 'shingle', mortar: LINE, roofParts: [...parts(), ...K.joinery()] } satisfies BuildingProfile;
