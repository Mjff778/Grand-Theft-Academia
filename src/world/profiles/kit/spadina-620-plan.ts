import { lot, massing, rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';

export const RV: Row = { deg: 105.2, origin: [-505.07, 117.35] };
export const I620 = {
  front: -0.9, a0: 0, mid: 20.1, inner: 22.9, a1: 36.45, step: -8.75, back: -33.35, low: 9.1, tower: 13.05, glass: { a: 19.65, y0: 9.35, y1: 12.7 }, tail: { a0: 8.0, a1: 12.4, b: -36.2 }, annex: { b: -28.55, top: 3.95 },
  door: { a0: 1.35, a1: 3.2, b: -2.4, head: 3.55 }, hall: { a0: 3.85, a1: 19.65, b: -1.85, head: 4.5 }, foyer: { a0: 20.35, a1: 32.3, b: -1.85, head: 2.9 }, terrace: { a0: 8.6, a1: 32.8, b: 1.3, y: 0.76 }, steps: { a0: 25.0, a1: 32.0 }, statue: { a: 18.3, b: 5.6 },
} as const;
const I = I620, f = I.front, walk = (a0: number, b0: number, a1: number, b1: number, top = 0.1): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const strip = (o: { a0: number; a1: number; b: number }, top: number): Piece => ({ outline: rect(o.a0, o.b, o.a1, f), top });
const notch = (o: { a0: number; a1: number; b: number }): AB[] => [[o.a1, f], [o.a1, o.b], [o.a0, o.b], [o.a0, f]];
export const NO_620: House = {
  osm: 'w22788770', centre: [-526.80075, 104.70588], row: RV, pieces: [
    strip(I.foyer, I.tower), strip(I.hall, I.low), strip(I.door, I.low), { outline: [[I.inner, I.back], [I.a1, I.back], [I.a1, f], ...notch(I.foyer), [I.mid, f], [I.mid, I.step], [I.inner, I.step]], top: I.tower },
    { outline: [[I.tail.a0, I.tail.b], [I.tail.a1, I.tail.b], [I.tail.a1, I.back], [I.inner, I.back], [I.inner, I.step], [I.mid, I.step], [I.mid, f], ...notch(I.hall), ...notch(I.door), [0, f], [0, I.annex.b], [I.tail.a0, I.annex.b]], top: I.low }, { outline: rect(0, I.tail.b, I.tail.a0, I.annex.b), top: I.annex.top },
    walk(I.terrace.a0, f, I.terrace.a1, I.terrace.b, 0.7), walk(I.statue.a - 1.2, I.statue.b - 1.0, I.statue.a + 1.2, I.statue.b + 1.0), walk(-0.4, 1.4, 3.6, 9.0), walk(25.0, 2.4, 32.0, 8.9),
  ],
};
export function massing620() {
  const { corner } = lot(NO_620), pass = (o: { a0: number; a1: number; b: number; head: number }) => ({ at: corner((o.a0 + o.a1) / 2, (o.b + f) / 2), clear: o.head, outline: rect(o.a0, o.b, o.a1, f + 0.05).map((p) => corner(...p)) });
  return { ...massing(NO_620), passages: [I.door, I.hall, I.foyer].map(pass) };
}
