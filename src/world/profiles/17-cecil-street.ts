import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, letters, nearOnly, painted, range, shrub, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { D17 as D, NO_17 } from './kit/cecil-east-plan.ts';
import { duplexKit, type Half } from './kit/cecil-duplexes.ts';
import { bayLights } from './kit/ross-gables.ts';

const TAN: Half = { colour: '#a09376', mortar: '#8e826a' }, BROWN: Half = { colour: '#7b6954', mortar: '#6b5a45' }, STONE = '#8f8b84', WHITE = '#cfcec8', RUST = '#5f3d31', GREEN = '#3c5346', IRON = '#26282a';
const T = duplexKit(NO_17, D, { brick: BROWN.colour, mortar: BROWN.mortar, frame: WHITE, sill: false }, { roofs: [{ tiles: '#6d5546', line: '#5c483b' }, { tiles: '#53655a', line: '#45554c' }], eaves: '#5b4034' }), { K, face: S } = T, w = D.wings[0]!;

const corner = (): RoofPart[] => {
  const p = D.party, side = K.lift(K.west(D.a0, w.b, D.wall), 0.085), path = [[w.a1, D.back], [w.a1, w.b], [D.a0, w.b], [D.a0, D.wall], [p, D.wall]] as const;
  for (const [b, y0, y1, h] of [[-2.7, 4.75, 6.3, 0.75], [-5.25, 5.15, 6.25, 0.36], [-7.9, 4.75, 6.25, 0.68], [-11.1, 4.95, 6.2, 0.55], [-2.75, 1.95, 3.6, 0.75], [-7.85, 1.9, 3.55, 0.7]] as const) { K.sash(side, b - h, b + h, y0, y1, { lights: h > 0.5 ? 2 : undefined }); }
  const box = [[7.2, D.wall], [7.55, 0.3], [10.45, 0.3], [10.8, D.wall]] as const, chevron = (c: number, k: 1 | -1): Pt[][] => range(11).map((i): Pt[] => { const y = 1.5 + i * 0.16, s = side.s(c); return [[s, y], [s + k * 0.64, y + 0.34], [s + k * 0.64, y + 0.352], [s, y + 0.012]]; });
  return [
    T.coat(path, 1.0, TAN), K.course(path, 0, 1.05, 0.1, STONE, 'rough-stone', '#736f69'), ...nearOnly([-2.75, -7.85].flatMap((b) => [K.on(side, b - 0.5, b + 0.5, 0.35, 0.95, 0.07, WHITE), K.on(side, b - 0.43, b + 0.43, 0.42, 0.88, 0.08, GLASS), K.on(side, b - 0.95, b + 0.95, b > -5 ? 1.8 : 1.75, b > -5 ? 1.94 : 1.89, 0.06, '#7e7055')])),
    K.on(side, -6.12, -4.5, 1.42, 4.1, 0.03, '#2d2925'), K.on(side, -6.0, -4.62, 1.45, 3.5, 0.07, '#5a3a2f'), K.on(side, -6.0, -4.62, 3.55, 4.02, 0.06, '#3b3f39'), ...nearOnly([...letters(side.F, side.s(-5.31), 3.64, 0.3, '204', '#c4c2b8', 0.066, 1.2), K.on(side, -5.316, -5.304, 1.46, 3.49, 0.076, '#2d2925'), ...painted(side.F, [...chevron(-5.31, 1), ...chevron(-5.31, -1)], '#472d24', 0.074), ...[-6.35, -4.3].map((b) => K.on(side, b - 0.09, b + 0.09, 2.7, 3.15, 0.2, '#2c2e2e'))]),
    ...range(7).map((i) => K.slab(D.a0 - 0.26 - 0.19 * i, -6.05, D.a0 + 0.05, -4.55, 0, 1.42 - (1.42 / 8) * i, '#98948c')), ...[-6.0, -4.6].flatMap((b) => K.fence([[D.a0 - 0.12, b, 1.4], [D.a0 - 1.36, b, 0.25]], 0.9, '#5a3b33', { pitch: 0.16 })),
    K.on(side, -12.3, -9.7, 0, 2.9, 0.03, '#6b3d3a'), K.on(side, -12.2, -9.8, 0.02, 2.3, 0.06, '#b5b2aa'), K.on(side, -12.2, -9.8, 2.34, 2.85, 0.06, '#8d6460'), ...nearOnly([...range(3).map((i) => K.on(side, -12.2, -9.8, 0.58 * (i + 1) - 0.01, 0.58 * (i + 1) + 0.01, 0.067, '#8f8c85')), ...range(16).map((i) => { const b = -11.95 + (i % 4) * 0.58, y = 0.1 + Math.floor(i / 4) * 0.57; return K.on(side, b, b + 0.42, y, y + 0.38, 0.068, '#aba89f'); })]),
    K.course(box, 0, 1.95, 0.09, STONE, 'rough-stone', '#736f69'), K.hull('#8d8a83', ...box.flatMap(([a, b]): P3[] => [[a, b, 0], [a, b, 1.95]])), K.hull(WHITE, ...box.flatMap(([a, b]): P3[] => [[a, b, 1.95], [a, b, 3.68]])), ...bayLights(K, box, [[2.1, 3.55]], { half: 1.3, side: 0.14, frame: WHITE, lights: 3, sill: false, rail: 0 }, 0.02), K.course(box, 1.9, 2.02, 0.12, '#75695a'),
    ...((): RoofPart[] => { const y0 = 3.66, y1 = 4.65, foot: P3[] = [[7.0, D.wall, y0], [7.35, 0.5, y0], [10.65, 0.5, y0], [11.0, D.wall, y0]], top: P3[] = [[7.75, D.wall + 0.05, y1], [10.25, D.wall + 0.05, y1]]; return [K.hull('#5f4136', ...foot, ...top, ...foot.map(([a, b]): P3 => [a, b, y0 - 0.07])), K.slates([[foot[1]!, foot[2]!, top[1]!, top[0]!], [foot[0]!, foot[1]!, top[0]!], [foot[2]!, foot[3]!, top[1]!]], 0.18, '#4e352c')]; })(),
    ...nearOnly([K.on(S, 8.55, 9.6, 0.4, 1.0, 0.8, WHITE, 0.6), K.on(S, 8.64, 9.51, 0.48, 0.92, 0.82, GLASS, 0.6)]), ...T.framed(S, 6.85, 7.3, 5.65, 6.35, '#8a7a5d', { rail: 0 }), ...T.framed(S, 8.25, 9.95, 4.9, 6.3, '#8a7a5d', { lights: 2, rail: 0.35 }), ...T.framed(S, 11.0, 11.45, 5.65, 6.35, '#8a7a5d', { rail: 0 }), ...K.pipe(S, D.party, 0.2, D.eave - 0.2, GREEN, 0.4),
  ];
};
const neighbour = (): RoofPart[] => {
  const E = K.lift(K.east(D.a1, D.back, D.wall), 0.085); for (const [b, y0, y1, h] of [[-2.8, 1.8, 2.9, 0.3], [-6.4, 4.7, 5.8, 0.4]] as const) K.sash(E, b - h, b + h, y0, y1);
  T.rear();
  return [
    T.coat([[D.party, D.wall], [D.a1, D.wall], [D.a1, D.back]], 0, BROWN), ...T.framed(S, 13.7, 15.2, 4.85, 6.15, '#6f5d47', { lights: 2 }), ...T.framed(S, 13.7, 15.4, 1.9, 3.28, '#6f5d47', { lights: 3 }), ...T.framed(S, 17.95, 18.65, 5.15, 6.2, '#6f5d47', { frame: '#4a4a48' }),
    ...K.door(S, 17.9, 18.9, 0.75, 2.75, { frame: '#5b4a3c', leaf: '#6b5745', panes: [[0.2, 0.45, 0.8, 0.94]] }), K.hull('#7d3a36', [16.9, D.wall, 3.5], [19.35, D.wall, 3.5], [16.75, 0.75, 2.98], [19.5, 0.75, 2.98], [16.9, D.wall, 3.44], [19.35, D.wall, 3.44], [16.75, 0.75, 2.86], [19.5, 0.75, 2.86]), ...nearOnly([K.slab(16.75, 0.72, 19.5, 0.77, 2.8, 2.93, '#bdbbb3')]),
    ...T.stoop(17.1, 19.4, 17.75, 18.95, 0.75, 1.05, 4, '#98938b', '#a7a298', IRON), ...shrub(K, 12.6, 0.35, 0.42, 3.1, 11),
  ];
};

export default {
  osm: D.osm, name: '17 Cecil Street', style: 'blank', wall: BROWN.colour, roof: '#53655a', trim: WHITE, glass: GLASS, surface: 'brick', mortar: BROWN.mortar,
  doors: [{ wall: K.ab(18.4, D.wall), width: 1.0, height: 2.75, shape: 'rect' }, { wall: K.ab(D.a0, -5.31), width: 1.4, height: 3.6, shape: 'rect' }],
  roofParts: [...T.roof(), ...corner(), ...neighbour(), ...K.joinery()],
} satisfies BuildingProfile;
