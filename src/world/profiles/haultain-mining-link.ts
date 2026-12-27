import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { LINK, LINK_EAST, LINK_WEST, linkAt } from './kit/haultain-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { squareWindow, type Face } from './kit/stonework.ts';

const BRICK = '#7a4f45', MORTAR = '#8d7167', SILL = '#75483e', SOLDIER = '#6d443b';
const FRAME = '#e2dfd5', GLASS = '#46525a', CREAM = '#cdbd9d', COPPER = '#8db3a2', DARK = '#2c3431', STEEL = '#30363a';
const ROOF = '#7f7c75';

const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const slab = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [linkAt(u0, v0), linkAt(u1, v0), linkAt(u1, v1), linkAt(u0, v1)], y: y0, height: y1 - y0, colour });
const { width: W, clear, eaves, ridge } = LINK, END = 17.7, IN = 0.17;
const p3 = (u: number, v: number, y: number): CrystalPoint => { const [x, z] = linkAt(u, v); return [x, y, z]; };

const pair = (F: Face, s: number): RoofPart[] => {
  const y = 7.75, h = 1.36, w = 1.72;
  return [
    ...[-1, 1].map((k) => squareWindow(F, s + (k * w) / 4, y, w / 2, h, 1, 1, FRAME, GLASS, { out: 0.05, bar: 0.1 })),
    { type: 'scoreLines', faces: [-1, 1].map((k) => { const c = s + (k * w) / 4; return [F.at3(c - 0.36, 0.105, y + 0.06), F.at3(c + 0.36, 0.105, y + 0.06), F.at3(c + 0.36, 0.105, y + h - 0.06), F.at3(c - 0.36, 0.105, y + h - 0.06)]; }), dir: 'courses', pitch: h / 2, width: 0.045, colour: FRAME, start: (y + h / 2) % (h / 2), out: 0.012 },
    ...nearOnly([
      ...[-1, 1].map((k) => bar(F, s + (k * w) / 4 - 0.022, s + (k * w) / 4 + 0.022, y + 0.05, y + h - 0.05, 0.12, FRAME, 0.05)),
      bar(F, s - w / 2, s - w / 2 + 0.09, y, y + h, 0.15, FRAME, 0), bar(F, s + w / 2 - 0.09, s + w / 2, y, y + h, 0.15, FRAME, 0), bar(F, s - 0.07, s + 0.07, y, y + h, 0.17, FRAME, 0), bar(F, s - w / 2, s + w / 2, y + h - 0.08, y + h, 0.15, FRAME, 0), bar(F, s - w / 2, s + w / 2, y, y + 0.09, 0.17, FRAME, 0),
      bar(F, s - w / 2 - 0.13, s + w / 2 + 0.13, y - 0.13, y, 0.14, SILL),
    ]),
  ];
};
const side = (F: Face): RoofPart[] => {
  const L = F.length;
  return [
    bar(F, 0, L, clear - 0.02, clear + 0.2, 0.09, CREAM), bar(F, 0, L, eaves - 0.16, eaves + 0.02, 0.1, DARK), bar(F, 0, L, eaves + 0.02, eaves + 0.11, 0.17, COPPER),
    ...nearOnly([bar(F, 0, L, clear + 0.2, clear + 0.3, 0.035, SOLDIER)]),
  ];
};
const frame = (v: number, w: number, braced: boolean): RoofPart[] => {
  const posts = [IN, W - IN].map((u) => slab(u - w / 2, v - w / 2, u + w / 2, v + w / 2, 0, clear - 0.24, DARK));
  if (!braced) return posts;
  const rod = (u0: number, y0: number, u1: number, y1: number): RoofPart => ({ type: 'crystal', colour: STEEL, corners: [[u0, y0], [u1, y1]].flatMap(([u, y]) => [-0.03, 0.03].flatMap((d) => [-0.035, 0.035].map((e) => p3(u!, v + d, y! + e)))) });
  return [...posts, ...nearOnly([slab(IN, v - 0.05, W - IN, v + 0.05, clear - 0.5, clear - 0.38, STEEL), slab(IN, v - 0.05, W - IN, v + 0.05, 2.5, 2.6, STEEL), rod(IN, 2.62, W - IN, clear - 0.52), rod(W - IN, 2.62, IN, clear - 0.52)])];
};
const downpipe = (F: Face, s: number, foot: number): RoofPart[] => nearOnly([bar(F, s - 0.055, s + 0.055, foot + 0.12, eaves - 0.1, 0.2, COPPER, 0.09), ...[3.6, 6.7, 8.4].map((y) => bar(F, s - 0.075, s + 0.075, y, y + 0.06, 0.22, COPPER, 0.07)), bar(F, s - 0.055, s + 0.055, foot, foot + 0.13, 0.42, COPPER, 0.09)]);

const west = (v: number): number => (v * LINK_WEST.length) / END, east = (v: number): number => LINK_EAST.length - (v * LINK_EAST.length) / END;
const AT = [3.2, 9.4, 15.4];

export default {
  osm: 'w1026901990',
  name: 'Haultain-Mining Link',
  style: 'blank', wall: BRICK, roof: ROOF, trim: FRAME, glass: GLASS, surface: 'brick', mortar: MORTAR,
  roofParts: [
    ...side(LINK_WEST), ...side(LINK_EAST), ...AT.flatMap((v) => [...pair(LINK_WEST, west(v)), ...pair(LINK_EAST, east(v))]),
    { type: 'crystal', colour: ROOF, corners: [0.22, END - 0.02].flatMap((v) => [p3(-0.12, v, eaves - 0.12), p3(W + 0.12, v, eaves - 0.12), p3(-0.12, v, eaves + 0.09), p3(W + 0.12, v, eaves + 0.09), p3(W / 2, v, ridge)]) },
    slab(0.03, 0.22, W - 0.03, END - 0.02, clear - 0.04, clear + 0.1, '#4a4744'), ...[0.05, W - 0.23].map((u) => slab(u, 0.22, u + 0.18, END - 0.02, clear - 0.26, clear, STEEL)),
    ...nearOnly(Array.from({ length: 11 }, (_, i) => slab(0.2, 1.2 + i * 1.5, W - 0.2, 1.3 + i * 1.5, clear - 0.16, clear, STEEL))),
    ...frame(LINK.posts[0], 0.2, true), ...frame(LINK.posts[1], 0.12, false), ...downpipe(LINK_WEST, west(6.45), 0.02), ...downpipe(LINK_EAST, east(6.45), 2.25),
  ],
} satisfies BuildingProfile;
