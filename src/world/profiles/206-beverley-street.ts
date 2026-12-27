import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, IRON, letters, nearOnly, range, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { LAWN, WALK, yards } from './kit/beverley-west-pieces.ts';
import { HALL as H, NO_206 } from './kit/beverley-west-plan.ts';
import { boulder } from './kit/spadina-crescent-pieces.ts';

const RIBBED = '#6d675c', GROOVE = '#57524a', SMOOTH = '#96928a', PALE = '#a5a198', DARK = '#2b2926', BROWN = '#3a342d', TINT = '#6b5a3c', LETTER = '#2f2d2b', DOWN = '#1f1f20';
const K = houseKit(NO_206, { brick: RIBBED, mortar: GROOVE, frame: BROWN, sill: false }), { slab } = K, { a0, a1, b0, b1, crest, sill, ledge, out, stair: T } = H;
const EAST = K.lift(K.front(a0, a1, b1), 0.03), SOUTH = K.lift(K.west(a0, b0, b1), 0.03), WEST = K.lift(K.back(a0, a1, b0), 0.03), NORTH = K.lift(K.east(a1, b0, b1), 0.03);

const ribs = (S: Side, y0: number, y1: number): RoofPart[] => { const L = S.F.length; return nearOnly([{ type: 'scoreLines', dir: 'ribs', pitch: 0.2, width: 0.07, out: 0.035, colour: GROOVE, faces: [[S.F.at3(0, 0, y0), S.F.at3(L, 0, y0), S.F.at3(L, 0, y1), S.F.at3(0, 0, y1)]] }]); };
function bay(at: (s: number, d: number) => AB, wall: Side, s0: number, s1: number, o: { door?: boolean; flip: boolean }): RoofPart[] {
  const p = s0 + 0.62, q = s1 - 0.62, path = [at(p, 0), at(p + 0.3, out), at(q - 0.3, out), at(q, 0)], right = o.flip ? [...path].reverse() : path, faces = right.slice(1).map((r, i) => K.side(right[i]!, r));
  if (!o.door) K.sash(wall, s0 + 0.32, s1 - 0.32, ledge[1] + 0.06, sill - 0.04, { lights: Math.round((s1 - s0) / 1.15), rail: 0, frame: BROWN, tint: TINT });
  for (const [u, v] of [[s0 + 0.3, p - 0.02], [q + 0.02, s1 - 0.3]]) K.sash(wall, u!, v!, sill + 0.15, crest - 0.75, { rail: 0, frame: DARK });
  return [K.prism(right.concat([right[3]!, right[0]!].map(([a, b], i): AB => { const [x, y] = i ? at(o.flip ? q : p, -0.1) : at(o.flip ? p : q, -0.1); return [x ?? a, y ?? b]; })), sill, crest, RIBBED), ...faces.flatMap((S) => ribs(S, sill + 0.02, crest - 0.02)), K.prism([at(s0, -0.1), at(s1, -0.1), at(s1, 0.16), at(s0, 0.16)], crest - 0.7, crest - 0.12, SMOOTH)];
}
const pier = (at: (s: number, d: number) => AB, s: number): RoofPart => K.prism([at(s - 0.27, -0.1), at(s + 0.27, -0.1), at(s + 0.2, 0.5), at(s - 0.2, 0.5)], 0, crest + 0.12, SMOOTH);

const walls = (): RoofPart[] => {
  const e = (s: number, d: number): AB => [s, b1 + d], s = (v: number, d: number): AB => [a0 - d, v], E = H.east, S = H.south;
  return [
    ...E.slice(1).flatMap((v, i) => bay(e, EAST, E[i]!, v, { door: i === 0, flip: false })), ...S.slice(1).flatMap((v, i) => bay(s, SOUTH, v, S[i]!, { flip: false })), ...E.map((v) => pier(e, v)), ...S.map((v) => pier(s, v)),
    K.course([[a0, b0], [a0, b1]], ledge[0], ledge[1], 0.36, PALE), K.course([[a0, b1], [a1, b1]], ledge[0], ledge[1], 0.36, PALE), K.course([[a0, b0], [a0, b1], [a1, b1]], 0, ledge[0], 0.02, DOWN), ...nearOnly(range(11).map((i) => K.on(SOUTH, b0 + 1.2 + i * 2.75, b0 + 1.32 + i * 2.75, 0, ledge[0], 0.02, '#3a3938'))),
    K.course([[a1, b0], [a0, b0]], sill, crest, 0.3, RIBBED), ...ribs(K.lift(K.back(a0, a1, b0), 0.3), sill, crest), K.course([[a1, b0], [a0, b0]], ledge[0], ledge[1], 0.2, PALE), K.course([[a1, b1], [a1, b0]], sill, crest, 0.12, RIBBED), ...ribs(K.lift(K.east(a1, b0, b1), 0.12), sill, crest),
    K.on(WEST, 9.0, 13.5, 0, 2.6, 0.24, DOWN), ...nearOnly(range(9).map((i) => K.on(WEST, 14.5, 17.4, 2.2 + i * 0.22, 2.3 + i * 0.22, 0.08, '#4b4a47'))), ...K.door(WEST, 2.2, 3.2, 0.05, 2.15, { frame: SMOOTH, leaf: '#5b5348' }), ...(K.sash(NORTH, -9, -4, 2.4, 3.6, { lights: 4, rail: 0, frame: BROWN }), []),
  ];
};
const roof = (): RoofPart[] => {
  const L = H.loft; return [
    ...[[a0 - 0.05, b1 - 0.22, a1 + 0.05, b1], [a0, b0, a0 + 0.22, b1 - 0.24], [a1 - 0.22, b0, a1, b1 - 0.24], [a0 + 0.24, b0, a1 - 0.24, b0 + 0.22]].map(([p, q, r, s]) => slab(p!, q!, r!, s!, H.roof - 0.05, crest - 0.05, RIBBED)), slab(L.a0 + 0.15, L.b0 + 0.15, L.a1 - 0.15, L.b1 - 0.1, L.top, L.top + 0.12, '#7e7b75'),
    slab(8.2, -12.6, 11.6, -9.4, L.top + 0.1, L.top + 1.7, '#8d8f8e'), slab(12.8, -21.6, 15.0, -18.2, L.top + 0.1, L.top + 1.3, '#7f8180'), slab(7.2, -24.6, 8.6, -23.0, L.top + 0.1, L.top + 1.0, '#9a9b98'), ...K.stack(6.2, -28.8, 0.7, 0.7, L.top - 0.2, L.top + 2.0, SMOOTH, '#85827a', SMOOTH, 1),
  ];
};
const steps = (): RoofPart[] => {
  const { floor: f, b0: p, b1: q, a0: l, a1: r, n, tread: t } = T, D = K.lift(K.front(l, r, b1), 0.05), W = K.front(l - n * t - 0.15, r + n * t + 0.15, q + 0.24), c = W.s((l + r) / 2), half = (r - l) / 2, foot = half + n * t + 0.1;
  for (const [u, v] of [[3.05, 3.98], [4.02, 4.95], [5.0, 5.42]]) K.sash(D, u!, v!, f + 0.05, sill - 0.1, { rail: 0, frame: DARK });
  return [
    slab(l, b1, r, q, 0, f, PALE), ...range(n - 1).flatMap((i) => { const y = f * (1 - (i + 1) / n), d = t * (i + 1); return [slab(l - d, p, l - d + t + 0.02, q, 0, y, i % 2 ? '#9d9990' : PALE), slab(r + d - t - 0.02, p, r + d, q, 0, y, i % 2 ? '#9d9990' : PALE)]; }),
    W.F.solid([[c - foot, 0], [c + foot, 0], [c + foot, 0.15], [c + half, f + 0.35], [c - half, f + 0.35], [c - foot, 0.15]], -0.24, 0, PALE), ...letters(W.F, c, 0.92, 0.27, 'POLISH COMBATANTS ASSOCIATION', LETTER, 0.03, 6.4), ...letters(W.F, c - 0.26, 0.5, 0.27, 'BRANCH', LETTER, 0.03, 2), ...houseNumber(W.F, c + 0.86, 0.5, 0.27, '20', LETTER, 0.03, 0.17), ...letters(W.F, c, 1.42, 0.62, 'SPK', '#6f6a60', 0.05, 1.5, 0.24),
    ...nearOnly([K.on(D, l + 0.1, 3.0, f, sill - 0.05, 0.02, DARK), ...houseNumber(EAST.F, EAST.s(2.55), 3.4, 0.2, '206', '#c4c1b8', 0.06), ...[3.88, 4.12].map((a) => K.on(D, a - 0.02, a + 0.02, 2.9, 3.5, 0.13, '#b9b8b2'))]),
    ...K.fence([[l - n * t, q + 0.12, 0.25], [l, q + 0.12, f + 0.35], [r, q + 0.12, f + 0.35], [r + n * t, q + 0.12, 0.25]], 0.5, '#aeada8', { pitch: 1.2, width: 0.06, thick: 0.05 }), ...[[l, l - n * t], [r, r + n * t]].flatMap(([x, z]) => K.fence([[x!, p + 0.04, f], [z!, p + 0.04, f / n]], 0.9, IRON, { pitch: 1.0, width: 0.04 })),
    K.paving(-1.9, 0.6, -0.5, 6.6, WALK, 0.13), K.paving(9.3, 0.6, 10.6, 6.6, WALK, 0.13),
  ];
};
const yard = (): RoofPart[] => {
  const pole = (a: number, b: number, y: number): RoofPart[] => [K.prism(range(6).map((i): AB => [a + 0.07 * Math.cos(i * 1.047), b + 0.07 * Math.sin(i * 1.047)]), 0, y, '#8b8a86'), K.prism(range(6).map((i): AB => [a + 0.12 * Math.cos(i * 1.047), b + 0.12 * Math.sin(i * 1.047)]), y, y + 0.16, '#a08f55')];
  return [...pole(-0.95, 0.62, 13.6), ...pole(5.8, 0.62, 13.2), boulder(K, -3.2, -6.4, 0.75, 0.8, '#8f8f8b'), boulder(K, -3.3, -25.0, 0.7, 0.6, '#86857f')];
};
export default {
  osm: NO_206.osm, name: 'Polish Combatants Association, 206 Beverley Street', style: 'blank', wall: RIBBED, roof: '#8b8882', trim: SMOOTH, glass: GLASS, surface: 'none',
  doors: [{ wall: K.ab(4.0, b1), width: 1.9, height: 4.2, shape: 'rect' }], roofParts: [...walls(), ...roof(), ...steps(), ...yard(), ...yards(K, NO_206, [LAWN, false, false, LAWN, LAWN]), ...K.joinery()],
} satisfies BuildingProfile;
