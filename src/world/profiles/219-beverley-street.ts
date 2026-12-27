import { NO_219, PAIR_219 as P } from './kit/beverley-east-south-plan.ts';
import { orangeHalf } from './kit/beverley-orange-pair.ts';

const S = orangeHalf(NO_219, -1, '219', '#a5a49f'), { K } = S;
const W = K.lift(K.west(P.a0, P.back, P.wall), 0.09), B = K.lift(K.back(P.a0, P.party, P.back), 0.09);
for (const b of [-9.2, -14.2]) for (const [y0, y1] of [[1.6, 3.1], [4.6, 6.1]] as const) K.sash(W, b - 0.45, b + 0.45, y0, y1, { rail: 0 });
for (const a of [84.7, 87.7]) for (const y of [1.2, 4.2, 7.2]) K.sash(B, a - 0.8, a + 0.8, y, y + 1.6, { rail: 0, lights: 2 });
export default S.profile('219 Beverley Street', [...S.pane(84.2, -11.2, 85.1, -10.0), ...S.pane(87.2, -11.2, 88.1, -10.0), ...S.pane(84.2, -15.6, 85.1, -14.4), ...S.pane(87.2, -15.6, 88.1, -14.4), ...S.light(87.6, 88.5)]);
