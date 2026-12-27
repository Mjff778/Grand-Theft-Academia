import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, letters, range, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import { panes, type Light } from './shop-walls.ts';
import { NO_720, NO_720N, T720 as T } from './spadina-bloor-plan.ts';
import { number } from './spadina-bloor-signs.ts';

export const CONCRETE = '#8a8780', JOINT = '#75726c', BROWN = '#5a473d', GLASS = '#4d5f70';
const { podium: P, tower: U, block: O, wing: W, slot } = T, K = houseKit(NO_720, { brick: CONCRETE, mortar: JOINT, frame: '#5d5a55', sill: false }), N = houseKit(NO_720N, { brick: CONCRETE, mortar: JOINT, frame: '#5d5a55', sill: false }), { slab, on } = K, BLACK = '#24262a', DARK = '#3b3835';
const STEPS = [[3.75, 4.75, 0.35], [6.1, 7.9, 0.7], [9.25, 11.6, 1.6]] as const, HEADS = [6.1, 9.25, 12.9] as const;
const ribbon = (S: Side, s0: number, s1: number, y0: number, y1: number, out: number, pitch = 1.35): RoofPart => {
  const n = Math.max(1, Math.round((s1 - s0) / pitch)), w = (s1 - s0) / n;
  return { ...bar(S.F, s0, s1, y0, y1, out, '#6f6c66'), glass: GLASS, bands: range(n).map((i) => { const s = s0 + (i + 0.5) * w; return { from: S.F.at3(s, out, y0 + 0.08), to: S.F.at3(s, out, y1 - 0.08), width: w - 0.1 }; }) };
};
const stepped = (k: typeof K, path: readonly AB[], faces: readonly Side[], top: number): RoofPart[] => [
  ...STEPS.flatMap(([y0, y1, out], i): RoofPart[] => [k.course(path, y0, y1, out, CONCRETE, undefined, undefined, { depth: out + 0.15 }), ...faces.map((S) => ribbon(S, -out + 0.06, S.F.length + out - 0.06, y1, HEADS[i]!, out - 0.12))]),
  k.course(path, HEADS[2], top, STEPS[2][2], CONCRETE, undefined, undefined, { depth: STEPS[2][2] + 0.15 }),
];
function balconies(k: 1 | -1): RoofPart[] {
  const a = k > 0 ? U.a1 : U.a0, lo = k > 0 ? a : a - 1.5, hi = k > 0 ? a + 1.5 : a, e0 = k > 0 ? hi - 0.12 : lo, e1 = k > 0 ? hi : lo + 0.12, floors = 13, h = (U.top - 17.2) / floors, bays = 7, w = (U.b1 - U.b0) / bays;
  return [
    ...range(floors).flatMap((i): RoofPart[] => { const y = 17.2 + i * h; return [slab(lo, U.b0 + 0.1, hi, U.b1 - 0.1, y - 0.2, y, '#8a8780'), slab(e0, U.b0 + 0.1, e1, U.b1 - 0.1, y - 0.2, y + 0.85, '#87837b')]; }),
    ...range(bays + 1).map((i) => { const b = U.b0 + i * w; return slab(lo - (k > 0 ? 0 : 0.05), b - 0.15 + (i ? 0 : 0.15), hi + (k > 0 ? 0.05 : 0), b + 0.15 - (i === bays ? 0.15 : 0), i % bays ? 17 : 15.4, U.top + 0.1, CONCRETE); }),
  ];
}
export function tower(): RoofPart[] {
  const E = K.front(U.a0, U.a1, U.b1), B = K.back(U.a0, U.a1, U.b0), y = U.top, south = K.west(P.a0, P.b0, P.b1), east = K.front(P.a0, P.a1, P.b1), tE = K.front(U.a0, U.a1, P.b1), back = K.back(P.a0, U.a1, P.b0);
  const coat = (S: Side, p: number, q: number, out: number, top: number, y0 = 13): RoofPart => ({ type: 'wallCourse', path: [S.F.at(Math.min(S.s(p), S.s(q)), out), S.F.at(Math.max(S.s(p), S.s(q)), out)], y: y0, height: top - y0, depth: out + 0.1, colour: CONCRETE, surface: 'panel', mortar: JOINT });
  return [
    coat(E, U.a0 - 1.5, slot.a0, 1.5, y + 1.1), coat(E, slot.a1, U.a1 + 1.5, 1.15, y + 0.6, 18.6), ribbonUp(E, slot.a0, slot.a1, 16.4, y - 0.4, 0.9), coat(E, slot.a1, U.a1, 0.1, 17, 15.1), coat(B, U.a0 - 1.5, 274.6, 0.9, y + 0.6), coat(B, 276, U.a1 + 1.5, 1.2, y + 1.1), ribbonUp(B, 274.6, 276, 19, y - 0.4, 0.7),
    ...balconies(1), ...balconies(-1), slab(U.a0 - 0.05, U.b0, U.a1 + 0.05, U.b1, y - 0.05, y + 0.1, '#7f7b72'), slab(O.a0 - 0.12, O.b0 - 0.12, O.a1 + 0.12, O.b1 + 0.12, y, O.top + 0.25, '#94918a'), slab(272, -30, 278, -24, O.top, O.top + 1.8, '#8a867d'),
    ...stepped(K, [[P.a1, P.b0], [P.a0, P.b0], [P.a0, P.b1], [P.a1 + 14, P.b1]], [south, east], P.low), ...STEPS.flatMap(([y0, y1, out], i): RoofPart[] => [ribbon(back, 0.1, back.F.length + out - 0.06, y1, HEADS[i]!, out - 0.12), K.course([[U.a1, U.b0], [P.a1, U.b0]], y0, y1, out - 1.0 > 0 ? out - 1.0 : 0.1, CONCRETE)]),
    ...STEPS.map(([, y1, out], i) => ribbon(tE, 0, i === 2 ? 14 : U.a1 - U.a0, y1, HEADS[i]!, out - 0.12)), ...STEPS.slice(0, 2).map(([y0, y1, out]) => K.course([[P.a1 + 14, P.b1], [U.a1, P.b1]], y0, y1, out, CONCRETE)), K.course([[P.a1 + 14, P.b1], [U.a1, P.b1]], 9.25, 11.6, 0.9, CONCRETE), ribbon(tE, 14, U.a1 - U.a0, 11.6, 12.9, 0.8), K.course([[P.a1 + 14, P.b1], [U.a1, P.b1]], 12.9, 15.2, 0.9, CONCRETE, undefined, undefined, { depth: 1.2 }),
    K.course([[P.a1, P.mid], [P.a0, P.mid]].map(([a, b]): AB => [a!, b!]).reverse(), P.low, P.high + 0.5, 0.1, CONCRETE), K.course([[P.a1, P.b0], [P.a0, P.b0], [P.a0, P.mid]], P.low, P.high + 0.9, 1.2, CONCRETE, undefined, undefined, { depth: 1.4 }),
    slab(P.a0, P.b0, P.a1, P.mid, P.high, P.high + 0.12, '#b5aa98'), slab(253.4, -46, 260.2, -41.5, P.high + 0.1, P.high + 0.28, '#d8d6cf'), slab(253.8, -45.6, 259.8, -41.9, P.high + 0.2, P.high + 0.32, '#4f9fb4'), slab(P.a0, P.mid, P.a1, P.b1, P.low - 0.7, P.low - 0.62, '#b0a797'), slab(254, -21, 259, -14, P.low - 0.65, P.low - 0.2, '#6c7158'),
    ...shops(), ...lane(),
  ];
}
function ribbonUp(S: Side, p: number, q: number, y0: number, y1: number, out: number): RoofPart {
  const s = (S.s(p) + S.s(q)) / 2, w = Math.abs(q - p), n = Math.round((y1 - y0) / 2.75), h = (y1 - y0) / n;
  return { ...bar(S.F, s - w / 2, s + w / 2, y0, y1, out, '#2f3133'), glass: '#3a4650', bands: range(n).map((i) => ({ from: S.F.at3(s, out, y0 + i * h + 0.25), to: S.F.at3(s, out, y0 + (i + 1) * h - 0.25), width: w - 0.3 })) };
}
const sign = (S: Side, p: number, q: number, y0: number, y1: number, out: number, ground: string, text: string, ink: string, size = 0.5): RoofPart[] => [bar(S.F, S.s(p), S.s(q), y0, y1, out, ground), ...letters(S.F, (S.s(p) + S.s(q)) / 2, (y0 + y1) / 2 - size / 2, size, text, ink, out + 0.02, (q - p) * 0.9, 0.2)];
function shops(): RoofPart[] {
  const S = K.front(P.a0, U.a1, P.b1), F = S.F, bay = (p: number, q: number, n: number, y1 = 2.9): Light[] => range(n).map((i) => { const w = (q - p) / n; return [S.s(p + (i + 0.5) * w), w - 0.05, 0.35, y1]; });
  const awning = (p: number, q: number, colour: string): RoofPart => K.hull(colour, [p, P.b1, 3.5], [q, P.b1, 3.5], [p, P.b1 + 1.2, 2.75], [q, P.b1 + 1.2, 2.75], [p, P.b1, 2.7], [q, P.b1, 2.7]);
  return [
    ...[P.a0 + 0.3, 254.8, 259.2, 264, 268.6, 277].map((a) => slab(a - 0.3, P.b1, a + 0.3, P.b1 + 0.75, 0, 3.78, CONCRETE)), on(S, P.a0, 268.6, 0, 3.75, 0.05, BLACK), panes(F, [...bay(251.3, 254.3, 2), ...bay(255.3, 258.7, 2), ...bay(259.7, 263.5, 3, 2.7), ...bay(264.5, 268.1, 3)], BLACK, '#3c464e', [1], 0.08),
    awning(251, 254.4, '#33363b'), awning(255.2, 258.8, '#33363b'), ...sign(S, 255.3, 258.7, 3.75, 4.55, 0.55, '#dcdad4', 'CORNER CLINIC', '#a33a35', 0.34), ...sign(S, 259.6, 263.6, 3.0, 3.72, 0.35, '#c9c6be', 'PILL AND POTION', '#b0302c', 0.36), ...sign(S, 264.4, 268.2, 3.0, 3.72, 0.35, '#3a2422', 'PITA PLANET', '#c8452f', 0.46),
    on(S, 268.9, 276.7, 0, 3.75, 0.05, DARK), panes(F, [...bay(269, 271.3, 2, 3.5), ...bay(274.3, 276.6, 2, 3.5)], '#8b7a4e', '#56646c', [1], 0.08), panes(F, [[S.s(272.8), 2.8, 0.1, 2.5]], '#a08a52', '#56646c', [1, 1, 1], 0.08), on(S, 271.4, 274.2, 2.6, 3.5, 0.12, '#8f8467'), ...number(F, S.s(272.8) - 0.55, 2.8, 0.5, '720', '#e3dcc6', 0.14),
    ...lounge(K, S, 277.4, U.a1, 1),
    ...K.fence([[259.4, -8.6, 0], [259.4, -6.7, 0], [268.6, -6.7, 0]], 1.05, '#1f2123', { pitch: 0.14 }), slab(265, -7.9, 265.08, -7.82, 0, 2.5, '#d9d9d6'), K.hull('#5b7fae', [263.95, -8.95, 2.25], [266.15, -8.95, 2.25], [266.15, -6.75, 2.25], [263.95, -6.75, 2.25], [265.05, -7.85, 2.8]), ...[[261.6, -7.6], [265, -7.9], [267.4, -7.5]].map(([a, b]) => slab(a! - 0.4, b! - 0.4, a! + 0.4, b! + 0.4, 0.66, 0.74, '#5a4a3c')),
    ...K.fence([[277.6, -8.6, 0], [277.6, -6.7, 0], [U.a1, -6.7, 0]], 1.05, '#1f2123', { pitch: 0.14 }), ...range(3).flatMap((i) => { const a = 278 + i * 4.2; return [slab(a - 0.08, -7.0, a + 0.08, -6.84, 0, 3.05, BLACK), slab(a - 0.07, P.b1, a + 0.07, -6.7, 3.05, 3.25, BLACK)]; }), slab(277.6, -7.02, U.a1, -6.82, 2.9, 3.08, BLACK),
    ...[[279.4, -7.9], [281.6, -7.9], [283.8, -7.9], [286, -7.9]].flatMap(([a, b]) => [slab(a! - 0.32, b! - 0.32, a! + 0.32, b! + 0.32, 0.12, 0.45, '#96302c'), slab(a! - 0.32, b! - 0.36, a! + 0.32, b! - 0.28, 0.4, 1.0, '#96302c')]),
  ];
}
function lounge(k: typeof K, S: Side, p: number, q: number, half: 1 | 2): RoofPart[] {
  const s0 = S.s(p), s1 = S.s(q), n = Math.round((q - p) / 2.3), w = (s1 - s0) / n, word = half === 1 ? 'REGAL' : 'LOUNGE', c = half === 1 ? s1 - 2.4 : s0 + 2.9;
  return [bar(S.F, s0, s1, 0, 3.75, 0.3, BLACK), bar(S.F, s0, s1, 3.75, 4.75, 0.5, '#1f2124'), ...letters(S.F, c, 3.95, 0.62, word, '#cfcabb', 0.52, 4.6, 0.16), panes(S.F, range(n).map((i): Light => [s0 + (i + 0.5) * w, w - 0.35, 0.8, 2.9]), '#3a3630', '#59503f', [1, 1, 1], 0.33), ...range(n).map((i) => bar(S.F, s0 + (i + 0.5) * w - 0.09, s0 + (i + 0.5) * w + 0.09, 3.2, 3.55, 0.5, '#b08d45')), k.slab(p, half === 1 ? P.b1 : W.b1, q, (half === 1 ? P.b1 : W.b1) + 0.42, 0, 0.3, '#1a1b1d')];
}
function lane(): RoofPart[] {
  const B = K.back(P.a0, U.a1, P.b0);
  return [K.course([[U.a1, U.b0], [P.a1, U.b0]], 0, 3.75, 0.06, '#6b5146', 'brick', '#83695c'), K.course([[P.a1, P.b0], [P.a0, P.b0]], 0, 3.75, 0.06, '#6b5146', 'brick', '#83695c'), ...[251, 257.5, 264.2, 271, 278, 286.6].map((a) => slab(a - 0.3, U.b0 - 0.35, a + 0.3, P.b0, 0, 3.8, CONCRETE)), on(B, 259.2, 261.4, 0.05, 2.5, 0.12, '#7d7462'), ...[252.6, 254.2, 255.8].map((a) => slab(a - 0.65, P.b0 - 1.0, a + 0.65, P.b0 - 0.1, 0.1, 1.25, '#2f6a50')), on(B, 266, 270, 2.6, 3.4, 1.5, '#9a9a96')];
}
export function wing(): RoofPart[] {
  const E = N.front(W.a0, W.a1, W.b1), No = N.east(W.a1, W.b0, W.b1), B = N.back(W.a0, W.a1, W.b0), ys = [[4.75, 6.1], [7.9, 9.25], [11.6, 12.9]] as const, path: AB[] = [[W.a0, W.b1], [W.a1, W.b1], [W.a1, W.b0], [W.a0, W.b0]];
  return [
    ...ys.flatMap(([y0, y1]) => [E, No, B].map((S) => ribbon(S, 0.05, S.F.length - 0.05, y0, y1, 0.05, 1.5))), ...[[3.75, 4.75], [6.1, 7.9], [9.25, 11.6], [12.9, 15.3]].map(([y0, y1], i) => N.course(path, y0!, y1!, 0.3 + (i > 1 ? 0.25 : 0), CONCRETE, undefined, undefined, { depth: 0.6 })),
    ...range(7).map((i) => { const s = 0.6 + i * ((No.F.length - 1.2) / 6); return bar(No.F, s - 0.25, s + 0.25, 0, 12.9, 0.45, CONCRETE); }), N.course([[W.a1, W.b1 - 1], [W.a1, W.b0], [W.a0, W.b0]], 0, 3.75, 0.08, '#6b5146', 'brick', '#83695c'), N.on(B, 289, 291.6, 0.05, 2.5, 0.14, '#6d6a62'),
    ...lounge(N, E, W.a0, W.a1, 2), N.slab(W.a0 + 0.1, W.b0 + 0.3, W.a1 - 0.3, W.b1 - 0.3, W.top - 0.05, W.top + 0.05, '#8d877b'), N.slab(290, -34, 293.5, -30, W.top, W.top + 1.5, '#9a9a96'), ...N.fence([[W.a0, -8.1, 0], [293.4, -8.1, 0], [293.4, -10.4, 0]], 1.05, '#1f2123', { pitch: 0.14 }),
  ];
}
