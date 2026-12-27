import type { BuildingProfile } from '../appearance/profile.ts';
import { latticeBridge } from './kit/health-sciences-bridges.ts';

export default {
  osm: 'w204340752',
  name: 'Health Sciences Bridge to the Exam Centre',
  wall: '#5f686b', roof: '#8a8d88', trim: '#c9cac3', glass: '#6c787b',
  style: 'blank',
  roofParts: latticeBridge(),
} satisfies BuildingProfile;
