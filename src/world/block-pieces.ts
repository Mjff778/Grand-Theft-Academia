/**
 * What of a block of buildings the camera's picture draws (design doc 5.16.7). A block is one mesh, and the graphics card
 * works out every corner of what a mesh draws, seen or not. So for the picture a block is drawn in runs: of the buildings
 * in it, which follow each other in its index, those in the view that nothing hides. Their order stays, and with it the picture.
 * Pure: no DOM; of three only the types.
 */
import type { Plane } from 'three';
import { tileTops, type TileTops } from './sight-map.ts';

/** One building of a block: `end`, up to where its corners go in the block's index; its bounds (least and greatest corner); and what tells whether it is hidden. */
export interface BlockPiece { end: number; box: readonly [minX: number, minY: number, minZ: number, maxX: number, maxY: number, maxZ: number]; tops: TileTops }

/** Part of a geometry's index, as three draws the groups of one. */
export interface Run { start: number; count: number; materialIndex: number }

/** Corners between two buildings that show which are drawn along with them: another run costs the main thread more than these the graphics card. */
export const BRIDGE = 4500;

/** The pieces of an index, each of which ends at one of `ends`; `positions` has three numbers a vertex. What has no triangles is left out. */
export function piecesOf(ends: readonly number[], positions: ArrayLike<number>, index: Uint16Array | Uint32Array): BlockPiece[] {
  const pieces: BlockPiece[] = [];
  let start = 0;
  for (const end of ends) {
    if (end <= start) continue;
    const box: [number, number, number, number, number, number] = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (let k = start; k < end; k++) {
      for (let a = 0, at = index[k]! * 3; a < 3; a++) {
        const v = positions[at + a]!;
        if (v < box[a]!) box[a] = v;
        if (v > box[a + 3]!) box[a + 3] = v;
      }
    }
    pieces.push({ end, box, tops: tileTops(positions, index.subarray(start, end)) });
    start = end;
  }
  return pieces;
}

/** Whether any of the box may be inside all the planes (which face inward). */
export function inView(planes: readonly Plane[], [x0, y0, z0, x1, y1, z1]: BlockPiece['box']): boolean {
  return planes.every(({ normal: n, constant }) => n.x * (n.x > 0 ? x1 : x0) + n.y * (n.y > 0 ? y1 : y0) + n.z * (n.z > 0 ? z1 : z0) + constant >= 0);
}

/** Puts the runs in `runs` that draw the pieces for which `shows` is true. The objects in `spare` are used again. */
export function runsOf(pieces: readonly BlockPiece[], shows: (piece: BlockPiece, k: number) => boolean, runs: Run[], spare: Run[]): void {
  runs.length = 0;
  let start = 0, last: Run | null = null;
  pieces.forEach((piece, k) => {
    if (shows(piece, k)) {
      if (last && start - (last.start + last.count) <= BRIDGE) last.count = piece.end - last.start;
      else {
        last = spare[runs.length] ??= { start: 0, count: 0, materialIndex: 0 };
        last.start = start;
        last.count = piece.end - start;
        runs.push(last);
      }
    }
    start = piece.end;
  });
}
