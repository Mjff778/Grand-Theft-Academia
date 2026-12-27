import type { BuildingProfile } from '../appearance/profile.ts';
import { LONG_187, NO_187 } from './kit/beverley-cecil-baldwin-plan.ts';
import { FIRST, longHalf } from './kit/beverley-long-porches.ts';

const h = longHalf(NO_187, LONG_187, -1, { ...FIRST, number: '187', door: '#2f465a' });

export default h.profile('187 Beverley Street', h.back({ whole: false }), ['#8b7f72', '#8b7f72']) satisfies BuildingProfile;
