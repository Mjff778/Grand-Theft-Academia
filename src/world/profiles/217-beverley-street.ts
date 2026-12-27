import { NO_217, PAIR_219 as P } from './kit/beverley-east-south-plan.ts';
import { orangeHalf } from './kit/beverley-orange-pair.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const S = orangeHalf(NO_217, 1, '217', '#5c5d5e'), { K } = S, E = P.end;
const O = K.lift(K.east(P.a1, P.back, P.wall), 0.09), B = K.lift(K.back(E.a0, E.a1, E.b), 0.09);
for (const b of [-9.2, -14.2]) for (const [y0, y1] of [[1.6, 3.1], [4.6, 6.1]] as const) K.sash(O, b - 0.45, b + 0.45, y0, y1, { rail: 0 });
for (const a of [90.9, 94.0]) for (const y of [1.2, 4.2]) K.sash(B, a - 0.8, a + 0.8, y, y + 1.6, { rail: 0, lights: 2 });
export default S.profile('217 Beverley Street', [...deck(K, E.a0, E.b, E.a1, P.back, E.y, '#6a6a68', '#55534f', 0.12), ...S.pane(90.6, -11.6, 94.4, -10.2), ...S.pane(90.6, -15.0, 94.4, -13.6), ...S.pane(90.6, -18.4, 94.4, -17.0), ...S.light(90.0, 90.9)]);
