import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry, WindowAt } from '../appearance/street-profile.ts';

const r3 = (n: number): number => Math.round(n * 1000) / 1000;
interface Hole { at: number; width: number; y0: number; y1: number }
const holes = (ats: number[], width: number, height: number, sill: number): Hole[] =>
  ats.map((at) => ({ at, width: width + 0.16, y0: sill - 0.08, y1: sill + height + 0.08 }));
const slab = (
  a: [number, number], along: [number, number], out: [number, number], from: number, to: number, y0: number, y1: number, colour: string,
  open: Hole[] = [],
): RoofPart[] => {
  const p = (u: number, v: number): [number, number] => [r3(a[0] + along[0] * u + out[0] * v), r3(a[1] + along[1] * u + out[1] * v)];
  const piece = (u0: number, u1: number, v0: number, v1: number): RoofPart =>
    ({ type: 'block', outline: [p(u0, -0.04), p(u1, -0.04), p(u1, 0.025), p(u0, 0.025)], height: r3(v1 - v0), y: r3(v0), colour });
  const cuts = [...new Set([y0, y1, ...open.flatMap((h) => [h.y0, h.y1])])].filter((y) => y >= y0 && y <= y1).sort((m, n) => m - n);
  const pieces: RoofPart[] = [];
  for (let k = 0; k + 1 < cuts.length; k++) {
    const v0 = cuts[k]!, v1 = cuts[k + 1]!;
    const inBand = open.filter((h) => h.y0 < v1 - 1e-6 && h.y1 > v0 + 1e-6).sort((m, n) => m.at - n.at);
    let u = from;
    for (const h of inBand) {
      if (h.at - h.width / 2 > u) pieces.push(piece(u, h.at - h.width / 2, v0, v1));
      u = Math.max(u, h.at + h.width / 2);
    }
    if (to > u) pieces.push(piece(u, to, v0, v1));
  }
  return pieces;
};
const cover = (
  a: [number, number], along: [number, number], out: [number, number], from: number, to: number, y0: number, y1: number, depth: number, colour: string,
): RoofPart => {
  const p = (u: number, v: number): [number, number] => [r3(a[0] + along[0] * u + out[0] * v), r3(a[1] + along[1] * u + out[1] * v)];
  return { type: 'block', outline: [p(from, -0.04), p(to, -0.04), p(to, depth), p(from, depth)], height: r3(y1 - y0), y: r3(y0), colour };
};
const PLINTH_COVER = { y1: 0.62, depth: 0.075 }, COPING_COVER = { below: 0.28, above: 0.03, depth: 0.12 };
const row = (ats: number[], width: number, height: number, head: WindowAt['head'] = undefined, extra: Partial<WindowAt> = {}): WindowAt[] =>
  ats.map((at) => ({ at, width, height, ...(head ? { head } : {}), ...extra }));

const SLATE = '#3e3e42';
const GREY = '#4b5462';
const RED_BRICK = '#8f3f33';

type P = [number, number];
const YONGE: { from: number; a: P; b: P }[] = [
  { from: 0, a: [26.31, 27.38], b: [20.91, 9.98] },
  { from: 18.22, a: [20.91, 9.98], b: [15.51, -7.92] },
  { from: 36.92, a: [15.51, -7.92], b: [7.91, -33.12] },
  { from: 63.24, a: [7.91, -33.12], b: [6.21, -38.62] },
];
const yongeFrame = (at: number): { a: P; along: P; out: P } => {
  const w = [...YONGE].reverse().find((x) => at >= x.from - 1e-6)!;
  const len = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);
  const along: P = [(w.b[0] - w.a[0]) / len, (w.b[1] - w.a[1]) / len];
  return { a: [w.a[0] - along[0] * w.from, w.a[1] - along[1] * w.from], along, out: [-along[1], along[0]] };
};
const onYonge = (a: number, o: number): P => {
  const f = yongeFrame(a);
  return [r3(f.a[0] + f.along[0] * a + f.out[0] * o), r3(f.a[1] + f.along[1] * a + f.out[1] * o)];
};
const yongeSlab = (from: number, to: number, y0: number, y1: number, colour: string, open: Hole[] = []): RoofPart[] => {
  const f = yongeFrame((from + to) / 2);
  return slab(f.a, f.along, f.out, from, to, y0, y1, colour, open);
};
const yongeCoping = (from: number, to: number, top: number, colour: string): RoofPart => {
  const f = yongeFrame((from + to) / 2);
  return cover(f.a, f.along, f.out, from, to, top - COPING_COVER.below, top + COPING_COVER.above, COPING_COVER.depth, colour);
};
const B: P = [-10.59, 37.68], B_ALONG: P = [0.96318, -0.26885], B_OUT: P = [0.26885, 0.96318];
const breadAt = (a: number, o: number): P => [r3(B[0] + B_ALONG[0] * a + B_OUT[0] * o), r3(B[1] + B_ALONG[1] * a + B_OUT[1] * o)];

const CORNER_INSIDE: P = [8, 25];
const wallFrame = (p: P, q: P): { a: P; along: P; out: P; len: number } => {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const along: P = [(q[0] - p[0]) / len, (q[1] - p[1]) / len];
  let out: P = [-along[1], along[0]];
  if ((CORNER_INSIDE[0] - p[0]) * out[0] + (CORNER_INSIDE[1] - p[1]) * out[1] > 0) out = [-out[0], -out[1]];
  return { a: p, along, out, len };
};
const paintWall = (p: P, q: P, y0: number, top: number, colour: string): RoofPart[] => {
  const f = wallFrame(p, q);
  const parts = [
    ...slab(f.a, f.along, f.out, -0.03, f.len + 0.03, y0, top + 0.06, colour),
    cover(f.a, f.along, f.out, -0.1, f.len + 0.1, top - COPING_COVER.below, top + COPING_COVER.above, COPING_COVER.depth, colour),
  ];
  if (y0 === 0) parts.push(cover(f.a, f.along, f.out, -0.06, f.len + 0.06, 0, PLINTH_COVER.y1, PLINTH_COVER.depth, colour));
  return parts;
};

const GREY_UP = { sill: 6.3, height: 1.45 };
const MANSARD_UP = { sill: 5.0, height: 1.75, width: 0.85 };
const SHOP_UP1 = { sill: 5.1, height: 1.8 }, SHOP_UP2 = { sill: 8.5, height: 1.6 };

const entries: StreetEntry[] = [
  {
    osm: 'w204497157', archetype: 'shop-row', front: [18.24, 1.05], note: '530-556 Yonge Street',
    wall: RED_BRICK, roof: SLATE, trim: '#d8cbb6', glass: '#2a3034', material: 'brick',
    bands: [{ to: 4.2, material: 'brick', mortar: '#b9a58e', window: 'none' }, { material: 'brick', mortar: '#b9a58e' }],
    roofShape: { shape: 'flat' },
    floorsFrom: 4.2,
    floors: [
      {
        height: 3.6, sill: 0.9, frame: '#e8e2d6',
        windows: [
          ...row([2.1], 2.35, GREY_UP.height, undefined, { sill: GREY_UP.sill - 4.2, panes: [2, 1], frame: '#e2e2e0', lintel: 'none' }),
          ...row([8.45], 8.25, GREY_UP.height, undefined, { sill: GREY_UP.sill - 4.2, panes: [5, 1], frame: '#e2e2e0', lintel: 'none' }),
          ...row([14.9], 2.65, GREY_UP.height, undefined, { sill: GREY_UP.sill - 4.2, panes: [2, 1], frame: '#e2e2e0', lintel: 'none' }),
          ...row([19.6, 21.8], MANSARD_UP.width, MANSARD_UP.height, 'segment', { sill: MANSARD_UP.sill - 4.2, lintel: '#9a9690', panes: [1, 2] }),
          ...row([24.1, 26.3, 28.9, 31.0], MANSARD_UP.width, MANSARD_UP.height, 'segment', { sill: MANSARD_UP.sill - 4.2, panes: [1, 2] }),
          ...row([33.4, 35.6], MANSARD_UP.width, MANSARD_UP.height, 'segment', { sill: MANSARD_UP.sill - 4.2, panes: [1, 2], lintel: '#f0e6da' }),
          ...row([38.6, 41.1], 0.95, SHOP_UP1.height, 'segment', { sill: SHOP_UP1.sill - 4.2, panes: [1, 2] }),
          ...row([45.75], 2.0, SHOP_UP1.height, undefined, { sill: SHOP_UP1.sill - 4.2, panes: [2, 1], frame: '#3a2e28' }),
          ...row([50.3, 53.0], 1.0, SHOP_UP1.height, 'segment', { sill: SHOP_UP1.sill - 4.2, panes: [1, 2] }),
          ...row([56.4, 57.7, 60.1, 61.4], 0.85, SHOP_UP1.height, undefined, { sill: SHOP_UP1.sill - 4.2, panes: [1, 2] }),
          ...row([64.4, 66.1, 67.8], 1.35, 2.2, undefined, { sill: 0.6, frame: '#3a3a3a', lintel: 'none' }),
        ],
      },
      {
        height: 3.4, sill: 0.7, frame: '#e8e2d6',
        windows: [
          ...row([38.6, 41.1], 0.95, SHOP_UP2.height, 'segment', { sill: SHOP_UP2.sill - 7.8, panes: [1, 2] }),
          ...row([44.6, 46.9], 0.95, SHOP_UP2.height, 'segment', { sill: SHOP_UP2.sill - 7.8, panes: [1, 2] }),
          ...row([50.3, 53.0], 1.0, SHOP_UP2.height, 'segment', { sill: SHOP_UP2.sill - 7.8, panes: [1, 2] }),
          ...row([56.4, 57.7, 60.1, 61.4], 0.85, SHOP_UP2.height, undefined, { sill: SHOP_UP2.sill - 7.8, panes: [1, 2] }),
          ...row([64.4, 66.1, 67.8], 1.35, 2.2, undefined, { sill: 0.5, frame: '#3a3a3a', lintel: 'none' }),
        ],
      },
    ],
    shop: { height: 4.2, frame: '#2a2a2a', mullions: { count: 1, colour: '#2a2a2a' }, riser: { height: 0.45 } },
    shops: [
      { from: 0.2, to: 3.9, height: 4.9, signHeight: 0.8, frame: GREY, fill: '#26282c', sign: { text: 'SIDESTEP', colour: GREY, textColour: '#f4f2ee', font: 'serif', weight: 'bold' }, door: { at: 2.4, width: 1.1, colour: '#1c1c1e' } },
      { from: 4.0, to: 8.6, height: 4.9, signHeight: 1.3, frame: '#2a2c30', fascia: GREY, mullions: { count: 2, colour: '#2a2c30' } },
      { from: 8.7, to: 12.4, height: 4.9, signHeight: 1.3, frame: '#2a2c30', fascia: GREY, fill: '#e4e2dc', door: { at: 3.0, width: 0.9 } },
      { from: 12.5, to: 18.1, height: 4.9, signHeight: 1.3, frame: '#dcdcda', sign: { text: 'MONKEY GAMES', colour: GREY, textColour: '#f2c62e', weight: 'bold' }, door: { at: 3.4, width: 1.0 } },
      { from: 18.4, to: 22.8, height: 3.9, frame: '#1a1a1a', fill: '#8a6c4c', fascia: '#7a5e40' },
      { from: 23.0, to: 27.45, height: 3.9, frame: '#2a2a2a', sign: { text: 'PIXEL FIX', colour: '#ececf0', textColour: '#2c4fb5', weight: 'bold' }, riser: { height: 0.5, colour: '#2a2a2a' }, door: { at: 3.6, width: 0.9 } },
      { from: 27.65, to: 32.1, height: 3.9, frame: '#1c1c1c', fill: '#3a3634', sign: { text: 'CUBANA LOUNGE', colour: '#1c1c1c', textColour: '#ece6de', weight: 'bold' }, door: { at: 3.3, width: 0.95 } },
      { from: 32.3, to: 36.8, height: 3.9, frame: '#b0222a', sign: { text: 'TAQUERIA EL SOL', colour: '#1d2420', textColour: '#f2efe6', weight: 'bold' }, door: { at: 2.2, width: 1.0 } },
      { from: 37.0, to: 42.7, frame: '#3a3a3a', sign: { text: 'TEA CHARMER', colour: '#7d6a4a', textColour: '#f3ecdc', font: 'serif' }, door: { at: 1.0, width: 1.0 } },
      { from: 42.9, to: 48.6, frame: '#1a1a1a', sign: { text: 'CRISPY CUTLET', colour: '#1a1a1a', textColour: '#f2f2f2', weight: 'bold' }, door: { at: 4.4, width: 0.95 } },
      { from: 48.8, to: 54.5, frame: '#2a2a2e', sign: { text: 'STAR SNACK', colour: '#22309a', textColour: '#ffffff', weight: 'bold' }, door: { at: 1.0, width: 0.95 } },
      { from: 54.7, to: 63.1, frame: '#d8d8d8', awning: '#c8202a', riser: { height: 0.9, colour: '#2e2f33' }, sign: { text: "McDOODLE'S", colour: '#3a3a3c', textColour: '#ffffff', weight: 'bold' }, door: { at: 4.2, width: 1.6 } },
      { from: 63.35, to: 68.85, frame: '#2a2a2a', sign: { text: 'LA ROSE', colour: '#d98c98', textColour: '#f8f2f2', weight: 'bold' }, door: { at: 3.0, width: 1.8 } },
      { wall: [7.9, 32.5], from: 0.2, to: 18.9, height: 3.9, signHeight: 0.6, frame: GREY, fill: GREY, fascia: GREY, riser: { height: 0.3, colour: GREY } },
      { wall: [7.9, 32.5], from: 19.0, to: 29.4, height: 3.9, signHeight: 0.6, frame: '#2a2c30', fascia: GREY, mullions: { count: 5, colour: '#2a2c30' }, riser: { height: 0.6, colour: GREY } },
      { wall: [7.9, 32.5], from: 29.5, to: 38.0, height: 5.4, signHeight: 0.8, frame: GREY, fill: GREY, sign: { text: 'SIDESTEP', colour: GREY, textColour: '#f4f2ee', font: 'serif', weight: 'bold' }, door: { at: 1.2, width: 1.0, colour: '#1c1c1e' } },
    ],
    parts: [
      ...yongeSlab(-0.06, 18.24, 4.9, 9.26, GREY, holes([2.1], 2.35, 1.45, 6.3).concat(holes([8.45], 8.25, 1.45, 6.3), holes([14.9], 2.65, 1.45, 6.3))),
      ...slab(B, B_ALONG, B_OUT, 0, 38.37, 3.9, 9.26, GREY, [{ at: 33.75, width: 8.4, y0: 3.9, y1: 5.35 }]),
      yongeCoping(-0.1, 18.24, 9.2, GREY),
      cover(B, B_ALONG, B_OUT, -0.1, 38.47, 9.2 - COPING_COVER.below, 9.2 + COPING_COVER.above, COPING_COVER.depth, GREY),
      (() => { const f = yongeFrame(9); return cover(f.a, f.along, f.out, -0.1, 18.24, 0, PLINTH_COVER.y1, PLINTH_COVER.depth, GREY); })(),
      cover(B, B_ALONG, B_OUT, -0.1, 38.47, 0, PLINTH_COVER.y1, PLINTH_COVER.depth, GREY),
      ...[[-0.06, 0.2], [3.9, 4.0], [8.6, 8.7], [12.4, 12.5], [18.1, 18.24]].flatMap(([u0, u1]) => yongeSlab(u0!, u1!, PLINTH_COVER.y1, 4.9, GREY)),
      ...[[-0.06, 0.2], [18.9, 19.0], [29.4, 29.5], [38.0, 38.43]].flatMap(([u0, u1]) => slab(B, B_ALONG, B_OUT, u0!, u1!, PLINTH_COVER.y1, 3.9, GREY)),
      ...paintWall([-10.59, 37.68], [-14.99, 21.88], 0, 9.2, GREY),
      ...paintWall([-14.99, 21.88], [4.01, 16.58], 0, 9.2, GREY),
      ...paintWall([4.01, 16.58], [3.61, 15.08], 0, 9.2, GREY),
      ...paintWall([3.61, 15.08], [8.01, 13.28], 0, 9.2, GREY),
      ...paintWall([8.01, 13.28], [20.91, 9.98], 7.9, 9.2, GREY),
      { type: 'block', outline: [breadAt(16.0, 0), breadAt(33.7, 0), breadAt(33.7, 0.07), breadAt(16.0, 0.07)], height: 1.45, y: 6.3, colour: '#2c3238' },
      ...[19.54, 23.08, 26.62, 30.16].map((a): RoofPart => ({ type: 'block', outline: [breadAt(a - 0.06, 0), breadAt(a + 0.06, 0), breadAt(a + 0.06, 0.1), breadAt(a - 0.06, 0.1)], height: 1.45, y: 6.3, colour: '#d8d8d6' })),
      { type: 'block', outline: [onYonge(2.0, -1.2), onYonge(4.6, -1.2), onYonge(4.6, -3.8), onYonge(2.0, -3.8)], height: 2.6, y: 9.2, colour: GREY },
      ...yongeSlab(18.24, 22.9, 3.9, 7.85, '#2a2a2c', holes([19.6, 21.8], 0.85, 1.75, 5.0)),
      ...yongeSlab(22.9, 27.55, 3.9, 7.85, '#a84a3e', holes([24.1, 26.3], 0.85, 1.75, 5.0)),
      ...yongeSlab(27.55, 32.2, 3.9, 7.85, '#9e3d36', holes([28.9, 31.0], 0.85, 1.75, 5.0)),
      ...yongeSlab(32.2, 36.9, 3.9, 7.85, '#d8a283', holes([33.4, 35.6], 0.85, 1.75, 5.0)),
      ...yongeSlab(48.7, 54.6, 4.2, 11.45, '#4e3a30', holes([50.3, 53.0], 1.0, 1.8, 5.1).concat(holes([50.3, 53.0], 1.0, 1.6, 8.5))),
      ...yongeSlab(54.6, 63.24, 4.2, 11.45, '#6d5642', holes([56.4, 57.7, 60.1, 61.4], 0.85, 1.8, 5.1).concat(holes([56.4, 57.7, 60.1, 61.4], 0.85, 1.6, 8.5))),
      ...yongeSlab(63.24, 68.97, 4.2, 11.75, '#7c3829', holes([64.4, 66.1, 67.8], 1.35, 2.2, 4.8).concat(holes([64.4, 66.1, 67.8], 1.35, 2.2, 8.3))),
      yongeCoping(48.7, 54.6, 11.5, '#4e3a30'), yongeCoping(54.6, 63.24, 11.5, '#6d5642'), yongeCoping(63.24, 68.97, 11.8, '#7c3829'),
      { type: 'mansard', outline: [[3.01, -4.32], [15.53, -7.88], [20.95, 9.98], [8.01, 13.28]], height: 2.7, inset: 0.9, y: 7.9 },
      { type: 'dormers', at: [onYonge(20.6, -0.3)], width: 1.3, body: 1.2, gable: 0.7, depth: 2.0, colour: '#d8d4cc', window: { width: 0.7, height: 0.9, glass: '#2c3236' } },
      { type: 'dormers', at: [onYonge(25.2, -0.3), onYonge(29.9, -0.3)], width: 1.3, body: 1.2, gable: 0.7, depth: 2.0, colour: '#8a8a8e', window: { width: 0.7, height: 0.9, glass: '#2c3236' } },
      { type: 'dormers', at: [onYonge(34.5, -0.3)], width: 1.3, body: 1.2, gable: 0.7, depth: 2.0, colour: '#4f7a58', window: { width: 0.7, height: 0.9, glass: '#2c3236' } },
    ],
  },
  {
    osm: 'w204497156', archetype: 'shop-row', front: [14.7, -4.33], note: '558-560 Yonge Street',
    wall: '#d2bf9c', roof: '#4a4846', trim: '#e6dcc6', glass: '#23272a', material: 'stucco',
    bands: [{ to: 4.0, material: 'stucco', window: 'none' }, { material: 'stucco' }],
    roofShape: { shape: 'flat' },
    floors: [{
      height: 3.6, sill: 0.4,
      windows: [
        ...row([1.1, 2.4, 3.8, 5.1], 0.55, 2.5, undefined, { frame: '#1c1c1c', lintel: 'none' }),
        { at: 9.4, width: 2.3, height: 3.0, sill: 0.3, head: 'round', panes: [3, 3], frame: '#b8a98c', lintel: 'none' },
        ...row([12.0, 13.4], 0.55, 2.5, undefined, { frame: '#1c1c1c', lintel: 'none' }),
      ],
    }],
    mouldings: { cornice: { colour: '#e2d8c4', height: 0.5, out: 0.25 }, courses: [{ at: 4.0, colour: '#e2d8c4' }] },
    shop: { height: 4.0, frame: '#2a2a2a', mullions: { count: 1, colour: '#2a2a2a' }, riser: { height: 0.5 } },
    shops: [
      { from: 0.1, to: 7.9, frame: '#d8d8d6', riser: { height: 0.9, colour: '#2e8a3e' }, sign: { text: 'GOLLERIA MART', colour: '#f4f4f2', textColour: '#2a3f9e', weight: 'bold' }, door: { at: 6.8, width: 1.6 } },
      { from: 8.0, to: 9.9, frame: '#3a3a3a', fascia: '#d2bf9c', fill: '#5a5652', door: { at: 0.95, width: 1.0 } },
      { from: 10.0, to: 14.5, frame: '#1a1a1a', sign: { text: 'PERFUMES & CELLULAR', colour: '#c8282e', textColour: '#ffffff', weight: 'bold' }, door: { at: 1.0, width: 0.9 } },
    ],
  },
  {
    osm: 'w103954920', archetype: 'shop-row', front: [14.08, -4.11], note: '562-566 Yonge Street',
    wall: '#c9ae78', roof: '#38383a', trim: '#efe8d8', glass: '#2a3034', material: 'brick',
    bands: [{ to: 3.7, material: 'brick', mortar: '#e0d4b8', window: 'none' }, { material: 'brick', mortar: '#e0d4b8' }],
    roofShape: { shape: 'side-gable', eave: 6.8, pitch: 38, gableFill: 'brick', gableColour: '#c9ae78' },
    floorsFrom: 3.7,
    floors: [{
      height: 3.1, sill: 0.8,
      windows: [
        ...row([1.65, 3.3], 0.8, 1.6, 'segment', { panes: [1, 2] }),
        { at: 7.2, width: 2.4, height: 1.6, panes: [2, 1], frame: '#e8e6e0', lintel: 'none' },
        ...row([11.0, 12.8], 0.85, 1.75, 'segment', { panes: [1, 2], lintel: '#e8dcbc' }),
      ],
    }],
    shop: { height: 3.7, frame: '#2a2a2a', mullions: { count: 1, colour: '#2a2a2a' }, riser: { height: 0.5 } },
    shops: [
      { from: 0.1, to: 4.8, frame: '#262626', fascia: '#262626', fill: '#e9e7e2', door: { at: 3.3, width: 0.9 } },
      { from: 4.9, to: 9.3, frame: '#2d2d2d', fascia: '#2d2d2d', fill: '#2d2d2d' },
      { from: 9.4, to: 15.3, height: 3.8, frame: '#3a1a1a', awning: '#c8262b', sign: { text: 'STARLITE MART', colour: '#1c1c1c', textColour: '#e8352a', weight: 'bold' }, door: { at: 4.8, width: 0.95 } },
      { wall: [7.3, -10.1], from: 0.5, to: 3.0, height: 3.4, frame: '#efe8d8', mullions: { count: 1, colour: '#efe8d8' } },
      { wall: [7.3, -10.1], from: 9.7, to: 27.8, height: 7.2, frame: '#5d6062', riser: { height: 1.0, colour: '#b2452f' }, mullions: { count: 5, colour: '#5d6062' }, door: { at: 16.6, width: 1.0 } },
      { wall: [7.3, -10.1], from: 27.9, to: 30.3, height: 4.2, frame: '#1d47a6', fill: '#1d47a6', sign: { text: 'LUMEN PHOTO', colour: '#1d47a6', textColour: '#ffffff', weight: 'bold' } },
    ],
    parts: [
      ...slab([16.39, 3.3], [-0.2909, -0.9568], [0.9568, -0.2909], 0, 4.85, 3.7, 6.75, '#ddd5c4', holes([1.65, 3.3], 0.8, 1.6, 4.5)),
      ...slab([16.39, 3.3], [-0.2909, -0.9568], [0.9568, -0.2909], 4.85, 9.35, 3.7, 6.75, '#e9e7e2', holes([7.2], 2.4, 1.6, 4.5)),
      { type: 'dormers', at: [[15.35, 1.08], [14.07, -3.13], [12.76, -7.43]], width: 1.4, body: 1.0, gable: 0.8, depth: 2.2, colour: '#2e2e30', window: { width: 0.8, height: 0.9, glass: '#2c3236' } },
    ],
  },
];

export default entries;
