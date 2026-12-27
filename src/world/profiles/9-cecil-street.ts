import type { BuildingProfile } from '../appearance/profile.ts';
import { NO_9, P9, porchHouse } from './kit/cecil-porch-row.ts';

export default porchHouse(NO_9, P9, { brick: '#69443a', seam: '#5a392f', number: '9', leaf: '#c7c5be', blind: '#8f9aa0', seed: 311 }) satisfies BuildingProfile;
