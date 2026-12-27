/**
 * The traffic lights (design doc 5.23): a galvanised pole, a mast arm, the yellow head cars look at with its
 * backboard and visors, and the head people look at, a square lamp over a countdown. The measures are the City's where
 * it gives them (lenses 300, 200 and 200 mm, backboard 125 mm past the housing with a 75 mm reflective border); the
 * housings' own are estimates from the lenses. What shines in them is drawn by signal-lens.ts.
 * Model frame as shapes.ts: a head faces -z, its origin in the middle of its housing; an arm reaches toward -z.
 */
import type { BufferGeometry } from 'three';
import { bar, box, GALVANISED, merged, round, sweep, turned, type Finish, type Section, type Vec3 } from '../world/draw-api.ts';
import { SIGNAL_DIMS } from './signal-dims.ts';

export { SIGNAL_DIMS } from './signal-dims.ts';

const YELLOW: Finish = { colour: '#cc9f12', roughness: 0.78 };
const BORDER: Finish = { colour: '#dab02a', roughness: 0.7 };
const BLACK: Finish = { colour: '#0c0d0e', roughness: 0.92 };
const SEAM: Finish = { colour: '#5c6063', roughness: 0.7, metalness: 0.3 };

/** What a model is drawn with; `caster` is null for what throws no shadow worth drawing. */
export interface SignalModel { near: BufferGeometry; far: BufferGeometry; caster: BufferGeometry | null }

/** Part of a tunnel seen along its axis, from angle `from` to `to` (0 to the right, a quarter turn up), facing out or in. */
function arc(radius: number, sides: number, from: number, to: number, out: 1 | -1): Section {
  return {
    open: true,
    points: Array.from({ length: sides + 1 }, (_, k) => {
      const a = from + ((to - from) * k) / sides, x = Math.cos(a), y = Math.sin(a);
      return { x: x * radius, y: y * radius, nx: x * out, ny: y * out };
    }),
  };
}

/** The hood over a round lens: open below, yellow outside and black within. */
function hood(y: number, size: number, front: number): BufferGeometry[] {
  const r = size / 2 + 0.015, path: Vec3[] = [[0, y, front], [0, y, front - size * 0.85]], open = 0.62;
  // Carried along -z with x across, the section's y points down: what is open below lies at the top of it.
  const from = Math.PI / 2 + open, to = Math.PI * 2.5 - open;
  return [
    sweep(path, arc(r, 12, from, to, 1), YELLOW, { side: [1, 0, 0], caps: 'none' }),
    sweep(path, arc(r - 0.004, 12, from, to, -1), BLACK, { side: [1, 0, 0], caps: 'none' }),
  ];
}

/** `post`: held to a pole behind it by two brackets; else it hangs from an arm's tip. */
function carsHead(post: boolean): SignalModel {
  const { width, height, depth, board, lens } = SIGNAL_DIMS.cars, wide = width + board * 2, tall = height + board * 2, front = -depth / 2;
  const near = merged([
    box([0, 0, 0.01], [width, height, depth - 0.02], YELLOW),
    // The backboard round the housing, its border a brighter sheet.
    box([0, 0, 0.012], [wide, tall, 0.006], YELLOW),
    ...([[0, tall / 2 - 0.0375, wide, 0.075], [0, 0.0375 - tall / 2, wide, 0.075], [wide / 2 - 0.0375, 0, 0.075, tall - 0.15], [0.0375 - wide / 2, 0, 0.075, tall - 0.15]] as const)
      .map(([x, y, w, h]) => box([x, y, 0.006], [w, h, 0.004], BORDER, ['+z'])),
    // The doors, one a lens, and the joints between them.
    ...lens.map(({ y, size }) => box([0, y, front + 0.008], [Math.min(width - 0.02, size + 0.075), size + 0.05, 0.016], YELLOW, ['+z'])),
    ...lens.flatMap(({ y, size }) => hood(y, size, front)),
    ...(post
      ? [0.3, -0.3].map((y) => bar([0, y, depth / 2 - 0.02], [0, y, depth / 2 + 0.14], 0.02, 0.02, 6, GALVANISED))
      : [bar([0, height / 2 - 0.02, 0.02], [0, height / 2 + 0.2, 0.02], 0.024, 0.024, 8, GALVANISED)]),
  ]);
  const far = merged([
    box([0, 0, 0], [width, height, depth], YELLOW, ['+z']),
    box([0, 0, 0.012], [wide, tall, 0.012], YELLOW),
  ]);
  return { near, far, caster: merged([box([0, 0, 0], [wide, tall, 0.14], YELLOW)]) };
}

function peopleHead(): SignalModel {
  const { width, height, depth, lens } = SIGNAL_DIMS.people, front = -depth / 2, hoodDepth = 0.18;
  const near = merged([
    box([0, 0, 0.01], [width, height, depth - 0.02], YELLOW, ['-z']),
    box([0, 0, front + 0.01], [width, height, 0.02], BLACK, ['+z']),
    // Square cowls: a roof and two sides, yellow outside and black within.
    ...lens.flatMap(({ y, size }) => {
      const half = size / 2 + 0.02, z = front - hoodDepth / 2;
      return [
        box([0, y + half, z], [half * 2 + 0.012, 0.006, hoodDepth], YELLOW, ['-y', '+z']),
        box([0, y + half - 0.004, z], [half * 2, 0.004, hoodDepth], BLACK, ['+y', '+z']),
        ...([-1, 1] as const).flatMap((s) => [
          box([s * (half + 0.003), y + 0.02, z], [0.006, half * 2 - 0.04, hoodDepth], YELLOW, [s > 0 ? '-x' : '+x', '+z']),
          box([s * (half - 0.002), y + 0.02, z], [0.004, half * 2 - 0.04, hoodDepth], BLACK, [s > 0 ? '+x' : '-x', '+z']),
        ]),
      ];
    }),
    // The two brackets that hold it to the pole behind.
    ...[0.3, -0.3].map((y) => bar([0, y, depth / 2 - 0.02], [0, y, depth / 2 + 0.2], 0.02, 0.02, 6, GALVANISED)),
  ]);
  const far = merged([box([0, 0, 0], [width, height, depth], YELLOW, ['-z']), box([0, 0, front + 0.01], [width, height, 0.02], BLACK, ['+z'])]);
  return { near, far, caster: merged([box([0, 0, 0], [width, height, depth], YELLOW)]) };
}

function pole(): SignalModel {
  const { height, foot, r0, r1 } = SIGNAL_DIMS.pole;
  const near = merged([
    sweep([[0, -0.1, 0], [0, 0.03, 0]], { points: round(foot * 0.62, 4, 0.5).points.flatMap((p, k, all) => { const q = all[(k + 1) % 4]!, l = Math.hypot(q.x - p.x, q.y - p.y), nx = (q.y - p.y) / l, ny = (p.x - q.x) / l; return [{ ...p, nx, ny }, { ...q, nx, ny }]; }) }, GALVANISED, { caps: 'end' }),
    turned([[r0 + 0.03, 0.03], [r0 + 0.026, 0.07], [r0 + 0.002, 0.095]], 8, GALVANISED),
    bar([0, 0.03, 0], [0, height, 0], r0, r1, 8, GALVANISED),
    turned([[r1 + 0.006, height - 0.05], [r1 + 0.006, height], [r1 * 0.7, height + 0.03], [0, height + 0.045]], 8, GALVANISED),
    box([0, 0.6, r0 - 0.006], [0.11, 0.24, 0.02], SEAM, ['-z']),
  ]);
  return { near, far: merged([bar([0, -0.1, 0], [0, height, 0], r0, r1, 6, GALVANISED, 'end')]), caster: merged([bar([0, -0.1, 0], [0, height, 0], 0.13, 0.11, 4, GALVANISED)]) };
}

/** One bent tube: level where it leaves the pole, rising to its tip, which is the arm's origin less `length` along -z. */
function arm(length: number): SignalModel {
  const rise = riseOf(length), path = (steps: number): Vec3[] => Array.from({ length: steps + 1 }, (_, k) => {
    const t = k / steps;
    return [0, rise * Math.sin((t * Math.PI) / 2), -length * t];
  });
  const tube = (steps: number, sides: number, thick = 1): BufferGeometry => {
    const line = path(steps);
    return sweep(line, round(1, sides, 0.5), GALVANISED, { side: [1, 0, 0], caps: 'end', scale: line.map((_, i) => { const r = (0.06 - (0.02 * i) / steps) * thick; return [r, r]; }) });
  };
  return {
    near: merged([tube(8, 8), bar([0, -0.14, 0], [0, 0.14, 0], 0.105, 0.105, 8, SEAM, 'both')]),
    far: merged([tube(2, 4)]),
    caster: merged([tube(2, 3, 1.7)]),
  };
}

/** How much higher an arm of this length ends than it begins. */
export function riseOf(length: number): number {
  const rise = (SIGNAL_DIMS.rise as Record<number, number>)[length];
  if (rise === undefined) throw new Error(`There is no mast arm of ${length} m (${SIGNAL_DIMS.arms.join(', ')})`);
  return rise;
}

export const SIGNAL_MODELS = ['pole', 'cars', 'cars-post', 'people', ...SIGNAL_DIMS.arms.map((l) => `arm-${l}` as const)] as const;
export type SignalModelName = (typeof SIGNAL_MODELS)[number];

const built = new Map<SignalModelName, SignalModel>();

export function signalModel(name: SignalModelName): SignalModel {
  let model = built.get(name);
  if (!model) built.set(name, model = name === 'pole' ? pole() : name === 'cars' || name === 'cars-post' ? carsHead(name === 'cars-post') : name === 'people' ? peopleHead() : arm(Number(name.slice(4))));
  return model;
}
