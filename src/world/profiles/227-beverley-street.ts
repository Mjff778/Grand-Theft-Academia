import { NO_227, T227 as H, TERRACE as T } from './kit/beverley-east-south-plan.ts';
import { stuccoHalf, stuccoProfile, stuccoYard } from './kit/beverley-stucco-pair.ts';

const S = stuccoHalf(NO_227, H, -1, '227'), { K } = S, W = H.wing;
const rest = () => { const B = K.lift(K.back(H.a0, H.a1, W.b), 0.1); for (const y of [0.4, 3.0, 5.75]) K.sash(B, 60.2, 63.4, y, y + 2.05, { rail: 0, lights: 3, sill: false, frame: '#5a5d60' }); return [...K.flat(), ...K.wing(H.a0, H.a1, W.b, T.back, W.y, { flat: '#8a8781', coat: ['#8b857a', 'stucco'] })]; };
export default stuccoProfile(NO_227, '227 Beverley Street', S, 1.32, [...S.front(), ...S.porch(), ...S.pediment(), ...rest(), ...stuccoYard(S, -1, 2270, NO_227)]);
