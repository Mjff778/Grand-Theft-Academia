import type { BuildingProfile, LocalXZ } from '../appearance/profile.ts';

const COPPER = '#7fa596';

const along = (a: LocalXZ, b: LocalXZ, step: number, end: number): LocalXZ[] => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.floor((len - 2 * end) / step) + 1;
  const start = (len - (n - 1) * step) / 2;
  return Array.from({ length: n }, (_, i) => {
    const t = (start + i * step) / len;
    return [+(a[0] + t * (b[0] - a[0])).toFixed(2), +(a[1] + t * (b[1] - a[1])).toFixed(2)] as const;
  });
};

export default {
  osm: 'w8027962',
  name: 'Sir Daniel Wilson Residence',
  wall: '#bfb18c',
  roof: '#626d68',
  trim: '#ebe8df',
  glass: '#3b424a',
  facades: [
    { window: { shape: 'rect', width: 1.15, height: 1.85, spacing: 3.2, margin: 1.5 }, firstSill: 2.1, floorHeight: 3.15, rows: 3 },
    { window: { shape: 'rect', width: 1, height: 0.7, spacing: 3.2, margin: 1.5 }, firstSill: 0.3, floorHeight: 3, rows: 1, add: true },
  ],
  doors: [
    { wall: [-20.4, -5.4], width: 3.4, height: 3.8, shape: 'arch' },
    { wall: [-9, -8.9], width: 3.4, height: 3.8, shape: 'arch' },
  ],
  roofParts: [
    { type: 'mansard', outline: [[-31.7, -48.4], [-12.8, -54.1], [-10.4, -45.8], [-29.3, -40.1]], height: 3.2, inset: 1.5, y: 11.3 },
    { type: 'mansard', outline: [[-29.3, -40.1], [-21, -11.2], [-12.3, -13.7], [-20.6, -42.5]], height: 3.2, inset: 1.5, y: 11.3 },
    { type: 'mansard', outline: [[-18.8, 0], [-7.3, 38.4], [4.2, 35], [-7.3, -3.4]], height: 3.2, inset: 1.5, y: 11.3 },
    { type: 'mansard', outline: [[-10.7, 26.9], [50.8, 8.4], [54.2, 19.9], [-7.3, 38.4]], height: 3.2, inset: 1.5, y: 11.3 },
    { type: 'gableRoof', outline: [[-22.1, -10.9], [-10.7, -14.6], [-7.3, -3.3], [-18.8, 0]], height: 3, ridge: 'long', overhang: 0.3, y: 11.3 },
    {
      type: 'dormers', width: 1.7, body: 1.3, gable: 0.9, depth: 1.6, colour: '#93a29a',
      window: { width: 0.9, height: 1.1, glass: '#3b424a' },
      at: [
        ...along([-31.5, -47.8], [-21.2, -11.8], 3.2, 2.5), ...along([-20.3, -41.6], [-12.4, -15], 3.2, 2.5),
        ...along([-18.6, 0.6], [-7.6, 37.6], 3.2, 3), ...along([-7, -2.7], [0.5, 22.6], 3.2, 3),
        ...along([1.5, 23.1], [50.2, 8.5], 3.2, 3), ...along([-6.4, 38.1], [53.6, 20], 3.2, 3),
      ],
    },
    { type: 'dome', at: [-14.9, -7.2], radius: 1.55, drum: 1.6, height: 1.4, lantern: { radius: 0.35, height: 1.2 }, colour: COPPER },
  ],
} satisfies BuildingProfile;
