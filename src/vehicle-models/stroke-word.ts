import { PlaneGeometry, type BufferGeometry } from 'three';
import { painted } from './shapes.ts';

/** Capitals in plain strokes, upright and level ones only, each a box of its letter's cell: [left, right, bottom, top] as shares of the cell. */
const STROKES: Readonly<Record<string, readonly (readonly [number, number, number, number])[]>> = {
  ' ': [],
  A: [[0, 0.27, 0, 1], [0.73, 1, 0, 1], [0.27, 0.73, 0.82, 1], [0.27, 0.73, 0.36, 0.54]],
  // The right-hand bar stops short of the top and bottom ones: the corners look cut, as a B's are.
  B: [[0, 0.27, 0, 1], [0.27, 0.84, 0.82, 1], [0.27, 0.73, 0.41, 0.59], [0.27, 0.84, 0, 0.18], [0.73, 1, 0.18, 0.82]],
  C: [[0, 0.27, 0, 1], [0.27, 1, 0.82, 1], [0.27, 1, 0, 0.18]],
  E: [[0, 0.27, 0, 1], [0.27, 1, 0.82, 1], [0.27, 0.9, 0.41, 0.59], [0.27, 1, 0, 0.18]],
  F: [[0, 0.27, 0, 1], [0.27, 1, 0.82, 1], [0.27, 0.9, 0.41, 0.59]],
  // An O with the bar turning in at the middle and the upper right open.
  G: [[0, 0.27, 0, 1], [0.27, 1, 0.82, 1], [0.27, 1, 0, 0.18], [0.73, 1, 0, 0.54], [0.5, 0.73, 0.36, 0.54], [0.73, 1, 0.36, 0.54]],
  I: [[0.36, 0.64, 0, 1]],
  L: [[0, 0.27, 0, 1], [0.27, 1, 0, 0.18]],
  M: [[0, 0.24, 0, 1], [0.76, 1, 0, 1], [0.24, 0.76, 0.82, 1], [0.39, 0.61, 0.3, 0.82]],
  // The slanting stroke in three steps.
  N: [[0, 0.24, 0, 1], [0.76, 1, 0, 1], [0.24, 0.43, 0.64, 1], [0.43, 0.57, 0.32, 0.68], [0.57, 0.76, 0, 0.36]],
  O: [[0, 0.27, 0, 1], [0.73, 1, 0, 1], [0.27, 0.73, 0.82, 1], [0.27, 0.73, 0, 0.18]],
  P: [[0, 0.27, 0, 1], [0.27, 1, 0.82, 1], [0.27, 1, 0.38, 0.56], [0.73, 1, 0.56, 0.82]],
  // The leg stands in from the bowl, which tells it from an A.
  R: [[0, 0.27, 0, 1], [0.27, 1, 0.82, 1], [0.27, 1, 0.38, 0.56], [0.73, 1, 0.56, 0.82], [0.56, 0.84, 0, 0.38]],
  // The middle bar turns back on itself, like an S.
  S: [[0.27, 1, 0.82, 1], [0, 0.27, 0.59, 1], [0.27, 0.73, 0.41, 0.59], [0.73, 1, 0.18, 0.41], [0, 0.73, 0, 0.18]],
  U: [[0, 0.27, 0, 1], [0.73, 1, 0, 1], [0.27, 0.73, 0, 0.18]],
  // The bar across the top and the stem in the middle.
  T: [[0, 1, 0.82, 1], [0.36, 0.64, 0, 0.82]],
  // Two arms meeting at the middle, then down; the arms are wide blocks like the A's legs.
  X: [[0, 0.27, 0.62, 1], [0.73, 1, 0.62, 1], [0.27, 0.73, 0.36, 0.64], [0, 0.27, 0, 0.38], [0.73, 1, 0, 0.38]],
  Y: [[0, 0.27, 0.62, 1], [0.73, 1, 0.62, 1], [0.27, 0.73, 0.38, 0.62], [0.36, 0.64, 0, 0.38]],
};

/**
 * The far body's lettering: a word on a flat side, `z` m out, between x `from` and `to` and y `low` and `high`, one flat box
 * a stroke, reading left to right from outside.
 */
export function strokeWord(word: string, from: number, to: number, low: number, high: number, side: -1 | 1, z: number, ink: string): BufferGeometry[] {
  const cell = (to - from) / word.length, wide = cell * 0.8;
  return [...word].flatMap((letter, i) => {
    const strokes = STROKES[letter];
    if (!strokes) throw new Error(`There are no strokes for the letter ${letter}`);
    return strokes.map(([l, r, b, t]) => {
      // From outside the nose is on the right of the right-hand side and on the left of the left-hand one.
      const along = (u: number) => (side === 1 ? from + i * cell + u * wide : to - i * cell - u * wide);
      const g = new PlaneGeometry(Math.abs(along(r) - along(l)), (t - b) * (high - low));
      return painted(side === 1 ? g : g.rotateY(Math.PI), ink).translate((along(l) + along(r)) / 2, low + ((b + t) / 2) * (high - low), side * z);
    });
  });
}
