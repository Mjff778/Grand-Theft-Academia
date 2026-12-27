import { lot, massing, rect, type AB, type House, type Row } from './baldwin-north-plan.ts';

export const SUSSEX: Row = { deg: 105.9, origin: [-538.1, -22.8] };

export function flatMassing(h: House) {
  const span = (q: readonly AB[], k: 0 | 1): [number, number] => [Math.min(...q.map((p) => p[k])), Math.max(...q.map((p) => p[k]))];
  const places = h.pieces.map(({ outline }, i): AB => {
    const [a0, a1] = span(outline, 0), [b0, b1] = span(outline, 1), covered = ([a, b]: AB): boolean => h.pieces.slice(0, i).some((q) => { const [c0, c1] = span(q.outline, 0), [d0, d1] = span(q.outline, 1); return a > c0 - 0.2 && a < c1 + 0.2 && b > d0 - 0.2 && b < d1 + 0.2; });
    const at = [0.5, 0.25, 0.75, 0.1, 0.9].flatMap((u) => [0.5, 0.25, 0.75, 0.1, 0.9].map((v): AB => [a0 + (a1 - a0) * u, b0 + (b1 - b0) * v])).find((p) => !covered(p));
    if (!at) throw new Error(`${h.osm}: piece ${i} lies under the ones before it`);
    return at;
  });
  return { ...massing(h), flats: places.map((p) => lot(h).ab(...p)) };
}

export const S648 = { a0: 0, a1: 8, step: 3.65, set: -2.8, back: -8.2, end: -30.3, low: -21.5, inner: 1.5, eave: 6.35, high: 8.2, ridge: { b: -5.4, y: 10 }, porch: 3.5, side: 4.75, wing: { foot: 5.95, top: 9.65 } } as const;
export const NO_648: House = {
  osm: 'w60429327', centre: [-553.77078, -22.48398], row: SUSSEX, pieces: [
    { outline: rect(S648.step, S648.back, S648.a1, 0), top: S648.eave }, { outline: rect(0, S648.back, S648.step, S648.set), top: 8.05 }, { outline: rect(0, S648.set, S648.step, 0), top: S648.porch },
    { outline: rect(0, S648.low, S648.inner, S648.back), top: S648.side }, { outline: rect(S648.inner, S648.low, S648.a1, S648.back), top: 6.3 }, { outline: rect(0, S648.end, S648.a1, S648.low), top: 5.8 },
  ],
};
export const S650 = { a0: 8, a1: 13.7, back: -11, shop: 4.15, set: -1, eave: 6.3, top: 9.75, slope: { b: -1.35, b1: -3.2 }, gable: { a: 11, half: 2.1, foot: 6.4, peak: 10.2, b: -1.45 } } as const;
export const NO_650: House = {
  osm: 'w126713284', centre: [-555.98002, -28.87813], row: SUSSEX, pieces: [
    { outline: rect(8, S650.back, S650.a1, S650.slope.b1), top: S650.top }, { outline: rect(8, S650.slope.b1, S650.a1, S650.set), top: S650.eave }, { outline: rect(8, S650.set, S650.a1, 0), top: S650.shop },
    { outline: rect(8, -22, 12.86, S650.back), top: 6.4 }, { outline: rect(8, -31.95, 12.86, -22), top: 3.8 },
  ],
};
export const S652 = { a0: 13.7, a1: 18.6, glass: -2, back: -24, top: 9.55, floors: [3.15, 6.2], room: { a0: 14.2, a1: 18.0, b0: -14, b1: -7.5, top: 12.2 } } as const;
export const NO_652: House = {
  osm: 'w628597950', centre: [-554.06373, -35.05152], row: SUSSEX,
  pieces: [{ outline: rect(S652.room.a0, S652.room.b0, S652.room.a1, S652.room.b1), top: S652.room.top }, { outline: rect(S652.a0, S652.back, S652.a1, S652.glass), top: S652.top }],
};
export const S654 = { a0: 18.6, a1: 23.6, shop: 3.5, set: -1.5, eave: 6.25, back: -11, slope: -3.2, top: 9.65, gable: { a: 20.95, half: 1.95, foot: 6.4, peak: 9.8 } } as const;
export const NO_654: House = {
  osm: 'w628597949', centre: [-553.55, -40.35], row: SUSSEX, pieces: [
    { outline: rect(S654.a0, S654.back, S654.a1, S654.slope), top: S654.top }, { outline: rect(S654.a0, S654.slope, S654.a1, S654.set), top: S654.eave }, { outline: rect(S654.a0, S654.set, S654.a1, 0), top: S654.shop },
    { outline: rect(S654.a0, -20.05, S654.a1, S654.back), top: 6.6 },
  ],
};
export const S656 = { a0: 23.6, party: 27.2, a1: 30.45, low: 4.3, front: -6.5, back: -13.2, eave: 7.6, ridge: { b: -9.85, y: 9.75 }, end: -29.1, rear: 3 } as const;
export const NO_656: House = {
  osm: 'w628597948', centre: [-559.5846, -44.89928], row: SUSSEX, pieces: [
    { outline: rect(S656.a0, S656.back, 30.4, S656.front), top: S656.eave }, { outline: rect(S656.a0, S656.front, S656.a1, 0), top: S656.low }, { outline: rect(S656.a0, S656.end, 30.2, S656.back), top: S656.rear },
  ],
};
export const T666 = {
  a0: 77.4, a1: 139.15, c0: 84, c1: 132.8, front: -15.9, back: -31.1, edge: -14.05, rear: -32.95, end: { b0: -30.35, b1: -16.35, top: 64.2 }, top: 66.35, first: 3.2, floor: 2.63, fins: [84, 89.8, 95.6, 102.5, 108, 114, 120.7, 126.7, 132.8],
  plant: { a0: 102.1, a1: 114.4, b0: -26.7, b1: -16.3, top: 72.2 },
} as const;
export const NO_666: House = {
  osm: 'w30326772', centre: [-591.18523, -121.38373], row: SUSSEX, pieces: [
    { outline: rect(T666.plant.a0, T666.plant.b0, T666.plant.a1, T666.plant.b1), top: T666.plant.top }, { outline: rect(T666.c0, T666.back, T666.c1, T666.front), top: T666.top },
    { outline: rect(T666.a0, T666.end.b0, T666.c0, T666.end.b1), top: T666.end.top }, { outline: rect(T666.c1, T666.end.b0, T666.a1, T666.end.b1), top: T666.end.top },
  ],
};

const lone = (osm: string, centre: readonly [number, number], outline: readonly AB[], top: number): House => ({ osm, centre, row: SUSSEX, pieces: [{ outline, top }] });
export const P664 = {
  podium: lone('m28', [-558.15814, -55.39592], [[35.95, -26.57], [36.1, -2.61], [56.97, -2.9], [57.65, -2.71], [57.62, -0.43], [30.56, -0.34], [30.45, -26.58]], 10.5),
  lane: lone('m29', [-601, -63.15], [[67.2, -46.47], [44.92, -46.37], [44.88, -52.41], [67.16, -52.51]], 10.5),
  step1: lone('m30', [-595.18779, -64.90442], [[67.2, -46.47], [67.21, -39.19], [66.79, -39.2], [66.71, -40.37], [44.97, -40.32], [44.92, -46.37]], 16.5),
  step2: lone('m31', [-589.19976, -66.60436], [[66.74, -33.18], [66.79, -29.32], [65.96, -29.35], [65.93, -34.35], [44.99, -34.18], [44.97, -40.32], [66.71, -40.37]], 22.6),
  step3: lone('m32', [-583.14963, -67.64849], [[65.95, -29.67], [65.97, -27.9], [45.02, -27.73], [44.99, -34.18], [65.93, -34.35]], 28.6),
  step4: lone('m33', [-576.25294, -65.68037], [[65.97, -27.9], [65.98, -22.48], [35.98, -22.29], [35.95, -26.57], [45.01, -26.59], [45.02, -27.73]], 35.2),
  crown: lone('m34', [-569.15, -67], [[65.98, -22.48], [66.05, -13.21], [36.05, -13.02], [35.98, -22.29]], 40.7),
  upper: lone('m35', [-561.54515, -69.32808], [[66.05, -13.21], [66.11, -6.12], [63.41, -6.16], [63.43, -6.57], [36.05, -6.47], [36.05, -13.02]], 35.2),
  front: lone('m36', [-556.14161, -69.2662], [[54.23, -2.75], [36.1, -2.61], [36.05, -6.47], [63.33, -6.6], [63.06, -2.73]], 28.6),
} as const;
