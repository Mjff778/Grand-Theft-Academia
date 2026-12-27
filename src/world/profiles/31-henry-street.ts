import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, IRON, nearOnly, range, shrub } from './kit/baldwin-north-pieces.ts';
import { turned } from './kit/baldwin-north-gables.ts';
import { M31, NO_31 } from './kit/henry-east-plan.ts';
import { dentilBand, latticePorch, SLATE } from './kit/henry-east-lattice.ts';
import { buffHouse, RED, RED_SEAM } from './kit/henry-west-buff.ts';
import { flank, rear, soil, stepsBack, terrace } from './kit/henry-west-ground.ts';

const BLACK = '#2a2c2e', GREY = '#777d80', WOOD = '#43302a', CLAY = '#7c5444';
const h = buffHouse(NO_31, M31, { frame: BLACK, sill: GREY, trim: GREY, tiles: '#58595a', line: '#48494a', gutter: '#2f2d2c', shelf: '#3a3532', shelfTop: '#46433f', post: SLATE, spindle: '#c0bfba', floor: SLATE, step: '#81868a', worn: '#979b9d', base: '#8f8573', baseLine: '#7e7463' }), { K, X } = h, B = M31.blocks;
rear(h.T, B[0]!.b, M31.end, [[1.3, 3.7, 5.8, 1.3], [3.3, 4.2, 5.7]]); rear(h.T, B[1]!.b, M31.end, [[1.3, 0.9, 2.7, 1.4], [3.4, 1.1, 2.6]]); flank(h.T, M31.end, [[1.4, 4.55, 6.1], [-1.6, 1.2, 2.9]]); flank(h.T, 4.45, [[-6.4, 4.1, 5.6]], 0.1);
const COAT = { colour: '#a89f8c', kind: 'stucco' as const, mortar: '#988f7c' };

export default {
  osm: NO_31.osm, name: '31 Henry Street', style: 'blank', wall: RED, roof: '#58595a', trim: GREY, glass: GLASS, surface: 'brick', mortar: RED_SEAM,
  doors: [{ wall: h.doorAt(0.98), width: 1.05, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.front(), ...h.roof({ deep: 0.3 }), ...dentilBand(h), ...h.shelf(), ...latticePorch(h, { posts: [1.72], steps: [0.05, 1.75] }),
    ...h.door(0.4, 1.56, WOOD, { frame: '#33241f' }), ...nearOnly([...[0.54, 1.04].flatMap((d) => [K.on(h.entry, X(d), X(d + 0.38), 1.45, 2.42, 0.09, GLASS), K.on(h.entry, X(d), X(d + 0.38), 0.76, 1.3, 0.09, '#523b33')]), K.on(h.entry, X(0.965), X(0.995), 0.58, 2.5, 0.1, '#2c1f1b')]),
    K.on(h.entry, X(2.8), X(4.52), 4.18, 6.5, 0.14, BLACK), ...[[2.95, 3.6], [3.72, 4.37]].map(([p, r]) => K.on(h.entry, X(p!), X(r!), 4.32, 6.1, 0.15, GLASS)), ...nearOnly([[2.92, 3.63], [3.69, 4.4]].map(([p, r]) => K.on(h.entry, X(p!), X(r!), 4.2, 4.32, 0.17, '#1d1f20'))),
    h.H('#6d6f6e', [2.45, h.W, 4.02], [2.85, 5.45, 4.02], [4.55, 5.45, 4.02], [4.95, h.W, 4.02], [2.45, h.W, 4.14], [2.85, 5.45, 4.14], [4.55, 5.45, 4.14], [4.95, h.W, 4.14]), ...K.fence([[X(2.48), h.W + 0.05, 4.14], [X(2.88), 5.42, 4.14], [X(4.52), 5.42, 4.14], [X(4.92), h.W + 0.05, 4.14]], 1.0, SLATE, { pitch: 0.12, width: 0.028, thick: 0.04 }),
    ...h.light(2.0, 2.75, 8.75, 9.3, '#a7aaa8', 0.22), ...turned(K, X(4.75), 1.9, [[8.7, 0.22], [9.0, 0.09], [10.15, 0.09]], '#a4a7a7', 8), ...turned(K, X(4.75), 1.9, [[10.15, 0.15], [10.32, 0.15]], '#a4a7a7', 8),
    ...stepsBack(h.T, B, -3.5, [{ deck: '#7b776e', rim: '#a9a69c', coat: COAT }, { deck: '#7f6b56', rim: '#a9a69c', coat: COAT }]), ...terrace(h.T, 0.12, -10.5, 4.35, -6.6, 6.35, 1.0, IRON, { width: 0.022 }), ...terrace(h.T, 0.12, -14.8, 4.35, -11.0, 3.35, 1.0, IRON, { width: 0.022 }),
    ...K.stack(X(5.4), 0.8, 0.5, 0.65, 9.0, 11.4, '#77746d', '#67645d', '#6f6c65', 1), ...K.pipe(h.entry, X(5.7), 0.2, 6.85, '#2f2d2c', 0.3), K.paving(X(0.05), 6.6, X(1.7), 11.85, '#8f7468'), soil(h.T, 1.95, 6.45, 4.75, 7.55),
    ...turned(K, X(2.2), 6.75, [[0.1, 0.24], [0.62, 0.36], [0.64, 0.4], [0.74, 0.4]], CLAY, 10), ...nearOnly(range(3).map((i) => K.hull('#b1aca2', [X(2.2), 6.74, 0.7], [X(2.24), 6.76, 0.7], [X(2.0 + i * 0.22), 6.72 + i * 0.05, 1.55 + (i % 2) * 0.3], [X(2.04 + i * 0.22), 6.74 + i * 0.05, 1.55 + (i % 2) * 0.3], [X(2.2), 6.8, 0.7]))), ...shrub(K, X(3.9), 7.0, 0.5, 0.55, 311, ['#7b6d52', '#8d7e60', '#665a43']), ...K.joinery(),
  ],
} satisfies BuildingProfile;
