import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import type { ShopUnit } from '../appearance/archetypes/shop-row.ts';
import { wallFrame } from '../profiles/kit/wall-frame.ts';

const CONCRETE = '#aaa59b';
const MULLION = '#c9d0d2';
const WHITE = '#e8e9e7';
const GLASS = '#6a7c83';
const WOOD = '#8b6744';
const GOLD = '#b39a5e';
const TOWER_FRAME = '#8f8b83';

const BLOOR = wallFrame([21.3, -72.8], [-57.7, -49.5], [0, 0]);
const BAY_A = [-58.65, -31.2] as [number, number];
const BAY_B = [-48.95, -14.6] as [number, number];
const BAY_C = [-41.2, 13.65] as [number, number];
const BAY_D = [-31.95, 56.65] as [number, number];
const BAY_BW = wallFrame([-51.5, -23.2], [-46.4, -6.0], [0, 0]);
const BAY_CW = wallFrame([-46.2, -3.3], [-36.2, 30.6], [0, 0]);
const BAY_DW = wallFrame([-38.6, 34.1], [-25.3, 79.2], [0, 0]);
const BAL_1 = [31.85, -54.95] as [number, number];
const BAL_2 = [32.5, -36.5] as [number, number];
const BAL_3 = [51.4, 13.55] as [number, number];
const BAL_2W = wallFrame([35.6, -26.0], [29.4, -47.0], [0, 0]);
const BAL_3W = wallFrame([63.4, 54.2], [39.4, -27.1], [0, 0]);
const CHARLES = [-6.0, 73.8] as [number, number];
const CHARLES_W = wallFrame([-25.3, 79.2], [62.9, 54.4], [0, 0]);

const sign = (text: string, colour: string, textColour: string, font: 'sans' | 'serif' = 'sans', weight: 'regular' | 'bold' = 'regular') =>
  ({ text, colour, textColour, font, weight });
const MANULIFE = sign('Manulife Centre', '#6f8287', '#ffffff', 'sans', 'bold');
const EATALLY = sign('EATALLY', '#eceeee', '#74787a', 'serif');
const BURKS = sign('BURKS', '#1f3a6b', '#f0f0f0', 'serif');

function screen(a: [number, number], apex: [number, number], b: [number, number], n: number, open0: number, open1: number): RoofPart[] {
  const [ax, az] = a, [bx, bz] = apex, [cx, cz] = b;
  const d = 2 * (ax * (bz - cz) + bx * (cz - az) + cx * (az - bz));
  const ux = ((ax * ax + az * az) * (bz - cz) + (bx * bx + bz * bz) * (cz - az) + (cx * cx + cz * cz) * (az - bz)) / d;
  const uz = ((ax * ax + az * az) * (cx - bx) + (bx * bx + bz * bz) * (ax - cx) + (cx * cx + cz * cz) * (bx - ax)) / d;
  const r = Math.hypot(ax - ux, az - uz);
  const t0 = Math.atan2(az - uz, ax - ux), t2 = Math.atan2(cz - uz, cx - ux), t1 = Math.atan2(bz - uz, bx - ux);
  let sweep = t2 - t0;
  const through = (t: number) => { let k = (t - t0) / sweep; return k > 0 && k < 1; };
  if (!through(t1)) sweep = sweep > 0 ? sweep - 2 * Math.PI : sweep + 2 * Math.PI;
  const at = (k: number, rr: number): [number, number] => {
    const t = t0 + sweep * k;
    return [+(ux + rr * Math.cos(t)).toFixed(2), +(uz + rr * Math.sin(t)).toFixed(2)];
  };
  const out: RoofPart[] = [];
  for (let i = 0; i < n; i++) {
    const k0 = i / n, k1 = (i + 1) / n, mid = (k0 + k1) / 2;
    const outline = [at(k0, r), at(k1, r), at(k1, r + 0.4), at(k0, r + 0.4)];
    const open = mid > open0 && mid < open1;
    out.push(open ? { type: 'block', outline, y: 4.2, height: 1.2, colour: WOOD } : { type: 'block', outline, y: 0, height: 5.4, colour: WOOD });
  }
  return out;
}

const bloorParts: RoofPart[] = [
  BLOOR.window(44.1, 9.85, 10.6, 6.3, MULLION, '#5e7178', { depth: 0.45, bar: 0.12 }),
  BLOOR.slab(61.4, 62.0, -0.05, 0.45, 0, 6.6, WHITE), BLOOR.slab(70.6, 71.2, -0.05, 0.45, 0, 6.6, WHITE),
  BLOOR.slab(61.4, 71.2, -0.05, 0.45, 6.0, 0.6, WHITE),
  ...Array.from({ length: 12 }, (_, k) => {
    const s = Math.min(Math.max((k * BLOOR.length) / 11, 0.45), BLOOR.length - 0.45);
    return BLOOR.slab(s - 0.45, s + 0.45, -0.05, 0.7, 13.4, 11.4, '#9b968c');
  }),
  ...Array.from({ length: 11 }, (_, k) => BLOOR.window(((k + 0.5) * BLOOR.length) / 11, 14.0, 6.0, 2.6, TOWER_FRAME, GLASS, { depth: 0.15, bar: 0.25 })),
  ...[18.1, 21.7].flatMap((y) => Array.from({ length: 22 }, (_, k) => BLOOR.window(((k + 0.5) * BLOOR.length) / 22, y, 2.7, 2.0, TOWER_FRAME, GLASS, { depth: 0.1, bar: 0.12 }))),
  ...[17.2, 20.8, 24.4].map((y) => BLOOR.slab(0, BLOOR.length, -0.05, 0.8, y, 0.4, CONCRETE)),
];
const bayParts: RoofPart[] = [
  BAY_CW.slab(0.6, 1.2, -0.05, 0.45, 0, 12.6, '#1c1c1c'), BAY_CW.slab(28.8, 29.4, -0.05, 0.45, 0, 12.6, '#1c1c1c'),
  BAY_CW.slab(0.6, 29.4, -0.05, 0.45, 12.6, 0.5, '#1c1c1c'),
  ...[1.5, 4.8, 8.1, 11.4, 14.7, 18.0, 21.3, 24.6, 27.9, 31.2, 34.5].map((s) => BAY_CW.slab(s - 0.3, s + 0.3, -0.05, 0.55, 13.4, 3.8, CONCRETE)),
  ...[1.9, 5.2, 8.5, 11.8, 15.1].map((s) => BAY_BW.slab(s - 0.3, s + 0.3, -0.05, 0.55, 13.4, 3.8, CONCRETE)),
  BAY_BW.slab(0, 0.6, -0.05, 0.5, 0, 12.6, WHITE), BAY_BW.slab(17.3, 17.9, -0.05, 0.5, 0, 12.6, WHITE),
  BAY_BW.slab(0, 17.9, -0.05, 0.5, 12.0, 0.6, WHITE),
  BAY_DW.slab(0.3, 15.8, -0.05, 0.3, 5.6, 6.6, '#e2e2de'),
  BAY_DW.window(10.2, 7.6, 7.6, 3.0, '#cfd0cc', GLASS, { depth: 0.1 }),
];
const balmutoParts: RoofPart[] = [
  BAL_2W.slab(0.2, 21.7, -0.05, 0.25, 4.4, 3.2, '#7f8382'),
  BAL_3W.slab(63.0, 82.2, -0.05, 0.25, 4.4, 3.4, '#7f8382'),
  BAL_3W.slab(0, 38.0, -0.05, 1.5, 4.4, 1.0, WHITE),
];
const charlesParts: RoofPart[] = [
  CHARLES_W.slab(0.2, 43.0, -0.05, 0.12, 0, 6.6, '#d3d3cf'), CHARLES_W.slab(54.5, 91.4, -0.05, 0.12, 0, 6.6, '#d3d3cf'),
  CHARLES_W.slab(43.0, 54.5, -0.05, 0.12, 0, 6.6, '#2a2a2a'),
  CHARLES_W.slab(0.2, 18.4, -0.05, 0.12, 6.6, 6.8, '#dcdcd8'), CHARLES_W.slab(77.6, 91.4, -0.05, 0.12, 6.6, 6.8, '#dcdcd8'),
  CHARLES_W.slab(18.4, 45.3, -0.05, 0.12, 6.6, 6.8, '#2c2e30'), CHARLES_W.slab(57.0, 77.6, -0.05, 0.12, 6.6, 6.8, '#2c2e30'),
  CHARLES_W.slab(45.3, 57.0, -0.05, 0.12, 10.4, 3.0, '#2c2e30'),
  ...[23.6, 29.0, 34.4, 60.6, 66.0, 71.4].map((s) => CHARLES_W.window(s, 7.2, 4.9, 3.3, GOLD, '#26343a', { depth: 0.9, bar: 0.14 })),
  ...screen([2.28, 71.49], [21.17, 73.46], [36.28, 61.96], 14, 0.42, 0.7),
];

const bloorShops: ShopUnit[] = [
  { from: 0.3, to: 10.2, signHeight: 0.7, sign: sign('LCBOH', '#eef0f0', '#3c3f41', 'serif'), door: { at: 7.1, width: 1.9, height: 2.6 } },
  { from: 10.6, to: 22.0, signHeight: 0.7, sign: sign('WINE SPIRITS BEER', '#eef0f0', '#3c3f41', 'serif') },
  { from: 22.3, to: 29.2, frame: '#1d4fd0', sign: sign('BMOO', '#1d4fd0', '#ffffff', 'sans', 'bold'), door: { at: 3.4, width: 2.0, height: 2.6 } },
  { from: 29.5, to: 37.8, frame: '#1d4fd0', fascia: '#e9ebeb', signHeight: 0.7 },
  { from: 38.9, to: 49.3, height: 9.8, signHeight: 1.0, sign: MANULIFE, mullions: { count: 3, colour: MULLION }, door: { at: 5.2, width: 4.2, height: 2.8 } },
  { from: 49.6, to: 61.2, signHeight: 0.7, sign: sign('SWAROFFSKI', '#e9ebeb', '#4a4d4f', 'serif'), door: { at: 5.9, width: 1.8, height: 2.6 } },
  { from: 62.0, to: 70.6, height: 12.4, signHeight: 1.4, sign: EATALLY, mullions: { count: 3, colour: MULLION }, door: { at: 4.3, width: 4.0, height: 3.0 } },
  { from: 71.3, to: 82.0, sign: BURKS, door: { at: 7.2, width: 1.6, height: 2.6 } },
];
const bayShops: ShopUnit[] = [
  { wall: BAY_A, from: 0.3, to: 4.0, sign: BURKS },
  { wall: BAY_A, from: 4.2, to: 12.8, height: 12.4, signHeight: 1.4, sign: EATALLY, mullions: { count: 3, colour: MULLION } },
  { wall: BAY_A, from: 13.0, to: 19.1, sign: BURKS, door: { at: 3.0, width: 1.6, height: 2.6 } },
  { wall: BAY_B, from: 27.8, to: 31.2, fascia: '#eceeee', signHeight: 0.6 },
  { wall: BAY_B, from: 31.4, to: 37.6, height: 4.6, fill: '#8e9190', fascia: '#b8bbbb', signHeight: 0.3 },
  { wall: BAY_B, from: 37.8, to: 44.1, signHeight: 0.8, sign: sign('L.L.BEEN', '#eceeee', '#2e3a2f', 'serif'), door: { at: 4.6, width: 1.4, height: 2.5 } },
  { wall: BAY_C, from: 0.6, to: 29.4, height: 12.6, signHeight: 2.2, frame: '#1c1c1c', sign: sign('!NDIGONE', '#1c1c1c', '#f2f2f2', 'sans', 'bold'), mullions: { count: 7, colour: '#8d9395' }, door: { at: 17.6, width: 3.0, height: 3.0, colour: '#9a9ea0' } },
  { wall: BAY_C, from: 29.7, to: 35.0, fascia: '#c8cccd', signHeight: 0.5 },
  { wall: BAY_D, from: 0.3, to: 15.8, height: 5.4, frame: '#1a1a1a', sign: sign('PEARLS KITCHEN + BAR', '#1a1a1a', '#e9dcc0', 'serif'), riser: { height: 1.2, colour: '#1a1a1a' }, mullions: { count: 6, colour: '#1a1a1a' } },
  { wall: BAY_D, from: 16.0, to: 27.4, height: 9.8, signHeight: 1.0, sign: MANULIFE, mullions: { count: 3, colour: MULLION }, door: { at: 5.7, width: 5.0, height: 2.8 } },
  { wall: BAY_D, from: 27.7, to: 38.8, signHeight: 0.8, sign: sign('CITY MARKIT', '#e4e6e6', '#c8202a', 'sans', 'bold') },
  { wall: BAY_D, from: 39.0, to: 46.6, signHeight: 0.7, sign: sign('BLOORWAVE AUDIO', '#e4e6e6', '#3a3a3a', 'serif'), door: { at: 6.0, width: 1.4, height: 2.5 } },
];
const balmutoShops: ShopUnit[] = [
  { wall: BAL_1, from: 0.4, to: 4.6, fascia: '#eceeee', signHeight: 0.5 },
  { wall: BAL_1, from: 4.8, to: 13.5, height: 12.4, signHeight: 1.4, sign: EATALLY, mullions: { count: 3, colour: MULLION }, door: { at: 4.4, width: 1.8, height: 2.6 } },
  { wall: BAL_2, from: 0.3, to: 21.6, height: 4.3, fill: '#c5cacb', fascia: '#b8bbbb', signHeight: 0.3 },
  { wall: BAL_3, from: 40.0, to: 51.3, height: 9.8, signHeight: 1.0, sign: MANULIFE, mullions: { count: 3, colour: MULLION }, door: { at: 6.0, width: 3.2, height: 2.8 } },
  { wall: BAL_3, from: 51.7, to: 57.9, signHeight: 0.7, sign: sign('UNDER THE ARCH', '#f0f0ee', '#4a4a4a', 'serif'), door: { at: 1.5, width: 1.4, height: 2.5 } },
  { wall: BAL_3, from: 63.2, to: 82.0, height: 4.3, fill: '#b9bcbc', fascia: '#b8bbbb', signHeight: 0.3 },
];
const charlesShops: ShopUnit[] = [
  { wall: CHARLES, from: 45.5, to: 56.8, height: 10.4, signHeight: 2.4, sign: sign('Charles West', '#eceeec', '#2b2b2b', 'serif'), fill: '#3a3c3e' },
];

const entries: StreetEntry[] = [
  {
    osm: 'w85613576', archetype: 'shop-row', front: [-18.2, -61.15], note: '55 Bloor Street West, Manulife Centre',
    wall: CONCRETE, roof: '#5d5b57', trim: MULLION, glass: GLASS, material: 'concrete',
    bands: [
      { to: 13.4, material: 'glass', colour: '#9fb0b5', window: 'none' },
      { to: 24.4, material: 'concrete', colour: CONCRETE, window: 'none' },
      { material: 'concrete', colour: CONCRETE, window: { width: 3.1, height: 2.0 }, floor: 3.6, spacing: 3.75, firstSill: 0.9 },
    ],
    roofShape: { shape: 'flat' },
    floors: [
      {
        height: 6.6, sill: 0.5, frame: MULLION, lintel: 'none',
        windows: [
          { at: 5.25, width: 9.6, height: 5.4, panes: [3, 2] }, { at: 16.3, width: 11.0, height: 5.4, panes: [4, 2] },
          { at: 25.75, width: 6.6, height: 5.4, panes: [2, 2] }, { at: 33.65, width: 8.0, height: 5.4, panes: [3, 2] },
          { at: 55.4, width: 11.2, height: 5.4, panes: [4, 2] }, { at: 76.65, width: 10.4, height: 5.4, panes: [4, 2] },
        ],
      },
    ],
    mouldings: { courses: [{ at: 13.4, height: 0.5, out: 0.3, colour: WHITE }] },
    shop: { height: 6.8, frame: MULLION, mullions: { count: 2, colour: MULLION }, riser: { height: 0.25, colour: '#5d6062' } },
    shops: [...bloorShops, ...bayShops, ...balmutoShops, ...charlesShops],
    parts: [...bloorParts, ...bayParts, ...balmutoParts, ...charlesParts],
  },
];

export default entries;
