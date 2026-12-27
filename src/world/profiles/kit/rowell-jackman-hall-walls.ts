import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { bar, BIGJOINT, board, BRICK, clad, COPE, coping, CONCRETE, DARK, eastWall, even, FLECK, FLECK2, lines, LOUVRE, northWall, PANEL, PANELJOINT, range, small, southWall, STONE, strip, up, uprights, upstand, vents, WHITE, westWall, type Front } from './rowell-jackman-hall-pieces.ts';
import { BACK, BAY, BAYS, BLOCKRING, COPING, CROWN, CROWNRING, EASTLINE, HALF, N, NARROW, NORTH, NSH, ROOFS, SBAY, SLABRING, SOUTH, SSH, TOP, TOPRING, TOWER, TOWERRING, WEST, WESTLINE, type AB } from './rowell-jackman-hall-plan.ts';

const PAIRS = [6.28, 11.6, 16.92] as const, SLIM = 0.95, WIDE = 1.95;
const strips = (W: Front, at: readonly number[], w: number, pairs: readonly number[]): RoofPart[] => at.flatMap((g) => pairs.flatMap((h) => strip(W, g, h, w, h === PAIRS[0])));

function* faces(path: readonly AB[], closed = false): Generator<{ W: Front; p: AB; q: AB }> {
  const n = path.length - (closed ? 0 : 1);
  for (let i = 0; i < n; i++) {
    const p = path[i]!, q = path[(i + 1) % path.length]!;
    if (Math.abs(p[0] - q[0]) < 0.01) yield { p, q, W: q[1] > p[1] ? westWall(p[0], p[1], q[1]) : eastWall(p[0], q[1], p[1]) };
    else yield { p, q, W: q[0] > p[0] ? southWall(p[1], p[0], q[0]) : northWall(p[1], q[0], p[0]) };
  }
}
const bigBricks = (path: readonly AB[], y1: number, seed: number): RoofPart[] => [...faces(path)].flatMap(({ W }, i): RoofPart[] => {
  const L = W.F.length;
  if (L < 0.6) return [];
  return [
    { type: 'scoreLines', faces: [[W.F.at3(0, 0, 0), W.F.at3(L, 0, 0), W.F.at3(L, 0, y1), W.F.at3(0, 0, y1)]], dir: 'courses', pitch: 0.225, width: 0.016, colour: BIGJOINT, out: 0.008 },
    { type: 'brickRuns', faces: [{ left: W.F.at(0, 0), right: W.F.at(L, 0), y0: 0.05, y1 }], share: 0.035, colours: [FLECK, FLECK2], longest: 2, out: 0.012, seed: seed + i },
  ];
});

function longSide(k: 1 | -1): RoofPart[] {
  const make = k < 0 ? westWall : eastWall, wall = (from: number, to: number): Front => make(k * HALF, from, to);
  const plain = [wall(k < 0 ? NORTH : N, BAYS[0]![0]), wall(BAYS[0]![1], BAYS[1]![0]), wall(BAYS[1]![1], BAYS[2]![0])], lo = wall(BAYS[2]![1], SOUTH);
  const [n1, n2, n3] = NARROW.north, first = NARROW.long.slice(0, 4), second = NARROW.long.slice(4);
  const air = (W: Front, at: readonly number[], top: boolean): RoofPart[] => vents(W, at.flatMap((b) => [3.5, 6.2, 8.8, 11.5, ...(top ? [14.1, 16.75] : [])].map((u) => [b, u] as const)));
  return [
    ...strips(plain[0]!, k < 0 ? [n3] : [n1, n2, n3], SLIM, PAIRS), ...(k < 0 ? strips(plain[0]!, [n1, n2], SLIM, [PAIRS[2]]) : strips(plain[0]!, [-21.9], SLIM, PAIRS.slice(0, 2))),
    ...strips(plain[1]!, first, SLIM, PAIRS), ...strips(plain[2]!, second, SLIM, PAIRS),
    ...BAYS.flatMap(([p, q, m], i) => { const W = make(k * (HALF + BAY), p, q); return [...strips(W, [m], WIDE, PAIRS), ...air(W, i ? [q - 0.35] : [q - 0.35, p + 0.35], true)]; }),
    ...air(plain[1]!, [3.25, 3.75, 8.7], true), ...air(plain[2]!, [20.15, 20.65, 25.5], true), ...air(lo, [33.4], true),
    ...[[TOP.n, BAYS[0]![0], NARROW.north, 0.92], [...BAYS[0]!.slice(0, 2), [BAYS[0]![2]], 1.9], [BAYS[0]![1], BAYS[1]![0], first, 0.92], [...BAYS[1]!.slice(0, 2), [BAYS[1]![2]], 1.9], [BAYS[1]![1], BAYS[2]![0], second, 0.92], [...BAYS[2]!.slice(0, 2), [BAYS[2]![2]], 1.9]]
      .flatMap((row) => {
        const [p, q, at, w] = row as [number, number, readonly number[], number], W = make(k * (TOP.w + (w > 1.5 ? BAY : 0)), p, q);
        return [...at.flatMap((b) => [22.05, 19.45].flatMap((u) => small(W, b, u, w))), uprights(W.F, at.flatMap((b) => [b - w / 2 - 0.02, b + w / 2 + 0.02]).map((b) => W.s(b)), up(17.9), up(22.4), 0.05, PANELJOINT, 0.025)];
      }),
  ];
}

function block(): RoofPart[] {
  const front = northWall(N, WEST, -NSH.w), east = northWall(N, NSH.w, HALF), sh = [-1, 1].map((s) => northWall(N - NSH.out, s < 0 ? -NSH.w : NSH.gap, s < 0 ? -NSH.gap : NSH.w));
  const low = PAIRS.slice(0, 2), west = westWall(WEST, N, BACK), back = southWall(BACK, WEST, SBAY.a0), bay = southWall(BACK + SBAY.out, SBAY.a0, SBAY.a1), inner = southWall(BACK, SBAY.a1, -HALF);
  const door = inner.s(-9.55);
  return [
    ...strips(front, [-6.44, -9.45, -12.65, -15.7, -18.85], SLIM, low), ...strips(east, [6.5], SLIM, low), ...strips(sh[0]!, [-3.15], SLIM, low), ...strips(sh[1]!, [3.15], SLIM, low),
    ...vents(front, [-8.55, -14.85].flatMap((a) => [3.4, 6.1, 8.8, 11.5].map((u) => [a, u] as const))), ...vents(sh[0]!, [[-2.2, 3.5]]),
    ...strips(west, [-23.2, -11.9], SLIM, low), ...vents(west, [-21.2, -13.3].flatMap((b) => [8.8, 11.5].map((u) => [b, u] as const))),
    ...strips(back, [-18.6], SLIM, low), ...strips(bay, [-14.93], 1.85, low), ...strips(inner, [-11.4], SLIM, low), ...vents(inner, [[-9.6, 6.1], [-9.6, 3.9]]),
    board(inner.F, door - 0.5, door + 0.5, 0, 2.6, 0.05, LOUVRE), board(inner.F, door - 0.44, door + 0.44, 0.02, 2.08, 0.07, WHITE), ...nearOnly([...range(4).map((i) => bar(inner.F, door - 0.44, door + 0.44, 2.16 + i * 0.11, 2.21 + i * 0.11, 0.09, '#8b8177', 0.04)), bar(inner.F, door - 0.95, door - 0.65, 2.3, 2.46, 0.2, WHITE), bar(inner.F, door + 0.3, door + 0.38, 1, 1.1, 0.13, DARK)]),
    clad([[-NSH.w, N], [WEST, N], [WEST, -19.4]], 0, 0.28, 0.08, CONCRETE),
  ];
}
function north(): RoofPart[] {
  const W = northWall(NORTH, -HALF, HALF), mid = northWall(TOP.n2, -TOP.nw, TOP.nw);
  const row = (w: Front, at: readonly number[], width: number): RoofPart[] => at.flatMap((a) => [21.95, 19.35].flatMap((u) => small(w, a, u, width)));
  return [
    ...strips(W, [-6.5, -3.15, 3.15, 6.5], SLIM, [PAIRS[2]]), ...strips(W, [0], 2.1, [PAIRS[2]]),
    ...row(mid, [0], 2.1), ...row(mid, [-3, 3], 0.92), ...[-1, 1].flatMap((s) => row(northWall(TOP.n, s < 0 ? -TOP.w : TOP.nw, s < 0 ? -TOP.nw : TOP.w), [s * 6.25], 0.92)),
    ...vents(mid, [-1.75, 1.75].flatMap((a) => [21.9, 19.3].map((u) => [a, u] as const)), 0.12), uprights(mid.F, [-3.5, -2.5, -1.08, 1.08, 2.5, 3.5].map((a) => mid.s(a)), up(17.9), up(23), 0.05, PANELJOINT, 0.025),
  ];
}
function south(): RoofPart[] {
  const W = southWall(SOUTH, -HALF, HALF), sh = [-1, 1].map((s) => southWall(SOUTH + SSH.out, s < 0 ? -SSH.w : SSH.gap, s < 0 ? -SSH.gap : SSH.w)), mid = southWall(TOP.s2, -TOP.sw, TOP.sw);
  const ends = [-1, 1].map((s) => southWall(TOP.s, s < 0 ? -TOP.w : TOP.sw, s < 0 ? -TOP.sw : TOP.w));
  return [
    ...strips(W, [-6.7, 6.7], 0.97, PAIRS), ...strips(W, [-3.28, 3.28], 1, [PAIRS[2]]), ...strips(sh[0]!, [-3.28], 1, PAIRS.slice(0, 2)), ...strips(sh[1]!, [3.28], 1, PAIRS.slice(0, 2)),
    ...ends.flatMap((E, i) => { const a = i ? 5.2 : -5.2; return [...small(E, a, 22.05, 0.95), ...small(E, a, 19.45, 0.95), ...vents(E, [[a * 0.72, 21.9], [a * 0.72, 19.4]], 0.12), uprights(E.F, [a - 0.5, a + 0.5].map((g) => E.s(g)), up(17.9), up(23), 0.05, PANELJOINT, 0.025)]; }),
    ...small(mid, 0, 22.05, 2.48, 2.6), uprights(mid.F, [-1.27, 1.27].map((a) => mid.s(a)), up(17.9), up(23), 0.05, PANELJOINT, 0.025),
  ];
}
function trims(): RoofPart[] {
  const bands = [WESTLINE, EASTLINE].flatMap((path) => [[7.3, 7.55], [8.67, 8.93]].map(([a, b]) => clad(path, up(a!), up(b!), 0.025, STONE)));
  const shoulders = [-1, 1].map((s): readonly AB[] => (s < 0 ? [[-SSH.w, SOUTH], [-SSH.w, SOUTH + SSH.out], [-SSH.gap, SOUTH + SSH.out], [-SSH.gap, SOUTH]] : [[SSH.gap, SOUTH], [SSH.gap, SOUTH + SSH.out], [SSH.w, SOUTH + SSH.out], [SSH.w, SOUTH]]));
  const ring = (path: readonly AB[], y0: number, y1: number): RoofPart => clad(path, y0, y1, 0.05, PANEL, { closed: true });
  const joints = (path: readonly AB[], us: readonly number[]): RoofPart[] => [...faces(path, true)].flatMap(({ W }) => lines(W.F, 0, W.F.length, us.map(up), 0.022, PANELJOINT, 0.05));
  return [
    ...bands,
    clad(BLOCKRING, ROOFS.block - 0.02, COPING.block - 0.28, 0.006, BRICK, { brick: true, deep: 0.3 }), ...upstand(BLOCKRING, ROOFS.block - 0.05, COPING.block + 0.02, COPE), ...coping(BLOCKRING, COPING.block),
    clad(SLABRING, ROOFS.slab - 0.02, COPING.slab - 0.28, 0.006, BRICK, { closed: true, brick: true, deep: 0.3 }), ...upstand(SLABRING, ROOFS.slab - 0.05, COPING.slab + 0.02, COPE, true), ...coping(SLABRING, COPING.slab, true),
    ...shoulders.flatMap((p) => [...coping(p, COPING.shoulder), ...upstand(p.slice(1, 3), ROOFS.shoulder - 0.05, COPING.shoulder + 0.02, COPE, false, 0.42), clad(p, ROOFS.shoulder - 0.02, COPING.shoulder - 0.28, 0.006, BRICK, { brick: true, deep: 0.3 })]),
    ring(TOPRING, ROOFS.slab, COPING.top - 0.03), ...upstand(TOPRING, ROOFS.top - 0.05, COPING.top + 0.02, PANEL, true), ...coping(TOPRING, COPING.top, true, 0), ...joints(TOPRING, [21.98, 20.6, 19.8, 18.4]),
    ring(CROWNRING, ROOFS.top, COPING.crown - 0.03), ...upstand([[CROWN.w, CROWN.mid], [CROWN.w, CROWN.n], [-CROWN.w, CROWN.n], [-CROWN.w, CROWN.mid]], ROOFS.crown - 0.05, COPING.crown + 0.02, PANEL), ...upstand([[-CROWN.w, CROWN.mid], [CROWN.w, CROWN.mid]], ROOFS.crown - 0.05, COPING.crown + 0.02, PANEL), ...coping(CROWNRING, COPING.crown, true, 0), ...joints(CROWNRING, [25.1, 23.7]),
    ring(TOWERRING, ROOFS.top, COPING.tower - 0.03), ...upstand(TOWERRING, ROOFS.tower - 0.05, COPING.tower + 0.02, PANEL, true), ...coping(TOWERRING, COPING.tower, true, 0), ...joints(TOWERRING, [26.9, 25.4, 23.7]),
    ...[...faces(CROWNRING, true)].map(({ W }) => uprights(W.F, even(0, W.F.length, Math.round(W.F.length / 1.55)).slice(1, -1), ROOFS.top + 0.75, COPING.crown - 0.08, 0.05, PANELJOINT, 0.022)),
    uprights(northWall(TOWER.n, -TOWER.w, TOWER.w).F, even(0, 2 * TOWER.w, 7).slice(1, -1), ROOFS.top + 0.75, COPING.tower - 0.08, 0.05, PANELJOINT, 0.022),
    ...bigBricks(BLOCKRING, COPING.block - 0.3, 3), ...shoulders.flatMap((p, i) => bigBricks(p, COPING.shoulder - 0.3, 30 + i)), ...[-1, 1].flatMap((s) => BAYS.flatMap(([p, q], i) => { const a = s * (HALF + BAY); return bigBricks(s < 0 ? [[a, p], [a, q]] : [[a, q], [a, p]], COPING.slab - 0.3, 40 + 3 * s + i); })),
  ];
}
export const walls = (): RoofPart[] => [...longSide(-1), ...longSide(1), ...block(), ...north(), ...south(), ...trims()];
