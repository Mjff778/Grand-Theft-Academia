import type { BuildingProfile, FacadeRule, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { nearOnly } from './kit/near-only.ts';
import { ab, CENTRE, DEEP, HALF, LINK, PAVILION, PLAIN, RANGE, rect, SPINE, TOP } from './kit/whitney-block-plan.ts';
import { doors } from './kit/whitney-block-ground.ts';
import { bar, cellarPair, course, cut, DRESS, dressed, frieze, GLASS, JOINT, mainPair, pointed, range, STONE, tracery, UPPER, upperPairs, wall, type Wall, type Way } from './kit/whitney-block-stone.ts';
import { tower, towerWindows } from './kit/whitney-block-tower.ts';


const ROOF = '#999b96';
const METAL = '#c9ccca';
const { north: N, first: F, second: M, south: S } = RANGE;
const RANGES = [N, F, M, S] as const, BOTH = [-1, 1] as const;

const ends = RANGES.flatMap((b) => [wall('w', -HALF, b, 2 * DEEP), wall('e', HALF, b, 2 * DEEP)]);
const [endN, endFw, endFe, endM, endS] = [[ends[0]!, ends[1]!], ends[2]!, ends[3]!, [ends[4]!, ends[5]!], [ends[6]!, ends[7]!]] as const;
const centres = [wall('n', CENTRE.north, 0, 2 * CENTRE.half), wall('s', CENTRE.south, 0, 2 * CENTRE.half)];
const FRONT_AT = (PAVILION + CENTRE.half) / 2, fronts = BOTH.flatMap((d) => [wall('n', N - PLAIN, d * FRONT_AT, PAVILION - CENTRE.half), wall('s', S + PLAIN, d * FRONT_AT, PAVILION - CENTRE.half)]);
const COURT_AT = (PAVILION + SPINE) / 2, court = (way: Way, line: number): Wall[] => BOTH.map((d) => wall(way, line, d * COURT_AT, PAVILION - SPINE));
const courts = [...court('s', N + PLAIN), ...court('n', F - PLAIN), ...court('s', F + PLAIN), ...court('n', M - PLAIN), ...court('s', M + PLAIN), ...court('n', S - PLAIN)];
const spines = ([[N, F], [F, M]] as const).flatMap(([p, q]) => [wall('w', -SPINE, (p + q) / 2, q - p - 2 * PLAIN), wall('e', SPINE, (p + q) / 2, q - p - 2 * PLAIN)]);
const FLANK_AT = (HALF + PAVILION) / 2, flank = (way: Way, line: number): Wall[] => BOTH.map((d) => wall(way, line, d * FLANK_AT, HALF - PAVILION));
const streetFlanks = [...flank('n', N - DEEP), ...flank('s', S + DEEP)], yardFlanks = [...flank('s', N + DEEP), ...flank('n', F - DEEP), ...flank('s', F + DEEP), ...flank('n', M - DEEP), ...flank('s', M + DEEP), ...flank('n', S - DEEP)];
const OPEN = new Set([1, 3, 8, 10]);
const link = (way: 'w' | 'e', p: number, q: number): Wall => wall(way, way === 'w' ? LINK.west : LINK.east, (p + q) / 2, q - p - 2 * DEEP);
const links = [link('w', N, F), link('w', F, M), link('e', F, M), link('e', M, S)];

const CELLAR = { sill: 0.3, w: UPPER.w, h: 1.15 }, MAIN = { sill: 2.9, w: UPPER.w, h: 2.7 }, FLOORS = { sill: UPPER.sill, w: UPPER.w, h: UPPER.h, rows: 5, pitch: UPPER.pitch };
const cols = (walls: readonly Wall[], xs: readonly number[], rows = [CELLAR, MAIN, FLOORS]): FacadeRule[] => xs.flatMap((x) => rows.map((r) => cut(walls, x, r)));
const OUTER = [4.3, 6.1] as const, facades: FacadeRule[] = [
  ...cols(ends, OUTER), ...cols(centres, OUTER), ...cols([...endN, ...endS, endM[0]], [0.9]), ...cols([endFe], [0.9]), ...cols([endFw], [0.9], [FLOORS]), ...cols([endM[1]], [0.9], [CELLAR, FLOORS]), ...cols(centres, [0.9], [FLOORS]),
  ...cols(fronts, [1.4, 3.2, 6, 7.8]), ...cols(courts, [1.325, 3.125, 5.775, 7.575]), ...cols(spines, [0.9, 4, 5.8]), ...cols([...streetFlanks, ...yardFlanks], [0.9]), ...cols(links, [0.9, 4.1, 5.9], [CELLAR, MAIN]),
  ...towerWindows,
];

const strings = ({ F: f, length }: Wall, from = -length / 2, to = length / 2): RoofPart[] => [course(f, from, to, 2.18, 2.5, 0.2, DRESS), course(f, from, to, 7.02, 7.34, 0.24, DRESS), ...nearOnly([bar(f, from, to, 0, 0.22, 0.14, STONE), bar(f, from, to, 2.5, 2.62, 0.12)])];
type Crest = 'gable' | 'fans';
const pavilion = ({ F: f, length }: Wall, crest: Crest, middle: 'main' | 'door' | 'bridge' = 'main'): RoofPart[] => {
  const e = length / 2, high = crest === 'fans', top = high ? TOP.high : TOP.end;
  return [
    ...strings({ F: f, length } as Wall, -e, middle === 'door' ? -2.95 : e), ...(middle === 'door' ? strings({ F: f, length } as Wall, 2.95, e) : []),
    ...BOTH.flatMap((d) => [
      course(f, d * (e - 0.75) - 0.77, d * (e - 0.75) + 0.77, 0, 7.4, 0.5), course(f, d * (e - 0.7) - 0.7, d * (e - 0.7) + 0.7, 7.3, 18, 0.36), course(f, d * (e - 0.65) - 0.65, d * (e - 0.65) + 0.65, 17.9, top - 1.4, 0.24),
      course(f, d * 2.6 - 0.6, d * 2.6 + 0.6, middle === 'door' ? 7.3 : 0, high ? top - 1.4 : 29, 0.3),
      ...nearOnly([f.solid([[d * (e - 0.75) - 0.77, 7.4], [d * (e - 0.75) + 0.77, 7.4], [d * (e - 0.7) + 0.7, 7.85], [d * (e - 0.7) - 0.7, 7.85]], 0, 0.44, DRESS), bar(f, d * (e - 0.7) - 0.72, d * (e - 0.7) + 0.72, 17.8, 18.1, 0.4)]),
    ]),
    ...[-5.2, 5.2].flatMap((s) => [...cellarPair(f, s), ...mainPair(f, s, 'arches')]), ...(middle === 'main' ? [...cellarPair(f, 0), ...mainPair(f, 0, 'arches')] : middle === 'bridge' ? cellarPair(f, 0) : []),
    ...[-5.2, 0, 5.2].flatMap((s) => upperPairs(f, s)),
    ...(high ? [course(f, -e, e, top - 1.5, top - 1.18, 0.34, DRESS)] : [course(f, -e, -3.3, top - 1.5, top - 1.18, 0.34, DRESS), course(f, 3.3, e, top - 1.5, top - 1.18, 0.34, DRESS)]),
    ...(high
      ? [...[-5.2, 5.2].flatMap((s) => tracery(f, s, 1.55, 25.95, 27.4, 1.45, 4)), ...tracery(f, 0, 1.55, 26.4, 28.6, 1.6, 4), ...BOTH.flatMap((d) => frieze(f, d < 0 ? -7.2 : 3.3, d < 0 ? -3.3 : 7.2, 29.75, 0.95, 'foil'))]
      : [
        ...BOTH.flatMap((d) => { const p: [number, number] = d < 0 ? [-e + 1.45, -3.25] : [3.25, e - 1.45]; return [...frieze(f, ...p, 26.05, 0.9, 'lancet', 0.5), ...frieze(f, ...p, 27.2, 0.75)]; }),
        bar(f, -2.02, 2.02, 26.2, 28.12, 0.32, STONE), f.solid([[-3.3, 28.1], [3.3, 28.1], [3.3, 30.2], [0, 31.6], [-3.3, 30.2]], -0.8, 0.42, STONE), f.solid([[-3, 29], [3, 29], [3, 30], [0, 31.3], [-3, 30]], -5, -0.75, ROOF),
        ...BOTH.flatMap((d) => [f.solid([[d * 3.42, 30.12], [d * 3.42, 30.4], [0, 31.85], [0, 31.55]], -0.9, 0.6, DRESS), bar(f, d * 3.25 - 0.22, d * 3.25 + 0.22, 28.3, 30.3, 0.54, STONE, -0.8)]),
        ...tracery(f, 0, 1.45, 26.75, 28.9, 1.45, 4, 0.52),
      ]),
  ];
};
const plain = ({ F: f }: Wall): RoofPart[] => {
  const e = FRONT_AT - CENTRE.half;
  return [
    ...strings({ F: f, length: 2 * e } as Wall), ...[-4.6, 0, 4.6].map((s) => course(f, s - 0.48, s + 0.48, 0, 28.2, 0.3)), course(f, -e, e, 26.62, 26.92, 0.36, DRESS),
    ...[-6.9, -2.3, 2.3, 6.9].flatMap((s) => [...cellarPair(f, s), ...mainPair(f, s, 'hood'), ...upperPairs(f, s), ...frieze(f, Math.max(-e, s - 1.82), Math.min(e, s + 1.82), 25.55, 0.98)]),
  ];
};
const courtWall = ({ F: f, length }: Wall, low: number, bays: readonly number[], open = false): RoofPart[] => {
  const e = length / 2;
  return [
    course(f, -e, e, 26.62, 26.92, 0.3, DRESS), ...frieze(f, -e, e, 25.6, 0.9, 'plain'), ...(low > 7 ? [] : [course(f, -e, e, 7.02, 7.34, 0.22, DRESS)]), ...(low > 2 ? [] : [course(f, -e, e, 2.18, 2.5, 0.2, DRESS)]),
    ...bays.flatMap((s) => [...upperPairs(f, s, { fine: open, bare: !open }), ...(low > 5 ? [] : open ? mainPair(f, s, 'hood') : nearOnly([...dressed(f, s, 1.7, 2.9, 2.7), ...[-0.9, 0.9].flatMap((d) => pointed(f, s + d, 1.3, 5.6, 0.45, false))])), ...(low > 1 ? [] : cellarPair(f, s))]),
  ];
};
const flankWall = ({ F: f, length }: Wall, street: boolean, top: number): RoofPart[] => {
  const e = length / 2, high = top > 30;
  return [
    ...(street ? strings({ F: f, length } as Wall) : []), ...upperPairs(f, 0, { fine: street }), ...(street ? [...cellarPair(f, 0), ...mainPair(f, 0, 'arches')] : []),
    course(f, -e, e, top - 1.5, top - 1.18, 0.34, DRESS), ...frieze(f, -1.8, 1.8, high ? 29.6 : 27.2, high ? 1 : 0.75, street ? 'foil' : 'plain'), ...frieze(f, -1.8, 1.8, 26.05, 0.9, 'lancet', 0.6),
    ...BOTH.map((d) => course(f, d * (e - 0.45) - 0.45, d * (e - 0.45) + 0.45, 0, top - 1.4, 0.22)),
  ];
};
const linkWall = (v: Wall): RoofPart[] => [
  ...strings({ ...v, length: v.length + 0.2 }), ...[-2.5, 2.5].map((s) => course(v.F, s - 0.42, s + 0.42, 0, TOP.link, 0.28)),
  ...[-5, 0, 5].flatMap((s) => [...cellarPair(v.F, s), ...mainPair(v.F, s, 'hood'), ...frieze(v.F, s - 1.7, s + 1.7, 7.4, 0.62)]),
];

const at = (a: number, b: number): LocalXZ => ab(a, b), mids = (list: readonly number[], d: number): LocalXZ[] => list.map((b) => at(d * (HALF - 0.6), b));
const copings = (): RoofPart[] => [
  { type: 'cornice', parts: [...BOTH.flatMap((d) => mids([N, M, S], d)), at(0, CENTRE.north + 0.6), at(0, CENTRE.south - 0.6)], height: 0.34, overhang: 0.3, colour: DRESS },
  { type: 'cornice', parts: [at(-20, N), at(-20, S)], height: 0.32, overhang: 0.24, colour: DRESS }, { type: 'cornice', parts: BOTH.map((d) => at(d * (HALF - 0.6), F - 6)), height: 0.34, overhang: 0.3, colour: DRESS },
  { type: 'cornice', parts: BOTH.map((d) => at(d * (HALF - 0.6), F)), height: 0.3, overhang: 0.2, colour: DRESS }, { type: 'cornice', parts: links.map((l) => l.inside), height: 0.26, overhang: 0.2, colour: DRESS },
];
const roofs = (): RoofPart[] => {
  const box = (a0: number, b0: number, a1: number, b1: number, y1: number, colour = STONE, y0 = TOP.plain - 0.1): RoofPart => ({ type: 'block', outline: rect(a0, b0, a1, b1).map(([a, b]) => ab(a, b)), y: y0, height: +(y1 - y0).toFixed(2), colour });
  const tank = (r: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: range(12).map((i) => ab(7 + r * Math.cos((i * Math.PI) / 6), -4.5 + r * Math.sin((i * Math.PI) / 6))), y: y0, height: y1 - y0, colour });
  return [
    ...([[-3.6, -39, 4.4, -23.8, 33], [-3.5, -23.4, 4.8, -7, 32], [5, -22, 9, -14.5, 34.2], [-2, 1, 6.5, 22.5, 33], [6.6, 14, 16, 22.5, 33.6]] as const).flatMap(([a0, b0, a1, b1, y]) => [box(a0, b0, a1, b1, y - 0.28), box(a0 - 0.12, b0 - 0.12, a1 + 0.12, b1 + 0.12, y, DRESS, y - 0.3)]),
    tank(1.4, 28.3, 34, METAL), tank(1.5, 34, 34.2, '#8f9492'), box(10, 47, 24.2, 55.4, 33.3, METAL), box(9.85, 46.85, 24.35, 55.55, 33.5, '#aeb2b0', 33.3),
    ...nearOnly([...range(18).flatMap((i) => [46.95, 55.38].map((b) => box(10.3 + i * 0.8, b, 10.4 + i * 0.8, b + 0.08, 33.3, '#aeb2b0', 28.5))), ...range(10).flatMap((i) => [9.94, 24.18].map((a) => box(a, 47.4 + i * 0.84, a + 0.08, 47.5 + i * 0.84, 33.3, '#aeb2b0', 28.5)))]),
    { type: 'crystal', colour: '#7b8583', corners: ([[-6.9, 28.3], [-5, 28.3], [-5.95, 29.35]] as const).flatMap(([a, y]) => [-38.5, 8.5].map((b) => { const [x, z] = ab(a, b); return [x, y, z] as const; })) },
    ...nearOnly([[-22, N - 3], [-15, N + 2], [-24, N + 4], [14, N - 4], [21, N + 1], [-19, F - 3], [-24, F + 3], [16, F + 3], [22, F - 3], [-14, M - 3], [-22, M + 3], [15, M + 4], [22, M - 2], [-21, S - 2], [-14, S + 3]].map(([a, b]) => box(a! - 0.35, b! - 0.35, a! + 0.35, b! + 0.35, 29.1, '#8b908d'))),
  ];
};
const attics = (): RoofPart[] => [wall('w', -HALF, F, 5.8), wall('e', HALF, F, 5.8)].flatMap(({ F: f }) => [
  bar(f, -2.9, 2.9, TOP.high - 0.1, TOP.attic - 0.3, 0.02, STONE, -5), bar(f, -3.05, 3.05, TOP.attic - 0.3, TOP.attic, 0.2, DRESS, -5.15),
  ...frieze(f, -2.7, 2.7, 33.1, 0.9, 'foil'), course(f, -2.9, 2.9, 32.4, 32.75, 0.16, DRESS)]);

export default {
  osm: 'r2582659',
  name: 'Whitney Block',
  wall: STONE,
  roof: ROOF,
  trim: '#23272a',
  glass: GLASS,
  style: 'blank',
  surface: 'stone',
  mortar: JOINT,
  facades,
  roofParts: [
    ...[...endN, endM[0], ...endS].flatMap((v) => pavilion(v, 'gable')), ...pavilion(endM[1], 'gable', 'bridge'), ...pavilion(endFe, 'fans'), ...pavilion(endFw, 'fans', 'door'), ...centres.flatMap((v) => pavilion(v, 'gable', 'door')),
    ...fronts.flatMap(plain), ...courts.flatMap((v, i) => courtWall(v, i === 9 || i === 11 || i === 5 || i === 7 ? 5.6 : 0, [-6.675, -2.225, 2.225, 6.675], i === 8 || i === 10)), ...spines.flatMap((v, i) => courtWall(v, i === 3 ? 5.6 : 0, [-4.9, 0, 4.9])),
    ...streetFlanks.flatMap((v) => flankWall(v, true, TOP.end)), ...yardFlanks.flatMap((v, i) => flankWall(v, OPEN.has(i), i > 1 && i < 6 ? TOP.high : TOP.end)), ...links.flatMap(linkWall),
    ...copings(), ...attics(), ...roofs(), ...tower(), ...doors(),
  ],
} satisfies BuildingProfile;
