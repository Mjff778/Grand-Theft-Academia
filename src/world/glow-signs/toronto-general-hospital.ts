import type { LocalXZ } from '../appearance/profile.ts';
import type { GlowSignFile } from '../glow-signs.ts';


const at = (a: number, b: number): LocalXZ => [+(-87.1 + 0.956 * a + 0.293 * b).toFixed(2), +(21.6 - 0.293 * a + 0.956 * b).toFixed(2)];

export default {
  osm: 'w31825723',
  signs: [
    { wall: at(203.3, 56.5), y: 5.9, width: 6.5, height: 1.0, kind: 'emergency' },
    { wall: at(183.2, 73.25), y: 4.85, width: 5, height: 0.8, kind: 'emergency' },
    { wall: at(158.2, -36.5), y: 3.7, width: 1.0, height: 1.0, kind: 'hospital' },
    { wall: at(158.2, -32), y: 3.7, width: 6, height: 0.6, kind: 'name' },
    { wall: at(100.6, 71.2), y: 4.8, width: 6.5, height: 0.6, kind: 'name' },
    { wall: at(107, 70.65), y: 4.8, width: 1.0, height: 1.0, kind: 'hospital' },
    { wall: at(192, 71.5), y: 14, width: 1.6, height: 3.2, kind: 'hospital' },
  ],
} satisfies GlowSignFile;
