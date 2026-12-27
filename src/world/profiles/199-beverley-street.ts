import type { BuildingProfile } from '../appearance/profile.ts';
import { range } from './kit/baldwin-north-pieces.ts';
import { FANS, NO_199 } from './kit/beverley-cecil-baldwin-plan.ts';
import { fannedHalf, middle } from './kit/beverley-fan-gables.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const h = fannedHalf(NO_199, 1), { K, slab, X } = h, GREY = '#70757a', w = FANS.end;
const ramp = [slab(w + 0.05, -14.5, w + 1.35, -7.9, 0, 0.35, '#8a8880'), ...range(4).flatMap((i) => { const b = -14.4 + i * 2.15; return [slab(w + 1.3, b, w + 1.36, b + 2.05, 0.5, 1.9, GREY), slab(w + 1.27, b - 0.1, w + 1.4, b, 0, 2.15, '#5b6065')]; }), slab(w + 1.27, -14.5, w + 1.4, -7.9, 2.08, 2.18, '#5b6065'), slab(w + 0.1, -7.95, w + 0.25, -7.8, 0, 2.15, '#5b6065'), slab(w + 0.05, -7.9, w + 1.35, -7.84, 0.4, 1.9, GREY)];

export default h.profile('199 Beverley Street', [...middle(h), ...h.back(-1, 9.4, -24.1), ...deck(K, X(1.1), -29.8, X(6.1), -24.1, 3.3, '#77736c', '#6b6761', 0.1), ...ramp]) satisfies BuildingProfile;
