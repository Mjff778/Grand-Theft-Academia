import type { BuildingProfile } from '../appearance/profile.ts';
import { cedar } from './kit/baldwin-north-garden.ts';
import { GLASS, IRON, type P3 } from './kit/baldwin-north-pieces.ts';
import { H62 as H, LOW as L, NARROW_62, NO_62 } from './kit/henry-west-plan.ts';
import { BUFF, JOINT, lowHouse, ORANGE } from './kit/henry-west-low.ts';

const h = lowHouse(NO_62, H, NARROW_62, { rim: '#c0c1bd', deck: '#a5a096', back: '#bbbdb9', backSeam: '#adafab' }), { K, X, slab } = h, CAP = '#96928b', STEP = '#9b968c', WOOD = '#8d7b68';
const pier = (d: number) => { const p = X(d), r = 0.21, b = 6.55; return [K.block4(p - r, b - r, p + r, b + r, 0, 3.4, ORANGE, 'brick', JOINT), K.slab(p - r - 0.05, b - r - 0.05, p + r + 0.05, b + r + 0.05, 3.4, L.porch.beam, CAP), ...[1.55, 2.95].map((y) => K.slab(p - r - 0.012, b - r - 0.012, p + r + 0.012, b + r + 0.012, y, y + 0.16, BUFF))]; };
const rail = (d0: number, d1: number, y: number) => K.fence([[X(d0), 6.6, y], [X(d1), 6.6, y], [X(d1), L.wall + 0.1, y]], 1.0, IRON, { pitch: 0.13 });
const table = () => { const a = X(3.6), b = 9.0; return [K.slab(a - 0.75, b - 0.35, a + 0.75, b + 0.35, 0.7, 0.75, WOOD), ...[-0.68, 0.68].map((t) => K.slab(a - 0.75, b + t - 0.13, a + 0.75, b + t + 0.13, 0.42, 0.46, WOOD)), ...[-0.5, 0.5].map((t) => K.hull(WOOD, ...[a + t - 0.04, a + t + 0.04].flatMap((v): P3[] => [[v, b - 0.7, 0], [v, b + 0.7, 0], [v, b - 0.25, 0.7], [v, b + 0.25, 0.7]])))]; };

export default {
  osm: NO_62.osm, name: '62 Henry Street', style: 'blank', wall: ORANGE, roof: '#a5a096', trim: '#bdbab3', glass: GLASS, surface: 'brick', mortar: JOINT,
  doors: [{ wall: h.doorAt(0.85), width: 1.1, height: 3.0, shape: 'rect' }],
  roofParts: [
    ...h.front({ door: [0.3, 1.4], over: [2.35, 3.25] }), ...h.roof(), ...h.porch({ posts: [0.22, 1.76, 5.45].flatMap(pier), rail, floor: '#8d867b' }), ...h.behind({ rail: '#8a7f72' }), h.light(2.6, 3.4, 8.6, 9.2, 0.04, '#b9c0c6'),
    ...[0.6, 1.25].flatMap((d) => K.stack(X(H.end - d), 0.7, 0.5, 0.6, 9.4, 11.3, ORANGE, JOINT, '#6f574a', 1)),
    ...K.flight(X(0.48), X(1.5), L.porch.b + 0.1, L.porch.floor, 4, 0.3, STEP, '#aaa59b'), K.paving(X(0.3), 7.9, X(1.7), 11.85, '#8a7d74'),
    ...h.T.slopeOf([[0, -18.65, 2.95], [3.0, -18.65, 2.95], [3.0, -12.7, 3.6], [0, -12.7, 3.6]], '#6e7072', '#5d5f61', 0.1), slab(0, -18.6, 2.98, -18.45, 0, 2.95, '#a9aba7'),
    ...table(), ...[2.0, 3.3, 4.9].flatMap((d, i) => cedar(K, X(d), 10.4, 0.42, 2.3 + i * 0.2, 621 + i)), ...K.joinery(),
  ],
} satisfies BuildingProfile;
