import type { BuildingProfile } from '../appearance/profile.ts';
import { NO_15, P15, porchHouse } from './kit/cecil-porch-row.ts';

export default porchHouse(NO_15, P15, { brick: '#6d453a', seam: '#5d392f', number: '15', leaf: '#c4c2bb', blind: '#a7a79f', seed: 315 }) satisfies BuildingProfile;
