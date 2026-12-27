import type { LocalXZ } from '../../appearance/profile.ts';
import { wallFrame, type WallFrame } from './wall-frame.ts';

export function packWall(from: LocalXZ, to: LocalXZ, inside: LocalXZ, left = 0, right = 0): WallFrame {
  const line = wallFrame(from, to, inside);
  return wallFrame(line.at(0, left / 100), line.at(line.length, right / 100), inside);
}
