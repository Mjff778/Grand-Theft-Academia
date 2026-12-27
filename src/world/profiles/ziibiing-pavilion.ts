import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';

const POSTS = 12;
const POST_RING = 4.6;
const reach = POST_RING / Math.cos(Math.PI / POSTS);
const at = (k: number): LocalXZ => [+(reach * Math.sin(k * 2 * Math.PI / POSTS)).toFixed(2), +(-reach * Math.cos(k * 2 * Math.PI / POSTS)).toFixed(2)];
const posts: RoofPart[] = Array.from({ length: POSTS }, (_, i) => (
  { type: 'colonnade', from: at(i - 0.5), to: at(i + 0.5), count: 1, radius: 0.11, height: 3, beam: 0.2, y: 0 }
));

export default {
  osm: 'w1370724361',
  name: 'Ziibiing',
  wall: '#4d4233',
  roof: '#5d4f3c',
  trim: '#2f2b26',
  glass: '#2f2b26',
  style: 'blank',
  roofParts: [
    ...posts,
    { type: 'spire', at: [0, 0], width: 11.6, height: 1.1, sides: 8 },
  ],
} satisfies BuildingProfile;
