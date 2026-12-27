import { flip } from './baldwin-north-east-plan.ts';
import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';

const low = 0.1;
const turn = (q: readonly AB[]): AB[] => [...q].reverse();
const both = (party: number, list: readonly (readonly [outline: readonly AB[], top: number])[]): Piece[] => ([-1, 1] as const).flatMap((k) => list.map(([q, top]) => ({ outline: flip(party, k, q), top })));
export interface Cut { eaves: readonly [a0: number, b0: number, a1: number, b1: number]; y0: number; deck: readonly [a0: number, b0: number, a1: number, b1: number]; y1: number }

const R568: Row = { deg: 104.2, origin: [-449.4, 282.1] };
export const H568 = {
  south: -5.9, party: 2.92, corner: [[-5.9, -1.65], [-4.25, 0]], back: -12.7, wing: { a: -6.9, b0: -11.7, b1: -7.0, peak: 11.0, half: 2.7 }, entry: { b0: -7.0, b1: -4.55, top: 4.45, floor: 1.15 }, eave: 8.15, string: 4.28, base: 0.92,
  roof: { eaves: [-6.35, -13.0, 2.95, 0.42], y0: 8.2, deck: [-1.9, -9.0, 2.95, -5.2], y1: 11.6 } as Cut,
} as const;
export const NO_568: House = {
  osm: 'w108403334', centre: [-455.25282, 284.86013], row: R568, pieces: [
    { outline: [[H568.south, H568.back], [H568.party, H568.back], [H568.party, 0], [-4.25, 0], [H568.south, -1.65]], top: H568.eave }, { outline: rect(H568.wing.a, H568.wing.b0, -5.6, H568.wing.b1), top: H568.eave - 0.05 },
    { outline: rect(-10.9, -6.6, -9.4, -5.0), top: low },
  ],
};

export const RA: Row = { deg: 53.75, origin: [-470.6, 295.8] };
export const H564 = { a0: -7.9, a1: 7.2, b1: 1.0, set: -1.0, back: -22.9, well: { a0: 1.6, a1: 2.9, b: -7.6 }, eave: 7.3, top: 9.75, floor: 1.2, porch: { a0: -5.95, a1: 4.85, b: 3.2, top: 4.0 } } as const;
export const BAYS_564: readonly (readonly AB[])[] = [[[-7.72, 1.0], [-7.05, 1.6], [-5.9, 1.6], [-5.25, 1.0]], [[4.55, 1.0], [5.2, 1.6], [6.35, 1.6], [7.02, 1.0]]];
export const NO_564: House = {
  osm: 'w108403320', centre: [-478.189, 290.08445], row: RA, pieces: [
    { outline: turn([[H564.a0, H564.set], [H564.a1, H564.set], [H564.a1, H564.back], [H564.well.a1, H564.back], [H564.well.a1, H564.well.b], [H564.well.a0, H564.well.b], [H564.well.a0, H564.back], [-7.2, H564.back], [-7.2, -7.0], [H564.a0, -7.0]]), top: H564.top },
    { outline: rect(H564.a0, H564.set - 0.3, H564.a1, H564.b1), top: H564.eave }, ...BAYS_564.map((q): Piece => ({ outline: turn([[q[0]![0], 0.2], ...q, [q[3]![0], 0.2]]), top: H564.eave - 0.1 })),
    { outline: rect(-5.9, 5.75, 5.6, 7.3), top: low }, { outline: rect(-6.2, H564.back - 2.6, 1.0, H564.back + 0.2), top: 0.3 }, { outline: rect(3.6, H564.back - 2.6, 6.6, H564.back + 0.2), top: 0.3 },
  ],
};
export const H560 = {
  a0: -15.85, a1: -8.75, wall: 1.7, back: -6.9, eave: 7.3, roof: { front: [2.05, 7.35], back: [-7.1, 7.35], ridge: [-2.5, 10.35] }, gable: { a: -13.05, half: 2.25, y: 11.2, foot: 7.55 }, over: 2.5,
  wing: { a0: -15.4, a1: -9.0, b: -21.3, eave: 8.75, ridge: 10.45 }, tail: { b: -25.3, top: 6.4 }, floor: 0.42, porch: { b: 4.0, a0: -15.75, a1: -8.6, top: 3.85 },
} as const;
export const BAY_560: readonly AB[] = [[-15.0, 1.7], [-14.0, 2.5], [-12.05, 2.5], [-11.1, 1.7]];
export const NO_560: House = {
  osm: 'w108403325', centre: [-485.49965, 299.36197], row: RA, pieces: [
    { outline: rect(H560.wing.a0, H560.wing.b, H560.wing.a1, H560.back + 0.3), top: H560.wing.eave }, { outline: rect(H560.a0, H560.back, H560.a1, H560.wall), top: H560.eave - 0.05 }, { outline: turn([[-15.0, 0.9], ...BAY_560, [-11.1, 0.9]]), top: 7.2 },
    { outline: rect(H560.wing.a0, H560.tail.b, H560.wing.a1, H560.wing.b + 0.3), top: H560.tail.top }, { outline: rect(-11.4, 5.6, -10.1, 7.0), top: low },
  ],
};

export const RB: Row = { deg: 55.2, origin: [-481.7, 316] };
export const T556 = {
  party: 0.1, end: 5.35, bay: { d0: 1.75, d1: 4.95, b: 0 }, wall: -0.5, back: -14.3, eave: 8.15, roof: { front: [-0.15, 8.2], back: [-14.5, 11.3], ridge: [-8.2, 12.6] }, gable: { d: 3.2, half: 1.72, y: 12.45, foot: 8.2 },
  side: { d: 6.35, b0: -14.0, b1: -9.0, eave: 8.6, ridge: 11.0 }, flat: { b: -19.2, d: 5.0, top: 11.2 }, tail: { b: -27.9, a0: -6.4, a1: 3.2, top: 8.0 }, floor: 1.05, porch: { b: 1.75, d: 2.55, top: 4.6 },
} as const;
export const NO_556: House = {
  osm: 'w108403326', centre: [-488.3193, 311.48278], row: RB, pieces: [
    { outline: rect(T556.party - 5.35, -14.3, T556.party + 5.35, -9.5), top: 11.1 }, { outline: rect(-5.8, T556.flat.b, 3.3, -14.0), top: T556.flat.top },
    ...both(T556.party, [[rect(T556.bay.d0, -1.2, T556.bay.d1, T556.bay.b), T556.eave], [rect(4.9, T556.side.b0, T556.side.d, T556.side.b1), T556.side.eave]]),
    { outline: rect(T556.party - T556.end, -9.7, T556.party + T556.end, T556.wall), top: T556.eave - 0.05 }, { outline: rect(T556.tail.a0, T556.tail.b, T556.tail.a1, T556.flat.b + 0.3), top: T556.tail.top },
    { outline: rect(-0.9, 5.0, 1.1, 6.9), top: low }, { outline: rect(-4.6, 6.0, -3.4, 6.9), top: low }, { outline: rect(3.4, 6.0, 4.6, 6.9), top: low },
  ],
};

export const RC: Row = { deg: 64.5, origin: [-486, 328.9] };
export const T552 = {
  party: 0.15, a0: -6.0, a1: 6.2, left: 0, right: -0.6, back: -14.4, eave: 8.75, roof: { eaves: [-6.35, -14.7, 6.5, -0.25], y0: 8.75, deck: [-2.6, -12.4, 3.2, -4.6], y1: 12.25 } as Cut,
  gable: { a: -2.95, half: 3.62, y: 12.7, foot: 9.05, b: 0.85 }, turret: { a0: 1.45, a1: 4.8, b0: -4.0, b1: -0.45, y0: 7.9, y1: 10.55 }, side: { a: 7.0, b0: -15.0, b1: -11.6, eave: 8.75, ridge: 11.5 }, wing: { a0: -5.7, a1: 4.8, b: -21.8, top: 9.3 }, floor: 0.96,
} as const;
export const BAY_552: readonly AB[] = [[-4.25, 0], [-3.42, 1.0], [-0.5, 1.0], [0.08, 0]];
export const PORCH_552 = { a0: -5.5, a1: -4.4, b: -1.25 }, PORCH_554 = { a0: 3.65, a1: 5.4, b: -1.9 };
const notch = (a0: number, a1: number, b: number, P: typeof PORCH_552): AB[] => [[a0, T552.back], [a1, T552.back], [a1, b], [P.a1, b], [P.a1, P.b], [P.a0, P.b], [P.a0, b], [a0, b]];
export const NO_552: House = {
  osm: 'w108403322', centre: [-496.02932, 324.15291], row: RC, pieces: [
    { outline: turn([[-4.25, -0.8], ...BAY_552, [0.08, -0.8]]), top: 7.95 }, { outline: notch(T552.a0, T552.party, T552.left, PORCH_552), top: T552.eave - 0.05 }, { outline: notch(T552.party, T552.a1, T552.right, PORCH_554), top: T552.eave - 0.05 },
    { outline: rect(T552.a1 - 0.3, T552.side.b0, T552.side.a, T552.side.b1), top: T552.side.eave - 0.05 }, { outline: rect(-6.75, T552.side.b0, T552.a0 + 0.3, T552.side.b1), top: T552.side.eave - 0.05 },
    { outline: rect(T552.wing.a0, T552.wing.b, T552.wing.a1, T552.back + 0.3), top: T552.wing.top }, { outline: rect(3.9, 4.0, 5.6, 5.4), top: low }, { outline: rect(-3.3, 4.9, -1.9, 5.8), top: low },
  ],
};

export const PAIR = {
  party: -1.2, end: 5.68, flat: { d0: 1.82, d1: 5.68, b: -1.3 }, wall: -2.0, side: -1.3, back: -15.0, eave: 8.1, cut: { eaves: [-5.95, -15.2, 5.85, -1.65], y0: 8.25, deck: [-3.6, -12.5, 3.9, -5.0], y1: 11.75 },
  gable: { left: 3.85, right: 3.75, half: 2.55, y: 11.95, foot: 9.2, base: 8.1 }, sides: { d: 6.4, b0: -15.0, b1: -11.0, eave: 8.3, ridge: 11.2 }, rear: { b: -19.0, d0: -5.3, d1: 5.4, top: 8.9 }, low: { b: -22.2, d0: -4.8, d1: 3.3, top: 4.6 },
  floor: 1.05, porch: { b: 0.6, d: 3.62, beam: 4.15, eave: 4.72, peak: 6.0 }, dormer: { d: 1.65, b: -3.55, y0: 9.55, y1: 10.95 },
} as const;
export const BAY_PAIR: readonly AB[] = [[2.2, -1.3], [2.9, -0.6], [4.62, -0.6], [5.4, -1.3]];
const P = PAIR, pair = (osm: string, centre: House['centre'], row: Row): House => ({
  osm, centre, row, pieces: [
    { outline: flip(P.party, -1, rect(P.flat.d0, -3.4, P.flat.d1, P.flat.b)), top: P.eave }, { outline: flip(P.party, 1, [[2.2, -3.4], [P.end, -3.4], [P.end, P.side], [5.4, P.side], [4.62, -0.6], [2.9, -0.6], [2.2, -1.3]]), top: P.eave },
    { outline: rect(P.party - P.end, P.back, P.party + P.end, P.wall), top: P.eave - 0.05 }, ...both(P.party, [[rect(P.end - 0.3, P.sides.b0, P.sides.d, P.sides.b1), P.sides.eave - 0.05]]),
    { outline: rect(P.party + P.rear.d0, P.rear.b, P.party + P.rear.d1, P.back + 0.3), top: P.rear.top }, { outline: rect(P.party + P.low.d0, P.low.b, P.party + P.low.d1, P.rear.b + 0.3), top: P.low.top }, { outline: rect(P.party - 0.85, 3.3, P.party + 0.75, 4.9), top: low },
  ],
});
export const NO_548 = pair('w108403344', [-495.35538, 338.70005], { deg: 73.7, origin: [-485.7, 341] });
export const NO_544 = pair('w108403323', [-498.81445, 352.2153], { deg: 84, origin: [-488.3, 353] });

export const RF: Row = { deg: 106, origin: [-487.3, 365.8] };
export const H540 = { a0: -7.0, a1: 5.9, b: -0.4, back: -16.1, step: { a: 7.85, b: -10.2 }, top: 7.25, gable: { a: -0.45, half: 3.35, y: 8.95, foot: 7.15 }, floor: 1.15, terrace: { a0: -3.1, a1: 3.05, b: 1.0 } } as const;
export const NO_540: House = {
  osm: 'w108403331', centre: [-495.47175, 367.15558], row: RF, pieces: [
    { outline: [[H540.a0, H540.back], [H540.step.a, H540.back], [H540.step.a, H540.step.b], [H540.a1, H540.step.b], [H540.a1, H540.b], [H540.a0, H540.b]], top: H540.top },
  ],
};
