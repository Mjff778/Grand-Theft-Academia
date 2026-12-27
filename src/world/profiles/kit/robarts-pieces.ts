import type { LocalXZ } from '../../appearance/profile.ts';
import { onSide, type Piece } from './robarts-plan.ts';

export const tidy = ([x, z]: LocalXZ): LocalXZ => [Math.round(x * 1e4) / 1e4, Math.round(z * 1e4) / 1e4];
export const ALL: LocalXZ[] = [[-120, -120], [120, -120], [120, 120], [-120, 120]];
export function fromPieces(origin: LocalXZ, pieces: readonly Piece[]): { adds: { outline: LocalXZ[]; top: number }[]; passages: { at: LocalXZ; clear: number }[] } {
  return {
    adds: pieces.map(({ side, outline, top }) => { const at = onSide(side, origin); return { outline: outline.map(([s, t]) => tidy(at(s, t))), top }; }),
    passages: pieces.flatMap(({ side, at, under }) => (at === undefined || under === undefined ? [] : [{ at: tidy(onSide(side, origin)(...at)), clear: under }])),
  };
}
