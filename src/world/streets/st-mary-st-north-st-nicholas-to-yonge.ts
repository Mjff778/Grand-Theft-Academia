import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { wallFrame, type WallFrame } from '../profiles/kit/wall-frame.ts';

const BRICK = '#a39481';
const FRAME = '#d2cec1';
const FRAME_LIGHT = '#dedbd1';
const OLIVE = '#aba27c';
const GLASS = '#55656a';
const DARK = '#2b2c2d';

const S = wallFrame([-26.86, 16.72], [31.84, 0.02], [0, 0]);
const E = wallFrame([31.84, 0.02], [27.53, -15.13], [0, 0]);
const W = wallFrame([-31.17, 1.57], [-26.86, 16.72], [0, 0]);
const N = wallFrame([27.53, -15.13], [-31.17, 1.57], [0, 0]);
const RECESS = wallFrame(S.at(44.23, -2.5), S.at(55.2, -2.5), [0, 0]);
const PORCH = wallFrame(S.at(55.2, 0), S.at(55.2, -15.75), [0, 0]);

const UPRIGHTS = Array.from({ length: 12 }, (_, k) => 0.3 + k * 5.491);
const END_UPRIGHTS = [0.2, 2.1, 7.7, 13.3, 15.55];
const END_WINDOWS = [3.2, 6.5, 8.9, 12.2];
const GROUND = 4.9, ROOF = 29.3;
const BEAMS = [8.5, 11.95, 15.4, 18.85, 22.3, 25.75];
const SILLS = [5.8, ...BEAMS.map((y) => y + 0.55)];
const HEIGHT = 2.75;

function win(F: WallFrame, s: number, k: number): RoofPart {
  const y = SILLS[k]!, half = 0.85, d = 0.06;
  return {
    type: 'crystal', colour: OLIVE, glass: GLASS,
    corners: [y, y + HEIGHT].flatMap((yy) => [F.at3(s - half, -0.02, yy), F.at3(s + half, -0.02, yy), F.at3(s + half, d, yy), F.at3(s - half, d, yy)]),
    bands: k < 4
      ? [{ from: F.at3(s, d, y + 0.08), to: F.at3(s, d, y + 0.72), width: 1.54 }, { from: F.at3(s, d, y + 0.82), to: F.at3(s, d, y + HEIGHT - 0.08), width: 1.54 }]
      : [{ from: F.at3(s, d, y + 0.08), to: F.at3(s, d, y + HEIGHT - 0.08), width: 1.54 }],
  };
}
const frame = (F: WallFrame, uprights: number[]): RoofPart[] => [
  ...uprights.map((s) => F.slab(s - 0.2, s + 0.2, -0.03, 0.12, GROUND, ROOF - GROUND, FRAME)),
  ...BEAMS.map((y) => F.slab(0, F.length, -0.03, 0.09, y, 0.5, FRAME)),
  F.slab(0, F.length, -0.03, 0.1, GROUND + 0.15, 0.7, FRAME_LIGHT),
  F.slab(0, F.length, -0.03, 0.14, GROUND, 0.15, OLIVE),
  F.slab(0, F.length, -0.25, 0.16, ROOF - 0.35, 0.5, '#9aa48c'),
];
const column = (F: WallFrame, s: number, t: number): RoofPart => ({
  type: 'crystal', colour: FRAME_LIGHT,
  corners: [0, GROUND].flatMap((y) => Array.from({ length: 8 }, (_, i) => F.at3(s + 0.4 * Math.cos((i * Math.PI) / 4), t + 0.4 * Math.sin((i * Math.PI) / 4), y))),
});
const bay = (F: WallFrame, a: number, b: number, top: number, colour: string): RoofPart[] => [F.slab(a, b, -0.03, 0.05, 0, top, colour)];

const parts: RoofPart[] = [
  ...frame(S, UPRIGHTS), ...frame(E, END_UPRIGHTS), ...frame(W, END_UPRIGHTS.map((s) => 15.75 - s)), ...frame(N, UPRIGHTS),
  ...SILLS.flatMap((_, k) => [
    ...UPRIGHTS.flatMap((s, i) => [...(i > 0 ? [win(S, s - 1.2, k)] : []), ...(i < 11 ? [win(S, s + 1.2, k)] : [])]),
    ...END_WINDOWS.map((s) => win(E, s, k)), ...END_WINDOWS.map((s) => win(W, 15.75 - s, k)),
    ...[1, 8].flatMap((i) => [win(N, UPRIGHTS[i]! - 1.2, k), win(N, UPRIGHTS[i]! + 1.2, k)]),
  ]),
  ...UPRIGHTS.slice(0, 9).flatMap((s) => [column(S, s, 0.05), S.slab(Math.max(0, s - 1.0), s + (s > 40 ? 0.4 : 1.0), -0.03, 0.04, 0, GROUND, '#c9c6bb')]),
  ...[9, 10, 11].map((i) => column(S, UPRIGHTS[i]!, -0.4)),
  ...[1.4, 4.0, 6.7, 9.4].map((s, i) => RECESS.window(s, 0.1, 2.4, 3.9, '#8a8f8c', i === 1 ? '#8d7d5e' : '#23292b')),
  ...bay(PORCH, 0.2, 5.0, 4.2, '#8d7d5e'), ...[6.6, 9.4, 12.2].map((s) => PORCH.window(s, 0.1, 2.5, 3.8, '#3a3d3c', '#23292b')),
  column(E, 0.4, -0.4), column(E, 7.7, -0.45), column(E, 15.3, -0.45), column(PORCH, 7.7, 0.45),
  ...[0.25, 1.05].map((y) => E.slab(0.8, 15.0, -0.5, -0.44, y, 0.06, DARK)),
  ...Array.from({ length: 10 }, (_, i) => E.slab(1.1 + i * 1.5, 1.16 + i * 1.5, -0.5, -0.44, 0, 1.1, DARK)),
  E.slab(2.3, 13.3, -0.02, 0.35, 4.0, 1.55, '#434a45'), E.slab(2.3, 13.3, -0.02, 0.4, 3.9, 0.12, '#b9ae84'),
  E.slab(-0.3, 2.3, -0.02, 0.45, 3.95, 1.65, '#b5b8bb'), E.slab(13.3, 15.75, -0.02, 0.45, 3.95, 1.65, '#b5b8bb'),
  S.slab(53.3, 58.3, -0.02, 0.35, 4.0, 1.55, '#434a45'), S.slab(58.3, 61.3, -0.02, 0.45, 3.95, 1.65, '#b5b8bb'),
  ...[0.4, 2.7, 8.0, 15.2].map((s) => column(W, s, 0.0)),
  ...bay(W, 0, 2.7, GROUND, '#c9c6bb'), ...bay(W, 3.6, 7.5, 4.4, '#323130'), ...bay(W, 8.5, 14.7, 4.6, '#262525'),
  W.slab(3.6, 7.5, 0, 0.08, 2.75, 0.1, '#8d8468'), W.slab(5.5, 5.6, 0, 0.08, 2.8, 1.6, '#8d8468'),
  { type: 'cornice', parts: [S.at(47, -11), S.at(40, -11)], height: 0.4, overhang: 0.12, colour: '#8fa38c' },
];

const entries: StreetEntry[] = [
  {
    osm: 'w55036297', archetype: 'low-rise', front: [-4.2, 10.3], note: '10 St. Mary Street',
    wall: BRICK, roof: '#6a6863', trim: FRAME, glass: GLASS, material: 'brick',
    bands: [{ material: 'brick', mortar: '#b9ad9b', window: 'none' }],
    roofShape: { shape: 'flat' },
    doors: [{ at: 24.95, width: 4.0, height: 4.3, colour: '#252424', recess: 0.12 }],
    parts,
  },
];

export default entries;
