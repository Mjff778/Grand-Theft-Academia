import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry, WindowAt } from '../appearance/street-profile.ts';
import { wallFrame, type WallFrame } from '../profiles/kit/wall-frame.ts';

interface Hole { at: number; width: number; y0: number; y1: number }
const holes = (ats: number[], width: number, height: number, sill: number): Hole[] =>
  ats.map((at) => ({ at, width: width + 0.16, y0: sill - 0.08, y1: sill + height + 0.08 }));
function panel(F: WallFrame, from: number, to: number, y0: number, y1: number, colour: string, open: Hole[] = []): RoofPart[] {
  const cuts = [...new Set([y0, y1, ...open.flatMap((h) => [h.y0, h.y1])])].filter((y) => y >= y0 && y <= y1).sort((m, n) => m - n);
  const pieces: RoofPart[] = [];
  for (let k = 0; k + 1 < cuts.length; k++) {
    const v0 = cuts[k]!, v1 = cuts[k + 1]!;
    const inBand = open.filter((h) => h.y0 < v1 - 1e-6 && h.y1 > v0 + 1e-6).sort((m, n) => m.at - n.at);
    let u = from;
    for (const h of inBand) {
      if (h.at - h.width / 2 > u) pieces.push(F.slab(u, h.at - h.width / 2, -0.04, 0.025, v0, v1 - v0, colour));
      u = Math.max(u, h.at + h.width / 2);
    }
    if (to > u) pieces.push(F.slab(u, to, -0.04, 0.025, v0, v1 - v0, colour));
  }
  return pieces;
}
const row = (ats: number[], width: number, height: number, head: WindowAt['head'] = undefined, extra: Partial<WindowAt> = {}): WindowAt[] =>
  ats.map((at) => ({ at, width, height, ...(head ? { head } : {}), ...extra }));

const GLASS = '#2a3034';
const DARK = '#1e1e1e';
const BUFF = '#c0a476';
const TAN = '#c4ae88';
const WHITE = '#e2ded4';
const TAUPE = '#b8a690';
const HOOD = '#6c5039';
const CREAM = '#d8cdb0';
const STUCCO = '#c9b995';
const SLATE = '#45464a';

const Y = wallFrame([19.5, 23.1], [3.7, -29.9], [5, 0]);
const J1 = wallFrame([-3.9, 29.4], [0.9, 28.0], [0, 20]);
const J2 = wallFrame([0.9, 28.0], [19.5, 23.1], [5, 20]);
const I = wallFrame([3.7, -29.9], [-19.2, -22.6], [-5, -15]);

const SHOP = 4.3;
const EAVE = 7.9;

const W620 = [2.4, 6.0];
const W624 = [8.9, 10.7, 12.6, 14.3];
const W628 = [16.7, 18.6, 20.7, 22.6, 24.8, 26.7, 28.7, 30.6];
const W636 = [33.2, 35.5];
const W638 = [37.9, 40.1, 42.4, 44.6, 46.6, 48.2];
const WCORNER = [50.0, 51.4, 52.9, 54.4];

const JUP = [{ at: 0.4, w: 0.9 }, { at: 3.3, w: 2.0 }, { at: 6.2, w: 0.9 }, { at: 8.6, w: 1.9 }, { at: 11.4, w: 1.9 }, { at: 14.6, w: 1.9 }, { at: 17.2, w: 1.9 }];
const JRED = [0.4, 2.7];
const IUP = [1.6, 3.7, 5.8, 8.1, 10.2, 12.4, 19.3, 21.5];

const yongeParts: RoofPart[] = [
  ...panel(Y, 0, 7.9, SHOP, EAVE, TAN, holes(W620, 2.4, 1.4, 5.2)),
  ...panel(Y, 7.9, 15.3, SHOP, EAVE, WHITE, holes(W624, 1.0, 1.45, 5.2)),
  ...panel(Y, 15.3, 31.9, SHOP, EAVE, TAUPE, holes(W628, 1.05, 1.75, 5.0)),
  ...panel(Y, 31.9, 36.9, SHOP, 7.5, CREAM, holes(W636, 1.0, 1.5, 5.2)),
  Y.slab(1.4, 7.0, -0.02, 0.06, 6.85, 0.6, '#eeede8'),
  Y.slab(15.3, 31.9, -0.02, 0.2, 7.55, 0.35, HOOD),
  Y.slab(7.9, 15.3, -0.02, 0.18, 7.6, 0.3, '#3c3632'),
  Y.slab(0, 7.9, -0.02, 0.15, 7.6, 0.3, '#a8977a'),
  Y.slab(31.9, 55.3, -0.02, 0.12, 7.0, 0.5, '#cdb385'),
  Y.slab(15.15, 15.45, -0.6, 0.15, EAVE, 3.0, '#6e5a48'),
  Y.slab(23.45, 23.75, -0.6, 0.15, EAVE, 3.0, '#6e5a48'),
  Y.slab(31.7, 32.1, -1.0, 0.1, EAVE, 3.2, '#7a5a44'),
  Y.slab(39.4, 40.2, -3.0, -2.2, 7.5, 3.6, BUFF),
  Y.slab(49.2, 50.0, -3.2, -2.4, 7.5, 3.8, BUFF),
  { type: 'mansard', outline: J2.rect(4.5, 18.33, -7.9, 0), height: 2.6, inset: 0.9, y: EAVE, colour: '#8f8372' },
  { type: 'mansard', outline: Y.rect(7.9, 31.9, -9.0, 0), height: 2.6, inset: 0.9, y: EAVE, colour: SLATE },
  { type: 'mansard', outline: Y.rect(31.9, 55.3, -8.5, 0), height: 2.0, inset: 1.4, y: 7.5, colour: '#4a4240' },
  { type: 'dormers', at: [Y.at(2.4, 0), Y.at(6.0, 0)], width: 1.3, body: 0.7, gable: 0.8, depth: 2.4, colour: '#3a3532', window: { width: 0.6, height: 1.0 } },
  { type: 'dormers', at: [Y.at(9.9, 0), Y.at(13.3, 0), Y.at(17.8, 0), Y.at(21.6, 0), Y.at(25.6, 0), Y.at(29.4, 0)], width: 1.3, body: 0.7, gable: 0.8, depth: 2.4, colour: HOOD, window: { width: 0.6, height: 1.0 } },
  Y.slab(32.6, 35.9, -3.2, 0, 7.5, 2.4, '#34302e'),
  Y.window(34.25, 8.0, 1.7, 1.2, '#e8e4da', GLASS),
  { type: 'dormers', at: [Y.at(38.6, 0), Y.at(47.4, 0)], width: 1.5, body: 0.6, gable: 0.9, depth: 2.2, colour: '#e6e2d8', window: { width: 0.8, height: 0.9 } },
  { type: 'dormers', at: [Y.at(43.6, 0), Y.at(51.0, 0), Y.at(53.7, 0)], width: 1.5, body: 0.6, gable: 0.7, depth: 2.2, colour: '#3c3632', window: { width: 0.9, height: 0.8 } },
];

const stJosephParts: RoofPart[] = [
  ...panel(J1, 0, 5.0, 0, 3.7, '#b3262a'),
  ...panel(J2, 0, 3.5, 0, 3.7, '#b3262a', holes(JRED, 1.1, 1.6, 1.0)),
  ...JRED.map((s) => J2.window(s, 1.0, 1.1, 1.6, DARK, GLASS)),
  ...panel(J1, 0, 5.0, 3.7, 7.0, STUCCO, holes([1.3, 3.4], 0.9, 1.3, 4.6)),
  ...[1.3, 3.4].map((s) => J1.window(s, 4.6, 0.9, 1.3, '#5a5650', GLASS)),
  J1.slab(0, 5.0, -0.1, 0.05, 7.0, 1.0, '#8a8f7c'),
  J2.slab(0, 4.0, -0.1, 0.05, 7.0, 1.0, '#8a8f7c'),
  ...panel(J2, 3.5, 4.0, 0, 3.9, '#9a7352'),
  ...panel(J2, 9.4, 13.0, 0, 3.9, '#9a7352'),
  ...panel(J2, 13.0, 18.33, 0, SHOP, '#c9d1da'),
  ...panel(J2, 0, 18.33, 3.9, EAVE, STUCCO, JUP.flatMap((w) => holes([w.at], w.w, 1.5, 4.8))),
  ...JUP.map((w) => J2.window(w.at, 4.8, w.w, 1.5, '#5a5650', GLASS)),
  J2.slab(9.6, 13.0, 0, 1.6, 2.9, 0.25, '#b3262a'),
  J2.slab(9.6, 13.0, 1.5, 1.6, 0, 1.0, '#1a1a1a'),
  { type: 'dormers', at: [J2.at(7.0, 0), J2.at(10.0, 0)], width: 1.4, body: 0.6, gable: 0.8, depth: 2.2, colour: '#8f8372', window: { width: 0.7, height: 0.9 } },
];

const irwinParts: RoofPart[] = [
  ...IUP.map((s) => I.window(s, 5.0, 0.9, 1.6, DARK, GLASS)),
  ...IUP.map((s) => I.slab(s - 0.55, s + 0.55, -0.02, 0.1, 6.6, 0.2, '#d8ccb0')),
  ...IUP.map((s) => I.slab(s - 0.55, s + 0.55, -0.02, 0.12, 4.88, 0.12, '#8a8278')),
  I.window(15.65, 4.8, 1.1, 1.9, DARK, GLASS),
  I.slab(13.8, 14.2, -0.02, 0.16, 4.2, 3.3, BUFF),
  I.slab(17.1, 17.5, -0.02, 0.16, 4.2, 3.3, BUFF),
  I.slab(13.6, 17.7, -0.02, 0.25, 7.3, 1.4, '#cfc3a6'),
  I.slab(15.4, 15.9, -0.02, 0.27, 8.7, 0.25, '#cfc3a6'),
  I.slab(14.65, 15.55, -0.02, 0.05, 0.1, 2.3, '#4a4c4e'),
  I.slab(15.85, 16.75, -0.02, 0.05, 0.1, 2.3, '#6a6c6a'),
  I.slab(8.0, 23.5, -0.5, -0.45, 7.95, 0.06, '#2a2a2a'),
  I.slab(8.0, 23.5, -0.5, -0.45, 7.6, 0.06, '#2a2a2a'),
];

const entries: StreetEntry[] = [
  {
    osm: 'w103954458', archetype: 'shop-row', front: [14.9, 7.8], note: '620-640 Yonge Street',
    wall: BUFF, roof: SLATE, trim: '#e8e4da', glass: GLASS, material: 'brick',
    bands: [{ material: 'brick', mortar: '#d6c8a8', window: 'none' }],
    roofShape: { shape: 'flat', eave: EAVE },
    floors: [
      {
        height: 3.6, sill: 0.9, frame: DARK,
        windows: [
          ...row(W620, 2.4, 1.4, undefined, { panes: [2, 1], frame: '#3a3a3a', lintel: 'none' }),
          ...row(W624, 1.0, 1.45, 'segment', { panes: [1, 2], frame: '#1a1a1a', lintel: '#cfc8b8' }),
          ...row(W628, 1.05, 1.75, 'segment', { sill: 0.7, panes: [1, 2], frame: HOOD, lintel: HOOD }),
          ...row(W636, 1.0, 1.5, undefined, { panes: [1, 2], frame: '#2a2a2a', lintel: 'none' }),
          ...row(W638, 0.9, 1.55, undefined, { panes: [1, 2], frame: '#1a1a1a', lintel: '#d8ccb0' }),
          ...row(WCORNER, 0.85, 1.5, undefined, { panes: [1, 2], frame: '#1a1a1a', lintel: '#d8ccb0' }),
        ],
      },
    ],
    shop: {
      height: SHOP, frame: DARK, mullions: { count: 1, colour: DARK }, riser: { height: 0.5 },
    },
    shops: [
      { from: 0.2, to: 3.9, sign: { text: 'HALO CAKES', colour: '#c9d1da', textColour: '#a2864a', font: 'serif', weight: 'bold' }, frame: '#e8e4dc', riser: { height: 0.6, colour: '#d8d2c4' }, door: { at: 3.0, width: 0.9 } },
      { from: 3.9, to: 7.8, sign: { text: 'PAY2DAZE LOANS', colour: '#1f3f99', textColour: '#ffffff', weight: 'bold' }, door: { at: 0.8, width: 1.0 } },
      { from: 8.0, to: 11.6, sign: { text: 'BOOTSTONE', colour: '#2a4f9a', textColour: '#ffffff', weight: 'bold' }, frame: '#2a2a2a', door: { at: 2.8, width: 0.9 } },
      { from: 11.6, to: 15.2, sign: { text: 'BAKE MODE', colour: '#1c1c1c', textColour: '#d22a2a', weight: 'bold' }, door: { at: 1.0, width: 0.9 } },
      { from: 15.4, to: 19.4, sign: { text: 'SUNNY CHICKEN', colour: '#e8b830', textColour: '#2a1a10', weight: 'bold' }, frame: '#e2ddd2', door: { at: 3.3, width: 0.9 } },
      { from: 19.5, to: 23.5, sign: { text: 'NOODLE YARD', colour: '#f2f0ec', textColour: '#1a1a1a', weight: 'bold' }, door: { at: 0.8, width: 0.9 } },
      { from: 23.7, to: 27.7, sign: { text: 'CASH SHACK', colour: '#f0c020', textColour: '#1a1a1a', weight: 'bold' }, fill: '#d8c9a8', door: { at: 3.3, width: 0.9 } },
      { from: 27.7, to: 31.8, sign: { text: 'USOLVENT FINANCIAL', colour: '#1c2a5c', textColour: '#ffffff', weight: 'bold' }, door: { at: 0.8, width: 1.0 } },
      { from: 32.0, to: 36.8, sign: { text: 'FAT BANDIT BURRITO', colour: '#161616', textColour: '#ffffff', weight: 'bold' }, riser: { height: 0.6, colour: '#1a1a1a' }, door: { at: 1.4, width: 0.9 } },
      { from: 37.0, to: 41.4, fascia: '#f0f0ee', door: { at: 0.6, width: 0.9 } },
      { from: 41.6, to: 45.5, sign: { text: 'HILLCREST CHINA', colour: '#2a2220', textColour: '#cdb27a', font: 'serif' }, door: { at: 0.7, width: 0.9 } },
      { from: 45.7, to: 49.0, sign: { text: 'NAIL ALLURE', colour: '#c8262c', textColour: '#ffffff', weight: 'bold' }, frame: '#e8e4dc', door: { at: 0.8, width: 0.9 } },
      { from: 49.2, to: 55.1, fascia: '#ecebe6', frame: '#5a4a3a', riser: { height: 0.7, colour: '#8a6a52' }, door: { at: 1.4, width: 1.0 } },
      { wall: [-7.8, -26.2], from: 0.3, to: 6.1, fascia: '#ecebe6', frame: '#5a4a3a', riser: { height: 0.7, colour: '#8a6a52' }, height: 4.2, door: { at: 4.8, width: 1.0 } },
      { wall: [-7.8, -26.2], from: 17.9, to: 23.5, height: 4.0, sign: { text: 'BRISTLE GROOMING', colour: '#1e1e1c', textColour: '#e8dcb8', font: 'serif', weight: 'bold' }, door: { at: 1.0, width: 1.0 } },
      { wall: [5.5, 26.8], from: 9.0, to: 14.4, height: 3.9, sign: { text: 'SMOKE PIT BBQ', colour: '#f2f0ec', textColour: '#c8262c', weight: 'bold' }, frame: '#3a2a20', door: { at: 1.0, width: 0.9 } },
    ],
    mouldings: { cornice: { colour: '#5e4a3a', height: 0.3, out: 0.2 } },
    parts: [...yongeParts, ...stJosephParts, ...irwinParts],
  },
];

export default entries;
