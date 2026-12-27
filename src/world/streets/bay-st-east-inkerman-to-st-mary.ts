import type { DoorSpec, FloorSpec, StreetEntry, WindowAt } from '../appearance/street-profile.ts';
import type { RoofPart } from '../appearance/profile.ts';

const PRECAST = '#9a8d7b';
const GRANITE = '#76665c';
const MULLION = '#3e3631';
const CANOPY = '#b9bbb8';
const SHOPFRAME = '#2b2a29';

const LENGTH = 54.6, BAYS = 8, BAY = LENGTH / BAYS;
const SHOP_TOP = 4.3, CANOPY_H = 0.85, SILL2 = 6.95, FLOOR = 3.7, WINDOW = 1.65;
const UPPER_SILL = (FLOOR - WINDOW) / 2;
const r2 = (v: number) => Math.round(v * 100) / 100;
const bayCentre = (i: number) => r2((i + 0.5) * BAY);

const CORNER = 1.3, LOBBY = 5;
const group = (i: number): WindowAt => {
  const end = i === 0 || i === BAYS - 1;
  const width = end ? BAY - CORNER - 0.08 : i === LOBBY ? BAY - 1.4 : BAY - 0.16;
  const at = i === 0 ? CORNER + width / 2 : i === BAYS - 1 ? LENGTH - CORNER - width / 2 : bayCentre(i);
  return { at: r2(at), width: r2(width), height: WINDOW, panes: [3, 1] };
};
const row = () => Array.from({ length: BAYS }, (_, i) => group(i));
const FIRST = SILL2 + FLOOR - UPPER_SILL - SHOP_TOP;
const floors: FloorSpec[] = [
  { height: r2(FIRST), sill: r2(SILL2 - SHOP_TOP), windows: row(), frame: MULLION, lintel: 'none' },
  ...[0, 1, 2].map((): FloorSpec => ({ height: FLOOR, sill: UPPER_SILL, windows: row(), frame: MULLION, lintel: 'none' })),
];

const piers = Array.from({ length: BAYS - 1 }, (_, i) => r2((i + 1) * BAY));

const doors: DoorSpec[] = [
  { at: r2(5.5 * BAY), width: 2.2, height: 2.8, colour: '#8f9497', glazed: true, transom: 0.6, recess: 0.4 },
];

const A: [number, number] = [-22.0, -20.2], B: [number, number] = [-5.1, 31.7];
const LEN = Math.hypot(B[0] - A[0], B[1] - A[1]);
const UX = (B[0] - A[0]) / LEN, UZ = (B[1] - A[1]) / LEN;
const along = (s: number, out: number): [number, number] => [r2(A[0] + UX * s - UZ * out), r2(A[1] + UZ * s + UX * out)];
const slab = (s0: number, s1: number, y: number, height: number): RoofPart => ({
  type: 'block', outline: [along(s0, -0.05), along(s1, -0.05), along(s1, 0.14), along(s0, 0.14)], height, y, colour: GRANITE,
});
const lobbyFrame: RoofPart[] = [
  slab(5 * BAY - 0.2, 5 * BAY + 0.55, SHOP_TOP + CANOPY_H, r2(SILL2 + FLOOR - SHOP_TOP - CANOPY_H)),
  slab(6 * BAY - 0.55, 6 * BAY + 0.2, SHOP_TOP + CANOPY_H, r2(SILL2 + FLOOR - SHOP_TOP - CANOPY_H)),
  slab(5 * BAY - 0.2, 6 * BAY + 0.2, r2(SILL2 + WINDOW), r2(FLOOR - WINDOW)),
];

const entries: StreetEntry[] = [
  {
    osm: 'w34122101', archetype: 'shop-row', front: [-13.5, 5.7], note: '1075 Bay Street',
    wall: PRECAST, roof: '#55514c', trim: '#cfcbc3', glass: '#46525b', material: 'concrete',
    bands: [
      { to: SILL2, material: 'stone', colour: GRANITE, mortar: '#6a5b52', window: 'none' },
      { to: 49.6, material: 'concrete', colour: PRECAST, window: { width: r2(BAY - 0.16), height: WINDOW }, floor: FLOOR, spacing: BAY, firstSill: 0 },
      { material: 'concrete', colour: PRECAST, window: 'none' },
    ],
    roofShape: { shape: 'flat' },
    floors,
    doors,
    mouldings: {
      courses: [{ at: SHOP_TOP, height: CANOPY_H, out: 0.9, colour: CANOPY }],
      pilasters: { at: piers, width: 1.25, out: 0.12, colour: GRANITE, from: 0, to: SHOP_TOP },
      plinth: { height: 0.3, colour: '#3a3432' },
    },
    shop: { height: SHOP_TOP, frame: SHOPFRAME, mullions: { count: 1, colour: '#d9d9d4' }, riser: { height: 0.35, colour: SHOPFRAME } },
    shops: [
      { from: 3.4, to: r2(BAY - 0.65) },
      { from: r2(BAY + 0.65), to: r2(2 * BAY - 0.65), sign: { text: 'DIRECT TRAVAIL', colour: '#1f2f5c', textColour: '#ffffff', weight: 'bold' }, door: { at: 2.7, width: 1.6 } },
      { from: r2(2 * BAY + 0.65), to: r2(3 * BAY - 0.65) },
      { from: r2(3 * BAY + 0.65), to: r2(4 * BAY - 0.65) },
      { from: r2(4 * BAY + 0.65), to: r2(5 * BAY - 0.65) },
      { from: r2(5 * BAY + 0.65), to: r2(6 * BAY - 0.65), sign: { text: '1075', colour: '#6f6660', textColour: '#e4e4e0', weight: 'bold' }, mullions: { count: 2 } },
      { from: r2(6 * BAY + 0.65), to: r2(7 * BAY - 0.65), mullions: { count: 2 } },
      { from: r2(7 * BAY + 0.65), to: r2(LENGTH - 0.5), sign: { text: 'FURKIN ON BAY ST', colour: '#2a2522', textColour: '#e8e2d6', font: 'serif' }, door: { at: 1.3 } },
      { wall: [10.45, 27.6], from: 0.9, to: 6.9, mullions: { count: 2 } },
      { wall: [10.45, 27.6], from: 8.1, to: 13.9, mullions: { count: 1 } },
    ],
    parts: lobbyFrame,
  },
];

export default entries;
