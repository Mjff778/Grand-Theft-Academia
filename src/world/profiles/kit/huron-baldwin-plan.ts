import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';

export const HURON: Row = { deg: 285.5, origin: [-108.9, 775.9] };
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const low = (a0: number, b0: number, a1: number, b1: number): Piece => box(a0, b0, a1, b1, 0.1);
const bed = (a: number, b: number): Piece => low(a - 0.45, b - 0.42, a + 0.45, b + 0.42);

export const TERRACE = { party: [0, 5.65, 11.33, 16.75], wall: -2.85, slope: { front: [-2.4, 7.05], back: [-13.0, 8.0], ridge: [-8.0, 11.3] }, back: -17.6, deck: 7.55, porch: { b: 0.1, floor: 0.85, beam: 3.55, eave: 4.08, high: 4.8 } } as const;
export interface Terraced { osm: string; centre: House['centre']; a0: number; a1: number; steps: readonly [number, number]; rear: readonly Piece[]; yard: readonly Piece[] }
export const terraced = (t: Terraced): House => ({
  osm: t.osm, centre: t.centre, row: HURON,
  pieces: [box(t.a0, -12.9, t.a1, TERRACE.wall, 7.0), box(t.a0, TERRACE.back, t.a1, -12.7, TERRACE.deck - 0.05), ...t.rear, low(t.a0 + 0.1, TERRACE.wall - 0.1, t.a1 - 0.1, TERRACE.porch.b - 0.1), low(t.steps[0] + 0.05, -0.2, t.steps[1] - 0.05, 1.4), ...t.yard],
});
export const T121: Terraced = { osm: 'w1351288962', centre: [-99.65, 776.3], a0: 0, a1: 5.65, steps: [3.9, 5.3], rear: [box(0.7, -19.6, 3.3, TERRACE.back + 0.1, 2.75)], yard: [low(0.4, 1.7, 5.0, 6.6)] };
export const T119: Terraced = { osm: 'w804457455', centre: [-97.34657, 781.84399], a0: 5.65, a1: 11.33, steps: [7.45, 9.2], rear: [box(7.1, -18.2, 11.3, TERRACE.back + 0.1, TERRACE.deck - 0.05), box(8.4, -21.4, 11.3, -18.1, 3.5)], yard: [low(7.6, 1.3, 9.05, 6.7), bed(6.3, 6.2), bed(10.4, 6.2), bed(5.95, 3.2), bed(10.8, 3.2)] };
export const T117: Terraced = { osm: 'w1351288963', centre: [-96.51735, 787.05043], a0: 11.33, a1: 16.75, steps: [11.5, 13.05], rear: [box(14.05, -19.45, 16.7, TERRACE.back + 0.1, 3.1)], yard: [low(11.75, 1.3, 12.85, 6.7), bed(16.3, -21.6), bed(16.3, -25.4), bed(15.8, 6.2), bed(13.9, 6.2), bed(16.1, 3.2)] };
export const NO_121 = terraced(T121), NO_119 = terraced(T119), NO_117 = terraced(T117);

export const H123 = {
  main: { a0: -11.05, a1: -1.3, b0: -16.5, b1: -7.4 }, eave: 7.85, deck: { a0: -8.2, a1: -4.05, b1: -12.0, y: 12.15 },
  cross: { a0: -14.55, a1: -0.95, b0: -22.25, b1: -15.6, c: -19.2, half: 3.8, y: 12.2 },
  bay: [[-6.7, -7.4], [-6.15, -6.9], [-2.4, -6.9], [-1.85, -7.4]] as readonly AB[], gable: { a: -4.25, half: 2.45, foot: 7.85, y: 11.7 },
  bow: [[-9.85, -7.4], [-9.3, -6.95], [-8.1, -6.95], [-7.55, -7.4]] as readonly AB[], room: [[-11.05, -7.4], [-11.05, -6.25], [-10.6, -6.0], [-9.45, -7.4]] as readonly AB[],
  porch: { a0: -10.95, step: -6.3, a1: -1.5, b: -3.9, back: -4.25, floor: 0.85, beam: 3.55, y: 4.15 }, steps: [-9.65, -7.4],
  rear: { a0: -14.25, a1: -8.3, in: -9.5, b0: -28.0, eave: 7.35, top: 10.35 }, end: { a0: -14.2, a1: -8.6, b0: -31.1, top: 7.35 }, side: { b0: -18.3, b1: -15.75, a: -16.0, floor: 0.95 },
} as const;
const H = H123;
export const NO_123: House = {
  osm: 'w804457395', centre: [-94.51019, 763.52423], row: HURON,
  pieces: [
    { outline: [...H.bay, [-1.85, -8.0], [-6.7, -8.0]], top: 7.75 }, { outline: [...H.room, [-9.45, -8.0], [-11.05, -8.0]], top: 3.5 },
    box(H.main.a0, H.main.b0, H.main.a1, H.main.b1, H.eave - 0.1), box(H.cross.a0, H.cross.b0, H.cross.a1, H.cross.b1, H.eave - 0.1), box(H.rear.a0, H.rear.b0, H.rear.in, H.cross.b0 + 0.2, H.rear.top - 0.05), box(H.rear.in, H.rear.b0, H.rear.a1, H.cross.b0 + 0.2, H.rear.eave), box(H.end.a0, H.end.b0, H.end.a1, H.rear.b0 + 0.2, H.end.top - 0.05),
    low(H.porch.a0 + 0.1, -7.5, H.porch.a1 - 0.1, H.porch.back + 0.05), low(H.steps[0] + 0.05, -4.4, H.steps[1] - 0.05, -2.65), low(-9.2, -2.75, -7.85, 6.7), low(H.side.a + 0.1, H.side.b0 + 0.1, H.cross.a0 + 0.1, H.side.b1 + 1.4),
    ...[-17.4, -14.4, -11.4, -5.6, -2.6].map((a) => bed(a, 6.2)), ...[-13, -9.4, -5.8, -2.2, 1.4].map((b) => bed(-18.2, b)), low(-16.0, -28.0, H.rear.a0 + 0.1, -23.0),
  ],
};
