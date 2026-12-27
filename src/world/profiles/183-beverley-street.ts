import type { BuildingProfile } from '../appearance/profile.ts';
import { LONG_183, NO_183 } from './kit/beverley-cecil-baldwin-plan.ts';
import { SECOND, longHalf } from './kit/beverley-long-porches.ts';

const h = longHalf(NO_183, LONG_183, -1, { ...SECOND, number: '183', door: '#4a2a25' });

export default h.profile('183 Beverley Street', h.back({ whole: false }), ['#8b7f72', '#8b7f72']) satisfies BuildingProfile;
