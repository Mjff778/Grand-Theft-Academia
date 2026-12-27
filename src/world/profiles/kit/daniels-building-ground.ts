import type { DoorSpec, RoofPart } from '../../appearance/profile.ts';
import { ab, ARM, BANK, BLOCK, DOOR, PAVING, STAIR, TOWER, treads, VESTIBULE, WING, type AB } from './daniels-building-plan.ts';
import { arch, archRing, bar, BRICK, fence, FRAME, GREEN, HOOD, hull, IRON, OAK, prism, range, SIDES, SILL, slab, STEP, STRING, wallAt } from './daniels-building-stone.ts';
import { CONCRETE } from './daniels-building-new.ts';
import { nearOnly } from './near-only.ts';

const GRASS = '#6f7d4c', STRAW = '#8b7e5c', SHRUB = '#4f5f38';

const sideDoor = (d: 1 | -1): RoofPart[] => {
  const b = d > 0 ? DOOR.east : DOOR.west, { F, s } = d > 0 ? wallAt([WING.out, WING.s], [WING.out, STAIR.s]) : wallAt([-WING.out, ARM.s], [-WING.out, WING.s]), c = s(b), half = 0.95, spring = 3.05, rise = 1.25, h = DOOR.half;
  const step = (r0: number, r1: number, y: number): RoofPart => slab(Math.min(d * (WING.out + r0), d * (WING.out + r1)), b - h, Math.max(d * (WING.out + r0), d * (WING.out + r1)), b + h, 0, y, STEP);
  const end = WING.out + treads.at(-1)!.reach;
  return [
    step(-0.05, DOOR.landing, DOOR.sill), ...treads.map((t, i) => step(i ? treads[i - 1]!.reach : DOOR.landing, t.reach, t.y)),
    ...SIDES.flatMap((k): RoofPart[] => {
      const at = b + k * (h + 0.13), line = [[d * (WING.out + 0.05), at, DOOR.sill], [d * (WING.out + DOOR.landing), at, DOOR.sill], [d * end, at, 0.12]] as const;
      return [...line.slice(1).map((q, i) => { const p = line[i]!; return hull(CONCRETE, ...[p, q].flatMap(([a, v, y]): [number, number, number][] => [[a, v - 0.13, 0], [a, v + 0.13, 0], [a, v - 0.13, y + 0.1], [a, v + 0.13, y + 0.1]])); }), ...fence(line.map(([a, v, y]) => [a, v, y + 0.1] as const), 0.95, IRON, { pitch: 0.14 })];
    }),
    { type: 'stripWindows', windows: [{ left: F.at(c - 0.74, 0), right: F.at(c + 0.74, 0), y: DOOR.sill + 2.12, height: 0.92, lights: [1, 1] }], bar: 0.06, deep: 0.09, out: 0.05, glass: '#39434b', colour: FRAME },
    ...nearOnly([
      ...archRing(F, c, half, spring, rise, 0.24, 0, 0.2, HOOD, 4), ...archRing(F, c, half + 0.26, spring, rise + 0.3, 0.13, 0, 0.28, STRING, 4), ...(() => { const p = arch(c, half, spring, rise, 0, 4); return range(8).map((i) => F.solid([p[i]!, p[i + 1]!, [i < 4 ? c - half : c + half, p[i + 1]![1]], [i < 4 ? c - half : c + half, p[i]![1]]], 0, 0.12, BRICK)); })(),
      ...SIDES.flatMap((k) => [bar(F, c + k * (half + 0.13) - 0.13, c + k * (half + 0.13) + 0.13, DOOR.sill, spring, 0.18, HOOD), bar(F, c + k * (half + 0.13) - 0.2, c + k * (half + 0.13) + 0.2, spring - 0.12, spring + 0.06, 0.26, SILL), bar(F, c + k * 0.47 - 0.45, c + k * 0.47 + 0.45, DOOR.sill, DOOR.sill + 2.05, 0.08, OAK), bar(F, c + k * 0.47 - 0.28, c + k * 0.47 + 0.28, DOOR.sill + 0.25, DOOR.sill + 0.95, 0.11, '#3f3026'), bar(F, c + k * 0.12 - 0.02, c + k * 0.12 + 0.02, DOOR.sill + 0.9, DOOR.sill + 1.25, 0.17, '#b8a77c')]),
      bar(F, c - 0.03, c + 0.03, DOOR.sill, DOOR.sill + 2.05, 0.1, OAK), bar(F, c - half, c + half, DOOR.sill + 2.03, DOOR.sill + 2.16, 0.12, FRAME),
    ]),
  ];
};
const towerDoor = (): RoofPart[] => { const { F } = wallAt([STAIR.e, STAIR.s], [STAIR.e, STAIR.n]), c = F.length / 2 - 0.55; return nearOnly([bar(F, c - 0.62, c + 0.62, 0, 2.5, 0.06, HOOD), bar(F, c - 0.48, c + 0.48, 0.02, 2.3, 0.1, GREEN), bar(F, c + 0.32, c + 0.4, 1, 1.12, 0.16, '#a9a48f')]); };
const bank = (d: 1 | -1): RoofPart[] => {
  const p = ([a, b]: readonly [number, number, ...number[]], y: number): [number, number, number] => [d * a, b, y], [c0, c1, c2, c3, c4] = BANK.crest, [f0, f1, f2, f3, f4] = BANK.foot;
  const [C0, C1, C2, C3, C4] = [c0, c1, c2, c3, c4].map((c) => p(c!, c![2])) as [number, number, number][], [G0, G1, G2, G3, G4] = [f0, f1, f2, f3, f4].map((f) => p(f!, 0)) as [number, number, number][];
  const under = ([a, b]: readonly [number, number, number]): [number, number, number] => [a, b, 0];
  return [
    hull(STRAW, G0!, G1!, G2!, C0!, C1!, C2!, under(C2!), under([d * 14, -29.5, 0]), [d * 14, -29.5, 3.4]), hull(GRASS, G2!, G3!, G4!, C2!, C3!, C4!, under([d * 14, -29.5, 0]), [d * 14, -29.5, 3.4]),
    hull(SHRUB, C0!, C1!, C2!, [d * 15, -29.5, 3.3], [C0![0] + d * 0.3, -29.5, 4.15], [C1![0] + d * 0.4, C1![1] + 0.5, 3.95], [d * 14, -33.6, 3.6], [d * 15, -29.5, 3.7]), hull(SHRUB, C2!, C3!, C4!, [d * 14, -29.5, 3.4], [d * 14.5, -33.4, 3.55], [d * 24.5, -31.4, 2.6], [d * 26, -29.6, 2.6], [d * 14, -29.5, 3.8]),
    hull(IRON, [G0![0] - d * 0.1, -29.5, 0], [G0![0] + d * 0.1, -29.5, 0], [G0![0] - d * 0.1, -29.75, 0], [G0![0] + d * 0.1, -29.75, 0], [C0![0] - d * 0.1, -29.5, 3.75], [C0![0] + d * 0.1, -29.5, 3.75], [C0![0] - d * 0.1, -29.75, 3.75], [C0![0] + d * 0.1, -29.75, 3.75]),
  ];
};

export const ground = (): RoofPart[] => [...SIDES.flatMap((d) => [...sideDoor(d), ...bank(d)]), ...towerDoor(), prism(PAVING.east.map(([a, b], i): AB => [a + (i === 1 ? 0.5 : -0.02), b + [-0.35, -0.05, 0.25][i]!]), 0, PAVING.top, CONCRETE), prism(PAVING.west.map(([a, b], i): AB => [a + (i % 3 ? 0 : -0.25), b + (i < 2 ? -0.2 : 0.25)]), 0, PAVING.top, CONCRETE), prism([[-1.05, TOWER.s + 0.02], [1.05, TOWER.s + 0.02], [1.05, TOWER.s + 0.74], [-1.05, TOWER.s + 0.74]], 0, 0.05, STEP)];

const [, q, r] = VESTIBULE.plan as [readonly [number, number], readonly [number, number], readonly [number, number]];
export const doors: DoorSpec[] = [
  { wall: ab(0, TOWER.s), width: 1.8, height: 2.3, shape: 'rect' }, { wall: ab(WING.out, DOOR.east), width: 1.5, height: 3, shape: 'rect' }, { wall: ab(-WING.out, DOOR.west), width: 1.5, height: 3, shape: 'rect' },
  { wall: ab((q[0] + r[0]) / 2, -11), width: 1.6, height: 2.1, shape: 'rect' }, { wall: ab(-BLOCK.half, -10.5), width: 1.7, height: 2.1, shape: 'rect' }, ...SIDES.map((d): DoorSpec => ({ wall: ab(d * 4.53, BLOCK.n), width: 1.7, height: 2.1, shape: 'rect' })),
];
