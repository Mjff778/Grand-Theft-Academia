import type { RoofPart } from '../../appearance/profile.ts';
import { endWall, mainRoof, type Slopes } from './baldwin-north-gables.ts';
import { houseKit, nearOnly, range, type Look, type P3 } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { HURON_ROOF as S, HURON_ROW as R } from './huron-beverley-darcy-plan.ts';
import { deck } from './spadina-willcocks-bays.ts';

export interface RowPaint { tiles: string; line: string; board: string; gutter: string; soffit: string }
export function rowHouse(house: House, a0: number, a1: number, look: Look, C: RowPaint) {
  const K = houseKit(house, look), F = K.front(a0, a1, R.front), B = K.back(a0, a1, R.back), [e, y] = S.front, [f, z] = S.back;
  const roof = (free?: { k: 1 | -1; over: number; colour?: string; kind?: 'siding' | 'painted-brick'; mortar?: string; board: string }): RoofPart[] => {
    const p = free && free.k < 0 ? a0 - free.over : a0, q = free && free.k > 0 ? a1 + free.over : a1, a = free ? (free.k > 0 ? q : p) : 0;
    return [
      ...mainRoof(K, p, q, S, C.tiles, C.line), K.slab(p, R.front - 0.02, q, e - 0.03, y - 0.26, y - 0.16, C.soffit), K.slab(p, e - 0.05, q, e, y - 0.28, y, C.board), K.gutter(p, q, e, y + 0.01, C.gutter), K.slab(p, f + 0.03, q, R.back + 0.02, z - 0.24, z - 0.14, C.soffit), K.gutter(p, q, f, z + 0.01, C.gutter, -1),
      ...(free ? [...endWall(K, free.k > 0 ? a1 : a0, free.k, R.back, R.front, 5.65, S, { out: 0.02, colour: free.colour, kind: free.kind, mortar: free.mortar }), ...([[S.front, 1], [S.back, -1]] as const).map(([[b, h], j]) => K.hull(free.board, ...[a, a + free.k * 0.05].flatMap((v): P3[] => [[v, b + j * 0.02, h + 0.01], [v, S.ridge[0], S.ridge[1] + 0.02], [v, b + j * 0.02, h - 0.3], [v, S.ridge[0], S.ridge[1] - 0.36]])))] : []),
    ];
  };
  const wing = (p: number, q: number, b: number, deckColour: string, rim: string): RoofPart[] => deck(K, p, b, q, R.back, R.wing.top, deckColour, rim, 0.1);
  const grooves = (l: AB, r: AB, y0: number, y1: number, pitch: number, colour: string, out: number): RoofPart[] => { const G = K.side(l, r), n = Math.floor(G.F.length / pitch); return nearOnly(range(n).map((i) => G.F.solid([[(i + 0.5) * pitch - 0.012, y0], [(i + 0.5) * pitch + 0.012, y0], [(i + 0.5) * pitch + 0.012, y1], [(i + 0.5) * pitch - 0.012, y1]], 0, out, colour))); };
  return { ...K, K, F, B, roof, wing, grooves, a0, a1 };
}
export type RowHouse = ReturnType<typeof rowHouse>;
