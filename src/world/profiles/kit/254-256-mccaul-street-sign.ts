import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import type { Face } from './stonework.ts';

type Stroke = readonly [u0: number, v0: number, u1: number, v1: number, w?: number];
const LETTERS: Record<string, { w: number; strokes: readonly Stroke[] }> = {
  I: { w: 0.4, strokes: [[0.2, 0, 0.2, 1], [0, 0.05, 0.4, 0.05, 0.1], [0, 0.95, 0.4, 0.95, 0.1]] },
  N: { w: 0.9, strokes: [[0.15, 0, 0.15, 1, 0.12], [0.75, 0, 0.75, 1, 0.12], [0.15, 0.95, 0.75, 0.05], [0, 0.05, 0.3, 0.05, 0.1], [0, 0.95, 0.2, 0.95, 0.1], [0.6, 0.95, 0.9, 0.95, 0.1]] },
  G: { w: 0.8, strokes: [[0.09, 0.25, 0.09, 0.75], [0.09, 0.75, 0.3, 0.94], [0.3, 0.94, 0.6, 0.94, 0.1], [0.6, 0.94, 0.74, 0.76, 0.12], [0.09, 0.25, 0.3, 0.06], [0.3, 0.06, 0.62, 0.06, 0.1], [0.68, 0.04, 0.68, 0.42], [0.5, 0.42, 0.82, 0.42, 0.1]] },
  R: { w: 0.85, strokes: [[0.17, 0, 0.17, 1], [0, 0.05, 0.34, 0.05, 0.1], [0, 0.95, 0.55, 0.95, 0.1], [0.55, 0.95, 0.7, 0.84, 0.12], [0.69, 0.84, 0.69, 0.62], [0.69, 0.6, 0.55, 0.5, 0.12], [0.17, 0.5, 0.55, 0.5, 0.1], [0.45, 0.5, 0.72, 0.05], [0.62, 0.05, 0.88, 0.05, 0.1]] },
  A: { w: 0.95, strokes: [[0.14, 0, 0.45, 1, 0.12], [0.45, 1, 0.8, 0], [0.26, 0.34, 0.68, 0.34, 0.1], [0, 0.05, 0.3, 0.05, 0.1], [0.62, 0.05, 0.96, 0.05, 0.1]] },
  M: { w: 1.1, strokes: [[0.15, 0, 0.15, 1, 0.12], [0.95, 0, 0.95, 1], [0.15, 1, 0.52, 0.2], [0.52, 0.2, 0.95, 1, 0.12], [0, 0.05, 0.3, 0.05, 0.1], [0.78, 0.05, 1.12, 0.05, 0.1], [0, 0.95, 0.2, 0.95, 0.1], [0.9, 0.95, 1.12, 0.95, 0.1]] },
  B: { w: 0.8, strokes: [[0.17, 0, 0.17, 1], [0, 0.05, 0.55, 0.05, 0.1], [0, 0.95, 0.5, 0.95, 0.1], [0.17, 0.52, 0.55, 0.52, 0.1], [0.5, 0.95, 0.65, 0.84, 0.12], [0.64, 0.84, 0.64, 0.63], [0.64, 0.63, 0.52, 0.52, 0.12], [0.55, 0.52, 0.72, 0.4, 0.12], [0.71, 0.4, 0.71, 0.17], [0.71, 0.17, 0.55, 0.05, 0.12]] },
  E: { w: 0.75, strokes: [[0.17, 0, 0.17, 1], [0, 0.05, 0.7, 0.05, 0.1], [0, 0.95, 0.68, 0.95, 0.1], [0.17, 0.52, 0.5, 0.52, 0.1], [0.69, 0.02, 0.69, 0.26, 0.1], [0.67, 0.76, 0.67, 0.98, 0.1]] },
  L: { w: 0.7, strokes: [[0.17, 0, 0.17, 1], [0, 0.95, 0.36, 0.95, 0.1], [0, 0.05, 0.66, 0.05, 0.1], [0.65, 0.03, 0.65, 0.3, 0.1]] },
  T: { w: 0.75, strokes: [[0.37, 0, 0.37, 1], [0.03, 0.95, 0.72, 0.95, 0.1], [0.06, 0.72, 0.06, 0.95, 0.09], [0.69, 0.72, 0.69, 0.95, 0.09], [0.2, 0.05, 0.55, 0.05, 0.1]] },
  D: { w: 0.8, strokes: [[0.17, 0, 0.17, 1], [0, 0.05, 0.5, 0.05, 0.1], [0, 0.95, 0.5, 0.95, 0.1], [0.5, 0.95, 0.71, 0.74, 0.12], [0.71, 0.74, 0.71, 0.26], [0.71, 0.26, 0.5, 0.05, 0.12]] },
};
const WASH = 0.025, WHITE = 0.04, DARK = 0.07, BARE = 0.095;

export interface SignColours { wash: string; worn: string; mortar: string; pale: string[]; dark: string; faint: string; wall: string[]; white: string }

export function ghostSign(F: Face, c: SignColours): RoofPart[] {
  const bar = (u0: number, v0: number, u1: number, v1: number, w: number, colour: string, t = DARK): RoofPart => {
    const l = Math.hypot(u1 - u0, v1 - v0), du = ((v1 - v0) / l) * (w / 2), dv = (-(u1 - u0) / l) * (w / 2);
    return F.solid([[u0 - du, v0 - dv], [u1 - du, v1 - dv], [u1 + du, v1 + dv], [u0 + du, v0 + dv]], -0.04, t, colour);
  };
  const letter = (ch: string, s: number, y: number, h: number, colour: string, bold = 0.18, wide = 1): RoofPart[] =>
    LETTERS[ch]!.strokes.map(([u0, v0, u1, v1, w = bold]) => bar(s + u0 * h * wide, y + v0 * h, s + u1 * h * wide, y + v1 * h, w * h, colour));
  const circle = (s: number, y: number, r: number, w: number, colour: string, k = 24): RoofPart[] => Array.from({ length: k }, (_, i) => {
    const p = (q: number): [number, number] => [s + r * Math.sin(q), y + r * Math.cos(q)], [u0, v0] = p((2 * Math.PI * (i - 0.04)) / k), [u1, v1] = p((2 * Math.PI * (i + 1.04)) / k);
    return bar(u0, v0, u1, v1, w, colour);
  });
  const S = 2.1, Y = 15.75;
  const legend = Array.from({ length: 34 }, (_, i): RoofPart => {
    const q = (2 * Math.PI * (i + 0.5)) / 34, foot = Math.cos(q) < -0.35, r0 = 0.98 + 0.05 * ((i * 7) % 3), r1 = 1.24 - 0.04 * ((i * 5) % 3);
    return bar(S + r0 * Math.sin(q), Y + r0 * Math.cos(q), S + r1 * Math.sin(q), Y + r1 * Math.cos(q), foot ? 0.15 : 0.08, foot ? c.dark : c.faint);
  });
  const word = (text: string, at: readonly number[], y: number, h: number, colours: readonly string[]): RoofPart[] => [...text].flatMap((ch, i) => letter(ch, at[i]!, y, h, colours[i] ?? c.faint));
  const face = (s0: number, s1: number, y0: number, y1: number) => ({ left: F.at(s0, 0), right: F.at(s1, 0), y0, y1 });
  return [
    ...([[0.35, 6.02, 12.75, 17.78, c.wash], [0.35, 5.95, 9.3, 12.75, c.worn]] as const).map(([s0, s1, y0, y1, colour]): RoofPart => ({ type: 'wallCourse', path: [F.at(s0, WASH), F.at(s1, WASH)], y: y0, height: y1 - y0, depth: 0.1, surface: 'brick', mortar: c.mortar, colour })),
    { type: 'brickRuns', faces: [face(0.35, 6.0, 12.75, 17.75)], share: 0.3, longest: 5, colours: [...c.pale, c.worn], out: WHITE, seed: 3 },
    { type: 'brickRuns', faces: [face(0.35, 5.9, 9.3, 12.75)], share: 0.3, longest: 4, colours: [c.pale[0]!, c.wash, ...c.wall], out: WHITE, seed: 5 },
    { type: 'brickRuns', faces: [face(0.35, 5.0, 5.4, 9.3)], share: 0.2, longest: 3, colours: [c.wash, c.worn], out: 0.02, seed: 7 },
    ...nearOnly([
      ...circle(S, Y, 1.36, 0.1, c.dark), ...circle(S, Y, 0.88, 0.08, c.dark), ...legend,
      ...letter('I', S - 0.62, Y - 0.42, 0.72, c.dark, 0.2), ...letter('B', S - 0.32, Y - 0.5, 0.94, c.dark, 0.2),
      bar(S - 0.35, 14.13, S + 0.35, 14.2, 0.09, c.dark), bar(S - 0.12, 14.27, S + 0.2, 14.05, 0.08, c.dark),
      ...word('INGRAM', [0.5, 1.0, 1.95, 2.95, 4.0, 4.85], 13.05, 0.88, [c.dark, c.faint, c.faint, c.faint, c.dark, c.dark]),
      ...word('BELL', [0.85, 2.0, 3.1, 4.15], 11.85, 0.85, [c.dark, c.faint, c.faint, c.dark]),
      ...word('LIMITED', [0.8, 1.35, 1.65, 2.35, 2.65, 3.2, 3.8], 10.45, 0.52, []),
      bar(0.4, 17.62, 5.95, 17.62, 0.12, c.dark), bar(2.3, 17.36, 4.1, 17.36, 0.09, c.faint), bar(3.85, 12.9, 3.85, 17.5, 0.08, c.faint), bar(4.05, 15.55, 5.7, 15.55, 0.09, c.faint), bar(5.98, 13.0, 5.98, 17.6, 0.07, c.faint),
    ]),
    { type: 'brickRuns', faces: [face(0.35, 6.0, 10.3, 17.5)], share: 0.24, longest: 3, colours: [c.wash, c.worn, c.wall[0]!, c.pale[1]!], out: BARE, seed: 11 },
    ...nearOnly([
      F.solid([[1.15, 7.65], [2.85, 7.65], [2.85, 8.2], [1.15, 8.2]], -0.04, 0.05, c.white), F.solid([[1.15, 5.3], [1.45, 5.3], [1.45, 7.65], [1.15, 7.65]], -0.04, 0.05, c.white), F.solid([[2.4, 5.25], [2.85, 5.25], [2.85, 7.65], [2.4, 7.65]], -0.04, 0.05, c.white),
      F.solid([[0.95, 5.1], [1.5, 5.1], [1.5, 5.24], [0.95, 5.24]], -0.04, 0.08, c.faint), F.solid([[2.35, 5.02], [2.95, 5.02], [2.95, 5.18], [2.35, 5.18]], -0.04, 0.08, c.faint),
    ]),
    { type: 'brickRuns', faces: [face(1.1, 2.9, 5.3, 8.2)], share: 0.14, longest: 2, colours: c.wall, out: 0.08, seed: 13 },
  ];
}
