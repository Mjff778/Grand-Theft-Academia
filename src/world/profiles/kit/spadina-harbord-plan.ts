import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';

export const RP: Row = { deg: 105.6, origin: [-488.8, 149.4] };
const low = 0.1;
export const walk = (a0: number, b0: number, a1: number, b1: number): Piece => ({ outline: rect(a0, b0, a1, b1), top: low });

export interface GableHouse {
  a0: number; a1: number; front: number; back: number; top: number; floor: number;
  cut?: readonly [AB, AB];
  gable: { a: number; half: number; y: number; foot: number }; tiles: number;
  arch: { c: number; half: number; spring: number; top: number; b: number };
}
export const H602: GableHouse = { a0: 0.45, a1: 6.4, front: 0, back: -19.85, top: 7.6, floor: 1.25, cut: [[5.05, 0], [6.4, -1.2]], gable: { a: 3.1, half: 3.65, y: 11.3, foot: 8.05 }, tiles: 7.62, arch: { c: 1.77, half: 0.72, spring: 2.98, top: 3.7, b: -1.5 } };
export const H604: GableHouse = { a0: 7.4, a1: 13.95, front: -0.6, back: -20.5, top: 7.6, floor: 1.25, cut: [[12.95, -0.6], [13.95, -1.6]], gable: { a: 10.65, half: 3.6, y: 11.25, foot: 8.1 }, tiles: 8.3, arch: { c: 8.9, half: 0.86, spring: 3.08, top: 3.94, b: -2.1 } };
export const H606: GableHouse = { a0: 15.1, a1: 21.4, front: -0.7, back: -21.4, top: 7.55, floor: 1.2, gable: { a: 18.25, half: 3.65, y: 11.0, foot: 7.9 }, tiles: 7.55, arch: { c: 16.2, half: 0.62, spring: 3.12, top: 3.58, b: -2.1 } };
export const H608: GableHouse = { a0: 25.15, a1: 31.7, front: -2.2, back: -16.4, top: 7.8, floor: 1.3, cut: [[26.05, -2.2], [25.15, -3.3]], gable: { a: 28.55, half: 3.7, y: 11.6, foot: 8.45 }, tiles: 7.8, arch: { c: 29.95, half: 0.95, spring: 3.2, top: 4.15, b: -3.7 } };
export const LOGGIA_602 = { a0: 0.45, a1: 2.6, b: -1.5, floor: 4.85, head: 6.62 } as const, LOGGIA_608 = { a0: 28.95, a1: 31.7, b: -3.7, floor: 5.05, head: 7.1 } as const;
export const frontPath = (h: GableHouse): AB[] => (!h.cut ? [[h.a0, h.front], [h.a1, h.front]] : h.cut[0][0] < (h.a0 + h.a1) / 2 ? [h.cut[1], h.cut[0], [h.a1, h.front]] : [[h.a0, h.front], ...h.cut]);
const body = (h: GableHouse, p0 = h.arch.c - h.arch.half, p1 = h.arch.c + h.arch.half): Piece => {
  const path = frontPath(h), f = h.front, at = path.findIndex(([a, b]) => b === f && a > p0 - 1e-6), notch: AB[] = [[p0, f], [p0, h.arch.b], [p1, h.arch.b], ...(p1 < h.a1 - 1e-6 ? [[p1, f] as AB] : [])], line = [...path.slice(0, at), ...notch, ...path.slice(at).filter(([a]) => a > p1 + 1e-6)];
  return { outline: [[h.a0, h.back], [h.a1, h.back], ...line.reverse()], top: h.top };
};
const porch = (h: GableHouse, top = h.top, a0 = h.arch.c - h.arch.half, a1 = h.arch.c + h.arch.half): Piece => ({ outline: rect(a0, h.arch.b, a1, h.front), top });
const under = ({ arch: { c, half, top, b }, front }: GableHouse): House['open'] => ({ at: [c, (b + front) / 2], clear: top + 0.02, outline: rect(c - half, b, c + half, front + 0.3) });

export const NO_602: House = {
  osm: 'w108403324', centre: [-499.3, 148.8], row: RP, open: under(H602),
  pieces: [porch(H602, LOGGIA_602.floor, LOGGIA_602.a0, LOGGIA_602.a1), body(H602, LOGGIA_602.a0, LOGGIA_602.a1), walk(0.9, 1.6, 2.7, 4.95), walk(3.6, 1.0, 4.6, 1.9)],
};
export const NO_604: House = {
  osm: 'w108403328', centre: [-502.63855, 141.98423], row: RP, open: under(H604),
  pieces: [porch(H604), body(H604), { outline: rect(9.8, -23.2, 13.45, H604.back + 0.3), top: 6.9 }, walk(8.0, 1.6, 9.8, 4.95)],
};
export const NO_606: House = {
  osm: 'w108403335', centre: [-504.94703, 134.9791], row: RP, open: under(H606),
  pieces: [porch(H606), body(H606), { outline: rect(16.45, -23.8, 19.65, H606.back + 0.3), top: 7.3 }, walk(15.7, 1.4, 17.2, 5.35), walk(20.4, 2.0, 21.4, 3.0)],
};
export const REAR_608 = { side: { a: 24.05, b0: -15.3, b1: -9.0, eave: 8.0, ridge: 10.9 }, step: { a: 23.18, b: -19.8 }, a0: 22.5, a1: 31.9, b: -29.9, top: 10.85, strip: { a1: 30.4, b: -32.6, y0: 10.2, y1: 9.35 } } as const;
export const NO_608: House = {
  osm: 'w108403333', centre: [-513.78452, 127.74984], row: RP, open: under(H608), pieces: [
    { outline: rect(REAR_608.a0, REAR_608.b, REAR_608.a1, REAR_608.step.b), top: REAR_608.top }, { outline: rect(REAR_608.step.a, REAR_608.step.b - 0.3, REAR_608.a1, H608.back), top: REAR_608.top },
    { outline: rect(REAR_608.a0, REAR_608.strip.b, REAR_608.strip.a1, REAR_608.b + 0.3), top: REAR_608.strip.y1 - 0.05 }, porch(H608, LOGGIA_608.floor, LOGGIA_608.a0, LOGGIA_608.a1), body(H608, LOGGIA_608.a0, LOGGIA_608.a1),
    { outline: rect(REAR_608.side.a, REAR_608.side.b0, 25.4, REAR_608.side.b1), top: REAR_608.side.eave }, { outline: rect(REAR_608.step.a, H608.back - 0.3, 25.4, REAR_608.side.b0 + 0.3), top: 8.0 },
    walk(29.0, -0.4, 31.0, 5.35), walk(25.6, -0.6, 28.4, 0.6), walk(25.6, 3.0, 28.4, 4.2),
  ],
};
export const G608 = { a0: 23.05, a1: 31.85, b0: -52.0, b1: -44.7, eave: 2.75, ridge: 4.5 } as const;
export const NO_G608: House = { osm: 'w1346500329', centre: [-542.75, 135.95], row: RP, pieces: [{ outline: rect(G608.a0, G608.b0, G608.a1, G608.b1), top: G608.eave }] };

export interface TwinHouse {
  party: number; k: 1 | -1; end: number; front: number; back: number; top: number; floor: number;
  arch: { d: number; half: number; spring: number; top: number; b: number }; window: { d: number; w: number; y0: number; spring: number }; upper: { d0: number; d1: number; y0: number; y1: number };
  oriel: { d0: number; d1: number; out: number; y0: number; sill: number; y1: number; top: number }; attic: { d: number; half: number; out: number; y0: number; rail: number; y: number; foot: number };
  roof: { eave: number; over: number; deck: { d: number; b0: number; b1: number; y: number } };
}
export const twinPorch = (t: TwinHouse): AB[] => { const p = t.party + t.k * (t.arch.d - t.arch.half), q = t.party + t.k * (t.arch.d + t.arch.half); return rect(Math.min(p, q), t.arch.b, Math.max(p, q), t.front); };
export const twinPieces = (t: TwinHouse): Piece[] => {
  const q = t.party + t.k * t.end, l = Math.min(t.party, q), r = Math.max(t.party, q), [[p0], [p1]] = twinPorch(t) as [AB, AB];
  return [{ outline: twinPorch(t), top: t.top }, { outline: [[l, t.back], [r, t.back], [r, t.front], [p1, t.front], [p1, t.arch.b], [p0, t.arch.b], [p0, t.front], [l, t.front]], top: t.top }];
};
export const twinOpen = (t: TwinHouse): House['open'] => { const o = twinPorch(t); return { at: [t.party + t.k * t.arch.d, (t.arch.b + t.front) / 2], clear: t.arch.top + 0.02, outline: rect(o[0]![0], t.arch.b, o[1]![0], t.front + 0.3) }; };
const green = {
  party: -8.1, end: 6.55, front: 1.25, top: 8.0, floor: 1.3, arch: { d: 1.5, half: 1.05, spring: 2.8, top: 3.85, b: -0.2 }, window: { d: 4.42, w: 1.9, y0: 1.85, spring: 3.05 }, upper: { d0: 0.92, d1: 1.95, y0: 5.35, y1: 7.1 },
  oriel: { d0: 3.1, d1: 6.05, out: 0.75, y0: 4.55, sill: 5.45, y1: 7.35, top: 8.3 }, attic: { d: 4.6, half: 2.35, out: 1.0, y0: 8.3, rail: 9.35, y: 11.35, foot: 9.25 },
  roof: { eave: 8.3, over: 0.3, deck: { d: 3.7, b0: -10.2, b1: -3.3, y: 11.8 } },
} as const;
export const T596: TwinHouse = { ...green, k: -1, back: -19.5 }, T600: TwinHouse = { ...green, k: 1, back: -18.25 };
export const NO_596: House = {
  osm: 'w1346500325', centre: [-495.49758, 163.0732], row: RP, open: twinOpen(T596),
  pieces: [...twinPieces(T596), { outline: rect(-14.1, -22.7, -10.6, T596.back + 0.3), top: 3.5 }, walk(-10.5, 2.9, -8.1, 4.95), walk(-13.6, 3.4, -11.6, 4.4)],
};
export const NO_600: House = { osm: 'w108403337', centre: [-495.56213, 156.30714], row: RP, open: twinOpen(T600), pieces: [...twinPieces(T600), walk(-8.1, 2.9, -6.0, 4.95), walk(-4.0, 2.6, -3.0, 3.5)] };

export const H594 = {
  a0: -21.2, a1: -16.45, front: 0.72, mid: -6.4, north: { a: -15.45, b: 0.45 }, back: -18.25, eave: 6.95, gable: { a: -18.65, half: 2.0, y: 9.85, foot: 7.4 }, cross: { b: -2.7, half: 3.55, y: 9.8, foot: 6.95 },
  shop: { b: 1.12, top: 3.95, door: { a0: -19.5, a1: -18.6, a2: -18.1, b: 0.1, head: 3.3 }, floor: 0.18 }, yard: { b: -22.05, top: 3.1 },
} as const;
const D = H594.shop.door;
export const NO_594: House = {
  osm: 'w108403348', centre: [-494.0003, 169.85455], row: RP, pieces: [
    { outline: rect(H594.a0, -0.5, H594.a1, H594.shop.b), top: H594.shop.top }, { outline: rect(H594.a0, H594.back, H594.a1, H594.front), top: H594.eave }, { outline: rect(H594.a1 - 0.3, H594.back, H594.north.a, H594.north.b), top: H594.eave - 0.05 },
    { outline: rect(H594.a0 + 0.1, H594.yard.b, H594.north.a, H594.back + 0.3), top: H594.yard.top }, walk(-19.8, 1.1, -17.9, 4.95), walk(-24.0, 1.6, -23.1, 2.5), walk(-24.0, -4.4, -23.1, -3.5), walk(-24.0, -10.4, -23.1, -9.5), walk(-24.0, -16.4, -23.1, -15.5),
  ],
  open: { at: [-19.0, 0.6], clear: D.head, outline: [[D.a0, D.b], [D.a1, D.b], [D.a2, H594.shop.b], [D.a2, H594.shop.b + 0.3], [D.a0, H594.shop.b + 0.3]] },
};
