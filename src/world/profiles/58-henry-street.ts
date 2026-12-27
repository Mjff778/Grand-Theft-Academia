import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS } from './kit/baldwin-north-pieces.ts';
import { BARE, BARE_SEAM, COAT, raspberry, skirt } from './kit/henry-west-raspberry.ts';
import { M58, NO_58 } from './kit/henry-west-south-plan.ts';
import { flank, rear, soil, stepsBack, terrace } from './kit/henry-west-ground.ts';

const h = raspberry(NO_58, M58), { K, X } = h, B = M58.blocks;
rear(h.T, B[0]!.b, M58.end, [[1.2, 7.4, 8.9]]); rear(h.T, B[1]!.b, M58.end, [[1.1, 4.2, 5.7], [3.2, 4.2, 5.7]]); flank(h.T, M58.end, [[1.4, 4.55, 6.1], [-1.6, 1.2, 2.9]]); flank(h.T, 4.55, [[-6.2, 4.3, 5.8], [-10.2, 1.2, 2.8]], 0.1);

export default {
  osm: NO_58.osm, name: '58 Henry Street', style: 'blank', wall: BARE, roof: '#85867f', trim: h.look.trim, glass: GLASS, surface: 'brick', mortar: BARE_SEAM,
  doors: [{ wall: h.doorAt(0.93), width: 0.95, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.front(), ...h.roof({ deep: 0.24 }), ...skirt(h), ...h.shelf(), ...h.porch({ posts: [[0, h.look.post], [1.72, h.look.post]], steps: [0, 1.95], n: 4, rail: h.look.post }), ...h.door(0.4, 1.45, '#8d5b33', { frame: h.look.trim, panes: [[0.3, 0.42, 0.7, 0.9]] }),
    ...h.top('#6f726f', '#a9aaa6'), ...stepsBack(h.T, B, -3.5, [{ deck: '#6f726f', rim: '#a9aaa6', coat: COAT }, { deck: '#7b7166', rim: '#a9aaa6', coat: COAT }, { deck: '#6b6d6e', rim: '#8f8c86', coat: COAT }]), ...terrace(h.T, 0.12, -12.0, 4.4, -8.4, 6.55, 1.0, '#5b544c'),
    ...K.door(K.lift(h.T.backOf(0, 5, B[0]!.b), 0.09), X(2.6), X(3.5), 6.55, 8.65, { frame: h.look.trim, leaf: '#8d9294', panes: [[0.12, 0.08, 0.88, 0.94]] }), ...h.light(2.3, 2.9, 8.0, 8.8, '#3d4144'), ...K.stack(X(5.25), 1.0, 0.55, 0.75, 9.0, 11.5, '#94624f', '#7f5444', '#7a5546', 1),
    ...h.banister(1.9, h.look.post, { n: 4 }), K.paving(X(0.05), 6.6, X(1.85), 11.85, '#8f8b84'), soil(h.T, 3.0, 7.3, 4.3, 8.3), ...K.pipe(h.entry, X(5.42), 0.2, 6.85, h.look.trim, 0.3), ...K.joinery(),
  ],
} satisfies BuildingProfile;
