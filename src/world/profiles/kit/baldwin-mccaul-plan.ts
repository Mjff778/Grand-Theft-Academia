import { lot, massing, rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';

export { massing, rect };
export const shopMassing = (h: House, places: readonly AB[]) => ({ ...massing(h), flats: places.map((p) => lot(h).ab(...p)) });
const SOUTH: Row = { deg: 196.04, origin: [284.9261, 749.243] };
const low = (a: number, b: number): Piece => ({ outline: rect(a - 0.4, b - 0.4, a + 0.4, b + 0.4), top: 0.1 });

export const S1 = { a0: 10.1, mid: 15.95, a1: 22.1, wall: 2.5, back: -5.9, eave: 6.3, ridge: { b: -1.9, y: 9.7 }, wing: { a1: 16.4, b: -22.1, high: 6.55, low: 5.3 }, rear: { a0: 17.6, b: -11.6, top: 7.5 }, box: { a0: 9.65, a1: 16.0, b0: -0.15, b1: 3.0, cut: [1.9, 10.95], top: 3.4 } } as const;
export const SO_1: House = {
  osm: 'w109200480', centre: [272.33538, 761.281], row: SOUTH, pieces: [
    { outline: rect(S1.rear.a0, S1.rear.b, S1.a1, S1.back + 0.2), top: S1.rear.top }, { outline: rect(S1.a0, S1.back, S1.a1, S1.wall), top: S1.eave }, { outline: rect(S1.a0, S1.wing.b, S1.wing.a1, S1.back + 0.2), top: S1.wing.low },
    { outline: [[S1.box.a0, S1.box.b0], [S1.box.a1, S1.box.b0], [S1.box.a1, S1.box.b1], [S1.box.cut[1], S1.box.b1], [S1.box.a0, S1.box.cut[0]]], top: S1.box.top }, low(13.4, 5), low(19.2, 5),
  ],
};
export const S5 = { a0: 23.05, a1: 31.0, wall: 2.5, back: -21.3, top: 7.2, step: -16.5 } as const;
export const SO_5: House = { osm: 'w109200487', centre: [261.50416, 765.34942], row: SOUTH, pieces: [{ outline: rect(S5.a0, S5.back, S5.a1, S5.wall), top: S5.top }, low(25, 5), low(29.5, 5)] };
export const S7 = { a0: 33.5, a1: 39.9, wall: 0, back: -8.0, eave: 6.1, ridge: { b: -4, y: 8.8 }, bay: { a0: 33.95, p: 35.0, q: 36.75, a1: 37.35, b: 0.9, top: 3.3 }, rear: { a0: 33.9, b: -12.6, top: 6.2 }, tail: { a0: 34.7, b: -17, top: 5.9 }, porch: { a0: 37.4, a1: 40.1, b: 2.1, floor: 0.4 } } as const;
export const SO_7: House = {
  osm: 'w109200473', centre: [251.45946, 765.66603], row: SOUTH, pieces: [
    { outline: rect(S7.a0, S7.back, S7.a1, S7.wall), top: S7.eave }, { outline: rect(S7.rear.a0, S7.rear.b, S7.a1, S7.back + 0.2), top: S7.rear.top }, { outline: rect(S7.tail.a0, S7.tail.b, S7.a1, S7.rear.b + 0.2), top: S7.tail.top },
    { outline: [[S7.bay.a0, -0.2], [S7.bay.a1, -0.2], [S7.bay.a1, 0], [S7.bay.q, S7.bay.b], [S7.bay.p, S7.bay.b], [S7.bay.a0, 0]], top: S7.bay.top }, { outline: rect(S7.porch.a0, -0.2, S7.porch.a1, S7.porch.b), top: S7.porch.floor }, low(35.0, 4.6), low(38.95, 4.6),
  ],
};
export const TERRACE = { back: -9.3, eave: 6.2, ridge: { b: -4.5, y: 9.8 } } as const;
export const S11 = { a0: 40.55, party: 45.4, a1: 49.8, wall: 0.6, front: 3.0, top: 7.2, rear: { b: -17.6, top: 7.0 }, porch: { b: 1.9, floor: 0.9 }, gable: { a: 48.35, half: 1.5, y: 9.75, foot: 6.45 } } as const;
export const SO_11: House = {
  osm: 'w109200489', centre: [244.96111, 767.49907], row: SOUTH, pieces: [
    { outline: rect(S11.a0, -0.6, S11.party, S11.front), top: S11.top }, { outline: rect(S11.a0, S11.rear.b, S11.a1, TERRACE.back + 0.2), top: S11.rear.top }, { outline: rect(S11.a0, TERRACE.back, S11.a1, S11.wall), top: TERRACE.eave },
    { outline: rect(S11.party, 0.4, S11.a1, S11.porch.b), top: S11.porch.floor },
  ],
};
export const S17 = { a0: 49.8, party: 54.1, a1: 59.0, wall: -0.3, bay: { a0: 50.1, a1: 52.35, b: 0.6 }, front: 3.0, top: 7.2, rear: { a0: 50.2, b: -17.2, top: 6.5 }, gable: { a: 51.25, half: 1.2, y: 9.3, foot: 6.45 }, second: { a: 57.3, half: 1.2, y: 9.3, foot: 6.45 } } as const;
export const SO_17: House = {
  osm: 'w109200479', centre: [235.58505, 770.2817], row: SOUTH, pieces: [
    { outline: rect(S17.party, -0.5, S17.a1, S17.front), top: S17.top }, { outline: rect(S17.rear.a0, S17.rear.b, S17.a1, TERRACE.back + 0.2), top: S17.rear.top }, { outline: rect(S17.a0, TERRACE.back, S17.a1, S17.wall), top: TERRACE.eave }, { outline: rect(S17.bay.a0, S17.wall - 0.2, S17.bay.a1, S17.bay.b), top: TERRACE.eave },
  ],
};
export const S21 = { a0: 59.0, party: 63.35, a1: 67.7, wall: 0, shop: 3.0, back: -8.4, eave: 6.3, top: [3.9, 3.5], ridge: { b: -3, y: 9.05 }, gables: [{ a: 61.4, half: 1.55, y: 9.25, foot: 6.6 }, { a: 65.7, half: 1.65, y: 9.25, foot: 6.6 }], wing: { a0: 60.8, a1: 65.6, b: -13.8, eave: 5.8, ridge: 7.6 }, low: { a0: 59.9, a1: 66.7, b: -17, top: 4.0 }, shed: { a0: 60.0, a1: 63.1, b: -24.3, top: 2.6 } } as const;
export const SO_21: House = {
  osm: 'w109200488', centre: [226.76584, 774.40111], row: SOUTH, pieces: [
    { outline: rect(S21.a0, S21.back, S21.a1, S21.wall), top: S21.eave }, { outline: rect(S21.wing.a0, S21.wing.b, S21.wing.a1, S21.back + 0.2), top: S21.wing.eave }, { outline: rect(S21.low.a0, S21.low.b, S21.low.a1, S21.wing.b + 0.2), top: S21.low.top }, { outline: rect(S21.a0, S21.wall - 0.2, S21.party, S21.shop), top: S21.top[0] }, { outline: rect(S21.party, S21.wall - 0.2, S21.a1, S21.shop), top: S21.top[1] },
    { outline: rect(S21.shed.a0, S21.shed.b, S21.shed.a1, S21.low.b + 0.2), top: S21.shed.top }, low(61.2, 5), low(65.4, 5),
  ],
};
export const S23 = { a0: 67.75, a1: 76.0, wall: 2.6, back: -21.3, top: 7.2, head: { a0: 71.2, a1: 74.2, b0: -15.8, b1: -9.0, top: 8.3 } } as const;
export const SO_23: House = { osm: 'w109200491', centre: [218.25295, 777.38092], row: SOUTH, pieces: [{ outline: rect(S23.a0, S23.back, S23.a1, S23.wall), top: S23.top }, low(72.3, 5)] };
export const S25 = { a0: 76.55, a1: 83.95, wall: 3.1, back: -7.4, top: 7.4, ridge: { b: -3, y: 9.05 }, parapet: 8.6, rear: { a1: 81.2, b: -13, top: 6.2 }, yard: { a1: 83.3, b: -35.5, top: 3.9 } } as const;
export const SO_25: House = { osm: 'w109200490', centre: [207.98725, 784.12278], row: SOUTH, pieces: [{ outline: rect(S25.a0, S25.back, S25.a1, S25.wall), top: S25.top }, { outline: rect(S25.a0, S25.rear.b, S25.rear.a1, S25.back + 0.2), top: S25.rear.top }, { outline: rect(S25.a0, S25.yard.b, S25.yard.a1, S25.back + 0.2), top: S25.yard.top }] };
export const S27 = { a0: 83.95, party: 88.45, a1: 93.35, wall: 3.1, back: -7.4, top: 7.3, ridge: { b: -3, y: 9.0 }, parapet: 8.0, rear: { a0: 84.8, b: -12.6, top: 6.6 }, yard: { b: -35.5, top: 3.3 } } as const;
export const SO_27: House = { osm: 'w109200472', centre: [202.25901, 790.04404], row: SOUTH, pieces: [{ outline: rect(S27.a0, S27.back, S27.a1, S27.wall), top: S27.top }, { outline: rect(S27.rear.a0, S27.rear.b, S27.a1, S27.back + 0.2), top: S27.rear.top }, { outline: rect(S27.a0, S27.yard.b, S27.a1, S27.back + 0.2), top: S27.yard.top }, low(86, 5.2), low(91.2, 5.2)] };
export const S31 = { a0: 93.35, a1: 99.45, wall: 3.2, back: -9.0, top: 7.3, parapet: 7.85, rear: { a0: 94.6, b: -18.6, top: 6.3 } } as const;
export const SO_31: House = { osm: 'w109200483', centre: [193.77512, 781.23766], row: SOUTH, pieces: [{ outline: rect(S31.a0, S31.back, S31.a1, S31.wall), top: S31.top }, { outline: rect(S31.rear.a0, S31.rear.b, S31.a1 - 0.2, S31.back + 0.2), top: S31.rear.top }, low(96.4, 5.2)] };
export const S33 = { a0: 100.1, a1: 105.3, wall: 1.5, back: -14.4, top: 7.2, rear: { a1: 103.6, b: -18, top: 4.1 } } as const;
export const SO_33: House = { osm: 'w109200481', centre: [188.63889, 783.35243], row: SOUTH, pieces: [{ outline: rect(S33.a0, S33.back, S33.a1, S33.wall), top: S33.top }, { outline: rect(S33.a0, S33.rear.b, S33.rear.a1, S33.back + 0.2), top: S33.rear.top }, low(102.4, 4.6)] };
export const SHED = { a0: 54.3, a1: 58.8, b0: -33.0, b1: -18.0, eave: 3.3, ridge: 3.95 } as const;
export const LANE_SHED: House = { osm: 'w804457386', centre: [237.1717, 788.8473], row: SOUTH, pieces: [{ outline: rect(SHED.a0, SHED.b0, SHED.a1, SHED.b1), top: SHED.eave }] };
export const WORKS = { a0: 31.0, step: 40.6, a1: 44.8, b0: -35.9, mid: -28.1, b1: -22.3, top: 4.6 } as const;
export const WORKSHOP: House = { osm: 'w109200474', centre: [257.48115, 787.97542], row: SOUTH, pieces: [{ outline: [[WORKS.a0, WORKS.b0], [WORKS.a1, WORKS.b0], [WORKS.a1, WORKS.mid], [WORKS.step, WORKS.mid], [WORKS.step, WORKS.b1], [WORKS.a0, WORKS.b1]], top: WORKS.top }] };
