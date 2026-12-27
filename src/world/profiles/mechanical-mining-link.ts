import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { nearOnly } from './kit/near-only.ts';
import { face, squareWindow, type Face } from './kit/stonework.ts';


const PANEL = '#8f938f', FRAME = '#4a4d4c', GLASS = '#53626a', ROOF = '#6f7371';
const FOOT = 3.5, TOP = 7;
const NE: LocalXZ = [0.47, -2.4], SE: LocalXZ = [1.57, 1.8], SW: LocalXZ = [-0.33, 2.4], NW: LocalXZ = [-1.63, -1.7];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const side = (F: Face): RoofPart[] => {
  const L = F.length, s0 = 0.35, s1 = L - 0.35, n = 4;
  return [
    squareWindow(F, L / 2, 4.5, s1 - s0, 1.5, n, 1, FRAME, GLASS, { out: 0.05, bar: 0.08 }), bar(F, 0, L, FOOT - 0.1, FOOT + 0.22, 0.1, FRAME), bar(F, 0, L, TOP - 0.3, TOP + 0.1, 0.12, FRAME),
    ...nearOnly([...Array.from({ length: n + 1 }, (_, i) => s0 + (i * (s1 - s0)) / n).map((s) => bar(F, s - 0.04, s + 0.04, FOOT + 0.22, TOP - 0.3, 0.12, FRAME, 0)), bar(F, s0, s1, 4.38, 4.5, 0.14, FRAME, 0), bar(F, s0, s1, 5.52, 5.57, 0.11, FRAME, 0)]),
  ];
};

export default {
  osm: 'w1474023660',
  name: 'Mechanical Engineering and Mining Link',
  style: 'blank', wall: PANEL, roof: ROOF, trim: FRAME, glass: GLASS, surface: 'metal',
  roofParts: [...side(face(SE, NE, [0, 0])), ...side(face(NW, SW, [0, 0])), { type: 'block', outline: [NW, NE, SE, SW], y: FOOT - 0.12, height: 0.14, colour: '#4b4a47' }],
} satisfies BuildingProfile;
