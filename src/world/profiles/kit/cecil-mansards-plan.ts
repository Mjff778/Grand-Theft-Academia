import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';

export const CECIL_N: Row = { deg: 15.9, origin: [45, 671] };
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const low = (a0: number, b0: number, a1: number, b1: number): Piece => box(a0, b0, a1, b1, 0.1);

export interface Mansard { c: number; w: number; a0: number; a1: number; back: number }
export const DESIGN = { bay: { out: 5.1, in: 3.5, joint: 2.55, deep: 1.1 }, floor: 0.42, wall: 7.5, middle: 7.9, eave: 7.66, midEave: 8.06, flat: 11.22, crown: 12.9, crownBack: 5.8 } as const;
export const bayLine = ({ c, w, a0, a1 }: Mansard, k: 1 | -1): AB[] => { const { out, in: near, joint, deep } = DESIGN.bay; return k < 0 ? [[a0, w], [c - out, w + deep], [c - near, w + deep], [c - joint, w]] : [[c + joint, w], [c + near, w + deep], [c + out, w + deep], [a1, w]]; };
const bay = (m: Mansard, k: 1 | -1): Piece => { const q = bayLine(m, k); return { outline: [...q, [q[3]![0], m.w - 0.7], [q[0]![0], m.w - 0.7]], top: DESIGN.wall - 0.02 }; };
const front = (m: Mansard): Piece[] => [bay(m, -1), bay(m, 1), box(m.c - DESIGN.bay.joint, m.w - 0.8, m.c + DESIGN.bay.joint, m.w, DESIGN.middle), box(m.a0, m.back, m.a1, m.w, DESIGN.wall)];

export const M28: Mansard = { c: -113.6, w: -25.8, a0: -120.1, a1: -107.1, back: -35.45 };
export const WING_28 = { a0: -121.8, a1: -104.4, n0: -115.7, n1: -109.8, b: -42.65, notch: -41.9, top: 7.35, store: { a0: -115.6, a1: -112.0, b: -45.3, top: 3.65 }, steps: { a0: -116.3, a1: -110.2 } } as const;
export const NO_28: House = {
  osm: 'w681285203', centre: [-72.95335, 669.47981], row: CECIL_N,
  pieces: [
    ...front(M28), box(WING_28.a0, WING_28.b, WING_28.n0, M28.back + 0.1, WING_28.top), box(WING_28.n0, WING_28.notch, WING_28.n1, M28.back + 0.1, WING_28.top), box(WING_28.n1, WING_28.b, WING_28.a1, M28.back + 0.1, WING_28.top),
    box(WING_28.store.a0, WING_28.store.b, WING_28.store.a1, WING_28.notch + 0.1, WING_28.store.top), low(WING_28.steps.a0 + 0.05, -26, WING_28.steps.a1 - 0.05, -22.9), low(-115.0, -22.8, -112.0, -17.0), low(-119.85, -18.35, -115.55, -17.45), low(-111.45, -18.35, -106.35, -17.45), low(-107.85, -24.45, -106.15, -22.35),
  ],
};

export const M24: Mansard = { c: -73.35, w: -25.9, a0: -79.95, a1: -66.8, back: -36.2 };
export const WING_24 = { a0: -81.7, a1: -67.6, b0: -48.45, b1: -36.1, top: 4.1, bay: [[-81.7, -41.7], [-82.75, -40.6], [-82.75, -38.75], [-81.7, -37.65]] as readonly AB[], tower: { a0: -69.4, a1: -64.9, b0: -42.25, b1: -35.2, top: 7.5 }, landing: { a0: -77.6, a1: -65.6, b: -23.5 }, steps: { a0: -75.1, a1: -71.6 } } as const;
export const NO_24: House = {
  osm: 'w132598572', centre: [-36.03301, 655.49722], row: CECIL_N,
  pieces: [
    ...front(M24), box(WING_24.tower.a0, WING_24.tower.b0, WING_24.tower.a1, WING_24.tower.b1, WING_24.tower.top), { outline: [[-81.0, -41.7], ...WING_24.bay, [-81.0, -37.65]], top: WING_24.top }, box(WING_24.a0, WING_24.b0, WING_24.a1, WING_24.b1, WING_24.top),
    low(WING_24.landing.a0, -26, WING_24.landing.a1, WING_24.landing.b - 0.1), low(WING_24.steps.a0, -23.7, WING_24.steps.a1, -22.1), low(-74.9, -22.2, -71.8, -16.9), low(-71.2, -23.7, -65.7, -20.95),
  ],
};

export const M20: Mansard = { c: -55.2, w: -26.15, a0: -61.8, a1: -48.65, back: -35.8 };
export const WING_20 = { a0: -63.5, a1: -46.9, b: -42.2, top: 7.0, shed: { a0: -52.7, a1: -49.0, b: -46.0, top: 2.75 }, room: { a0: -55.45, a1: -53.4, b: -44.3, top: 2.7 }, steps: { a0: -57.4, a1: -52.4 } } as const;
export const NO_20: House = {
  osm: 'w132598570', centre: [-17.55792, 653.23781], row: CECIL_N,
  pieces: [
    ...front(M20), box(WING_20.a0, WING_20.b, WING_20.a1, M20.back + 0.1, WING_20.top), box(WING_20.shed.a0, WING_20.shed.b, WING_20.shed.a1, WING_20.b + 0.1, WING_20.shed.top), box(WING_20.room.a0, WING_20.room.b, WING_20.room.a1, WING_20.b + 0.1, WING_20.room.top),
    low(WING_20.steps.a0, -26.4, WING_20.steps.a1, -23.4), low(-57.0, -23.5, -52.8, -16.9), low(-63.0, -43.7, -56.9, -42.0),
  ],
};

export const STATION = {
  hall: { a0: -169.6, a1: -138.15, b0: -43.8, b1: -27.32, top: 13.4 }, west: { a0: -174.0, b0: -38.9, b1: -27.35, top: 10.3 }, out: { a: -176.75, b0: -43.9, b1: -38.9 }, bay: { a0: -174.2, a1: -171.0, b0: -49.6, pier: -47.9, clear: 5.5 },
  east: { a0: -142.1, a1: -127.1, b0: -56.1, b1: -27.32, top: 10.65 }, plant: { b: -49.7, top: 3.4 }, wall: { a0: -169.4, b: -59.5, top: 4.1 }, room: { b0: -59.5, top: 4.1 },
} as const;
const { hall: SH, west: SW, out: SO, bay: SB, east: SE, plant: SP, wall: SL } = STATION;
export const NO_TS: House = {
  osm: 'w122169402', centre: [-109.32359, 674.78203], row: CECIL_N,
  pieces: [
    box(SH.a0, SH.b0, SH.a1, SH.b1, SH.top), box(SW.a0, SW.b0, SH.a0, SW.b1, SW.top), box(SO.a, SO.b0, SH.a0, SO.b1, SW.top), box(SB.a0, SB.b0, SH.a0, SO.b0, SW.top), box(SH.a1, SH.b0, SE.a1, SE.b1, SE.top), box(SE.a0, SE.b0, SE.a1, SH.b0, SE.top),
    box(SH.a0, SP.b, SE.a0, SH.b0, SP.top), box(SE.a0, SL.b, SE.a1, SE.b0, SL.top), box(SL.a0, SL.b, SE.a0, SL.b + 0.35, SL.top), box(SL.a0, SL.b + 0.2, SL.a0 + 0.35, SB.b0, 3.9),
    low(-184.4, -33.7, SW.a0 + 0.1, -32.7), low(-167.3, SH.b1 - 0.1, -165.5, -26.3), low(-145.0, SH.b1 - 0.1, -143.2, -26.3), low(-128.8, -18.35, -127.9, -17.75), low(-158.75, -20.45, -157.25, -19.55), low(-137.75, -20.45, -136.25, -19.55),
  ],
  open: { at: [-172.6, -46.0], clear: SB.clear, outline: rect(-175.4, -50.8, SB.a1, SO.b0 + 0.02) },
};
