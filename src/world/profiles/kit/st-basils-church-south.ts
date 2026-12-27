import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { bar, box, disc, forward, joinery, range, type Pt } from './newman-centre-pieces.ts';
import { BAY, FRONT, NAVE, side, WEST, WEST_STEPS } from './st-basils-church-plan.ts';
import { arch, archRing, BRICK2, brick, buttress, cross, eaves, fence, foot, GLASS, halfAt, hull, IRON, lancet, LEAD, LOUVRE, OAK2, pair, pipe, pitched, rake, REVEAL, sloped, SLATE, SLATE2, slab, spandrels, STEP, STONE, string, STRING, strokes } from './st-basils-church-stone.ts';

const S = side([FRONT.w, NAVE.s], [FRONT.e, NAVE.s]), C = NAVE.c, R = FRONT.recess;
const gableAt = (y: number): number => ((FRONT.peak - y) * (C - FRONT.w)) / (FRONT.peak - FRONT.foot);
export const southFront = (): RoofPart[] => {
  const { F, s } = S, c = s(C), B = forward(F, R.b - NAVE.s), hole = (y: number): number => (y < R.apex ? halfAt(y, R.half, R.spring, R.apex - R.spring) : 0), e = F.length;
  const J = joinery(LEAD, GLASS, { bar: 0.06, deep: 0.09 });
  const rose = { y: 12.68, r: 1.33 }, w = 1.88, spring = 11.2, apex = 14.5, T = '#988e7d';
  const ring = (r: number, d: number, n = 20): RoofPart[] => strokes(B, disc(c, rose.y, r, n).concat([[c + r, rose.y]]), d, 0.05, 0.2, T);
  for (const [a, k] of [[-5.45, 0.5], [-1.4, 0.5]] as const) for (const q of [-1, 1]) J.add(F, s(a) + q * k - 0.25, s(a) + q * k + 0.25, 0.42, 2.15);
  return [
    ...spandrels(F, c, R.spring, FRONT.foot, () => R.half + 0.03, hole, { thick: 0.28, step: 0.24 }), ...spandrels(F, c, FRONT.foot, FRONT.peak, gableAt, hole, { thick: 0.5 }),
    brick(B, c - 1.7, c + 1.7, FRONT.foot, R.apex + 0.1, 0, 0.25),
    ...rake(F, [[-0.06, FRONT.foot - 0.1], [c, FRONT.peak], [e + 0.06, FRONT.foot - 0.1]], 0.55), ...nearOnly([-1, 1].map((k) => F.solid([[c + k * 2.35, 16.25], [c + k * 2.72, 16.15], [c + k * 2.62, 16.45], [c + k * 2.42, 16.62]], -0.6, 0.13, STONE))), ...cross(F, c, FRONT.peak + 0.1, 1.05, -0.25),
    ...[-1, 1].flatMap((k) => { const x = k < 0 ? 0 : e; return [F.solid(k < 0 ? [[x - 0.32, 12.75], [x + 0.3, 12.35], [x + 0.3, 13.2], [x - 0.32, 13.0]] : [[x + 0.32, 12.75], [x - 0.3, 12.35], [x - 0.3, 13.2], [x + 0.32, 13.0]], -0.55, 0.12, STONE)]; }),
    string(F, c - gableAt(16.6), c + gableAt(16.6), 16.6, 0.09, 0.12), ...nearOnly([[-0.62, 17.65], [0, 18.05], [0.62, 17.65]].flatMap(([d, y]) => [F.solid([...arch(c + d!, 0.15, y! - 0.32, 0.32, 0, 2), [c + d! + 0.15, 16.72], [c + d! - 0.15, 16.72]], -0.05, 0.03, REVEAL), ...archRing(F, c + d!, 0.15, y! - 0.32, 0.32, 0.08, -0.02, 0.07, BRICK2, 2)])),
    ...nearOnly(archRing(F, c, R.half - 0.16, R.spring, R.apex - R.spring - 0.2, 0.2, -0.2, -0.07, BRICK2, 7)), ...[-1, 1].map((k) => bar(F, c + k * (R.half - 0.08) - 0.09, c + k * (R.half - 0.08) + 0.09, R.y0, R.spring, -0.07, BRICK2, -0.2)),
    ...nearOnly([...archRing(F, c, R.half + 0.04, R.spring, R.apex - R.spring + 0.05, 0.17, -0.02, 0.16, STONE, 7), ...[-1, 1].map((k) => F.solid(disc(c + k * (R.half + 0.13), R.spring - 0.07, 0.17, 6), -0.02, 0.24, STRING))]),
    { ...B.solid([...arch(c, w, spring, apex - spring, 0, 6), [c + w, 11.14], [c - w, 11.14]], -0.05, 0.03, STONE), glass: '#39434c', bands: [{ from: B.at3(c, 0.03, 11.14), to: B.at3(c, 0.03, apex), width: 2 * w }] },
    ...nearOnly([
      ...archRing(B, c, w - 0.02, spring, apex - spring - 0.02, 0.13, -0.02, 0.2, STONE, 7),
      ...ring(rose.r, 0.13), ...ring(0.27, 0.08, 10), ...range(10).flatMap((i): RoofPart[] => {
        const q = (Math.PI * 2 * (i + 0.5)) / 10, u = Math.cos(q), v = Math.sin(q), at = (r: number, t: number): Pt => [c + r * u - t * v, rose.y + r * v + t * u];
        return [...strokes(B, [at(0.27, 0), at(1.0, 0)], 0.06, 0.05, 0.17, T), ...strokes(B, [at(1.0, -0.01), at(1.18, 0.13), at(1.3, 0.38)], 0.06, 0.05, 0.16, T), ...strokes(B, [at(1.0, 0.01), at(1.18, -0.13), at(1.3, -0.38)], 0.06, 0.05, 0.16, T)];
      }),
      ...[[-1.42, 11.5, 0.24], [1.42, 11.5, 0.24], [0, 14.12, 0.13]].flatMap(([d, y, r]) => strokes(B, disc(c + d!, y!, r!, 8).concat([[c + d! + r!, y!]]), 0.07, 0.05, 0.17, T)),
    ]),
    sloped(B, c - R.half, c + R.half, 10.9, 0.24, 11.16, 0.06, STONE, 0.1),
    ...[-1.45, -0.485, 0.485, 1.45].flatMap((d) => lancet(B, c + d, 0.21, 7.64, 10.35, { rise: 0.55, sill: false })),
    sloped(F, s(-6.95), s(-0.05), 7.32, 0.16, 7.56, 0, STRING, 0.1), string(F, s(-6.95), s(-0.05), 6.48), string(F, s(-6.95), s(-0.05), 4.0, 0.13),
    ...[-5.45, -1.4].flatMap((a) => pair(F, s(a), 0.5, 0.21, 4.24, 5.4, { hood: true, order: false })),
    ...J.parts(), ...[-5.45, -1.4].map((a) => bar(F, s(a) - 0.94, s(a) + 0.94, 2.16, 2.52, 0.06, STONE)),
    ...buttress(F, s(-7.62), 0.58, [[10.2, 0.45], [5.5, 0.78], [2.4, 0.84]], { gablet: true }), ...buttress(F, s(-3.4), 0.48, [[7.2, 0.52], [4.25, 0.82], [2.4, 0.88]], { gablet: true }), ...buttress(F, s(0.55), 0.5, [[10.2, 0.45], [5.5, 0.78], [2.4, 0.84]], { gablet: true }),
    foot(F, 0, e),
  ];
};

const BW = side([BAY.w, BAY.n], [BAY.w, BAY.s]), BS = side([BAY.w, BAY.s], [FRONT.w, BAY.s]);
export const westBay = (): RoofPart[] => {
  const { F, s } = BW, c = s(BAY.c), half = BAY.s - BAY.c, at = (y: number): number => ((BAY.gable - y) * half) / (BAY.gable - BAY.top), G = BS.F, g = BS.s, J = joinery(LEAD, GLASS, { bar: 0.06, deep: 0.09 });
  J.add(G, g(-9.35) - 0.3, g(-9.35) + 0.3, 0.5, 1.9);
  return [
    ...spandrels(F, c, BAY.top, BAY.gable, at, () => 0, { thick: 0.45 }), ...rake(F, [[c - half - 0.05, BAY.top - 0.05], [c, BAY.gable], [c + half + 0.05, BAY.top - 0.05]], 0.5), ...cross(F, c, BAY.gable + 0.08, 1.0, -0.2),
    F.solid(disc(c, 12.35, 0.27, 8), -0.05, 0.04, LOUVRE), ...nearOnly(strokes(F, disc(c, 12.35, 0.34, 10).concat([[c + 0.34, 12.35]]), 0.14, -0.02, 0.12, STONE)),
    ...lancet(F, c, 0.3, 8.4, 10.3, { hood: true }), string(F, s(20.95), s(24.0), 7.25),
    ...pitched('a', BAY.c, BAY.n - 0.28, BAY.s + 0.28, BAY.w + 0.4, C - 2.9, BAY.ridge, 9.45, SLATE, SLATE2),
    ...eaves(G, 0.1, G.length - 0.02, 9.5, 0.34), ...pipe(G, g(-10.82), 0, 9.3),
    ...lancet(G, g(-9.85), 0.3, 4.86, 7.9, { hood: true }), string(G, g(-10.9), g(-8.3), 4.4), ...J.parts(), bar(G, g(-9.35) - 0.5, g(-9.35) + 0.5, 1.9, 2.24, 0.06, STONE),
    ...buttress(F, s(24.42), 0.45, [[8.1, 0.45], [4.75, 0.8], [2.45, 0.86]]), ...buttress(G, g(-11.42), 0.45, [[8.1, 0.45], [4.75, 0.8], [2.45, 0.86]]), ...buttress(F, s(20.68), 0.45, [[8.1, 0.45], [4.75, 0.8], [2.45, 0.86]]),
    hull(STONE, [-11.98, 20.12, 9.3], [-11.98, 20.95, 9.3], [-11.2, 20.12, 9.3], [-11.2, 20.95, 9.3], [-11.98, 20.12, 10.35], [-11.98, 20.95, 10.35], [-11.2, 20.12, 10.35], [-11.2, 20.95, 10.35], [-11.98, 20.53, 11.05], [-11.2, 20.53, 11.05]),
    foot(F, 0, s(21.6)), foot(G, 0, G.length), ...westDoor(),
  ];
};
const westDoor = (): RoofPart[] => {
  const { F, s } = BW, W = WEST, c = s(W.b), w = W.half, rise = W.apex - W.spring, y0 = W.floor, glassTop = W.spring - 0.12;
  const hinge = (y: number): RoofPart[] => [bar(F, c - w + 0.05, c + w * 0.55, y - 0.03, y + 0.03, 0.17, IRON, 0.1), ...[0.25, 0.75].flatMap((k) => strokes(F, disc(c - w + 0.1 + k * 0.75, y, 0.13, 6), 0.035, 0.1, 0.17, IRON))];
  return [
    { ...F.solid([...arch(c, w, W.spring, rise, 0, 4), [c + w, glassTop], [c - w, glassTop]], -0.05, 0.03, OAK2), glass: '#3d4a63', bands: [{ from: F.at3(c, 0.03, glassTop), to: F.at3(c, 0.03, W.apex), width: 2 * w }] },
    bar(F, c - w, c + w, y0, glassTop + 0.04, 0.1, OAK2),
    ...nearOnly([...archRing(F, c, w, W.spring, rise, 0.13, -0.02, 0.2, REVEAL, 4), ...archRing(F, c, w + 0.13, W.spring, rise + 0.17, 0.15, -0.02, 0.3, BRICK2, 4)]), ...[-1, 1].flatMap((k) => [bar(F, c + k * (w + 0.065) - 0.065, c + k * (w + 0.065) + 0.065, y0, W.spring, 0.2, REVEAL), bar(F, c + k * (w + 0.205) - 0.075, c + k * (w + 0.205) + 0.075, y0, W.spring, 0.3, BRICK2)]),
    ...nearOnly([
      ...archRing(F, c, w + 0.28, W.spring, rise + 0.36, 0.1, -0.02, 0.36, BRICK2, 4),
      ...range(9).flatMap((i) => { const y = y0 + 0.1 + i * 0.36; return y + 0.7 < glassTop ? strokes(F, [[c - w + 0.04, y + 0.7], [c - 0.03, y]], 0.02, 0.09, 0.112, '#7c5229').concat(strokes(F, [[c + 0.03, y], [c + w - 0.04, y + 0.7]], 0.02, 0.09, 0.112, '#7c5229')) : []; }),
      bar(F, c - 0.015, c + 0.015, y0, glassTop, 0.115, '#6b4522'), ...[y0 + 0.5, y0 + 2.5].flatMap(hinge), bar(F, c + 0.1, c + 0.16, y0 + 1.1, y0 + 1.5, 0.18, IRON), bar(F, c - w, c + w, y0, y0 + 0.16, 0.13, '#7d6a48'),
      bar(F, c - w, c + w, glassTop - 0.04, glassTop + 0.12, 0.17, OAK2),
      ...strokes(F, disc(c, W.spring + 0.86, 0.36, 12).concat([[c + 0.36, W.spring + 0.86]]), 0.07, 0.05, 0.17, OAK2), ...[-1, 1].flatMap((k) => [...strokes(F, arch(c + k * w * 0.5, w * 0.46, W.spring + 0.12, 0.42, 0, 3), 0.06, 0.05, 0.16, OAK2), ...strokes(F, [[c + k * 0.36, W.spring + 0.86], [c + k * 0.12, W.spring + 0.86]], 0.05, 0.05, 0.15, OAK2)]), ...strokes(F, [[c, W.spring + 0.5], [c, W.spring]], 0.06, 0.05, 0.16, OAK2),
      bar(F, s(21.62) - 0.02, s(21.62) + 0.02, 6.72, 6.76, 0.5, IRON), F.solid(box(s(21.62) - 0.13, s(21.62) + 0.13, 6.0, 6.55), 0.32, 0.58, '#e6dfc9'), F.solid([[s(21.62) - 0.17, 6.55], [s(21.62) + 0.17, 6.55], [s(21.62), 6.78]], 0.28, 0.62, IRON), F.solid(box(s(21.62) - 0.15, s(21.62) + 0.15, 5.94, 6.02), 0.3, 0.6, IRON),
    ]),
    slab(W.land, W.n, BAY.w + 0.02, W.s, 0, y0, STEP), ...nearOnly(WEST_STEPS.map(({ y, a, s: to }) => slab(a, W.n, BAY.w + 0.02, to, 0, y, STEP))), ...nearOnly([{ y: y0, a: W.land, s: W.s }, ...WEST_STEPS].map(({ y, a, s: to }) => slab(a - 0.03, W.n, a + 0.05, to, y - 0.05, y + 0.004, '#a9a18f'))),
    slab(W.cheek.a, W.s, W.cheek.back + 0.02, W.cheek.b, 0, W.cheek.top - 0.14, STEP), slab(W.cheek.a - 0.05, W.s - 0.03, W.cheek.back + 0.02, W.cheek.b + 0.05, W.cheek.top - 0.14, W.cheek.top, '#c9c1b0'),
    ...[W.s - 0.12, 20.6].flatMap((b) => fence([[W.land + 0.55, b, y0], [W.land, b, y0], [WEST_STEPS[4]!.a + 0.1, b, WEST_STEPS[4]!.y]], 0.95, IRON, { foot: 0.12 })),
  ];
};
