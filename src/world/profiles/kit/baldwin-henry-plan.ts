import { massing, rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';

export { massing, rect };
const SOUTH: Row = { deg: 196.04, origin: [284.9261, 749.243] };
const low = (a: number, b: number): Piece => ({ outline: rect(a - 0.4, b - 0.4, a + 0.4, b + 0.4), top: 0.1 });

export const N28 = { a0: 384.6, a1: 391.25, front: 4.8, mid: -8.6, back: -22.1, top: 10.7, wing: 6.9 } as const;
export const NO_28: House = { osm: 'w122168596', centre: [185.88427, 738.50249], pieces: [{ outline: rect(N28.a0, N28.mid, N28.a1, N28.front), top: N28.top }, { outline: rect(N28.a0 - 0.2, N28.back, N28.a1 - 0.2, N28.mid + 0.2), top: N28.wing }, low(388.8, 7.9)] };
export const N26 = { a0: 391.25, a1: 397.4, front: 4.7, mid: -8.6, back: -12, top: 10.2, wing: 7.4 } as const;
export const NO_26: House = { osm: 'w122168585', centre: [193.78308, 742.4364], pieces: [{ outline: rect(N26.a0, N26.mid, N26.a1, N26.front), top: N26.top }, { outline: rect(N26.a0 + 0.5, N26.back, N26.a1, N26.mid + 0.2), top: N26.wing }] };
export const N24 = { a0: 397.4, a1: 404.0, shop: 5.2, wall: 2.0, back: -5.2, top: 4.0, eave: 7.0, ridge: { b: -1.6, y: 10 }, wing: { a1: 401.1, b: -16.5, eave: 6.6, ridge: 8.0 } } as const;
export const NO_24: House = { osm: 'w122168612', centre: [198.7827, 738.70006], pieces: [{ outline: rect(N24.a0, N24.wall - 0.2, N24.a1, N24.shop), top: N24.top }, { outline: rect(N24.a0, N24.back, N24.a1, N24.wall), top: N24.eave }, { outline: rect(N24.a0, N24.wing.b, N24.wing.a1, N24.back + 0.2), top: N24.wing.eave }] };
export const N20 = { a0: 404.2, a1: 413.8, front: 4.6, mid: 0.6, back: -9.5, top: 4.2, eave: 4.7, peak: 6.9, rear: { a0: 408.2, b: -21.5, top: 7.3 }, shed: { b: -17, top: 3.5 } } as const;
export const NO_20: House = {
  osm: 'w122168593', centre: [207.01697, 735.01421], pieces: [
    { outline: rect(N20.a0, N20.mid, N20.a1, N20.front), top: N20.top }, { outline: rect(N20.a0, N20.back, N20.a1 - 0.2, N20.mid + 0.2), top: N20.eave }, { outline: rect(N20.rear.a0, N20.rear.b, N20.a1 - 0.3, N20.back + 0.2), top: N20.rear.top }, { outline: rect(N20.a0, N20.shed.b, N20.rear.a0 + 0.2, N20.back + 0.2), top: N20.shed.top },
    low(407, 8.4), low(411.9, 8.4),
  ],
};
export const N16 = { a0: 419.55, a1: 425.15, shop: 4.9, wall: 2.4, mid: -2.8, back: -17, top: 3.4, eave: 5.7, ridge: { b: -0.4, y: 7.7 }, rear: 6.2 } as const;
export const NO_16: House = { osm: 'w122168577', centre: [218.90203, 728.73703], pieces: [{ outline: rect(N16.a0, N16.wall - 0.2, N16.a1, N16.shop), top: N16.top }, { outline: rect(N16.a0, N16.mid, N16.a1, N16.wall), top: N16.eave }, { outline: rect(N16.a0 - 0.2, N16.back, N16.a1 - 0.3, N16.mid + 0.2), top: N16.rear }] };
export const HENRY = {
  block: { a0: 328.5, a1: 347.9, wall: -0.9, back: -14.5, top: 12.6 }, shop: { a1: 340.9, b: 0.35, top: 4.5 }, gate: { a0: 341.3, b: -7, y: 4.3 }, house: { a0: 349.6, a1: 361.4, wall: 2.7, back: -11.9, eave: 7.55 }, link: { a1: 360.6, top: 8.6 },
  wing: { a0: 348, set: 359.2, wall: 360.3, face: 361.5, b0: -98, b1: -15, top: 13.2, low: 11 }, arm: { a0: 327.5, a1: 361, b0: -112, top: 13 },
} as const;
const h = HENRY;
export const NO_30: House = {
  osm: 'w62057656', centre: [137.03914, 705.23208], pieces: [
    { outline: rect(h.block.a0, h.block.back, h.gate.a0, h.block.wall), top: h.block.top }, { outline: rect(h.gate.a0 - 0.2, h.block.back, h.block.a1, h.gate.b), top: h.block.top }, { outline: rect(h.block.a0, h.block.wall - 0.2, h.gate.a0, h.shop.b), top: h.shop.top },
    { outline: rect(h.house.a0, h.house.back, h.house.a1, h.house.wall), top: h.house.eave }, { outline: rect(h.block.a1 - 0.2, h.wing.b1 - 0.2, h.link.a1, h.house.back + 0.2), top: h.link.top },
    { outline: rect(h.wing.a0, h.wing.b0 - 0.2, h.wing.set, h.wing.b1), top: h.wing.top }, { outline: rect(h.wing.set - 0.2, h.wing.b0 - 0.2, h.wing.wall, h.wing.b1), top: h.wing.low }, { outline: rect(h.arm.a0, h.arm.b0, h.arm.a1, h.wing.b0), top: h.arm.top },
    low(331.4, 7.9), low(338.5, 7.9), low(352, 8.4), low(360, 8.4), low(363, 5.9), low(336.2, 6.4), low(344.5, 1.6), low(345.5, -2.2), low(347.1, 8.6),
    ...[-24.5, -36.4, -48.2, -55.75, -60.65, -68.2, -80, -91.9].map((b) => low(363.6, b)),
  ],
};
export const DUO = { party: 317.7, end: 5.3, wall: 0.6, back: -14.2, mid: -5.9, eave: 7.6, ridge: { b: -2.9, y: 11.3 }, loft: { d: 4.9, b: -12, top: 9.75 }, rear: 8.7, porch: { b: 3.3, end: 4.7, floor: 1.2, low: 3.75, high: 4.35 } } as const;
const duo = (k: 1 | -1): Piece[] => {
  const D = DUO, r = (d0: number, b0: number, d1: number, b1: number): AB[] => (k > 0 ? rect(D.party + d0, b0, D.party + d1, b1) : rect(D.party - d1, b0, D.party - d0, b1));
  return [{ outline: r(0, D.mid, D.end, D.wall), top: D.eave }, { outline: r(0, D.loft.b, D.loft.d, D.mid + 0.2), top: D.loft.top }, { outline: r(0, D.back, D.end, D.loft.b + 0.2), top: D.rear }, { outline: r(3.6, 5.6, 4.6, 6.6), top: 0.1 }, { outline: r(1.0, 6.4, 1.9, 7.4), top: 0.1 }];
};
export const NO_42: House = { osm: 'w122169412', centre: [116.91709, 761.47414], pieces: duo(-1) };
export const NO_40: House = { osm: 'w1513656730', centre: [121.95, 760.1], pieces: duo(1) };
export const TOWN = {
  a0: 450.8, a1: 466.7, front: 4.6, back: -6.9, eave: 8.0, deck: 11.2, recess: 4.0, fronts: [[450.8, 454.6], [456.3, 459.7], [461.2, 466.7]], peaks: [452.7, 457.95, 463.65],
  row: { a0: 452.6, a1: 466.2, b0: -29.5, unit: 3.7333, first: -7.1, eave: 8.0, deck: 11.2 },
} as const;
export const CORNER: House = {
  osm: 'w62057655', centre: [253.38319, 715.33428], pieces: [
    ...TOWN.fronts.map(([p, q]): Piece => ({ outline: rect(p, TOWN.recess - 0.2, q, TOWN.front), top: TOWN.eave - 0.25 })), { outline: rect(TOWN.a0, TOWN.back, TOWN.a1, TOWN.recess), top: TOWN.eave }, { outline: rect(TOWN.row.a0, TOWN.row.b0, TOWN.row.a1, TOWN.back + 0.2), top: TOWN.row.eave }, low(452, 8), low(457, 8), low(462, 8), low(467, 8),
  ],
};

export const S35 = { a0: 105.35, a1: 110.2, wall: 1.0, back: -9.0, eave: 6.7, ridge: { b: -4, y: 10.1 }, wing: { a1: 108.2, b: -14.4, top: 5.9 }, patio: 3.85 } as const;
export const SO_35: House = { osm: 'w109200485', centre: [183.36132, 784.63133], row: SOUTH, pieces: [{ outline: rect(S35.a0, S35.back, S35.a1, S35.wall), top: S35.eave }, { outline: rect(S35.a0, S35.wing.b, S35.wing.a1, S35.back + 0.2), top: S35.wing.top }] };
export const S37 = { a0: 110.2, a1: 115.2, wall: 1.0, shop: 3.1, back: -9.2, eave: 7.0, top: 4.6, ridge: { b: -4, y: 10.0 }, gable: { a: 111.8, half: 1.6, y: 9.65, foot: 7.1 }, wing: { a0: 111.6, a1: 114.9, b: -18.6, top: 6.3 } } as const;
export const SO_37: House = { osm: 'w109200475', centre: [178.60833, 787.9892], row: SOUTH, pieces: [{ outline: rect(S37.a0, S37.wall - 0.2, S37.a1, S37.shop), top: S37.top }, { outline: rect(S37.a0, S37.back, S37.a1, S37.wall), top: S37.eave - 0.1 }, { outline: rect(S37.wing.a0, S37.wing.b, S37.wing.a1, S37.back + 0.2), top: S37.wing.top }] };
export const S39 = { a0: 115.2, a1: 120.0, wall: 3.4, back: -12.4, top: 9.0, rear: { a1: 118.6, b: -18 }, head: { b0: -16.8, b1: -14.6, top: 10.4 } } as const;
export const SO_39: House = { osm: 'w109200471', centre: [173.83801, 787.75688], row: SOUTH, pieces: [{ outline: rect(S39.a0, S39.back, S39.a1, S39.wall), top: S39.top }, { outline: rect(S39.a0, S39.head.b0, S39.rear.a1, S39.head.b1), top: S39.head.top }, { outline: rect(S39.a0, S39.rear.b, S39.rear.a1, S39.back + 0.2), top: S39.top - 0.2 }] };
export const S41 = { units: [120.1, 126.0, 130.4, 135.35], wall: -0.4, back: -26.8, top: 7.1, floor: 1.75, landing: 1.5, shelf: 1.3, balcony: 4.25, edge: 2.1 } as const;
const unit = (i: 0 | 1 | 2): Piece[] => [{ outline: rect(S41.units[i], S41.back, S41.units[i + 1]!, S41.wall), top: S41.top }, { outline: rect(S41.units[i], S41.wall - 0.2, S41.units[i + 1]!, S41.shelf), top: S41.floor - 0.2 }];
export const SO_41: House = { osm: 'w109200486', centre: [170.5835, 795.46052], row: SOUTH, pieces: unit(0) };
export const SO_43: House = { osm: 'w109200470', centre: [165.63926, 797.64634], row: SOUTH, pieces: unit(1) };
export const SO_45: House = { osm: 'w109200478', centre: [161.17682, 798.95623], row: SOUTH, pieces: unit(2) };
export const S47 = { a0: 135.55, a1: 140.45, wall: 3.3, back: -9.7, top: 7.5, rear: { mid: -13.6, b: -26.5, low: 6.2, top: 7.6 } } as const;
export const SO_47: House = { osm: 'w109200477', centre: [153.25, 790.35], row: SOUTH, pieces: [{ outline: rect(S47.a0, S47.back, S47.a1, S47.wall), top: S47.top }, { outline: rect(S47.a0, S47.rear.mid, S47.a1 - 0.2, S47.back + 0.2), top: S47.rear.low }, { outline: rect(S47.a0, S47.rear.b, S47.a1 - 0.2, S47.rear.mid + 0.2), top: S47.rear.top }] };
export const S49 = { a0: 140.5, party: 145.5, a1: 150.65, wall: 3.2, back: -19.4, top: 10.7, step: { b: -22, top: 7.2 } } as const;
const half = (a0: number, a1: number): Piece[] => [{ outline: rect(a0, S49.back, a1, S49.wall), top: S49.top }, { outline: rect(a0, S49.step.b, a1, S49.back + 0.2), top: S49.step.top }];
export const SO_49: House = { osm: 'w109200484', centre: [150.18709, 797.78864], row: SOUTH, pieces: half(S49.a0, S49.party) };
export const SO_51: House = { osm: 'w109200482', centre: [145.38277, 798.88529], row: SOUTH, pieces: half(S49.party, S49.a1) };
export const HALL = {
  a0: 163.7, a1: 189.0, front: -1.1, back: -15.0, top: 10.1, joints: [168.6, 173.4, 178.2, 183.1, 187.9], ridge: { b: -8.05, y: 12.4 }, stone: { a: 190.1, b0: -13.7, b1: -2.7, top: 8.9, over: 191.3 },
  link: { a0: 171.0, b: -18.2, top: 9.9 }, school: { a0: 173.1, a1: 187.0, b: -33.0, top: 8.7 }, porch: { a0: 186.0, a1: 188.1, b0: -33.0, b1: -29.2, top: 9.7 }, tower: { a0: 170.7, a1: 173.9, b0: -21.5, b1: -18.1, top: 11.2, cap: 13.9 },
  entry: { a1: 166.9, b: 2.4, floor: 3.5, mid: 2.1 },
} as const;
export const CHURCH: House = {
  osm: 'w62057770', centre: [118.40764, 812.54122], row: SOUTH, pieces: [
    { outline: rect(HALL.a0, HALL.back, HALL.a1, HALL.front), top: HALL.top }, { outline: rect(HALL.a1 - 0.2, HALL.stone.b0, HALL.stone.a, HALL.stone.b1), top: HALL.stone.top }, { outline: rect(HALL.tower.a0, HALL.tower.b0, HALL.tower.a1, HALL.tower.b1), top: HALL.tower.top },
    { outline: rect(HALL.link.a0, HALL.link.b, 183.5, HALL.back + 0.2), top: HALL.link.top }, { outline: rect(HALL.porch.a0, HALL.porch.b0, HALL.porch.a1, HALL.porch.b1), top: HALL.porch.top }, { outline: rect(HALL.school.a0, HALL.school.b, HALL.school.a1, HALL.back + 0.2), top: HALL.school.top },
    low(166.2, 1.6), low(192.4, 0.2), low(192.4, -26), ...[172, 177, 182, 187, 192].map((a) => low(a, 4.4)), ...[-6, -12, -18, -24].map((b) => low(192.6, b)),
  ],
};
