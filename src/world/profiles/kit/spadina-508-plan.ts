import { rect, type AB, type House, type Row } from './baldwin-north-plan.ts';

export const ROW: Row = { deg: 106.05, origin: [-404.1, 437.1] };
export const H508 = { a0: -9.3, a1: 0, back: -14.1, side: -1.3, bay: 1.5, bays: [-8.2, -2.4], cut: 1.55, eave: 7.95, string: 4.3, soffit: 3.55, roof: { eave: 7.95, top: 10.15, front: -2.7 } } as const;
export const NO_508: House = {
  osm: 'w259967619', centre: [-409.99317, 443.53284], row: ROW, pieces: [
    { outline: [[H508.a0, H508.back], [H508.bay, H508.back], [H508.bay, -8.2], [H508.side, -8.2], [H508.side, -2.4], [0, -2.4], [0, -H508.cut], [-H508.cut, 0], [H508.a0, 0]], top: H508.eave },
  ],
};
export const M = { a0: -52.7, step: -22, a1: -14.3, back: -21.7, top: 11.15, tall: 13.55, hall: { a0: -38.5, b0: -25.5, b1: -7.6, top: 9.0 }, first: -49.3, pitch: 1.78, bay: 3.65 } as const;
export const MISSION: House = {
  osm: 'w22276643', centre: [-408.89538, 475.43888], row: ROW, pieces: [
    { outline: rect(M.step, M.back, M.a1, 0), top: M.tall }, { outline: [[M.a0, -26.2], [M.hall.a0, -26.2], [M.hall.a0, M.hall.b1], [M.step, M.hall.b1], [M.step, 0], [M.a0, 0]] as AB[], top: M.top },
    { outline: rect(-45.2, -33.4, -38.8, -26.0), top: 11.7 }, { outline: rect(M.a0, -35.4, -45.0, -26.0), top: 10.35 }, { outline: rect(M.a0, -39.7, -45.0, -35.2), top: 7.5 }, { outline: rect(M.hall.a0 - 0.2, M.hall.b0, M.step + 0.2, M.hall.b1 + 0.2), top: M.hall.top },
  ],
};
