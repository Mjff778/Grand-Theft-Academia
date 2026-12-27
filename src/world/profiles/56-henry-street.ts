import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly, range, type P3 } from './kit/baldwin-north-pieces.ts';
import { BARE, BARE_SEAM, COAT, raspberry, skirt } from './kit/henry-west-raspberry.ts';
import { M56, NO_56 } from './kit/henry-west-south-plan.ts';
import { flank, rear, soil, stepsBack, terrace } from './kit/henry-west-ground.ts';

const h = raspberry(NO_56, M56), { K, X, H } = h, B = M56.blocks;
rear(h.T, B[0]!.b, M56.end, [[3.3, 7.4, 8.9]]); rear(h.T, B[1]!.b, M56.end, [[1.2, 4.2, 5.7], [3.4, 4.2, 5.7]]); rear(h.T, B[2]!.b, M56.end, [[3.2, 1.1, 2.4, 1.3]]); flank(h.T, M56.end, [[1.4, 4.55, 6.1], [-1.6, 1.2, 2.9]]); flank(h.T, 4.6, [[-6.2, 4.3, 5.8], [-10.2, 1.2, 2.8]], 0.1);
const bicycle = () => {
  const a0 = X(4.45), a1 = X(3.4), b = 7.45, wheel = (a: number) => range(10).map((i) => { const t = (i * Math.PI) / 5, u = ((i + 1) * Math.PI) / 5, p = (v: number, r: number, d: number): P3 => [a + r * Math.cos(v), b + d, 0.34 + r * Math.sin(v)]; return K.hull('#2b2d30', ...[-0.012, 0.012].flatMap((d) => [p(t, 0.33, d), p(u, 0.33, d), p(t, 0.29, d), p(u, 0.29, d)])); });
  const bar = (p: P3, q: P3) => K.hull('#4c6374', ...[p, q].flatMap(([a, v, y]): P3[] => [[a - 0.016, v - 0.014, y], [a + 0.016, v + 0.014, y], [a, v, y + 0.035]])), at = (t: number, y: number): P3 => [a0 + (a1 - a0) * t, b, y];
  return nearOnly([...wheel(a0), ...wheel(a1), bar(at(0, 0.34), at(0.42, 0.3)), bar(at(0.42, 0.3), at(0.88, 0.8)), bar(at(0.42, 0.3), at(0.32, 0.9)), bar(at(0.34, 0.78), at(0.87, 0.84)), bar(at(0, 0.34), at(0.34, 0.78)), bar(at(1, 0.34), at(0.86, 0.98)), K.slab(a0 + (a1 - a0) * 0.32 - 0.11, b - 0.05, a0 + (a1 - a0) * 0.32 + 0.11, b + 0.05, 0.9, 0.95, '#26282a'), K.slab(a0 + (a1 - a0) * 0.86 - 0.03, b - 0.24, a0 + (a1 - a0) * 0.86 + 0.03, b + 0.24, 0.97, 1.0, '#26282a')]);
};

export default {
  osm: NO_56.osm, name: '56 Henry Street', style: 'blank', wall: BARE, roof: '#85867f', trim: h.look.trim, glass: GLASS, surface: 'brick', mortar: BARE_SEAM,
  doors: [{ wall: h.doorAt(0.93), width: 0.95, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.front(), ...h.roof({ deep: 0.24 }), ...skirt(h), ...h.shelf(), ...h.porch({ posts: [[1.72, h.look.post]], steps: [0, 1.95], n: 4, rail: h.look.post }), ...h.door(0.4, 1.45, '#8d5b33', { frame: h.look.trim, panes: [[0.2, 0.3, 0.8, 0.92]] }),
    H(h.look.trim, ...[0.02, 0.09].flatMap((d): P3[] => [[d, h.W, 0.54], [d, h.F - 0.1, 0.54], [d, h.W, 2.35], [d, h.F - 0.1, 1.9]])),
    ...h.top('#5f7066', '#a9aaa6'), ...stepsBack(h.T, B, -3.5, [{ deck: '#958d80', rim: '#a9aaa6', coat: COAT }, { deck: '#80766a', rim: '#a9aaa6', coat: COAT }, { deck: '#6b6d6e', rim: '#8f8c86', coat: COAT }]), ...terrace(h.T, 0.12, -12.1, 4.45, -8.4, 6.45, 1.0, '#6b6359'),
    ...h.light(2.3, 3.0, 8.0, 8.8, '#3d4144'), ...K.stack(X(5.35), 1.0, 0.55, 0.75, 9.0, 11.5, '#94624f', '#7f5444', '#7a5546', 1), ...h.banister(1.9, h.look.post, { n: 4 }), K.paving(X(0.05), 6.6, X(1.85), 11.85, '#8f8b84'), soil(h.T, 2.9, 6.9, 4.7, 8.1, '#746454'), ...bicycle(), ...K.pipe(h.entry, X(5.52), 0.2, 6.85, h.look.trim, 0.3), ...K.joinery(),
  ],
} satisfies BuildingProfile;
