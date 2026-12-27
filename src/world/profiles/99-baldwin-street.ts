import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { backWindows, lowRoof, pickets } from './kit/baldwin-south-east.ts';
import { canopy, cottage } from './kit/baldwin-south-east-cottages.ts';
import { PAIR_101 as T, SO_99 } from './kit/baldwin-south-east-plan.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';

const STONE = '#ada697', JOINT = '#8d8679', BLACK = '#25282a', CEDAR = '#a87442', METAL = '#a39d90', RIB = '#847f74', f = T.floor[0], end = T.end[0], top = T.tall.top;
const h = cottage(SO_99, T.party, -1, { brick: STONE, mortar: JOINT, surface: 'rough-stone' }), { K, X, slab, on, H } = h, wall = h.frontOf(0, end, T.wall), q = { frame: BLACK, sill: '#b5b2a6', rail: 0 };

const front = (): RoofPart[] => {
  for (const [y0, y1] of [[5.28, 6.95], [8.24, 9.92]] as const) { K.sash(wall, X(2.22), X(3.14), y0, y1, { ...q, lights: 2 }); K.sash(wall, X(4.66), X(5.12), y0 + 0.22, y1 - 0.12, q); }
  K.sash(wall, X(2.22), X(3.2), 1.95, 3.8, { ...q, lights: 2 }); K.sash(wall, X(2.2), X(3.12), 0.3, 0.82, { ...q, sill: false });
  const leaf = (p: number, r: number, y0: number, y1: number): RoofPart[] => [...K.door(wall, X(p), X(r), y0, y1, { frame: BLACK, leaf: '#2a2526', knob: 'r' }), ...nearOnly([on(wall, X(p) - 0.12, X(r) + 0.12, y1 - 0.46, y1 - 0.42, 0.1, '#17191a')])];
  return [
    ...leaf(0.42, 1.72, f, 3.86), ...leaf(4.18, 5.1, 0.1, 2.62), ...nearOnly([on(wall, X(2.2), X(3.16), 6.28, 6.33, 0.09, BLACK), on(wall, X(2.2), X(3.16), 9.3, 9.35, 0.09, BLACK), on(wall, X(4.95), X(5.2), 1.6, 1.95, 0.1, '#9ea2a2')]), ...K.pipe(wall, X(0.12), T.canopy.y1, top - 0.35, BLACK, 0.25), ...K.pipe(wall, X(end - 0.1), T.canopy.y1, top - 0.35, '#b9b7ad'),
  ];
};
const shell = (): RoofPart[] => {
  const ribs = (S: Side, y0: number, y1: number): RoofPart => ({ type: 'scoreLines', dir: 'courses', pitch: 0.16, width: 0.03, out: 0.03, colour: RIB, faces: [[S.F.at3(0.05, 0, y0), S.F.at3(S.F.length - 0.05, 0, y0), S.F.at3(S.F.length - 0.05, 0, y1), S.F.at3(0.05, 0, y1)]] });
  const inner = h.inside(0, T.tall.b, T.wall), outer = h.outside(end, T.tall.b, T.wall), back = h.backOf(0, end, T.tall.b);
  return [
    K.course(h.line([0, T.tall.b], [0, T.wall]).reverse(), 6.9, top - 0.05, 0.02, METAL, 'metal'), ribs(inner, 7.0, top - 0.1), K.course(h.line([end, T.wall], [end, T.tall.b], [0, T.tall.b]), 0, top - 0.05, 0.02, METAL, 'metal'), ribs(outer, 0.3, top - 0.1), ribs(back, 6.7, top - 0.1),
    H(BLACK, ...[-0.04, end + 0.1].flatMap((d): P3[] => [[d, T.wall - 0.1, top - 0.32], [d, T.wall + 0.42, top - 0.22], [d, T.wall + 0.42, top + 0.02], [d, T.wall - 0.1, top + 0.18]])), slab(0, T.tall.b - 0.08, end + 0.1, T.wall, top - 0.03, top + 0.06, '#5a5d5f'), slab(0, T.tall.b - 0.12, end + 0.12, T.tall.b - 0.02, top - 0.24, top + 0.1, BLACK),
    ...[-0.03, end + 0.03].map((d) => H(BLACK, ...[d - 0.06, d + 0.06].flatMap((e): P3[] => [[e, T.wall + 0.36, top - 0.2], [e, T.wall + 0.36, top + 0.14], [e, T.wall - 0.3, top + 0.4], [e, T.tall.b, top + 0.16], [e, T.tall.b, top - 0.2]]))),
  ];
};
const stoop = (): RoofPart[] => [
  slab(0.3, T.wall - 0.05, 1.86, T.landing, 0, f - 0.05, '#4a3a2c'), slab(0.3, T.wall - 0.05, 1.88, T.landing + 0.03, f - 0.05, f, CEDAR), ...K.flight(...h.span(0.36, 1.8), T.landing + 0.03, f, 6, 0.27, '#5b4632', '#ad8250'),
  ...pickets(K, [[X(1.86), T.wall + 0.1], [X(1.86), T.landing]], f, 0.95, CEDAR, { post: 0.05, caps: BLACK }), h.H(CEDAR, ...[0.22, 0.28].flatMap((d): P3[] => [[d, T.wall + 0.1, 0], [d, 7.4, 0], [d, 7.4, 1.0], [d, T.landing, f + 0.95], [d, T.wall + 0.1, f + 0.95]])), h.H(CEDAR, ...[1.84, 1.92].flatMap((d): P3[] => [[d, T.landing, f + 0.8], [d, 7.4, 0.86], [d, T.landing, f + 0.94], [d, 7.4, 1.0]])), ...[0.25, 1.88].map((d) => slab(d - 0.05, 7.36, d + 0.05, 7.46, 0, 1.1, CEDAR)),
];
const rear = (): RoofPart[] => {
  const D = T.deck, R = T.rear, N = h.backOf(0, end, T.tall.b), M = h.backOf(0, D.d, D.b), Q = h.backOf(0, R.d, R.b), dark = { frame: BLACK };
  backWindows(h, N, [[1.0, 1.6, 6.75, 8.95], [3.7, 0.9, 7.6, 9.1]], dark); backWindows(h, M, [[0.6, 0.9, 3.9, 5.4], [2.1, 0.9, 3.9, 5.4]], dark); K.sash(Q, X(0.5), X(1.6), 1.0, 2.1, { frame: BLACK, rail: 0, lights: 2 });
  return [
    ...lowRoof(h, 0, D.d, D.b, T.tall.b, D.top, '#5a5d5f', BLACK), ...pickets(K, [[X(0.08), D.b + 0.05], [X(D.d - 0.05), D.b + 0.05], [X(D.d - 0.05), T.tall.b - 0.1]], D.top + 0.05, 0.95, CEDAR, { post: 0.05 }), ...lowRoof(h, 0, R.d, R.b, D.b, R.top, '#5a5d5f', BLACK), ...K.door(Q, X(2.1), X(3.0), 0.02, 2.1, { frame: BLACK, leaf: '#2a2526', panes: [[0.15, 0.4, 0.85, 0.92]] }),
    K.course(h.line([D.d, T.tall.b], [D.d, D.b], [0, D.b]), 0, D.top - 0.1, 0.02, METAL, 'siding', RIB), K.course(h.line([R.d, D.b], [R.d, R.b], [0, R.b]), 0, R.top - 0.1, 0.02, METAL, 'siding', RIB),
  ];
};
const yard = (): RoofPart[] => {
  const cap = (d: number, b: number): RoofPart => slab(d - 0.08, b - 0.08, d + 0.08, b + 0.08, 1.24, 1.34, BLACK), board = (p: readonly [number, number], r: readonly [number, number]): RoofPart[] => K.boards([X(p[0]), p[1]], [X(r[0]), r[1]], 1.12, CEDAR, '#805930');
  return [K.paving(X(1.65), 7.4, X(0.45), 9.35, '#a09c93'), ...board([5.1, 9.12], [1.9, 9.12]), ...board([0.22, 7.5], [0.22, 9.1]), ...nearOnly([cap(5.1, 9.12), cap(3.5, 9.12), cap(1.9, 9.12), cap(0.22, 9.1)]), ...board([5.1, 5.6], [5.1, 9.05]), ...dustbin(K, X(2.6), 7.0, '#26364a'), ...dustbin(K, X(3.3), 7.0, '#1f2224')];
};

export default {
  osm: SO_99.osm, name: '99 Baldwin Street',
  style: 'blank', wall: STONE, roof: '#5a5d5f', trim: BLACK, glass: GLASS, surface: 'rough-stone', mortar: JOINT,
  doors: [{ wall: K.ab(X(1.07), T.wall), width: 1.1, height: 3.6, shape: 'rect' }, { wall: K.ab(X(4.64), T.wall), width: 0.8, height: 2.5, shape: 'rect' }],
  roofParts: [...front(), ...shell(), ...canopy(h, end), ...stoop(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
