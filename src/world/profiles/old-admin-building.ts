import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { ReliefBar } from '../appearance/parts/relief-panels.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { nearOnly } from './kit/near-only.ts';
import { at, BACK, GUTTER, LINK, PAVILION, RECESS, ROOF, side, SIZE, TOWER, type Side, type UV } from './kit/old-admin-building-plan.ts';
import { circle, loft, type Face } from './kit/stonework.ts';


const BRICK = '#615a50', MORTAR = '#837b6e', SOOT = '#413c38', SOOT_JOINT = '#57514b', GROOVE = '#1d1b1a', BUFF = '#857865', PALE_BRICK = '#92877a';
const STONE = '#a29b8c', LEDGE = '#b9b3a4', WORN = '#8c8577', JOINT = '#857e71', SHAFT = '#8b8279', DARK_STONE = '#6a6259';
const FRAME = '#b4ae9f', GLASS = '#39424a', BLACK = '#26282a', DEEP = '#2b2f33';
const COPPER = '#829d93', SEAM = '#6b8078', COPPER_DARK = '#474f4b', COPING = '#4c4b47', GRAVEL = '#a5a197', WHITE = '#c9c5ba', BEIGE = '#a79b83';
const TAN = '#94806a', BAND = '#a49a8a', CREAM = '#a59c8c', HOOD = '#697071', HOOD_FOOT = '#454140', HOOD_SEAM = '#535a5b';
const METAL = '#bfbdb5', PANE = '#20282e', LINING = '#34383b';

type Pt = readonly [s: number, y: number];
type Quad = CrystalPoint[];
const { u: W, v: L } = SIZE;
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s0: number, s1: number, y0: number, y1: number): Pt[] => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid(box(s0, s1, y0, y1), from, out, colour);
const quad = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number): Quad => box(s0, s1, y0, y1).map(([s, y]) => F.at3(s, t, y));
const at3 = (u: number, v: number, y: number): CrystalPoint => { const p = at(u, v); return [p[0], y, p[1]]; };
const ring = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
const slab = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: ring(u0, v0, u1, v1).map(([u, v]) => at(u, v)), y: y0, height: y1 - y0, colour });

const NORTH = side([W - BACK, BACK], [BACK, BACK]), SOUTH = side([BACK, L - BACK], [W - BACK, L - BACK]);
const WEST = side([BACK, BACK], [BACK, L - BACK]), EAST = side([W - BACK, L - BACK], [W - BACK, BACK]);
const OUT = { pavilion: BACK, middle: 0.15 } as const;

const FOOT = 3.02, BELT = { y0: 6.5, y1: 7.1 }, ARCHITRAVE = { y0: 14.6, y1: 15.18 }, CORNICE = { y0: 15.72, y1: 16.4 }, UPPER = { y0: 18.85, y1: 19.45 };
interface Row { y: number; h: number; w: number }
const GROUND: Row = { y: 3.5, h: 2.05, w: 1.15 }, FRONT: Row = { y: 3.42, h: 2.28, w: 1.4 };
const FIRST: Row = { y: 7.9, h: 2.2, w: 1.12 }, SECOND: Row = { y: 11.95, h: 2.05, w: 1.12 }, ATTIC: Row = { y: 16.68, h: 1.52, w: 1.02 };
interface Hole { p: number; row: Row; blind?: string }
const row = (r: Row, ps: readonly number[]): Hole[] => ps.map((p) => ({ p, row: r }));

function joinery() {
  const panes: StripWindow[] = [], mullions: Quad[] = [], transoms = new Map<number, Quad[]>(), near: RoofPart[] = [];
  return {
    add(F: Face, s: number, { y, h, w }: Row, t = 0.02): void {
      const x = w / 2, m = y + h * 0.7;
      panes.push({ left: F.at(s - x, t), right: F.at(s + x, t), y, height: h });
      mullions.push(quad(F, s - 0.05, s + 0.05, y + 0.06, m, t));
      transoms.set(m, [...(transoms.get(m) ?? []), quad(F, s - x, s + x, m - 0.1, m + 0.1, t)]);
    },
    stone(...parts: RoofPart[]): void { near.push(...parts); },
    parts: (): RoofPart[] => [
      { type: 'stripWindows', windows: panes, bar: 0.09, deep: 0.07, out: 0.015, glass: GLASS, colour: FRAME },
      { type: 'scoreLines', faces: mullions, dir: 'ribs', pitch: 60, width: 0.075, out: 0.06, colour: FRAME },
      ...[...transoms].map(([m, faces]): RoofPart => ({ type: 'scoreLines', faces, dir: 'courses', pitch: 60, width: 0.085, start: m, out: 0.062, colour: FRAME })),
      ...nearOnly(near),
    ],
  };
}
const SASHES = joinery(), GROOVES: Quad[] = [];

const brick = (F: Face, s0: number, s1: number, t: number, y0: number, y1: number, colour: string, mortar: string): RoofPart =>
  ({ type: 'wallCourse', path: [F.at(s0, t), F.at(s1, t)], y: y0, height: y1 - y0, depth: t + 0.06, surface: 'brick', mortar, colour });
function wall(S: Side, p0: number, p1: number, t: number, y0: number, y1: number, holes: readonly Hole[], o: { colour?: string; mortar?: string; grooved?: boolean } = {}): RoofPart[] {
  const { colour = BRICK, mortar = MORTAR, grooved = false } = o, out: RoofPart[] = [], a = Math.min(S.s(p0), S.s(p1)), z = Math.max(S.s(p0), S.s(p1));
  const mine = holes.map((h) => ({ ...h, s: S.s(h.p) })).filter((h) => h.s > a && h.s < z && h.row.y >= y0 - 1e-6 && h.row.y + h.row.h <= y1 + 1e-6).sort((m, n) => m.s - n.s);
  const piece = (s0: number, s1: number, v0: number, v1: number): void => {
    if (s1 - s0 < 0.08 || v1 - v0 < 0.04) return;
    out.push(brick(S.F, s0, s1, t, v0, v1, colour, mortar));
    if (grooved) GROOVES.push(quad(S.F, s0, s1, v0, v1, t));
  };
  const rows = [...new Set(mine.map((h) => h.row))].sort((m, n) => m.y - n.y);
  let y = y0;
  for (const r of rows) {
    piece(a, z, y, r.y);
    let s = a;
    for (const h of mine.filter((q) => q.row === r)) {
      piece(s, h.s - r.w / 2, r.y, r.y + r.h); s = h.s + r.w / 2;
      if (h.blind) SASHES.stone(bar(S.F, h.s - r.w / 2, h.s + r.w / 2, r.y, r.y + r.h, t * 0.45, h.blind)); else SASHES.add(S.F, h.s, r);
      SASHES.stone(bar(S.F, h.s - r.w / 2 - 0.12, h.s + r.w / 2 + 0.12, r.y - 0.16, r.y, t + 0.08, LEDGE));
    }
    piece(s, z, r.y, r.y + r.h);
    y = r.y + r.h;
  }
  piece(a, z, y, y1);
  return out;
}

const run = (S: Side, len: number, y0: number, y1: number, out: number, colour: string, o: { ends?: boolean; middle?: boolean } = {}): RoofPart[] => {
  const e = o.ends === false ? 0 : out, seg = (p0: number, p1: number, t: number): RoofPart => bar(S.F, Math.min(S.s(p0), S.s(p1)), Math.max(S.s(p0), S.s(p1)), y0, y1, t, colour);
  return [seg(-e, PAVILION + out * 0.6, OUT.pavilion + out), seg(len - PAVILION - out * 0.6, len + e, OUT.pavilion + out), ...(o.middle === false ? [] : [seg(PAVILION, len - PAVILION, OUT.middle + out)])];
};
const DENTIL: ReliefBar[] = [[0.06, 0, 0.12, 0.13, 0.12]];
const round = (S: Side, len: number): RoofPart[] => [
  ...run(S, len, 6.52, BELT.y1 - 0.02, 0.05, STONE), ...run(S, len, ARCHITRAVE.y0, ARCHITRAVE.y1 - 0.02, 0.05, LEDGE),
  ...nearOnly([...run(S, len, 6.95, BELT.y1, 0.13, LEDGE), ...run(S, len, 15.02, ARCHITRAVE.y1, 0.14, STONE), ...run(S, len, CORNICE.y0, 15.92, 0.12, STONE), ...run(S, len, UPPER.y0, 19.12, 0.14, STONE)]),
  ...run(S, len, ARCHITRAVE.y1, CORNICE.y0, 0.03, STONE, { middle: S === NORTH }),
  ...run(S, len, CORNICE.y0, 15.93, 0.02, STONE), ...run(S, len, 15.92, 16.14, 0.42, STONE), ...run(S, len, 16.14, CORNICE.y1, 0.54, LEDGE),
  ...run(S, len, UPPER.y0, 19.13, 0.02, STONE), ...run(S, len, 19.12, UPPER.y1, 0.4, LEDGE),
  ...run(S, len, 19.84, GUTTER + 0.06, 0.34, COPPER_DARK),
  ...[[-0.1, PAVILION, OUT.pavilion], [PAVILION, len - PAVILION, OUT.middle], [len - PAVILION, len + 0.1, OUT.pavilion]].map(([p0, p1, t]): RoofPart => {
    const s0 = Math.min(S.s(p0!), S.s(p1!)), s1 = Math.max(S.s(p0!), S.s(p1!));
    return { type: 'reliefPanels', from: S.F.at(s0, t! + 0.12), to: S.F.at(s1, t! + 0.12), y: 15.77, width: 0.24, panels: [DENTIL], colour: LEDGE };
  }),
];

const ASHLAR = 0.53, STONES: { level: Quad[]; upright: Quad[] } = { level: [], upright: [] };
const stoneFoot = (S: Side, p0: number, p1: number, t: number): RoofPart[] => {
  const s0 = Math.min(S.s(p0), S.s(p1)), s1 = Math.max(S.s(p0), S.s(p1)), F = S.F;
  STONES.level.push(quad(F, s0, s1, 0.3, FOOT - 0.2, t));
  for (const k of range(5)) { const y = 0.24 + k * ASHLAR, x = s0 + (k % 2) * 1.15; if (s1 - x > 1.2) STONES.upright.push(quad(F, x, s1, Math.max(y, 0.3), Math.min(y + ASHLAR, FOOT - 0.2), t)); }
  return [bar(F, s0, s1, 0, FOOT - 0.17, t, STONE), ...nearOnly([bar(F, s0 - 0.02, s1 + 0.02, 0, 0.3, t + 0.03, WORN)]), bar(F, s0 - 0.05, s1 + 0.05, FOOT - 0.17, FOOT + 0.05, t + 0.07, LEDGE)];
};

const WEST_PAIRS = { north: [5.6, 7.2, 9.2, 10.85], south: [16.45, 18.1, 20.1, 21.7] }, WEST_END = 25.1, MIDDLE = L / 2;
const EAST_PAIRS = [5.55, 7.15, 9, 10.6, 16.72, 18.2, 20, 21.6], EAST_ENDS = [1.95, 25.1];
const SOUTH_ROW = [2.4, 5.7, 9.05, 12.45, 15.8, 19.1], NORTH_ENDS = [2.1, 19.4], NORTH_PAIRS = [5.8, 7.4, 9.95, 11.55, 14.1, 15.7];
const blind = (p: number, r: Row, colour = BRICK): Hole => ({ p, row: r, blind: colour });
const STAIR: Row = { y: 10.35, h: 2.5, w: 2.1 };
const DOOR = { p: MIDDLE, w: 1.9, h: 2.5 } as const;
const PORTAL = { u: 10.75, w: 2.65, y0: 2.5, y1: 5.95 } as const;

const FRONTS: { S: Side; len: number; holes: Hole[] }[] = [
  { S: WEST, len: L, holes: [
    ...row(GROUND, [...WEST_PAIRS.north.slice(0, 2), ...WEST_PAIRS.south, WEST_END]), ...row(FIRST, [...WEST_PAIRS.north.slice(0, 2), ...WEST_PAIRS.south, WEST_END]),
    ...row(SECOND, [WEST_PAIRS.north[0]!, WEST_PAIRS.north[1]!, WEST_PAIRS.north[3]!, ...WEST_PAIRS.south, WEST_END]), blind(WEST_PAIRS.north[2]!, SECOND),
    ...row(ATTIC, [WEST_PAIRS.north[0]!, WEST_PAIRS.north[1]!, WEST_PAIRS.north[3]!, ...WEST_PAIRS.south, WEST_END]), blind(WEST_PAIRS.north[2]!, ATTIC),
    blind(MIDDLE - 0.65, ATTIC, PALE_BRICK), blind(MIDDLE + 0.65, ATTIC, PALE_BRICK),
  ] },
  { S: EAST, len: L, holes: [...row(GROUND, [...EAST_PAIRS, EAST_ENDS[1]!]), ...[FIRST, SECOND, ATTIC].flatMap((r) => row(r, [...EAST_PAIRS, ...EAST_ENDS]))] },
  { S: SOUTH, len: W, holes: [GROUND, FIRST, SECOND, ATTIC].flatMap((r) => row(r, SOUTH_ROW)) },
  { S: NORTH, len: W, holes: [...row(FRONT, [2.1, 6, 15.5, 19.4]), ...[FIRST, SECOND].flatMap((r) => row(r, NORTH_ENDS)), ...row(ATTIC, [...NORTH_ENDS, ...NORTH_PAIRS])] },
];

const fronts: RoofPart[] = FRONTS.flatMap(({ S, len, holes }): RoofPart[] => {
  const e = 0.02, soot = { colour: SOOT, mortar: SOOT_JOINT, grooved: true }, mid = [PAVILION, len - PAVILION] as const;
  const ends = [[e, PAVILION], [len - PAVILION, len - e]] as const, front = S === NORTH;
  return [
    ...ends.flatMap(([p0, p1]) => [
      ...stoneFoot(S, p0 === e ? -0.08 : p0, p1 === len - e ? len + 0.08 : p1, OUT.pavilion + 0.08),
      ...wall(S, p0, p1, OUT.pavilion, FOOT, BELT.y0 + 0.02, holes, soot), ...wall(S, p0, p1, OUT.pavilion, BELT.y1 - 0.1, ARCHITRAVE.y0, holes),
      ...wall(S, p0, p1, OUT.pavilion, CORNICE.y1 - 0.02, UPPER.y0, holes), ...wall(S, p0, p1, OUT.pavilion, UPPER.y1, 19.84, []),
    ]),
    ...(front ? [[PAVILION, PORTAL.u - PORTAL.w / 2 - 0.4], [PORTAL.u + PORTAL.w / 2 + 0.4, len - PAVILION]] : [mid]).flatMap(([p0, p1]) => wall(S, p0!, p1!, OUT.middle, FOOT, BELT.y0 + 0.02, holes, soot)),
    ...(front ? [] : wall(S, ...mid, OUT.middle, BELT.y1 - 0.1, ARCHITRAVE.y0, holes)),
    ...(front ? [] : wall(S, ...mid, OUT.middle, ARCHITRAVE.y1, CORNICE.y0, [])),
    ...wall(S, ...mid, OUT.middle, CORNICE.y1 - 0.02, UPPER.y0, holes), ...wall(S, ...mid, OUT.middle, UPPER.y1, 19.84, []),
    ...round(S, len),
  ];
});

const foots: RoofPart[] = [WEST, EAST, SOUTH].flatMap((S): RoofPart[] => {
  const len = S === SOUTH ? W : L, t = OUT.middle + 0.02, ledge = (p0: number, p1: number): RoofPart => bar(S.F, Math.min(S.s(p0), S.s(p1)), Math.max(S.s(p0), S.s(p1)), 2.7, FOOT + 0.05, t + 0.07, LEDGE);
  const face = (p0: number, p1: number, y0: number, y1: number): RoofPart => brick(S.F, Math.min(S.s(p0), S.s(p1)), Math.max(S.s(p0), S.s(p1)), t, y0, y1, BUFF, '#a2977f');
  const d0 = DOOR.p - DOOR.w / 2, d1 = DOOR.p + DOOR.w / 2;
  return [ledge(PAVILION, len - PAVILION), ...(S === WEST ? [face(PAVILION, d0, 0, 2.7), face(d1, len - PAVILION, 0, 2.7), face(d0, d1, DOOR.h, 2.7)] : [face(PAVILION, len - PAVILION, 0, 2.7)])];
});

const N = NORTH.F, n = NORTH.s, PORTAL_HALF = 2.3;
const portal: RoofPart[] = (() => {
  const c = n(PORTAL.u), x = PORTAL.w / 2, t = OUT.middle, eave = 6.5, half = 3;
  const gable = (y: number, w: number, rise: number): Pt[] => [[c - w, y], [c + w, y], [c, y + rise]];
  const scroll = (s: number): RoofPart[] => [bar(N, s - 0.16, s + 0.16, 5.72, 6.42, t + 0.36, STONE), bar(N, s - 0.12, s + 0.12, 5.45, 5.74, t + 0.2, STONE)];
  return [
    ...stoneFoot(NORTH, PAVILION, PORTAL.u - PORTAL_HALF, OUT.pavilion + 0.02), ...stoneFoot(NORTH, PORTAL.u + PORTAL_HALF, W - PAVILION, OUT.pavilion + 0.02),
    bar(N, c - PORTAL_HALF, c + PORTAL_HALF, 0, 2.12, t + 0.02, WORN), bar(N, c - PORTAL_HALF + 0.3, c + PORTAL_HALF - 0.3, 2.12, 2.3, t + 0.16, WORN), bar(N, c - x - 0.2, c + x + 0.2, 2.3, PORTAL.y0, t + 0.1, STONE),
    ...[-1, 1].map((k) => { const s = c + k * (x + 0.42); return bar(N, s - 0.42, s + 0.42, 2.12, 6.05, t + 0.22, WORN); }),
    bar(N, c - x - 0.84, c + x + 0.84, PORTAL.y1, 6.45, t + 0.2, WORN), ...nearOnly([...scroll(c - x - 0.5), ...scroll(c + x + 0.5)]),
    bar(N, c - half, c + half, 6.42, 6.62, t + 0.5, STONE), N.solid(gable(6.6, half - 0.1, 1.12), -0.05, t + 0.16, DARK_STONE),
    ...[-1, 1].flatMap((k): RoofPart[] => {
      const p = (s: number, y: number): Pt => [c + k * s, y];
      return [N.solid([p(half, eave + 0.1), p(half, eave + 0.32), p(0, 7.96), p(0, 7.72)], -0.05, t + 0.5, STONE), N.solid([p(half + 0.05, eave + 0.32), p(half + 0.05, eave + 0.38), p(0, 8.02), p(0, 7.96)], -0.05, t + 0.55, COPPER)];
    }),
    { type: 'stripWindows', windows: [{ left: N.at(c - x, 0.03), right: N.at(c + x, 0.03), y: PORTAL.y0, height: 2.5, lights: [1, 1.6, 1] }, { left: N.at(c - x, 0.03), right: N.at(c + x, 0.03), y: PORTAL.y0 + 2.5, height: 0.95 }], bar: 0.1, deep: 0.08, out: 0.015, glass: GLASS, colour: DARK_STONE },
    ...nearOnly([bar(N, c - x, c + x, 3.12, 3.18, 0.2, BLACK, 0.14), bar(N, c - x, c + x, 2.6, 2.64, 0.2, BLACK, 0.14)]),
    { type: 'scoreLines', faces: [quad(N, c - x, c + x, 2.6, 3.12, 0.17)], dir: 'ribs', pitch: 0.16, width: 0.025, out: 0.01, colour: BLACK },
  ];
})();

const jambs: RoofPart[] = nearOnly([2.1, 6, 15.5, 19.4].flatMap((p): RoofPart[] => {
  const s = n(p), w = FRONT.w / 2, t = (p < PAVILION || p > W - PAVILION ? OUT.pavilion : OUT.middle) + 0.02;
  return [bar(N, s - w - 0.18, s - w, FOOT + 0.05, FRONT.y + FRONT.h, t, DARK_STONE), bar(N, s + w, s + w + 0.18, FOOT + 0.05, FRONT.y + FRONT.h, t, DARK_STONE), bar(N, s - w - 0.18, s + w + 0.18, FRONT.y + FRONT.h, FRONT.y + FRONT.h + 0.2, t + 0.02, DARK_STONE)];
}));

const COLUMNS = [6.9, 10.75, 14.6], AXIS = 0.52;
const back = side([RECESS.u1, RECESS.back], [RECESS.u0, RECESS.back]);
const columns: RoofPart[] = [
  slab(RECESS.u0 - 0.05, BACK, RECESS.u1 + 0.05, RECESS.back + 0.1, RECESS.y1, GUTTER - 0.05, STONE),
  ...nearOnly([slab(RECESS.u0, 0.2, RECESS.u1, RECESS.back, RECESS.y1 - 0.03, RECESS.y1 + 0.01, '#a3b3cf')]),
  ...COLUMNS.flatMap((u): RoofPart[] => {
    const c = at(u, AXIS), disc = (r: number, k = 12): LocalXZ[] => circle(c, r, k, 0.13), leaf = 14.02;
    return [
      slab(u - 0.54, AXIS - 0.5, u + 0.54, AXIS + 0.54, RECESS.y0 - 0.1, 7.3, DARK_STONE), loft(disc(0.52), 7.3, disc(0.47), 7.52, DARK_STONE),
      loft(disc(0.43), 7.52, disc(0.37), 13.62, SHAFT), loft(disc(0.38), 13.62, disc(0.5), 14.42, DARK_STONE), slab(u - 0.56, AXIS - 0.52, u + 0.56, AXIS + 0.56, 14.42, RECESS.y1 + 0.02, DARK_STONE),
      ...nearOnly([loft(disc(0.43), 13.55, disc(0.43), 13.64, SHAFT), ...range(8).flatMap((i): RoofPart[] => {
        const q = (Math.PI * i) / 4 + 0.13, foot = circle([c[0] + 0.38 * Math.cos(q), c[1] + 0.38 * Math.sin(q)], 0.1, 4, q), tip = circle([c[0] + 0.52 * Math.cos(q), c[1] + 0.52 * Math.sin(q)], 0.1, 4, q);
        return [loft(foot, 13.66, tip, leaf, WORN), loft(circle([c[0] + 0.44 * Math.cos(q), c[1] + 0.44 * Math.sin(q)], 0.07, 4, q), leaf, circle([c[0] + 0.64 * Math.cos(q), c[1] + 0.64 * Math.sin(q)], 0.09, 4, q), 14.4, WORN)];
      })]),
    ];
  }),
];
for (const r of [FIRST, SECOND]) for (const u of [5.3, 8.83, 12.68, 16.2]) SASHES.add(back.F, back.s(u), { ...r, y: r.y + (r === FIRST ? 0.1 : -0.1), w: u < 6 || u > 16 ? 1 : 1.4 });

const Wf = WEST.F, w = WEST.s;
const LETTERS: Record<string, { w: number; k: readonly (readonly [number, number, number, number])[] }> = {
  M: { w: 0.86, k: [[0.07, 0, 0.07, 1], [0.79, 0, 0.79, 1], [0.1, 0.96, 0.43, 0.1], [0.43, 0.1, 0.76, 0.96]] }, C: { w: 0.7, k: [[0.07, 0.25, 0.07, 0.75], [0.07, 0.75, 0.3, 0.94], [0.3, 0.94, 0.66, 0.8], [0.07, 0.25, 0.3, 0.06], [0.3, 0.06, 0.66, 0.2]] },
  e: { w: 0.58, k: [[0.06, 0.2, 0.06, 0.52], [0.06, 0.52, 0.3, 0.67], [0.3, 0.67, 0.52, 0.5], [0.52, 0.5, 0.52, 0.36], [0.06, 0.36, 0.52, 0.36], [0.06, 0.2, 0.28, 0.06], [0.28, 0.06, 0.52, 0.14]] },
  d: { w: 0.62, k: [[0.52, 0, 0.52, 1], [0.06, 0.18, 0.06, 0.52], [0.06, 0.52, 0.28, 0.67], [0.28, 0.67, 0.52, 0.55], [0.06, 0.18, 0.28, 0.06], [0.28, 0.06, 0.52, 0.18]] }, i: { w: 0.18, k: [[0.09, 0, 0.09, 0.7], [0.09, 0.86, 0.09, 1]] },
  c: { w: 0.54, k: [[0.06, 0.2, 0.06, 0.52], [0.06, 0.52, 0.28, 0.67], [0.28, 0.67, 0.5, 0.55], [0.06, 0.2, 0.28, 0.06], [0.28, 0.06, 0.5, 0.17]] }, n: { w: 0.58, k: [[0.07, 0, 0.07, 0.7], [0.07, 0.55, 0.3, 0.67], [0.3, 0.67, 0.5, 0.5], [0.5, 0.5, 0.5, 0]] },
  a: { w: 0.56, k: [[0.08, 0.58, 0.28, 0.67], [0.28, 0.67, 0.48, 0.55], [0.48, 0.55, 0.48, 0], [0.48, 0.4, 0.1, 0.33], [0.1, 0.33, 0.08, 0.14], [0.08, 0.14, 0.26, 0.05], [0.26, 0.05, 0.48, 0.18]] },
  u: { w: 0.58, k: [[0.07, 0.2, 0.07, 0.7], [0.07, 0.2, 0.28, 0.05], [0.28, 0.05, 0.5, 0.2], [0.5, 0, 0.5, 0.7]] }, l: { w: 0.18, k: [[0.09, 0, 0.09, 1]] }, ' ': { w: 0.3, k: [] },
  2: { w: 0.56, k: [[0.06, 0.76, 0.28, 0.95], [0.28, 0.95, 0.5, 0.74], [0.5, 0.74, 0.07, 0.07], [0.04, 0.06, 0.52, 0.06]] }, 3: { w: 0.56, k: [[0.06, 0.84, 0.3, 0.95], [0.3, 0.95, 0.48, 0.74], [0.48, 0.74, 0.26, 0.53], [0.26, 0.53, 0.5, 0.28], [0.5, 0.28, 0.28, 0.05], [0.28, 0.05, 0.05, 0.18]] },
  6: { w: 0.56, k: [[0.46, 0.9, 0.2, 0.86], [0.2, 0.86, 0.07, 0.5], [0.07, 0.5, 0.07, 0.24], [0.07, 0.24, 0.28, 0.05], [0.28, 0.05, 0.5, 0.26], [0.5, 0.26, 0.3, 0.56], [0.3, 0.56, 0.07, 0.42]] },
};
const words = (text: string, s0: number, y: number, h: number, bold: number, t: number, gap = 0.16): RoofPart[] => {
  let s = s0;
  return [...text].flatMap((c): RoofPart[] => {
    const g = LETTERS[c]!, x = s; s += (g.w + gap) * h;
    return g.k.map(([a, p, b, q]) => { const l = Math.hypot(b - a, q - p) * h, du = ((b - a) * h) / l, dv = ((q - p) * h) / l, m = bold / 2, e = m * 0.5;
      const e0 = [x + a * h - du * e, y + p * h - dv * e] as const, e1 = [x + b * h + du * e, y + q * h + dv * e] as const;
      return Wf.solid([[e0[0] - dv * m, e0[1] + du * m], [e0[0] + dv * m, e0[1] - du * m], [e1[0] + dv * m, e1[1] - du * m], [e1[0] - dv * m, e1[1] + du * m]], t, t + 0.06, BLACK); });
  });
};
const stairFace = OUT.middle + 0.05;
const west: RoofPart[] = [
  ...nearOnly([...words('Medicine', w(0.42), 1.92, 0.56, 0.1, OUT.pavilion + 0.07), ...words('263 McCaul', w(2.52), 1.6, 0.21, 0.055, OUT.pavilion + 0.06, 0.14)]),
  ...nearOnly([bar(Wf, w(0.9), w(3.5), 3.62, 3.7, OUT.pavilion + 0.45, BLACK, OUT.pavilion + 0.33), ...[1.1, 3.3].map((p) => bar(Wf, w(p) - 0.03, w(p) + 0.03, 3.68, 3.76, OUT.pavilion + 0.4, BLACK)),
    bar(Wf, w(4.62), w(4.9), 1.95, 2.45, OUT.middle + 0.2, '#2f4fa0'), bar(Wf, w(5.2), w(6.15), 0.62, 1.55, OUT.middle + 0.07, DEEP), bar(Wf, w(6.9), w(7.4), 0.62, 1.55, OUT.middle + 0.07, DEEP)]),
  bar(Wf, w(MIDDLE) - 1.45, w(MIDDLE) - STAIR.w / 2, 9.9, 14.62, stairFace, STONE), bar(Wf, w(MIDDLE) + STAIR.w / 2, w(MIDDLE) + 1.45, 9.9, 14.62, stairFace, STONE),
  bar(Wf, w(MIDDLE) - STAIR.w / 2, w(MIDDLE) + STAIR.w / 2, STAIR.y + STAIR.h, 14.62, stairFace - 0.03, LEDGE), bar(Wf, w(MIDDLE) - 1.55, w(MIDDLE) + 1.55, 9.9, STAIR.y, stairFace + 0.08, LEDGE),
  { type: 'stripWindows', windows: [{ left: Wf.at(w(MIDDLE) - STAIR.w / 2, 0.16), right: Wf.at(w(MIDDLE) + STAIR.w / 2, 0.16), y: STAIR.y, height: 1.75, lights: [1, 1, 1] }, { left: Wf.at(w(MIDDLE) - STAIR.w / 2, 0.16), right: Wf.at(w(MIDDLE) + STAIR.w / 2, 0.16), y: STAIR.y + 1.75, height: 0.75, lights: [1, 1, 1] }], bar: 0.09, deep: 0.05, out: 0.015, glass: GLASS, colour: FRAME },
  { type: 'stripWindows', windows: [{ left: Wf.at(w(MIDDLE) - DOOR.w / 2, 0.03), right: Wf.at(w(MIDDLE) + DOOR.w / 2, 0.03), y: 0.03, height: DOOR.h - 0.06, lights: [1, 1] }], bar: 0.13, deep: 0.05, out: 0.015, glass: '#3a4448', colour: METAL },
  ...nearOnly([bar(Wf, w(MIDDLE) - DOOR.w / 2, w(MIDDLE) + DOOR.w / 2, 1, 1.09, 0.12, METAL, 0.03), ...[-0.14, 0.1].map((d) => bar(Wf, w(MIDDLE) + d, w(MIDDLE) + d + 0.04, 0.85, 1.35, 0.15, BLACK, 0.1)), bar(Wf, w(MIDDLE) - 0.3, w(MIDDLE) + 0.3, 2.86, 2.96, OUT.middle + 0.2, METAL)]),
  ...[-1, 1].map((k) => bar(Wf, w(MIDDLE) + k * (DOOR.w / 2 + 0.06) - 0.08, w(MIDDLE) + k * (DOOR.w / 2 + 0.06) + 0.08, 0, DOOR.h + 0.1, OUT.middle + 0.06, METAL)), bar(Wf, w(MIDDLE) - DOOR.w / 2 - 0.14, w(MIDDLE) + DOOR.w / 2 + 0.14, DOOR.h - 0.04, DOOR.h + 0.14, OUT.middle + 0.06, METAL),
];

const EDGE = { foot: 0.4, top: 1.5 }, NOTCH = { foot: 3.2, top: 4.5 }, TOP = ROOF - 0.12, SOUTH_FACE = L - 1.05, FOOT_Y = GUTTER - 0.05;
const deck = (y0: number, y1: number, grow: number, colour: string): RoofPart[] => [
  slab(NOTCH.top - grow, EDGE.top - grow, W - NOTCH.top + grow, SOUTH_FACE + grow, y0, y1, colour), slab(EDGE.top - grow, NOTCH.top - grow, W - EDGE.top + grow, L - NOTCH.top + grow, y0, y1, colour),
];
const slopes: Quad[] = (() => {
  const f = EDGE.foot, t = EDGE.top, a = NOTCH.foot, b = NOTCH.top, y0 = FOOT_Y, y1 = TOP;
  const q = (p: [UV, UV, UV, UV]): Quad => [at3(...p[0], y0), at3(...p[1], y0), at3(...p[2], y1), at3(...p[3], y1)];
  return [
    q([[f, a], [f, L - a], [t, L - b], [t, b]]), q([[W - f, L - a], [W - f, a], [W - t, b], [W - t, L - b]]), q([[W - a, f], [a, f], [b, t], [W - b, t]]),
    q([[a, a], [f, a], [t, b], [b, b]]), q([[a, f], [a, a], [b, b], [b, t]]), q([[W - f, a], [W - a, a], [W - b, b], [W - t, b]]), q([[W - a, a], [W - a, f], [W - b, t], [W - b, b]]),
    q([[f, L - a], [a, L - a], [b, L - b], [t, L - b]]), q([[a, L - a], [a, SOUTH_FACE], [b, SOUTH_FACE], [b, L - b]]), q([[W - a, L - a], [W - f, L - a], [W - t, L - b], [W - b, L - b]]), q([[W - a, SOUTH_FACE], [W - a, L - a], [W - b, L - b], [W - b, SOUTH_FACE]]),
  ];
})();
const DORMER_PANES: StripWindow[] = [], DORMER_BARS: Quad[] = [];
const dormer = (S: Side, p: number, width: number): RoofPart[] => {
  const F = S.F, s = S.s(p), x = width / 2, t = BACK - 0.62, g = width - 0.5, y = 20.72, h = 1.5;
  DORMER_PANES.push({ left: F.at(s - g / 2, t), right: F.at(s + g / 2, t), y, height: h, lights: g > 1 ? [1, 1] : [1] });
  DORMER_BARS.push(quad(F, s - g / 2, s + g / 2, y, y + h, t));
  return [F.solid(box(s - x, s + x, FOOT_Y, 22.55), t - 1.3, t, COPPER), F.solid(box(s - x - 0.1, s + x + 0.1, 22.55, 22.7), t - 1.35, t + 0.14, COPPER), ...nearOnly([F.solid(box(s - g / 2 - 0.06, s + g / 2 + 0.06, y - 0.12, y), t - 0.05, t + 0.1, SEAM)])];
};
const mansard: RoofPart[] = [
  { type: 'crystal', colour: COPPER, corners: [...ring(NOTCH.foot, EDGE.foot, W - NOTCH.foot, SOUTH_FACE).map(([u, v]) => at3(u, v, FOOT_Y)), ...ring(NOTCH.top, EDGE.top, W - NOTCH.top, SOUTH_FACE).map(([u, v]) => at3(u, v, TOP))] },
  { type: 'crystal', colour: COPPER, corners: [...ring(EDGE.foot, NOTCH.foot, W - EDGE.foot, L - NOTCH.foot).map(([u, v]) => at3(u, v, FOOT_Y)), ...ring(EDGE.top, NOTCH.top, W - EDGE.top, L - NOTCH.top).map(([u, v]) => at3(u, v, TOP))] },
  { type: 'scoreLines', faces: slopes, dir: 'ribs', pitch: 0.56, width: 0.06, out: 0.025, colour: SEAM },
  ...deck(TOP - 0.1, ROOF, 0.1, COPING), ...deck(TOP, ROOF + 0.02, -0.18, GRAVEL),
  ...[6.4, 10, 17.1, 20.75].flatMap((v) => dormer(WEST, v, 2.3)), ...dormer(WEST, MIDDLE, 1.35),
  ...[6.45, 9.95, 17.45, 20.8].flatMap((v) => dormer(EAST, v, 2.3)), ...[6.6, 10.75, 14.9].flatMap((u) => dormer(NORTH, u, 2.3)),
  { type: 'stripWindows', windows: DORMER_PANES, bar: 0.07, deep: 0.05, out: 0.015, glass: GLASS, colour: '#6d7a78' },
  { type: 'scoreLines', faces: DORMER_BARS, dir: 'courses', pitch: 60, width: 0.055, start: 21.5, out: 0.04, colour: '#6d7a78' },
  ...(() => {
    const S = side([0, SOUTH_FACE], [W, SOUTH_FACE]), F = S.F, face: Pt[] = [[NOTCH.foot + 0.05, FOOT_Y], [W - NOTCH.foot - 0.05, FOOT_Y], [W - NOTCH.top, TOP - 0.02], [NOTCH.top, TOP - 0.02]];
    return [
      F.solid(face, -0.3, 0.05, WHITE),
      { type: 'stripWindows' as const, windows: [5.95, 9.1, 12.4, 15.55].map((u): StripWindow => ({ left: F.at(u - 0.9, 0.06), right: F.at(u + 0.9, 0.06), y: 21.2, height: 1.55, lights: [1, 1] })), bar: 0.08, deep: 0.07, out: 0.015, glass: GLASS, colour: '#6d7a78' },
      { type: 'crystal' as const, colour: COPPER, corners: [NOTCH.foot, W - NOTCH.foot].flatMap((u) => [at3(u, SOUTH_FACE - 0.1, FOOT_Y), at3(u, SOUTH_FACE - 0.1, 20.85), at3(u, SOUTH_FACE + 0.08, 20.85), at3(u, L - 0.35, FOOT_Y)]) },
    ];
  })(),
];

const ROOM = { u0: 7.05, u1: 14.15, v0: 11.8, v1: 17 } as const;
const roof: RoofPart[] = [
  slab(ROOM.u0, ROOM.v0, ROOM.u1, ROOM.v1, ROOF - 0.05, 27.75, BEIGE), slab(ROOM.u0 - 0.04, ROOM.v0 - 0.04, ROOM.u1 + 0.04, ROOM.v1 + 0.04, 27.75, 28.4, '#8fa394'),
  slab(ROOM.u0 - 0.1, ROOM.v0 - 0.1, ROOM.u1 + 0.1, ROOM.v1 + 0.1, 28.4, 28.55, WHITE), slab(ROOM.u0 + 0.15, ROOM.v0 + 0.15, ROOM.u1 - 0.15, ROOM.v1 - 0.15, 28.5, 28.57, GRAVEL),
  { type: 'scoreLines', faces: [side([ROOM.u0, ROOM.v1], [ROOM.u1, ROOM.v1]), side([ROOM.u1, ROOM.v1], [ROOM.u1, ROOM.v0]), side([ROOM.u1, ROOM.v0], [ROOM.u0, ROOM.v0]), side([ROOM.u0, ROOM.v0], [ROOM.u0, ROOM.v1])].map(({ F }) => quad(F, 0, F.length, ROOF, 27.75, 0.03)), dir: 'ribs', pitch: 0.4, width: 0.04, out: 0.02, colour: '#93876f' },
  slab(16, 18.9, 17.9, 20.2, ROOF, 25.35, '#7d766b'), loft(circle(at(3.9, 10.7), 0.3, 8), ROOF, circle(at(3.9, 10.7), 0.3, 8), 24.95, WHITE), loft(circle(at(3.9, 10.7), 0.5, 8), 24.95, circle(at(3.9, 10.7), 0.2, 8), 25.35, WHITE),
  ...nearOnly([[5.6, 5.4], [8.2, 6.6], [12.4, 7.1], [15.8, 13.2], [5, 19.8], [6.4, 23.1], [12.6, 23.8]].map(([u, v]) => loft(circle(at(u!, v!), 0.07, 6), ROOF, circle(at(u!, v!), 0.07, 6), 24.75, COPING))),
  slab(18.95, 24.6, 19.9, 25.5, GUTTER - 0.02, 21.1, '#b3b0a6'), slab(18.45, 24.3, 18.95, 24.8, GUTTER - 0.02, 20.9, '#b3b0a6'),
  ...[[0.5, 0.5], [W - 3.5, 0.5], [0.5, L - 3.5], [W - 3.5, L - 3.5]].map(([u, v]) => slab(u!, v!, u! + 3, v! + 3, GUTTER - 1.5, GUTTER + 0.03, GRAVEL)),
];

const { u1: TU, v0: T0, v1: T1 } = TOWER, TE = side([TU, T1], [TU, T0]), TS = side([W - BACK, T1], [TU, T1]), TN = side([TU, T0], [W - BACK, T0]);
const FLOORS: { y: number; h: number }[] = [{ y: 3.55, h: 2.25 }, { y: 8.5, h: 1.9 }, { y: 12.2, h: 2 }, { y: 16.72, h: 1.55 }];
const tower: RoofPart[] = (() => {
  const E = TE.F, S = TS.F, Nn = TN.F, wide = T1 - T0, glazed = (F: Face, s0: number, s1: number, y: number, h: number, lights: number[]): StripWindow => ({ left: F.at(s0, 0.02), right: F.at(s1, 0.02), y, height: h, lights });
  const belt = (y0: number, y1: number, out: number, colour: string): RoofPart[] => [bar(E, -out, wide + out, y0, y1, out, colour), bar(S, 0, S.length + out, y0, y1, out, colour), bar(Nn, -out, Nn.length - 0.9, y0, y1, out, colour)];
  const g = 0.07, i = 0.95, j = 0.5, y0 = TOWER.top, y1 = 21, y2 = ROOF + 0.3, foot = ring(W - 1.3, T0 - g, TU + g, T1 + g), head = ring(W - 2.4, T0 + j, TU - i, T1 - j);
  const q = (a: UV, b: UV, c: UV, d: UV): Quad => [at3(...a, y1), at3(...b, y1), at3(...c, y2), at3(...d, y2)];
  return [
    ...belt(0, 2.85, 0.05, CREAM), ...FLOORS.slice(1).flatMap(({ y }) => belt(y - 0.72, y - 0.12, 0.04, BAND)), ...belt(18.95, y0, 0.04, BAND),
    { type: 'stripWindows', windows: [
      ...FLOORS.map(({ y, h }) => glazed(E, 0.28, wide - 0.28, y, h, [1, 1, 1, 1, 1, 1])),
      ...FLOORS.slice(2).map(({ y, h }) => glazed(Nn, 0.12, 0.72, y, h, [1])),
      ...FLOORS.slice(1).map(({ y, h }) => glazed(S, S.length - 0.95, S.length - 0.45, y - 0.1, h * 0.85, [1])),
    ], bar: 0.08, deep: 0.08, out: 0.015, glass: GLASS, colour: FRAME },
    ...FLOORS.map(({ y, h }): RoofPart => ({ type: 'scoreLines', faces: [quad(E, 0.28, wide - 0.28, y, y + h, 0.02)], dir: 'courses', pitch: 60, width: 0.06, start: y + h * 0.64, out: 0.07, colour: FRAME })),
    bar(Nn, Nn.length - 0.95, Nn.length + 0.1, 0, 19.3, 0.12, BAND), ...nearOnly([bar(Nn, 1.75, 1.95, 2.85, 18.95, 0.03, '#6f583e')]),
    { type: 'crystal', colour: HOOD_FOOT, corners: [y0, y1].flatMap((y) => foot.map(([u, v]) => at3(u, v, y))) }, { type: 'crystal', colour: HOOD, corners: [...foot.map(([u, v]) => at3(u, v, y1)), ...head.map(([u, v]) => at3(u, v, y2))] },
    slab(W - 2.4, T0 + j - 0.06, TU - i + 0.06, T1 - j + 0.06, ROOF - 0.05, y2 + 0.08, COPING), slab(W - 2.3, T0 + j + 0.12, TU - i - 0.12, T1 - j - 0.12, y2, y2 + 0.1, GRAVEL),
    { type: 'scoreLines', faces: [q([TU + g, T1 + g], [TU + g, T0 - g], [TU - i, T0 + j], [TU - i, T1 - j]), q([W - 1.3, T1 + g], [TU + g, T1 + g], [TU - i, T1 - j], [W - 2.4, T1 - j]), q([TU + g, T0 - g], [W - 1.3, T0 - g], [W - 2.4, T0 + j], [TU - i, T0 + j])], dir: 'ribs', pitch: 0.44, width: 0.05, out: 0.02, colour: HOOD_SEAM },
  ];
})();

const link: RoofPart[] = (() => {
  const A = side([BACK, LINK.v0], [LINK.u0, LINK.v0]), Z = side([LINK.u0, LINK.v1], [BACK, LINK.v1]), top = LINK.y1, bridge = 2.05;
  const pane = (F: Face, s0: number, s1: number, y0: number, y1: number, n: number): StripWindow => ({ left: F.at(s0, 0.05), right: F.at(s1, 0.05), y: y0, height: y1 - y0, lights: range(n).map(() => 1) });
  const rows: [number, number][] = [[LINK.y0 + 0.1, 4.62], [4.62, 6.6], [6.6, 8.7], [8.7, top - 0.1]], len = A.F.length;
  return [
    { type: 'stripWindows', windows: [
      ...rows.flatMap(([y0, y1], i) => (i === 0 || i === 3 ? [pane(A.F, 0, len, y0, y1, 4)] : [pane(A.F, 0, bridge, y0, y1, 2)])), ...rows.map(([y0, y1]) => pane(Z.F, 0, Z.F.length, y0, y1, 4)),
    ], bar: 0.08, deep: 0.1, out: 0.02, glass: PANE, colour: METAL },
    ...[A.F, Z.F].flatMap((F) => [bar(F, 0, F.length, LINK.y0 - 0.06, LINK.y0 + 0.14, 0.16, METAL), bar(F, 0, F.length, top - 0.12, top + 0.12, 0.16, METAL)]),
    slab(LINK.u0 + 0.05, LINK.v0 + 0.1, BACK, LINK.v1 - 0.1, LINK.y0 - 0.05, LINK.y0 + 0.05, LINING),
    slab(-2.7, 13.6, -1.2, 15.2, top - 0.05, top + 0.9, '#8d8a82'),
  ];
})();

export default {
  osm: 'w23436965',
  name: '263 McCaul Street',
  wall: BRICK, roof: GRAVEL, trim: FRAME, glass: GLASS, style: 'blank', surface: 'brick', mortar: MORTAR,
  wallColours: [
    { parts: [at(TU - 1, (T0 + T1) / 2)], colour: TAN, minLength: 0.5 },
    { parts: [at(-1.8, 12.5)], colour: LINING, minLength: 0.5 },
  ],
  doors: [{ wall: at(BACK, DOOR.p), width: DOOR.w, height: DOOR.h, shape: 'rect' }],
  roofParts: [
    ...fronts, ...foots, ...portal, ...jambs, ...columns, ...west, ...mansard, ...roof, ...tower, ...link, ...SASHES.parts(),
    { type: 'scoreLines', faces: GROOVES, dir: 'courses', pitch: 0.385, width: 0.075, start: 0.35, out: 0.012, colour: GROOVE },
    { type: 'scoreLines', faces: STONES.level, dir: 'courses', pitch: ASHLAR, width: 0.022, start: 0.24, out: 0.006, colour: JOINT },
    { type: 'scoreLines', faces: STONES.upright, dir: 'ribs', pitch: 2.3, width: 0.022, out: 0.006, colour: JOINT },
  ],
} satisfies BuildingProfile;
