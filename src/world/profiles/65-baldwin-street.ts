import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { disc, GLASS, IRON, nearOnly, painted, range, WHITE, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { pickets } from './kit/baldwin-south-east.ts';
import { BRICK, hippedHouse, SEAM } from './kit/baldwin-south-end-hipped.ts';
import { PAIR_67 as T, SO_65 } from './kit/baldwin-south-end-plan.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';

const SHUTTER = '#6d4233', f = T.porch.floor, G = T.garage;
const h = hippedHouse(SO_65, -1, { boards: '#aea58f', groove: '#8b826d', tiles: '#5d5955', line: '#494541', low: { tiles: '#55514d', line: '#423f3b' } }), { K, X, H, slab, wall } = h, B = T.bay[0];

const shutters = (): RoofPart[] => [[B.d - 1.62, B.d - 1.12], [B.d + 1.12, B.d + 1.62]].flatMap(([p, q]) => { const s = Math.min(wall.s(X(p!)), wall.s(X(q!))); return [K.on(wall, X(p!), X(q!), 5.22, 6.98, 0.06, SHUTTER), ...nearOnly(painted(wall.F, range(11).map((i): Pt[] => [[s + 0.07, 5.34 + i * 0.145], [s + 0.43, 5.34 + i * 0.145], [s + 0.43, 5.38 + i * 0.145], [s + 0.07, 5.38 + i * 0.145]]), '#4c2d23', 0.066))]; });
const ground = (): RoofPart[] => {
  const S = h.frontOf(1.1, 2.0, T.porch.post), F = S.F, m = F.length / 2, leaf: Pt[][] = [[[-0.05, -0.2], [0.05, -0.2], [0.03, 0.24], [-0.03, 0.24]], [[-0.24, 0.02], [0, -0.12], [0.24, 0.02], [0, 0.12]], [[-0.15, -0.1], [0.15, -0.1], [0.09, 0.12], [-0.09, 0.12]], [[-0.17, 0.16], [-0.06, -0.04], [0.02, 0.02], [-0.08, 0.1]], [[0.17, 0.16], [0.06, -0.04], [-0.02, 0.02], [0.08, 0.1]]].map((p) => p.map(([u, v]): Pt => [m + u!, 2.93 + v!]));
  K.sash(wall, X(1.05), X(2.15), 2.0, 3.72, { sill: '#8f8a80', rail: 0.35 });
  return [
    K.on(wall, X(2.62), X(5.2), f, 3.55, 0.014, '#7a352b'), ...K.door(wall, X(3.85), X(4.8), f, 3.5, { frame: '#3b2b24', leaf: '#4b382f', panes: [[0.2, 0.3, 0.8, 0.92]], light: 0.36, knob: 'r' }), ...nearOnly([K.on(wall, X(0.72), X(1.0), 1.95, 3.75, 0.05, '#2f2623'), K.on(wall, X(2.2), X(2.48), 1.95, 3.75, 0.05, '#2f2623'), K.on(wall, X(3.05), X(3.35), 2.3, 2.52, 0.12, '#2a2422')]), slab(0.06, T.wall, 0.14, T.porch.post - 0.2, f, 3.56, '#6b4a31'),
    ...nearOnly([F.solid([[0.05, 2.35], [F.length - 0.05, 2.35], [F.length - 0.05, 3.5], [0.05, 3.5]], -0.012, 0.012, '#c5c5c0'), ...[1, -1].flatMap((j) => { const E = j > 0 ? S : h.backOf(1.1, 2.0, T.porch.post), g = (y0: number, y1: number): Pt[] => [[0.05, y0], [E.F.length - 0.05, y0], [E.F.length - 0.05, y1], [0.05, y1]]; return painted(E.F, [g(2.35, 2.62), g(3.23, 3.5)], '#a8282c', 0.02); }), ...painted(F, leaf, '#a8282c', 0.02)]),
    ...K.fence([[X(0.25), T.porch.post, f], [X(2.65), T.porch.post, f]], 0.95, IRON, { pitch: 0.13, width: 0.025, thick: 0.02, rail: 0.05 }), H('#7d674d', ...([[2.7, 0.75], [3.45, 0.75]] as const).flatMap(([d]): P3[] => [[d, 2.35, f + 0.05], [d, 3.05, f + 0.05], [d, 2.35, f + 0.8], [d, 3.05, f + 0.42]])),
  ];
};
const side = (): RoofPart[] => {
  const { d, b0, b1, top } = T.side, S = h.outside(d, b0, b1);
  K.sash(S, b0 + 0.3, b0 + 1.1, 5.3, 6.7, { sill: false }); K.sash(S, b1 - 1.1, b1 - 0.3, 5.3, 6.7, { sill: false }); K.sash(S, b0 + 0.8, b1 - 0.8, 1.9, 3.4, { sill: '#8f8a80' });
  return [K.course(h.line([h.end, b1], [d, b1], [d, b0], [h.end, b0]), 4.9, top, 0.015, '#bdbdb7', 'siding', '#989892')];
};
const garage = (): RoofPart[] => {
  const { a0, a1, b0, b1, front, annex: A } = G, S = K.front(a0, a1, b1), F = S.F, L = F.length, w = 0.6;
  return [
    ...[a0, a1 - w].flatMap((a) => [K.block4(a - 0.05, b1 - 0.5, a + w + 0.05, b1 + 0.1, 0, front - 0.12, '#7a4b3d', 'brick', '#a08a78'), K.slab(a - 0.08, b1 - 0.52, a + w + 0.08, b1 + 0.13, 2.72, 2.88, '#a59d8c'), K.slab(a - 0.1, b1 - 0.55, a + w + 0.1, b1 + 0.16, front - 0.12, front, '#6d4336')]), K.course([[a0 + w, b1], [a1 - w, b1]], 3.35, 3.95, 0.02, '#86503f', 'brick', '#a08a78'), K.on(S, a0 + w, a1 - w, 2.72, 3.38, 0.1, '#1f2122'),
    K.on(S, a0 + w, a1 - w, 0.02, 2.7, 0.03, '#5f5149'), ...nearOnly([...range(5).map((i) => K.on(S, a0 + w, a1 - w, 0.02 + (i + 1) * 0.45 - 0.012, 0.02 + (i + 1) * 0.45 + 0.012, 0.036, '#3c322e')), ...painted(F, range(6).flatMap((j) => range(6).map((i): Pt[] => { const s = w + 0.14 + i * ((L - 2 * w - 0.2) / 6), y = 0.1 + j * 0.45; return [[s, y], [s + 0.62, y], [s + 0.62, y + 0.29], [s, y + 0.29]]; })), '#6c5d55', 0.036)]),
    K.course([[a1, b1 - 0.5], [a1, b0], [A.a, b0], [A.a, A.b], [a0, A.b], [a0, b1 - 0.5]], 0, A.top - 0.1, 0.012, '#8c8d8a', 'stone', '#a4a5a2'), K.slab(A.a - 0.1, b0 - 0.1, a0 + 0.1, A.b + 0.12, A.top - 0.12, A.top + 0.05, '#26282a'), K.slab(a0 - 0.05, b0 - 0.1, a1 + 0.05, b1 - 0.4, G.top - 0.14, G.top + 0.05, '#2b2d30'), ...K.pipe(K.front(A.a, a0, A.b), a0 - 0.3, 0.1, 2.5, '#26282a'),
    K.slab(-166.65, b1 - 0.02, -161.85, 9.42, 0, 0.115, '#827d74'), K.slab(-171.95, 0.8, -170.85, 1.8, 0, 0.115, '#6b6a52'), ...pickets(K, [[-174.2, 3.1], [-172.2, 3.1], [-170.2, 3.1], [-170.1, 0.3], [-170.0, A.b + 0.1]], 0, 1.35, '#6b5a4b', { pitch: 0.24, width: 0.13, post: 0.05 }),
  ];
};
const yard = (): RoofPart[] => {
  const iron = (...p: readonly (readonly [number, number])[]): RoofPart[] => K.fence(p.map(([d, b]): P3 => [X(d), b, 0.02]), 1.3, IRON, { pitch: 0.13, width: 0.025, thick: 0.02, rail: 0.05 });
  return [slab(3.2, 6.35, 4.6, 9.42, 0, 0.12, '#98938a'), K.bed(X(1.4), 7.2), ...iron([0.05, 9.05], [1.5, 9.05], [3.1, 9.05]), ...iron([4.75, 9.05], [5.6, 9.05], [5.6, 7.0]), slab(1.6, 5.4, 2.3, 6.1, 0.05, 0.8, '#77797a'), ...dustbin(K, X(0.7), 5.75, '#26364a'), ...nearOnly(painted(h.frontOf(1.6, 2.3, 6.1).F, [disc(0.35, 0.42, 0.27, 10)], '#4a4c4d', 0.01))];
};

export default {
  osm: SO_65.osm, name: '65 Baldwin Street',
  style: 'blank', wall: BRICK, roof: '#5d5955', trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(4.33), T.wall), width: 0.9, height: 3.4, shape: 'rect' }],
  roofParts: [...h.roof(), ...h.dormer(), ...h.oriel(), ...h.porch(T.posts[0], '#6d5a4b'), ...shutters(), ...ground(), ...side(), ...garage(), ...h.rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
