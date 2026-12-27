import type { BuildingProfile } from '../appearance/profile.ts';
import { LONG_187, NO_185 } from './kit/beverley-cecil-baldwin-plan.ts';
import { FIRST, longHalf } from './kit/beverley-long-porches.ts';

const h = longHalf(NO_185, LONG_187, 1, { ...FIRST, number: '185', door: '#4a1f1f' });

export default h.profile('185 Beverley Street', h.back({ whole: false }), ['#8b7f72', '#8b7f72']) satisfies BuildingProfile;
