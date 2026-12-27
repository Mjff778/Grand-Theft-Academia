import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { ledgeWork } from './kit/munk-school-observatory-ledges.ts';
import { nearOnly } from './kit/near-only.ts';
import { at, PASSAGE, plane, RANGE, WING, type XZ } from './kit/observatory-west-annex-plan.ts';
import { archOutline, circle, loft, ringStones, type Face } from './kit/stonework.ts';

const WALL = '#6f6250', JOINT = '#584d3e', PALE = '#968a6f', PALE_JOINT = '#7d725b', RING = '#b0a382', TILE = '#885634', TILE_RIB = '#98643d', TILE_ROW = '#5e3d28', WHITE = '#dcd6ca', LEAD = '#878d8f', GREEN = '#879a8e', GLASS = '#333b42', FLAT = '#a9aeae', DOOR = '#4a5148';
const LEDGE = ledgeWork(['#5e4f3f', '#83765f', '#67594a', '#8a7d63', '#544638', '#756a5a'], { seed: 29, share: 0.4, tall: 0.6 }), BUFF = ledgeWork(['#a19577', '#897d63', '#9b8f70', '#8d8268'], { seed: 31, share: 0.3 });

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const p3 = (x: number, z: number, y: number): CrystalPoint => { const p = at(x, z); return [p[0], y, p[1]]; };
const slab = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: [at(x0, z0), at(x1, z0), at(x1, z1), at(x0, z1)], y: y0, height: y1 - y0, colour });
const up = (f: CrystalPoint[]): CrystalPoint[] => { const [o, u, v] = f as [CrystalPoint, CrystalPoint, CrystalPoint]; return (u[2] - o[2]) * (v[0] - o[0]) - (u[0] - o[0]) * (v[2] - o[2]) > 0 ? f : [...f].reverse(); };
const strap = (p: CrystalPoint, q: CrystalPoint, w: number, h: number, colour: string): RoofPart => {
  const l = Math.hypot(q[0] - p[0], q[2] - p[2]), nx = (-(q[2] - p[2]) / l) * (w / 2), nz = ((q[0] - p[0]) / l) * (w / 2);
  return { type: 'crystal', colour, corners: [p, q].flatMap(([x, y, z]): CrystalPoint[] => [[x + nx, y - h, z + nz], [x - nx, y - h, z - nz], [x + nx, y, z + nz], [x - nx, y, z - nz]]) };
};
const R = RANGE, W = WING, P = PASSAGE, C = (R.x0 + R.x1) / 2, MID = (W.z0 + W.z1) / 2, OVER = 0.3, EAVE = 2.12;
const side = (l: XZ, r: XZ): Face => plane(l, r);
const panes: StripWindow[] = [];
function sash(F: Face, s: number, w = 0.62, y0 = 0.75, y1 = 1.85): RoofPart[] {
  panes.push({ left: F.at(s - w / 2, 0), right: F.at(s + w / 2, 0), y: y0, height: y1 - y0 });
  return nearOnly([bar(F, s - w / 2 + 0.04, s + w / 2 - 0.04, 1.28, 1.34, 0.08, WHITE), bar(F, s - w / 2 - 0.1, s + w / 2 + 0.1, y0 - 0.12, y0, 0.1, RING), bar(F, s - w / 2 - 0.12, s + w / 2 + 0.12, y1, y1 + 0.18, 0.05, RING)]);
}

const walls = (): RoofPart[] => {
  const out: RoofPart[] = [], N = side([R.x1, R.z0], [R.x0, R.z0]), S = side([R.x0, R.z1], [R.x1, R.z1]), WEST = side([R.x0, R.z0], [R.x0, R.z1]), E = side([R.x1, W.z0], [R.x1, R.z0]);
  const WN = side([W.x1, W.z0], [W.x0, W.z0]), WE = side([W.x1, W.z1], [W.x1, W.z0]), WS = side([W.x0, W.z1], [W.x1, W.z1]), PS = side([P.x0, P.z1], [P.x1, P.z1]);
  for (const F of [N, S, WEST, E, WN, WE, WS]) { LEDGE.lay(F, 0, F.length, 0, R.top); out.push(...nearOnly([bar(F, 0, F.length, 0, 0.18, 0.05, '#6e6655')])); }
  const slope = (R.ridge - R.top) / (R.x1 - C + 0.02), rows = 10;
  for (const F of [N, S]) {
    const m = F.length / 2, h = (R.ridge - 0.12 - R.top) / rows;
    for (const i of range(rows)) {
      const y = R.top + i * h, w = (R.ridge - 0.1 - y - h * 0.4) / slope, inner = w - 0.85;
      out.push({ type: 'wallCourse', path: [F.at(m - w, 0), F.at(m + w, 0)], y, height: h, depth: 0.3, surface: 'brick', mortar: PALE_JOINT, colour: PALE, closed: false }); BUFF.lay(F, m - w, m + w, y, y + h);
      if (inner > 0.15) { out.push({ type: 'wallCourse', path: [F.at(m - inner, 0.03), F.at(m + inner, 0.03)], y, height: h, depth: 0.06, surface: 'brick', mortar: JOINT, colour: WALL, closed: false }); LEDGE.lay(F, m - inner, m + inner, y, y + h, 0.03); }
    }
    const s = m, w = 0.86, y0 = 0.5, spring = 1.75;
    out.push({ ...F.solid(archOutline(s, y0, w, spring, w / 2, 8), -0.05, 0.05, WHITE), glass: GLASS, bands: [{ from: F.at3(s, 0.05, y0 + 0.09), to: F.at3(s, 0.05, spring + w / 2), width: w - 0.2 }] });
    out.push(...nearOnly([...ringStones(F, s, w - 0.18, spring, WHITE, { deep: 0.1, out: 0.11, k: 8, t0: 0.02 }), ...ringStones(F, s, w, spring, RING, { deep: 0.28, out: 0.07, k: 13 }), bar(F, s - w / 2, s + w / 2, 1.2, 1.28, 0.12, WHITE), bar(F, s - 0.02, s + 0.02, 1.28, 2.1, 0.1, WHITE), bar(F, s - w / 2, s + w / 2, 1.72, 1.75, 0.1, WHITE), bar(F, s - w / 2 - 0.12, s + w / 2 + 0.12, y0 - 0.13, y0, 0.14, RING)]));
  }
  for (const [F, m] of [[N, N.length / 2], [S, S.length / 2]] as const) for (const k of [-1, 1]) {
    const half = R.x1 - C + 0.2, foot = R.ridge - 0.05 - half * slope;
    out.push(F.solid([[m, R.ridge - 0.4], [m, R.ridge - 0.02], [m + k * half, foot + 0.02], [m + k * half, foot - 0.18], [m + k * (half - 0.42), foot - 0.18], [m + k * (half - 0.42), foot + 0.02]], 0.12, 0.3, WHITE));
  }
  out.push(...sash(E, E.length / 2), ...sash(WN, 1.3), ...[1.8, 4.7, 7.6].flatMap((s) => sash(WEST, s)), ...sash(WE, 1.5));
  out.push(bar(WE, 3.5, 4.4, 0.03, 1.98, 0.05, DOOR), ...nearOnly([bar(WE, 3.42, 3.5, 0, 2.02, 0.09, WHITE), bar(WE, 4.4, 4.48, 0, 2.02, 0.09, WHITE), bar(WE, 4.24, 4.3, 0.98, 1.06, 0.12, LEAD)]));
  for (const i of range(4)) panes.push({ left: PS.at(0.6 + i * 1.45, 0), right: PS.at(1.75 + i * 1.45, 0), y: 0.95, height: 1.5 });
  return out;
};

const roofs = (): RoofPart[] => {
  const out: RoofPart[] = [], half = R.x1 - C, wide = (W.z1 - W.z0) / 2, sR = (R.ridge - EAVE) / half, sW = (W.ridge - EAVE) / wide, foot = EAVE - OVER * sR, footW = EAVE - OVER * sW, [n, s] = [R.z0 - 0.32, R.z1 + 0.32];
  const x0 = R.x0 - OVER, x1 = R.x1 + OVER, z0 = W.z0 - OVER, z1 = W.z1 + OVER, e = W.x1 + 0.18, reach = C + (R.ridge - W.ridge) / sR;
  const thin = (a: CrystalPoint, b: CrystalPoint, c: CrystalPoint, d: CrystalPoint): RoofPart => ({ type: 'crystal', colour: TILE, corners: [a, b, c, d].flatMap(([x, y, z]): CrystalPoint[] => [[x, y, z], [x, y - 0.12, z]]) });
  out.push({ type: 'crystal', colour: TILE, corners: [n + 0.36, s - 0.36].flatMap((z) => [p3(x0, z, foot), p3(x1, z, foot), p3(C, z, R.ridge)]) });
  for (const [za, zb] of [[n, n + 0.4], [s - 0.4, s]] as const) for (const x of [x0, x1]) out.push(thin(p3(x, za, foot), p3(x, zb, foot), p3(C, za, R.ridge), p3(C, zb, R.ridge)));
  out.push({ type: 'crystal', colour: TILE, corners: [p3(R.x1 - 0.4, z0, footW), p3(R.x1 - 0.4, z1, footW), p3(reach, MID, W.ridge), ...[p3(e - 0.24, z0, footW), p3(e - 0.24, z1, footW), p3(e - 0.24, MID, W.ridge)]] });
  for (const z of [z0, z1]) out.push(thin(p3(e - 0.3, z, footW), p3(e, z, footW), p3(e - 0.3, MID, W.ridge), p3(e, MID, W.ridge)));
  const E = plane([W.x1, W.z1], [W.x1, W.z0]), m = E.length / 2; for (const i of range(7)) { const h = (W.ridge - 0.12 - W.top) / 7, y = W.top + i * h, w = (W.ridge - 0.08 - y - h * 0.5) / sW; out.push({ type: 'wallCourse', path: [E.at(m - w, 0.02), E.at(m + w, 0.02)], y, height: h, depth: 0.4, surface: 'brick', mortar: JOINT, colour: WALL, closed: false }); LEDGE.lay(E, m - w, m + w, y, y + h, 0.02); }
  for (const k of [-1, 1]) out.push(E.solid([[m, W.ridge - 0.3], [m, W.ridge - 0.02], [m + k * (wide + OVER), footW], [m + k * (wide + OVER), footW - 0.2]], 0.08, 0.2, WHITE));
  const faces = [
    [p3(x0, n, foot), p3(x0, s, foot), p3(C, s, R.ridge), p3(C, n, R.ridge)], [p3(x1, n, foot), p3(x1, s, foot), p3(C, s, R.ridge), p3(C, n, R.ridge)],
    [p3(x1, z0, footW), p3(e, z0, footW), p3(e, MID, W.ridge), p3(reach + 0.15, MID, W.ridge)], [p3(x1, z1, footW), p3(e, z1, footW), p3(e, MID, W.ridge), p3(reach + 0.15, MID, W.ridge)],
  ].map(up);
  out.push({ type: 'scoreLines', faces, dir: 'ribs', pitch: 0.3, width: 0.1, out: 0.03, colour: TILE_RIB }, { type: 'scoreLines', faces, dir: 'courses', pitch: 0.17, width: 0.022, out: 0.036, colour: TILE_ROW });
  out.push(strap(p3(C, n - 0.02, R.ridge + 0.1), p3(C, s + 0.02, R.ridge + 0.1), 0.24, 0.18, '#97513f'), strap(p3(reach, MID, W.ridge + 0.1), p3(e, MID, W.ridge + 0.1), 0.24, 0.18, '#97513f'));
  for (const [x, a, b] of [[x0, n, s], [x1, n, z0], [x1, z1, s]] as const) out.push(slab(Math.min(x, x + (x < C ? 0.06 : -0.06)), a, Math.max(x, x + (x < C ? 0.06 : -0.06)), b, foot - 0.2, foot + 0.01, WHITE));
  out.push(slab(x1, z0, e, z0 + 0.06, footW - 0.2, footW + 0.01, WHITE), slab(x1, z1 - 0.06, e, z1, footW - 0.2, footW + 0.01, WHITE));
  for (const z of [z0, z1]) out.push(strap(p3(x1, z, foot + 0.09), p3(reach, MID, W.ridge + 0.07), 0.24, 0.12, GREEN), strap(p3(-246.25, z, footW + 0.08), p3(-246.25, MID, W.ridge + 0.13), 0.62, 0.1, LEAD));
  for (const [x, z] of [[-249.2, -501.7], [-245.2, -497.6]] as const) { const y = R.ridge - Math.max(Math.abs(x - C) * sR * (x < R.x1 ? 1 : 0), x < R.x1 ? 0 : Math.abs(z - MID) * sW); out.push(...nearOnly([loft(circle(at(x, z), 0.1, 6), y - 0.2, circle(at(x, z), 0.1, 6), y + 0.32, '#c9c7c0')])); }
  out.push(slab(P.x0 - 0.05, P.z0 - 0.12, P.x1 + 0.05, P.z1 + 0.1, P.top, P.top + 0.18, '#8d9191'), slab(P.x0, P.z0, P.x1, P.z1, P.top + 0.18, P.top + 0.2, FLAT));
  return out;
};

const parts = [...walls(), ...roofs()];
export default {
  osm: 'w466988054',
  name: 'The Observatory west annex',
  wall: WALL, roof: FLAT, trim: WHITE, glass: GLASS, style: 'blank', surface: 'brick', mortar: JOINT,
  wallColours: [{ parts: [at((P.x0 + P.x1) / 2, (P.z0 + P.z1) / 2)], colour: '#a59f92' }],
  roofParts: [...parts, { type: 'stripWindows', windows: panes, bar: 0.08, deep: 0.05, out: 0.025, glass: GLASS, colour: WHITE }, ...LEDGE.parts(), ...BUFF.parts()],
} satisfies BuildingProfile;
