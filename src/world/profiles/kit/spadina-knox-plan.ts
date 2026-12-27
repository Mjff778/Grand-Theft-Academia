import { rect, type House, type Piece, type Row } from './baldwin-north-plan.ts';

export const RX: Row = { deg: 106.2, origin: [-525, 50.89] };
export const KNOX = {
  nave: { a0: 3.1, a1: 26.85, front: -2.1, back: -30.4, eave: 9.85, ridge: { a: 14.95, y: 22.5, b: -29 } }, gable: { a0: 7.8, a1: 22.2 },
  wing: { a0: 0, a1: 7.8, b0: -7.65, b1: 0, eave: 11.5, ridge: 15.6 }, tower: { a0: 22.2, a1: 30.35, b0: -7.7, b1: -0.05, top: 22.35, peak: 27 },
  transept: { b0: -30.4, b1: -20.45, north: 29.15, south: 1.2, eave: 10, ridge: 15.3, b: -25.4 }, house: { a0: -1.5, a1: 31.55, b0: -51.6, b1: -30.4, eave: 11.6, deck: { a0: 7.5, a1: 22.4, b0: -42.5, b1: -34, y: 17.2 } },
  floor: 1.35, porch: { b: -1.05, edge: -0.65 },
} as const;
const K = KNOX, walk = (a0: number, b0: number, a1: number, b1: number): Piece => ({ outline: rect(a0, b0, a1, b1), top: 0.1 });
export const LAWN = { cross: [29.0, 6.6], sign: [25.9, 8.6], benches: [[20.6, 7.9], [6.4, 7.9]] } as const;
export const NO_630: House = {
  osm: 'w43807793', centre: [-555.69772, 44.11327], row: RX, pieces: [
    { outline: rect(K.tower.a0, K.tower.b0, K.tower.a1, K.tower.b1), top: K.tower.top }, { outline: rect(K.wing.a0, K.wing.b0, K.wing.a1, K.wing.b1), top: K.wing.eave }, { outline: rect(K.house.a0, K.house.b0, K.house.a1, K.house.b1), top: K.house.eave },
    { outline: rect(K.transept.south, K.transept.b0, K.transept.north, K.transept.b1), top: K.transept.eave }, { outline: rect(K.nave.a0, K.nave.back, K.nave.a1, K.nave.front), top: K.nave.eave },
    walk(LAWN.cross[0] - 0.6, LAWN.cross[1] - 0.6, LAWN.cross[0] + 0.6, LAWN.cross[1] + 0.6), walk(LAWN.sign[0] - 1.3, LAWN.sign[1] - 0.7, LAWN.sign[0] + 1.3, LAWN.sign[1] + 0.7), ...LAWN.benches.map(([a, b]) => walk(a - 0.9, b - 0.45, a + 0.9, b + 0.45)),
  ],
};
export const HALL = { a0: -21.65, a1: -6.7, b0: -42.35, b1: -10.4, top: 8.35, link: { a0: -18.15, a1: -13.7, b1: -6.42, top: 3.1 }, bridge: { a1: -1.6, b0: -37.5, b1: -33.15, top: 5.0 } } as const;
export const NO_HALL: House = { osm: 'w127478985', centre: [-546.23853, 71.43544], row: RX, pieces: [{ outline: rect(HALL.a0, HALL.b0, HALL.a1, HALL.b1), top: HALL.top }, { outline: rect(HALL.link.a0, HALL.b1, HALL.link.a1, HALL.link.b1), top: HALL.link.top }, { outline: rect(HALL.a1, HALL.bridge.b0, HALL.bridge.a1, HALL.bridge.b1), top: HALL.bridge.top }] };
export const CHAPEL = { a0: -20.9, a1: -11.3, b0: -6.35, b1: 2.6, top: 2.95, spruces: [[-14.8, 5.2, 9.5], [-18.2, 6.6, 11], [-21.2, 5.0, 10]] } as const;
export const NO_CHAPEL: House = { osm: 'w127478983', centre: [-522.29358, 66.87038], row: RX, pieces: [{ outline: rect(CHAPEL.a0, CHAPEL.b0, CHAPEL.a1, CHAPEL.b1), top: CHAPEL.top }, ...CHAPEL.spruces.map(([a, b]) => walk(a - 0.5, b - 0.5, a + 0.5, b + 0.5))] };
