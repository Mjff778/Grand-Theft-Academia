import { NO_225, T225 as H, TERRACE as T } from './kit/beverley-east-south-plan.ts';
import { stuccoHalf, stuccoProfile, stuccoYard } from './kit/beverley-stucco-pair.ts';

const S = stuccoHalf(NO_225, H, 1, '225'), { K } = S, W = H.wing, BROWN = '#6a5a4d', RIM = '#7f776a';
const rest = () => [
  ...K.flat(), ...K.wing(H.a0, W.a1, W.b, T.back, W.y, { flat: BROWN, rim: RIM, at: [66.8], rows: [[9.0, 10.3]], wide: 1.6 }), ...K.wing(H.a0 + 0.1, W.a1 - 0.15, W.end, W.b, W.low, { rim: RIM, coat: ['#8b857a', 'stucco'], at: [65.8, 67.8], rows: [[1.0, 2.7], [3.7, 5.3], [6.3, 7.9]] }),
  ...K.skylight(65.5, -18.9, 66.4, -17.9, W.y), ...K.skylight(67.3, -18.9, 68.2, -17.9, W.y),
];
export default stuccoProfile(NO_225, '225 Beverley Street', S, 1.32, [...S.front(), ...S.fire(), ...S.porch(), ...rest(), ...stuccoYard(S, 1, 2250, NO_225)]);
