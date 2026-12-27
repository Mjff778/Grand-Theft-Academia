import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { column, tall } from './kit/baldwin-north-end.ts';
import { bar, disc, GLASS, IRON, nearOnly, painted, range, WHITE, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { pickets } from './kit/baldwin-south-east.ts';
import { PAIR_85 as T, SO_83 } from './kit/baldwin-south-end-plan.ts';
import { scaleHouse } from './kit/baldwin-south-end-scales.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';

const BRICK = '#8f5a47', SEAM = '#75473a', STONE = '#6b564b', OFFWHITE = '#c3c1b8', f = T.porch.floor;
const h = scaleHouse(SO_83, -1, {
  wall: BRICK, seam: SEAM, surface: 'brick', scales: '#7a5248', scaleSeam: '#573a33', board: OFFWHITE, stone: STONE, tiles: '#565e5f', line: '#41484a', cornice: OFFWHITE, block: '#d3d2ca', eaves: '#c0c0b9',
  side: { colour: '#5a4e44', kind: 'siding', mortar: '#443a32' }, porch: { tiles: '#4b4d43', line: '#393b33' }, dormer: [0.95, 0.09, 0.79, WHITE],
}), { K, X, wall, bay, end, slab, H } = h;

const upper = (): RoofPart[] => {
  const F = bay.F, c = bay.s(X(2.95)), y = 7.86, arc = (r: number, q: number): Pt[] => range(11).map((i): Pt => [c + r * Math.cos((i * Math.PI) / 10), y + q * Math.sin((i * Math.PI) / 10)]);
  K.sash(wall, X(0.78), X(1.55), 5.02, 5.9, { rail: 0.5 });
  return [
    F.solid(arc(0.82, 0.74), 0, 0.07, OFFWHITE), F.solid(arc(0.66, 0.58), 0, 0.1, GLASS), bar(F, c - 0.86, c + 0.86, y - 0.12, y, 0.14, OFFWHITE), ...nearOnly([...range(7).map((i) => F.solid(disc(c - 0.72 + i * 0.24, y - 0.14, 0.1, 6), 0, 0.09, OFFWHITE)), ...range(3).map((i) => bar(F, c - 0.34 + i * 0.32, c - 0.3 + i * 0.32, y, y + 0.46, 0.115, '#8d8b84'))]),
    ...tall(h.h, bay, X(2.12), X(3.76), 4.57, 6.3, { transom: 5.86, frame: WHITE, plate: WHITE, lintel: STONE, stained: true, sill: STONE }), bar(F, bay.s(X(2.94)) - 0.05, bay.s(X(2.94)) + 0.05, 4.62, 5.84, 0.1, WHITE, 0), K.on(wall, X(0.66), X(1.66), 5.98, 6.26, 0.06, STONE),
    ...nearOnly([K.on(wall, X(0.9), X(1.42), 5.06, 5.42, 0.32, '#a9aaa6'), K.on(wall, X(0.95), X(1.37), 5.11, 5.37, 0.33, '#7f817e'), K.course(h.line([0, T.wall], [T.bay[0][0], T.wall]), 6.55, 6.63, 0.04, '#7a4637')]), ...tiled(),
  ];
};
const tiled = (): RoofPart[] => nearOnly([K.on(wall, X(0), X(0.34), 5.46, 6.56, 0.03, '#7d4635'), ...painted(wall.F, range(2).flatMap((i) => range(6).map((j) => disc(wall.s(X(0.09 + i * 0.16)), 5.56 + j * 0.18, 0.06, 6))), '#5c3125', 0.035)]);
const ground = (): RoofPart[] => {
  K.sash(wall, X(0.4), X(0.95), 2.02, 3.08, { rail: 0, sill: false });
  return [...tall(h.h, bay, X(2.42), X(3.86), 1.4, 3.05, { transom: 2.62, frame: WHITE, plate: WHITE, sill: STONE }), bar(bay.F, bay.s(X(3.14)) - 0.04, bay.s(X(3.14)) + 0.04, 1.44, 2.6, 0.1, WHITE, 0), ...K.door(wall, X(1.08), X(1.63), f, 3.0, { frame: WHITE, leaf: '#c2c1ba', panes: [[0.2, 0.08, 0.8, 0.94]], knob: 'r' }), K.on(wall, X(0), X(1.0), 1.84, 1.98, 0.14, STONE)];
};
const porch = (): RoofPart[] => [
  ...h.porch('#7c7a72', '#7d8482', '#a5a59d'), ...[1.8, 4.75].flatMap((d) => column(h.h, d, T.porch.post, f, 3.14, 0.13, '#c6c5be')), ...column(h.h, 4.75, 2.7, f, 3.14, 0.11, '#c6c5be'), ...pickets(K, [[X(1.95), T.porch.post], [X(4.6), T.porch.post]], f + 0.05, 0.65, '#c3c3bd', { pitch: 0.11 }), ...pickets(K, [[X(4.75), T.porch.post - 0.15], [X(4.75), 2.9]], f + 0.05, 0.65, '#c3c3bd', { pitch: 0.11 }),
  ...K.fence([[X(0.02), 4.9, f], [X(0.02), 5.85, 0.1]], 0.95, IRON, { pitch: 0.13, width: 0.02, thick: 0.02, rail: 0.05 }),
];
const flue = (): RoofPart[] => { const at = (r: number, y: number): P3[] => range(8).map((i): P3 => [1.52 + r * Math.cos(i * 0.785), 1.3 + r * Math.sin(i * 0.785), y]); return [H('#8c8f8f', ...at(0.14, 8.8), ...at(0.14, 11.05)), H('#a8aaa8', ...at(0.24, 8.8), ...at(0.15, 9.45)), H('#4a4c4c', ...at(0.18, 11.05), ...at(0.18, 11.25))]; };
const yard = (): RoofPart[] => [slab(0, 6.5, 1.58, 9.42, 0, 0.12, '#98938a'), ...[2.4, 3.0, 3.65].flatMap((d, i) => dustbin(K, X(d), 5.72, i === 2 ? '#2b2d2f' : '#26364a')), ...K.pipe(wall, X(1.72), 4.6, 7.0, WHITE, 0.3), ...K.pipe(wall, X(end - 0.12), 0.9, 3.2, WHITE)];

export default {
  osm: SO_83.osm, name: '83 Baldwin Street',
  style: 'blank', wall: BRICK, roof: '#565e5f', trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.35), T.wall), width: 0.55, height: 3.0, shape: 'rect' }],
  roofParts: [...h.roofs(), ...h.dormer(), ...upper(), ...ground(), ...porch(), ...flue(), ...h.rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
