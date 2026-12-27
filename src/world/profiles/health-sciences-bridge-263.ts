import type { BuildingProfile } from '../appearance/profile.ts';
import { glazedBridge } from './kit/health-sciences-bridges.ts';

export default {
  osm: 'w204340755',
  name: 'Health Sciences Bridge to 263 McCaul Street',
  wall: '#1f262c', roof: '#27323b', trim: '#cfd2cd', glass: '#1c232b',
  style: 'blank',
  roofParts: glazedBridge(),
} satisfies BuildingProfile;
