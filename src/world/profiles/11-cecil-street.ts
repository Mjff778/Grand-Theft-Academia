import type { BuildingProfile } from '../appearance/profile.ts';
import { NO_11, P11, porchHouse } from './kit/cecil-porch-row.ts';

export default porchHouse(NO_11, P11, { brick: '#6c463b', seam: '#5c3a30', number: '11', leaf: '#bfbdb6', blind: '#59636a', seed: 313 }) satisfies BuildingProfile;
