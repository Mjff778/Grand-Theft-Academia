import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { turned } from './kit/baldwin-north-gables.ts';
import { CONCRETE, GLASS, IRON, nearOnly, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { cornice, sideGable } from './kit/spadina-crescent-pieces.ts';
import { archWall, cheeks, lintel, porchBox, voussoirs } from './kit/spadina-harbord-arches.ts';
import { gableKit } from './kit/spadina-harbord-gables.ts';
import { H608 as H, LOGGIA_608 as L, NO_608, REAR_608 as R } from './kit/spadina-harbord-plan.ts';
import { deck, pickets } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#845546', SEAM = '#94806f', STONE = '#7b6455', PALE = '#8c7463', JOINT = '#54443a', HUNG = '#94593f', TRIM = '#5a4138', TILES = '#4c4c4d', LINE = '#393a3b', BLACK = '#2a2826', METAL = '#3f4245', ROOF = '#505256';
const h = gableKit(NO_608, H, { brick: BRICK, mortar: SEAM, frame: BLACK, sill: PALE, shade: '#3a2b25', tiles: TILES, line: LINE, hung: HUNG, joint: '#6b3e2c', trim: TRIM, soffit: '#40332c' }, 0.3), { K } = h, { slab, hull, on } = K, A = H.arch, f = H.front, t = 0.045;
const x0 = A.c - A.half, x1 = A.c + A.half, W = K.lift(h.W, t), C = K.lift(h.canted, t), [Q, P] = [H.cut![1], H.cut![0]], left: AB[] = [[H.a0, -4.2], [...Q], [...P], [x0, f]], right: AB[] = [[x1, f], [H.a1, f], [H.a1, -4.2]], M = { colour: STONE, kind: 'rough-stone', mortar: JOINT } as const, mid = C.F.length / 2;

const walls = (): RoofPart[] => {
  const y = L.floor, upper: AB[] = [[H.a0, -4.2], [...Q], [...P], [L.a0, f]];
  K.sash(W, 26.88, 28.14, 1.9, 3.28, { rail: 0 }); K.sash(W, 26.88, 28.14, 3.42, 3.92, { rail: 0, sill: false }); K.sash(W, 26.88, 28.14, 5.32, 7.12, { rail: 0, sill: false }); K.sash(C, mid - 0.27, mid + 0.27, 1.9, 3.28); K.sash(C, mid - 0.27, mid + 0.27, 3.42, 3.92, { rail: 0, sill: false }); K.sash(C, mid - 0.27, mid + 0.27, 5.32, 7.12, { rail: 0, sill: false });
  for (const [a, b] of [[26.9, 27.46], [27.52, 28.08]] as const) K.sash(K.lift(h.W, 0.09), a, b, 0.42, 1.06, { rail: 0, sill: false, frame: '#d2d1ca' }); K.sash(K.lift(h.canted, 0.09), mid - 0.25, mid + 0.25, 0.42, 1.06, { rail: 0, sill: false, frame: '#d2d1ca' });
  h.along(1, [-6.0, -9.2, -13.6], [[2.1, 3.7], [5.2, 6.7]]); h.along(-1, [-5.4, -7.6], [[2.1, 3.7], [5.2, 6.7]], 0.7);
  return [
    ...[left, right].flatMap((p) => [K.course(p, 0, 0.3, t + 0.09, PALE), K.course(p, 0.3, 1.35, t + 0.03, STONE, 'rough-stone', JOINT), K.course(p, 1.35, 1.6, t + 0.09, PALE), K.course(p, 1.6, A.top + 0.04, t, STONE, 'rough-stone', JOINT)]), K.course([[H.a0, -4.2], [...Q], [...P], [H.a1, f], [H.a1, -4.2]], A.top + 0.04, y, t, STONE, 'rough-stone', JOINT),
    K.course(upper, y, H.top, t, STONE, 'rough-stone', JOINT), K.course([[H.a0, -4.2], [...Q], [...P], [H.a1, f]], 5.12, 5.28, t + 0.07, PALE), ...cornice(K, [[H.a0, -3.6], [...Q], [...P], [H.a1, f]], 7.5, 7.82, 0.26, TRIM, 6),
    ...nearOnly([0, 1].flatMap((r) => range(9).filter((i) => (i + r) % 2 === 0).map((i) => on(W, 26.12 + i * 0.31, 26.41 + i * 0.31, 4.44 + r * 0.31, 4.74 + r * 0.31, 0.05, PALE)))), on(W, 26.88, 28.14, 3.28, 3.42, 0.06, PALE), on(C, mid - 0.27, mid + 0.27, 3.28, 3.42, 0.06, PALE), lintel(W, 26.88, 28.14, 3.94, 0.34, PALE, 0.2), lintel(C, mid - 0.27, mid + 0.27, 3.94, 0.34, PALE), lintel(W, 26.88, 28.14, 7.14, 0.32, PALE, 0.2), lintel(C, mid - 0.27, mid + 0.27, 7.14, 0.32, PALE),
    ...K.pipe(K.west(H.a0, -9, Q[1]), -3.7, 0.2, 8.1, '#3a3532'),
  ];
};
const entrance = (): RoofPart[] => {
  const B = K.front(x0, x1, A.b), V = K.front(L.a0, L.a1, L.b), y0 = L.floor, y1 = L.head;
  K.sash(V, 29.5, 30.3, y0 + 0.3, y1 - 0.2, { sill: false });
  return [
    ...archWall(W, A, A.top + 0.05, M, 0.36, 0.01), ...voussoirs(W, A, [PALE, STONE, '#735c4e'], { deep: 0.42, k: 11, out: 0.08, hood: PALE }), ...([[x0, -1], [x1, 1]] as const).flatMap(([a, k]) => [on(W, Math.min(a, a + k * 0.62), Math.max(a, a + k * 0.62), A.spring - 0.2, A.spring, 0.14, PALE), on(W, Math.min(a, a + k * 0.6), Math.max(a, a + k * 0.6), 1.6, 2.0, 0.12, PALE), ...nearOnly([0.1, 0.27, 0.44].flatMap((d) => turned(K, a + k * d, f + 0.1, [[2.0, 0.075], [A.spring - 0.2, 0.075]], '#8f7766', 6)))]),
    ...porchBox(K, x0, x1, A.b, f, H.floor, A.top + 0.03, PALE, '#43352d'), ...K.door(B, 29.45, 30.45, H.floor, 3.9, { frame: '#3d2a22', leaf: '#4c3429', panes: [[0.18, 0.35, 0.82, 0.93]], light: 0.4, knob: 'l' }), on(B, 29.08, 29.4, H.floor + 0.7, 3.4, 0.05, '#3d2a22'), on(B, 30.5, 30.82, H.floor + 0.7, 3.4, 0.05, '#3d2a22'),
    ...K.flight(x0, x1, f, H.floor, 6, 0.32, PALE, '#988070'), slab(x0 - 0.05, f, x1 + 0.05, f + 0.05, 0, H.floor, PALE), ...cheeks(K, [[x0 - 0.38, x0], [x1, x1 + 0.38]], f + 0.02, f + 2.0, H.floor + 0.55, 0.75, '#6d614d'),
    hull(BRICK, ...[L.b, f - 0.02].flatMap((b): P3[] => [[L.a0, b, y1], [L.a1 - 0.02, b, y1], [L.a0, b, H.top], [L.a1 - 0.02, b, H.top]])), K.course([[L.a0, f], [L.a1, f], [L.a1, L.b]], y1, H.top, t, STONE, 'rough-stone', JOINT), slab(L.a0, L.b, L.a1, f, y0 - 0.02, y0 + 0.05, '#6d6258'),
    K.block4(31.28, f - 0.45, L.a1 + 0.02, f + 0.03, y0, y1 + 0.02, STONE, 'rough-stone', JOINT), slab(L.a0, f - 0.24, 31.3, f + 0.04, y0, 5.3, PALE), ...turned(K, 30.1, f - 0.1, [[5.3, 0.17], [5.42, 0.13], [y1 - 0.35, 0.12], [y1 - 0.25, 0.17], [y1, 0.2]], PALE),
  ];
};
const roofs = (): RoofPart[] => {
  const S = R.side, N = K.west(S.a, S.b0, S.b1);
  K.sash(N, -10.6, -9.8, 5.2, 6.8); K.sash(N, -14.4, -13.6, 5.2, 6.8); K.sash(N, -14.4, -13.6, 2.0, 3.6);
  return [
    ...h.gable({ windows: [[27.35, 27.86], [27.92, 29.02], [29.08, 29.59]], y0: 8.32, y1: 9.28, frame: '#54392f', ledge: 9.58, boards: 0.34 }), ...h.roof(H.back + 0.05), ...sideGable(K, -1, { a: S.a, b0: S.b0, b1: S.b1, eave: S.eave, ridge: S.ridge, in: 28.4 }, TILES, LINE, TRIM, BRICK, SEAM),
    ...K.stack(S.a + 0.1, -12.15, 0.55, 0.9, 3.0, 12.0, BRICK, SEAM, '#3a2b25', 2), ...h.chimney(25.6, -5.6, 10.3, 0.5, 0.75, 1), ...h.sideDormer(1, -10.8, 2.4, 10.4, 11.2), slab(29.6, -8.6, 30.4, -7.7, 10.0, 10.7, '#3a3c3e'),
  ];
};
const rear = (): RoofPart[] => {
  const y = R.top, st = R.strip, N = K.east(R.a1, R.b, H.back), S = K.west(R.a0, R.b, R.step.b), B = K.back(R.a0, st.a1, st.b), at = (b: number): number => st.y1 + ((b - st.b) / (R.b - st.b)) * (st.y0 - st.y1);
  for (const b of [-18.6, -22.4, -26.6]) for (const [y0, y1] of [[1.6, 3.0], [4.9, 6.4], [8.0, 9.5]] as const) { K.sash(N, b - 0.45, b + 0.45, y0, y1); if (b < -20) K.sash(S, b - 0.45, b + 0.45, y0, y1); }
  for (const [y0, y1] of [[0.4, 2.6], [3.6, 5.9], [6.7, 8.8]] as const) { K.sash(B, 23.4, 25.6, y0, y1, { rail: 0, lights: 2, sill: false }); K.sash(B, 27.4, 29.6, y0, y1, { rail: 0, lights: 2, sill: false }); }
  return [
    ...deck(K, R.step.a, R.step.b, R.a1, H.back - 0.05, y, ROOF, '#3f4144'), ...deck(K, R.a0, R.b, R.a1, R.step.b, y, ROOF, '#3f4144'),
    ...([[24.4, -21.8], [25.2, -24.4], [27.6, -21.6], [28.0, -24.0], [29.8, -20.6]] as const).map(([a, b]) => slab(a - 0.4, b - 0.4, a + 0.4, b + 0.4, y, y + 0.28, '#a3abad')), ...([[30.4, -19.2], [29.0, -18.4], [28.2, -17.9]] as const).map(([a, b]) => slab(a - 0.45, b - 0.4, a + 0.45, b + 0.4, y, y + 0.85, '#8d9192')), slab(24.0, -19.4, 25.0, -17.2, y, y + 0.35, '#8f989b'),
    ...K.slope([[R.a0 - 0.05, st.b - 0.1, at(st.b - 0.1)], [st.a1 + 0.05, st.b - 0.1, at(st.b - 0.1)], [st.a1 + 0.05, R.b, st.y0], [R.a0 - 0.05, R.b, st.y0]], ROOF, LINE, 0.12), ...range(4).map((i) => { const a = 23.4 + i * 1.85; return hull('#8b979c', ...[-32.0, -30.6].flatMap((b): P3[] => [[a, b, at(b)], [a + 0.9, b, at(b)], [a, b, at(b) + 0.12], [a + 0.9, b, at(b) + 0.12]])); }),
    hull(METAL, ...[[st.b, st.y1 - 0.2], [R.b, st.y1 - 0.2], [R.b, st.y0 - 0.1]].flatMap(([b, z]): P3[] => [[R.a0 + 0.02, b!, z!], [st.a1 - 0.02, b!, z!]])), K.course([[st.a1, R.b], [st.a1, st.b], [R.a0, st.b], [R.a0, R.b]], 0, st.y1 - 0.06, 0.03, METAL, 'metal', '#2f3235'),
    ...[3.3, 6.4].flatMap((z) => [slab(23.0, st.b - 1.3, 30.0, st.b, z, z + 0.16, '#5b5e61'), ...K.fence([[23.05, st.b, z + 0.16], [23.05, st.b - 1.25, z + 0.16], [29.95, st.b - 1.25, z + 0.16], [29.95, st.b, z + 0.16]], 1.0, '#46494c')]), ...[23.1, 29.9].map((a) => slab(a - 0.06, st.b - 1.3, a + 0.06, st.b - 1.18, 0, 6.4, '#46494c')),
  ];
};
const yard = (): RoofPart[] => {
  const edge = (a0: number, b0: number, a1: number, b1: number): RoofPart[] => { const n = Math.max(2, Math.round(Math.hypot(a1 - a0, b1 - b0) / 0.45)); return nearOnly(range(n).map((i) => { const a = a0 + ((a1 - a0) * (i + 0.5)) / n, b = b0 + ((b1 - b0) * (i + 0.5)) / n; return slab(a - 0.2, b - 0.12, a + 0.2, b + 0.12, 0, 0.16 + 0.04 * (i % 2), '#b3afa3'); })); };
  return [
    K.paving(29.0, -0.4, 31.0, 5.35, CONCRETE), slab(25.6, -0.6, 28.4, 0.6, 0, 0.11, '#4b4035'), slab(25.6, 3.0, 28.4, 4.2, 0, 0.11, '#4b4035'), ...edge(25.5, 0.75, 28.6, 0.75), ...edge(25.5, 2.85, 28.6, 2.85), ...edge(28.55, 3.0, 28.55, 4.3),
    ...shrub(K, 27.6, -0.2, 0.5, 0.45, 6081), ...shrub(K, 26.2, -0.1, 0.4, 0.8, 6082, ['#6f6a4a', '#7d7650', '#55523a']), ...shrub(K, 26.4, 3.6, 0.45, 0.6, 6083), ...shrub(K, 27.7, 3.7, 0.5, 0.5, 6084, ['#5f7a35', '#74893c', '#4a612b']), ...pickets(K, [[22.4, -2.9], [25.0, -2.9]], 1.7, IRON, { pitch: 0.14 }),
  ];
};

export default {
  osm: NO_608.osm, name: '608 Spadina Avenue',
  style: 'blank', wall: BRICK, roof: TILES, trim: PALE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(29.95, A.b), width: 0.95, height: 3.6, shape: 'rect' }],
  roofParts: [...walls(), ...entrance(), ...roofs(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
