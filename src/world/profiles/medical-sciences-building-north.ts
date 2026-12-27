import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { lettering } from './kit/lettering.ts';
import { rect, uv, type UV } from './kit/medical-sciences-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { face, squareWindow, type Face } from './kit/stonework.ts';

const SMOOTH = '#b0aca1', FRAME = '#4a4946', GLASS = '#33393e', MEMBRANE = '#bcbab3', STEEL = '#8d9092', BLUE = '#2f86b5', PLAQUE = '#28405c', DOOR = '#5a4334';
const at = ([u, v]: UV): LocalXZ => { const [x, z] = uv(u, v); return [x - 6.2, z + 62.4]; };
const wall = (l: UV, r: UV): Face => face(at(l), at(r), at([22, -58]));
const block = (outline: readonly UV[], y: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: outline.map(at), y, height, colour });
const pane = (F: Face, s: number, y: number, w: number, h: number, cols: number, rows = 1): RoofPart => squareWindow(F, s, y, w, h, cols, rows, FRAME, GLASS, { out: 0.08, bar: 0.07 });

const front = wall([4.35, -69.9], [4.35, -55.7]), middle = wall([6.9, -55.7], [6.9, -49.4]), lane = wall([40.3, -48.1], [40.3, -67.1]), passage = wall([25.2, -47.45], [8.9, -47.45]), court = wall([36.3, -43.4], [25.2, -43.4]);

export default {
  osm: 'w988615299',
  name: 'Medical Sciences Building (north block)',
  wall: '#aca89d',
  roof: MEMBRANE,
  trim: FRAME,
  glass: GLASS,
  style: 'blank', surface: 'panel', mortar: '#8f8b81',
  doors: [
    { wall: at([40.3, -52.5]), width: 2, height: 2.6, shape: 'rect' },
  ],
  roofParts: [
    { type: 'parapet', parts: [[0, 0]], height: 0.35, depth: 0.4 },
    pane(front, 1.7, 0.1, 2.3, 8.4, 2, 4), pane(lane, 8.5, 0.1, 4.4, 8.4, 4, 4), lane.slab(4.9, 6, 0, 0.5, 0, 9.5, SMOOTH),
    ...[0, 1, 2].map((i) => pane(passage, 2.9 + i * 5.2, 1, 4.6, 2.95, 3, 2)), ...[0, 1].map((i) => pane(court, 2.8 + i * 5.3, 0.3, 4.6, 3.4, 3, 2)),
    front.slab(3.6, 7.2, 0.02, 0.1, 5.4, 4.6, BLUE),
    ...nearOnly([
      ...lettering(front, 3.95, 9.0, 0.46, 'WE', '#eef3f5', { bold: 0.2, t: 0.1, deep: 0.05 }), ...lettering(front, 3.95, 8.15, 0.46, 'ALL', '#eef3f5', { bold: 0.2, t: 0.1, deep: 0.05 }), ...lettering(front, 3.95, 7.3, 0.46, 'BELONG', '#eef3f5', { bold: 0.2, t: 0.1, deep: 0.05 }),
      front.solid(Array.from({ length: 10 }, (_, i): [number, number] => [6.2 + 0.5 * Math.cos(i * 0.628), 8.9 + 0.5 * Math.sin(i * 0.628)]), 0.1, 0.16, '#d9578f'),
      ...[2.2, 3.7].map((s) => middle.solid([[s - 0.5, 1.9], [s + 0.5, 1.9], [s + 0.5, 2.7], [s, 3.05], [s - 0.5, 2.7]], 0, 0.08, PLAQUE)),
      lane.slab(3.35, 3.4, 0.05, 0.12, 0, 2.55, DOOR),
    ]),
    ...([[30, -62], [16, -52], [12, -60]] as UV[]).map(([u, v]) => block(rect(u - 1.2, v - 1, u + 1.2, v + 1), 12.6, 1.3, STEEL)), block(rect(26, -69, 34.4, -65), 12.6, 2.1, '#9a9b97'),
  ],
} satisfies BuildingProfile;
