import { irwinTerraceHouse } from './kit/irwin-terrace-house.ts';

export default irwinTerraceHouse({
  osm: 'w204321522', name: '42-44 Irwin Avenue',
  west: [-0.9, 6.8], east: [4.2, 5.4], back: [-1.7, -6.1],
  westColumn: { doors: 2 },
  side: [-2.6, 0.7],
});
