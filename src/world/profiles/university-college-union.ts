import type { BuildingProfile } from '../appearance/profile.ts';


export default {
  osm: 'w22775068',
  name: 'University College Union',
  wall: '#9c5a44',
  roof: '#4c5056',
  trim: '#ece8de',
  glass: '#2e353b',
  facades: [
    { window: { shape: 'rect', width: 1.2, height: 2, spacing: 3.2, margin: 1.4 }, firstSill: 1.3, floorHeight: 4, rows: 3 },
  ],
  doors: [
    { wall: [-9.2, -3.8], width: 1.8, height: 2.6, shape: 'rect' },
    { wall: [-22.2, 13.5], width: 1.3, height: 2.6, shape: 'rect' },
  ],
  roofParts: [
    { type: 'gableRoof', outline: [[-27.6, 4.1], [-11.9, -0.6], [-7.5, 13.9], [-23.2, 18.6]], height: 4, shape: 'hipped', overhang: 0.4 },
    { type: 'gableRoof', outline: [[-27.6, 4.1], [-20.3, 1.9], [-18.6, 7.5], [-25.9, 9.7]], height: 3.6, ridge: 'long', overhang: 0.4, gable: '#d6d0c4' },
    { type: 'gableRoof', outline: [[-2.4, -9.5], [21.6, -12.6], [26.9, 4.8], [4.3, 11.7]], height: 4.5, shape: 'hipped', overhang: 0.3 },
    { type: 'chimney', at: [[-16.8, 6.6], [-10.5, 13.6]], width: 0.9, depth: 1.4, height: 2.6 },
  ],
} satisfies BuildingProfile;
