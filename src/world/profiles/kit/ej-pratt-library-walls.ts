import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { FleckFace } from '../../appearance/parts/flecks.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { box, chance, CONCRETE, flat, FRAME, GLASS, hull, IRON, PEBBLED, PEBBLES, pebbles, PLASTER, quad, SEAM, STONE, TONES, wall } from './ej-pratt-library-pieces.ts';
import { at, at3, BAYS, BOX, COPING, CORE, DOOR, EAVES, FALL, range, rect, SLAB, SLABS, SOFFIT, STAIR, TERRACE, TOP } from './ej-pratt-library-plan.ts';
import { lettering, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import type { Face } from './stonework.ts';

const { w: W, e: E, n: N, s: S } = BOX;
const NORTH = wall([E, N], [W, N]), EAST = wall([E, S], [E, N]), SOUTH = wall([W, S], [E, S]), WEST = wall([W, N], [W, S]);
const INNER = { n: wall([CORE.e, CORE.n], [CORE.w, CORE.n]), e: wall([CORE.e, CORE.s], [CORE.e, CORE.n]), s: wall([CORE.w, CORE.s], [CORE.e, CORE.s]), w: wall([CORE.w, CORE.n], [CORE.w, CORE.s]) };
const lay = (F: Face, s0: number, s1: number, t0: number, t1: number, y0: number, y1: number, colour: string): RoofPart => F.slab(s0, s1, t0, t1, y0, y1 - y0, colour);

const HEAD = COPING - 0.1;
const RIBBON = { tall: 1.2, sills: [3.68, 7.28] } as const, PITCH = EAST.length / SLABS.side, RIBBON_S = [8 * PITCH, 36 * PITCH] as const;
const EAST_BEDS = [HEAD, 8.48, 7.28, 6.08, 4.88, 3.68, SOFFIT];
const beds = (foot: number): number[] => { const ys = [HEAD]; while (ys[ys.length - 1]! - SLABS.course > foot + 0.2) ys.push(ys[ys.length - 1]! - SLABS.course); return [...ys, foot]; };
const FRONT = ['PPPPMLPMMLDMMDDDDKMKDDK', 'MMMLMMPPMMLDDMMMMKLKDLP', 'DKDKMMPLDMLDDDLMDKLMLLP', 'DDKKKDPLDMLMPPPPMDPDDMD', 'MDMMMDPKMMMMMMMMMLLPLLM'];
interface Gap { s0: number; s1: number; y0: number; y1: number }
function slabs(F: Face, count: number, foot: (i: number) => number, ys: (foot: number) => number[], gaps: Gap[], seed: number, known: readonly string[] = []): RoofPart[] {
  const p = F.length / count, tones = new Map<string, CrystalPoint[][]>(), joints: CrystalPoint[][] = [], level = new Map<number, number[]>();
  const open = (s0: number, s1: number, y0: number, y1: number): [number, number][] => gaps.reduce<[number, number][]>((left, g) => (g.s0 >= s1 - 0.02 || g.s1 <= s0 + 0.02 ? left : left.flatMap(([a, b]): [number, number][] => [[a, Math.min(b, g.y0)] as [number, number], [Math.max(a, g.y1), b] as [number, number]].filter(([u, v]) => v - u > 0.05))), [[y0, y1]]);
  for (const i of range(count)) {
    const rows = ys(foot(i));
    if (i > 0) for (const [a, b] of open(i * p - 0.03, i * p + 0.03, Math.max(foot(i), foot(i - 1)), HEAD)) joints.push(quad(F, i * p - 0.012, i * p + 0.012, a, b));
    rows.slice(1).forEach((y0, r) => {
      const y1 = rows[r]!, told = known[r]?.[i - 3], q = chance(i + r * 61, seed), tone = told ?? (q < 0.13 ? 'P' : q < 0.32 ? 'L' : q < 0.53 ? 'D' : q < 0.62 ? 'K' : 'M');
      if (r < rows.length - 2) for (const [a, b] of open(i * p + 0.05, (i + 1) * p - 0.05, y0 - 0.03, y0 + 0.03)) if (a < y0 && b > y0) level.set(y0, [...(level.get(y0) ?? []), i]);
      if (TONES[tone]) for (const [a, b] of open(i * p + 0.05, (i + 1) * p - 0.05, y0 + 0.01, y1 - 0.01)) tones.set(tone, [...(tones.get(tone) ?? []), quad(F, i * p + 0.01, (i + 1) * p - 0.01, a, b)]);
    });
  }
  const bedFaces: CrystalPoint[][] = [];
  for (const [y, is] of level) for (let k = 0; k < is.length;) { let m = k; while (is[m + 1] === is[m]! + 1) m++; bedFaces.push(quad(F, is[k]! * p + 0.01, (is[m]! + 1) * p - 0.01, y - 0.01, y + 0.01)); k = m + 1; }
  return [
    { type: 'scoreLines', faces: joints, dir: 'ribs', pitch: 99, width: 0.02, out: 0.05, colour: SEAM },
    ...bedFaces.map((face): RoofPart => ({ type: 'scoreLines', faces: [face], dir: 'courses', pitch: 99, start: (face[0]![1] + face[2]![1]) / 2, width: 0.018, out: 0.048, colour: SEAM })),
    ...[...tones].map(([tone, faces]): RoofPart => ({ type: 'scoreLines', faces, dir: 'ribs', pitch: 99, width: p - 0.03, out: 0.035, colour: TONES[tone]! })),
  ];
}
export function stone(): RoofPart[] {
  const parts: RoofPart[] = [], door: Gap = { s0: E - DOOR.u1, s1: E - DOOR.u0, y0: 0, y1: DOOR.head }, p = NORTH.length / SLABS.front;
  parts.push(...slabs(NORTH, SLABS.front, (i) => (E - i * p <= CORE.w + 0.1 ? SOFFIT : 0.02), beds, [door], 1, FRONT));
  parts.push(...slabs(EAST, SLABS.side, (i) => (S - i * PITCH <= FALL.v0 + 0.3 ? 0.02 : SOFFIT), (f) => [...EAST_BEDS.slice(0, -1), ...(f < 1 ? [2.26, 0.84, f] : [f])], RIBBON.sills.map((y) => ({ s0: RIBBON_S[0], s1: RIBBON_S[1], y0: y, y1: y + RIBBON.tall })), 2));
  parts.push(...slabs(SOUTH, SLABS.front, () => SOFFIT, beds, [], 3), ...slabs(WEST, SLABS.side, () => SOFFIT, beds, [], 4));
  const third = (RIBBON_S[1] - RIBBON_S[0]) / 11, windows = RIBBON.sills.flatMap((y): StripWindow[] => [[0, 4], [4, 8], [8, 11]].map(([a, b]) => ({ left: EAST.at(RIBBON_S[0] + a! * third, 0), right: EAST.at(RIBBON_S[0] + b! * third, 0), y, height: RIBBON.tall, lights: range(b! - a!).map(() => 1), glass: '#4d6470' })));
  parts.push({ type: 'stripWindows', windows, bar: 0.09, deep: 0.1, out: 0.055, colour: FRAME });
  parts.push(lay(NORTH, door.s0 - 0.03, door.s1 + 0.03, -2.4, 0, DOOR.head, COPING - 0.02, STONE));
  for (const F of [NORTH, EAST, SOUTH, WEST]) {
    parts.push(lay(F, -0.05, F.length + 0.05, -0.5, 0.05, HEAD, COPING + 0.05, '#c6c0b2'), lay(F, 0, F.length, -0.17, 0, COPING + 0.33, COPING + 0.74, '#b5b0a5'));
    parts.push(...nearOnly([lay(F, -0.02, F.length + 0.02, -0.2, 0.012, HEAD + 0.02, HEAD + 0.05, '#7d776b'), ...range(Math.round(F.length / 1.67) + 1).map((i) => { const s = 0.12 + (i * (F.length - 0.24)) / Math.round(F.length / 1.67); return lay(F, s - 0.06, s + 0.06, -0.14, -0.03, COPING, COPING + 0.36, '#6d695f'); })]));
  }
  const vine = (at0: number, y0: number, lean: number, len: number, k: number, deep: number): void => {
    const s1 = at0 + Math.sin(lean) * len, y1 = y0 + Math.cos(lean) * len, w = 0.006 + deep * 0.004;
    if (s1 < 0.1 || s1 > door.s0 - 0.2 || y1 > 8.6) return;
    fine.push(hull([[at0 - w, y0], [at0 + w, y0], [s1 + w, y1], [s1 - w, y1]].flatMap(([s, y]) => [NORTH.at3(s!, 0.03, y!), NORTH.at3(s!, 0.06, y!)]), '#8d8576'));
    if (deep > 0) for (const d of [-1, 1]) vine(s1, y1, lean * 0.7 + d * (0.22 + chance(k, deep) * 0.35), len * (0.72 + chance(k + d, deep + 3) * 0.25), k * 2 + d, deep - 1);
  };
  const fine: RoofPart[] = [];
  for (const [i, u] of [1.1, 2.6, 4.2].entries()) vine(u, 0.1, (chance(i, 77) - 0.4) * 0.4, 1.9, i * 7 + 3, 4);
  parts.push(...nearOnly(fine));
  const n = EAST.length, leaves: FleckFace[] = [[n - 4.6, n - 0.3, 2.8, 5.2], [n - 3.6, n - 0.2, 5.0, 6.6], [n - 6.3, n - 4.4, 2.8, 4.1]].map(([a, b, c, d]) => pebbles(EAST, a!, b!, c!, d!, 0.06));
  parts.push({ type: 'flecks', faces: leaves, density: 26, size: 0.22, colours: ['#4c5e2f', '#3f5029', '#5d6f38', '#6d7c42'] });
  return parts;
}

const PIER = 0.3, PROUD = 0.34;
type Bay = 'glass' | 'blank' | 'leaves' | 'service' | 'exit' | 'garden';
const GROUND: Record<'e' | 's' | 'w', readonly Bay[]> = { s: ['glass', 'glass', 'service', 'exit'], e: ['glass', 'glass', 'glass', 'garden'], w: ['blank', 'glass', 'leaves', 'glass'] };
const GREY = '#77766f', SILL = 0.55, LIFT = SOFFIT - 0.03;
export function storeys(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], low: StripWindow[] = [], high: StripWindow[] = [], doors: StripWindow[] = [], rough: FleckFace[] = [];
  const pane = (F: Face, s0: number, s1: number, y0: number, y1: number, lights: number, glass: string): StripWindow => ({ left: F.at(s0, 0.02), right: F.at(s1, 0.02), y: y0, height: y1 - y0, lights: range(lights).map(() => 1), glass });
  const concrete = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number): void => { parts.push(lay(F, s0, s1, -0.05, t, y0, y1, PEBBLED)); rough.push(pebbles(F, s0, s1, y0 + 0.02, y1 - 0.02, t)); };
  for (const k of ['n', 'e', 's', 'w'] as const) {
    const F = INNER[k], bay = F.length / BAYS;
    range(BAYS).forEach((i) => {
      const s0 = i * bay + PIER, s1 = (i + 1) * bay - PIER;
      high.push(pane(F, s0, s1, COPING + 0.04, EAVES - 0.03, 4, i % 2 ? '#41545a' : '#4a5e64'));
      if (k === 'n') return;
      const kind = GROUND[k][i]!, glazed = (a: number, b: number, n: number): void => { concrete(F, a, b, 0, SILL - 0.03, 0.1); low.push(pane(F, a, b, SILL, LIFT, n, i % 2 ? '#3f5153' : GLASS)); };
      const steel = (a: number, b: number, colour: string, leaves: number): void => { parts.push(lay(F, a, b, -0.05, 0.07, TERRACE, LIFT, colour)); range(leaves).forEach((j) => { const w = (b - a) / leaves, x = a + j * w; fine.push(lay(F, x + w - 0.012, x + w + 0.012, 0.06, 0.082, TERRACE, LIFT, IRON), lay(F, j % 2 ? x + 0.14 : x + w - 0.18, j % 2 ? x + 0.18 : x + w - 0.14, 0.07, 0.13, 1.0, 1.5, IRON)); }); };
      const glassDoor = (a: number, b: number): void => { doors.push(pane(F, a, b, TERRACE + 0.03, LIFT, 1, '#56635f')); fine.push(lay(F, a, b, 0.04, 0.15, 1.05, 1.13, FRAME), lay(F, a, b, 0.04, 0.15, TERRACE, 0.36, FRAME)); };
      if (kind === 'glass') glazed(s0, s1, 4);
      else if (kind === 'blank') { concrete(F, s0, s1, 0, SOFFIT, 0.06); parts.push(lay(F, s0 + 0.05, s1 - 0.05, 0, 0.085, 0.75, LIFT - 0.02, '#b7ae9a')); }
      else if (kind === 'exit') { steel(s0, s0 + 1.95, GREY, 2); glazed(s0 + 1.95, s1, 3); fine.push(lay(F, s0 + 1.22, s0 + 1.4, 0.07, 0.09, 1.05, 1.45, '#dcdcd8')); }
      else if (kind === 'service') { concrete(F, s0, s1 - 0.95, 0, SOFFIT, 0.06); steel(s1 - 0.95, s1, '#83837d', 1); fine.push(lay(F, s1 - 1.45, s1 - 1.15, 0.06, 0.3, 2.3, 2.52, IRON), lay(F, s1 - 1.9, s1 - 1.65, 0.06, 0.24, 2.32, 2.5, '#8d887c')); }
      else if (kind === 'leaves') { steel(s0, s0 + 1.9, '#5a4432', 2); glazed(s0 + 1.9, s1, 2); }
      else { const w = (s1 - s0) / 4; glazed(s0, s0 + 2 * w, 2); glassDoor(s0 + 2 * w, s0 + 3 * w); glazed(s0 + 3 * w, s1, 1); }
    });
    for (const i of range(BAYS - 1)) {
      const s = (i + 1) * bay;
      parts.push(lay(F, s - PIER, s + PIER, -0.05, PROUD, COPING, EAVES, CONCRETE));
      if (k !== 'n') { concrete(F, s - PIER, s + PIER, 0, SOFFIT, PROUD); for (const d of [-1, 1]) rough.push({ ...pebbles(F, 0, 1, 0.1, LIFT, 0), left: F.at(s + d * PIER, d < 0 ? 0.1 : PROUD), right: F.at(s + d * PIER, d < 0 ? PROUD : 0.1) }); }
    }
  }
  for (const [u, v, du, dv] of [[CORE.w, CORE.n, -1, -1], [CORE.e, CORE.n, 1, -1], [CORE.e, CORE.s, 1, 1], [CORE.w, CORE.s, -1, 1]] as const) {
    const [u0, u1] = [u - du * 0.32, u + du * PROUD].sort((a, b) => a - b) as [number, number], [v0, v1] = [v - dv * 0.32, v + dv * PROUD].sort((a, b) => a - b) as [number, number];
    parts.push(box(u0, v0, u1, v1, COPING, EAVES, CONCRETE));
    if (dv < 0) continue;
    parts.push(box(u0, v0, u1, v1, 0, SOFFIT, PEBBLED));
    for (const G of [wall([u0, v1], [u1, v1]), du > 0 ? wall([u1, v1], [u1, v0]) : wall([u0, v0], [u0, v1])]) rough.push(pebbles(G, 0, G.length, 0.05, LIFT, 0));
  }
  parts.push({ type: 'stripWindows', windows: low, bar: 0.08, deep: 0.1, out: 0.03, colour: FRAME }, { type: 'stripWindows', windows: high, bar: 0.07, deep: 0.09, out: 0.03, colour: FRAME }, { type: 'stripWindows', windows: doors, bar: 0.12, deep: 0.12, out: 0.03, colour: FRAME });
  parts.push({ type: 'flecks', faces: rough, density: 26, size: 0.05, colours: PEBBLES });
  return [...parts, ...nearOnly(fine)];
}

export function ceilings(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [];
  const strips = (o: { w: number; e: number; n: number; s: number }, y: number, inset: number, gaps: readonly string[]): void => {
    const { w, e, n, s } = { w: o.w + inset, e: o.e - inset, n: o.n + inset, s: o.s - inset }, c = CORE, disc = (u: number, v: number, r: number, y0: number, colour: string): RoofPart => hull([y0, y].flatMap((h) => range(10).map((i) => at3(u + r * Math.cos((i * Math.PI) / 5), h, v + r * Math.sin((i * Math.PI) / 5)))), colour);
    const lamps = (u: number, v: number): void => { fine.push(disc(u, v, 0.15, y - 0.05, '#34322e'), disc(u, v, 0.085, y - 0.056, '#d8d2c2')); };
    parts.push(box(w, n, c.w + 0.02, s, y - 0.035, y + 0.02, PLASTER), box(c.e - 0.02, gaps.includes('n') ? FALL.v0 : n, e, s, y - 0.035, y + 0.02, PLASTER), box(c.w, c.s - 0.02, c.e, s, y - 0.035, y + 0.02, PLASTER));
    if (!gaps.includes('n')) parts.push(box(c.w, n, c.e, c.n + 0.02, y - 0.035, y + 0.02, PLASTER));
    const line = (u0: number, v0: number, u1: number, v1: number): void => { fine.push(box(Math.min(u0, u1) - 0.012, Math.min(v0, v1) - 0.012, Math.max(u0, u1) + 0.012, Math.max(v0, v1) + 0.012, y - 0.045, y - 0.02, '#4a453b')); };
    const du = (c.e - c.w) / BAYS, dv = (c.s - c.n) / BAYS;
    range(BAYS + 1).forEach((i) => {
      const u = c.w + i * du, v = c.n + i * dv;
      for (const d of [-0.25, 0.25]) { line(u + d, c.s, u + d, s); line(w, v + d, c.w, v + d); line(c.e, v + d, e, v + d); if (!gaps.includes('n')) line(u + d, n, u + d, c.n); }
      if (i === BAYS) return;
      line(u + du / 2, c.s, u + du / 2, s); line(w, v + dv / 2, c.w, v + dv / 2); line(c.e, v + dv / 2, e, v + dv / 2);
      if (!gaps.includes('n')) line(u + du / 2, n, u + du / 2, c.n);
      for (const f of [0.27, 0.73]) { lamps(u + f * du, (c.s + s) / 2); lamps((w + c.w) / 2, v + f * dv); lamps((c.e + e) / 2, v + f * dv); if (!gaps.includes('n')) lamps(u + f * du, (n + c.n) / 2); }
    });
    line(w + 0.12, s - 0.12, e - 0.12, s - 0.12); line(w + 0.12, n + 0.12, w + 0.12, s - 0.12); line(e - 0.12, n + (gaps.includes('n') ? 3.4 : 0.12), e - 0.12, s - 0.12);
  };
  strips(BOX, SOFFIT, 0.06, ['n']);
  strips(SLAB, EAVES, 0.05, []);
  return [...parts, ...nearOnly(fine)];
}

export function entrance(): RoofPart[] {
  const parts: RoofPart[] = [], y = STAIR.top, B = wall([DOOR.u1, DOOR.back], [DOOR.u0, DOOR.back]), n = B.length, top = DOOR.head - 0.1, c = n / 2, r = 1.06;
  const x = [0.1, 1.1, c - r, c + r, n - 1.1, n - 0.1], windows = [[0, 1], [1, 2], [3, 4], [4, 5]].map(([a, b]): StripWindow => ({ left: B.at(x[a!]!, 0), right: B.at(x[b!]!, 0), y: y + 0.03, height: top - y - 0.03, glass: '#36413f' }));
  parts.push(lay(B, 0, n, -0.13, 0.02, y, DOOR.head, FRAME), { type: 'stripWindows', windows, bar: 0.09, deep: 0.1, out: 0.045, colour: FRAME });
  const ring = (g: number): [number, number][] => range(7).map((i) => { const q = (Math.PI * i) / 6; return [c - (r + g) * Math.cos(q), 0.02 + (r + g) * 0.78 * Math.sin(q)]; });
  const drum = ring(0), face = (i: number, v: number): CrystalPoint => B.at3((drum[i]![0] + drum[i + 1]![0]) / 2, (drum[i]![1] + drum[i + 1]![1]) / 2, v);
  parts.push({ type: 'crystal', colour: FRAME, glass: '#2f3937', corners: [y, 3.2].flatMap((v) => drum.map(([s, t]) => B.at3(s, t, v))), bands: range(6).map((i) => ({ from: face(i, y + 0.12), to: face(i, 3.12), width: 0.42 })) });
  parts.push(hull([3.2, 3.42].flatMap((v) => ring(0.07).map(([s, t]) => B.at3(s, t, v))), '#1d1d1c'));
  parts.push(lay(NORTH, E - DOOR.u1 + 0.02, E - DOOR.u0 - 0.02, -2.2, -0.04, DOOR.head - 0.03, DOOR.head + 0.02, '#b8b2be'));
  const paper = [1.5, 1.86, 2.1, c + r + 0.1, c + r + 0.5, c + r + 0.86], text = 'THE EJ PRATT LIBRARY', size = 0.165, s = E - DOOR.u0 + 0.2;
  const letters = lettering(NORTH, s, y + 1.78, size, text, '#4d4c47', { bold: 0.13, t: 0.03, deep: 0.07 }), dot = (after: string): RoofPart => { const u = s + textWidth(after, size) + 0.012; return lay(NORTH, u, u + 0.028, 0.03, 0.1, y + 1.78, y + 1.808, '#4d4c47'); };
  parts.push(...nearOnly([...letters, dot('THE E'), dot('THE EJ'),
    ...paper.map((a, i) => lay(B, a, a + (i % 3 === 1 ? 0.22 : 0.17), 0.06, 0.12, y + 1.02 + (i % 3 === 0 ? 0.03 : 0), y + 1.27, '#e8eaec')),
    ...[x[1]! - 0.2, x[4]! + 0.14].map((a) => lay(B, a, a + 0.05, 0.08, 0.17, y + 0.85, y + 1.2, '#8b8f8e')),
    ...range(3).map((i) => hull([DOOR.head - 0.05, DOOR.head].flatMap((h) => range(10).map((j) => at3(DOOR.u1 - 1.2 - i * 2.2 + 0.12 * Math.cos((j * Math.PI) / 5), h, BOX.n + 1.1 + 0.12 * Math.sin((j * Math.PI) / 5)))), '#d8d2c2')),
    ...[E - DOOR.u1, E - DOOR.u0].map((a, i) => lay(NORTH, a - (i ? 0.012 : 0.05), a + (i ? 0.05 : 0.012), -2.1, 0.02, y, y + 0.95, '#8f887a')), lay(NORTH, s - 0.16, s - 0.06, 0.03, 0.07, y + 0.95, y + 1.12, '#a9adad')]));
  return parts;
}

const ROOF = '#a9a496', WHITE = '#dfe1dd', LEAD = '#b3b9b0';
export function roof(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], y = TOP;
  parts.push(flat(rect(SLAB.w, SLAB.n, SLAB.e, SLAB.s), EAVES, TOP - 0.03, CONCRETE), flat(rect(SLAB.w + 0.22, SLAB.n + 0.22, SLAB.e - 0.22, SLAB.s - 0.22), EAVES + 0.3, TOP, ROOF));
  const edge = [wall([SLAB.e, SLAB.n], [SLAB.w, SLAB.n]), wall([SLAB.e, SLAB.s], [SLAB.e, SLAB.n]), wall([SLAB.w, SLAB.s], [SLAB.e, SLAB.s]), wall([SLAB.w, SLAB.n], [SLAB.w, SLAB.s])];
  for (const F of edge) fine.push(lay(F, -0.02, F.length + 0.02, -0.2, 0.06, TOP - 0.05, TOP + 0.05, '#55534d'));
  parts.push(box(0.3, -7.6, 6.8, 7.9, y - 0.1, y + 0.4, LEAD));
  for (const u of [2.07, 4.6]) parts.push({ type: 'dome', at: at(u, 4.8), radius: 1.05, height: 0.75, y: y + 0.4, colour: '#8fa0a6' }, hull([y + 0.38, y + 0.55].flatMap((v) => range(12).map((i) => at3(u + 1.18 * Math.cos((i * Math.PI) / 6), v, 4.8 + 1.18 * Math.sin((i * Math.PI) / 6)))), '#d5d8d4'));
  for (const [a, b, c, d] of [[0.1, -16.4, 7.1, -16.15], [0.1, -16.4, 0.35, -7.6], [6.85, -16.4, 7.1, -7.6]] as const) parts.push(box(a, b, c, d, y - 0.1, y + 0.3, '#8c887d'));
  parts.push(box(0.5, -2.1, 6.3, 1.15, y + 0.3, y + 3.1, '#cfd2cd'), box(0.65, -1.95, 6.15, 1.0, y + 3.1, y + 3.22, WHITE));
  fine.push(...range(4).map((i) => box(2.4, -1.75 + i * 0.7, 6.0, -1.45 + i * 0.7, y + 3.2, y + 3.26, '#3b3f3f')), ...range(9).map((i) => box(0.44, -1.9, 6.36, 0.95, y + 0.6 + i * 0.27, y + 0.66 + i * 0.27, '#a6aaa5')));
  const duct = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number): void => { parts.push(box(u0, v0, u1, v1, y0, y1, WHITE)); };
  duct(-6.9, -9.7, 7.0, -8.1, y + 0.55, y + 1.75); duct(-0.8, -10.1, 4.9, -7.7, y + 0.35, y + 2.1);
  parts.push(hull([[6.9, -9.7, 0.55, 1.75], [8.3, -9.2, 0.35, 1.6], [8.7, -7.9, 0.1, 1.2], [7.2, -7.7, 0.1, 1.2], [6.9, -8.1, 0.55, 1.75]].flatMap(([u, v, a, b]) => [at3(u!, y + a!, v!), at3(u!, y + b!, v!)]), WHITE));
  duct(-6.7, -8.3, -5.5, -3.9, y + 0.5, y + 1.4); duct(-6.7, -4.9, -2.3, -3.9, y + 0.5, y + 1.4); duct(-5.6, -6.7, 0.4, -5.8, y + 0.5, y + 1.3); duct(0.1, -6.7, 1.0, -4.9, y + 0.1, y + 1.3);
  fine.push(...range(11).map((i) => box(-6.4 + i * 1.3, -10.15, -6.34 + i * 1.3, -7.65, y + 0.33, y + 2.14, '#b4b8b3')), ...[-6.2, -3.2].flatMap((u) => [-9.4, -8.4].map((v) => box(u, v, u + 0.1, v + 0.1, y - 0.02, y + 0.6, '#7b7e7a'))));
  parts.push(box(10.9, -10.05, 12.2, -8.75, y - 0.05, y + 1.1, WHITE), box(9.4, 1.5, 11.6, 4.7, y - 0.05, y + 0.2, LEAD), box(-3.35, -2.7, -2.4, -1.75, y - 0.05, y + 0.95, WHITE), box(8.6, 12.9, 9.7, 14.1, y - 0.05, y + 0.35, '#a9825c'));
  fine.push(...([[-12.2, -4.4], [12.2, 2.5], [12.45, 7.5]] as const).map(([u, v]) => box(u - 0.28, v - 0.28, u + 0.28, v + 0.28, y - 0.03, y + 0.7, '#c3c6c2')), box(11.1, -9.85, 12.0, -8.95, y + 1.09, y + 1.13, '#4a4e4e'));
  return [...parts, ...nearOnly(fine)];
}
