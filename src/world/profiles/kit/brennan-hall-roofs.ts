import type { RoofPart } from '../../appearance/profile.ts';
import { DORMER, GABLE, RANGE, TOWER, WING } from './brennan-hall-plan.ts';
import { COPPER, dice, FRAME, front, house, Masonry, range, SLATE, Slates, SMOOTH2 } from './brennan-hall-stone.ts';
import { nearOnly } from './near-only.ts';

type P3 = readonly [u: number, v: number, y: number];
const { hull } = house;
const PITCH = 1.117, slope = (d: number): number => RANGE.ridge - d * PITCH;
const OVER = 0.32;

function dormer(m: Masonry, slates: Slates, u: number, k: 1 | -1, next: () => number, near: RoofPart[]): RoofPart[] {
  const at = (d: number): number => RANGE.v + k * d, face = 5.12, w = 0.84, foot = slope(face) - 0.1, head = 13.18, back = (RANGE.ridge - head) / PITCH - 0.1;
  const top = head + 0.82, W = k > 0 ? front([u - w, at(face)], [u + w, at(face)], u - w, u + w) : front([u + w, at(face)], [u - w, at(face)], u + w, u - w);
  const eave = 0.2, e = head + 0.02, tip = face - 0.62, end = (RANGE.ridge - top) / PITCH - 0.15;
  m.pane(W, u - 0.36, 0.68, slope(face) + 0.12, head - 0.06, { frame: FRAME }); m.pane(W, u + 0.36, 0.68, slope(face) + 0.12, head - 0.06, { frame: FRAME });
  const y0 = slope(face) + 0.12;
  for (const d of [-0.36, 0.36]) m.small3(W, u + d, 0.68, y0, head - 0.06, 3);
  near.push(...[-0.36, 0.36].flatMap((d) => [hull('#b9bcbc', ...[-0.31, 0.31].flatMap((s) => [[u + d + s, at(face), y0 + 0.72], [u + d + s, at(face + 0.07), y0 + 0.72], [u + d + s, at(face), y0 + 0.78], [u + d + s, at(face + 0.07), y0 + 0.78]] as P3[]))]));
  if (next() > 0.5) near.push(hull('#cfd0cb', ...[-0.6, -0.14].flatMap((s) => [face, face + 0.24].flatMap((t) => [y0 + 0.05, y0 + 0.36].map((y) => [u + s, at(t), y] as P3)))));
  slates.slope([u - w, at(face), foot + 0.1], [u - w, at(back), head - 0.02], [u - w, at(back), head], [u - w, at(face), head]);
  slates.slope([u + w, at(face), foot + 0.1], [u + w, at(back), head - 0.02], [u + w, at(back), head], [u + w, at(face), head]);
  const L = u - w - eave, R = u + w + eave, f = face + eave;
  slates.slope([L, at(f), e], [R, at(f), e], [u + 0.01, at(tip), top], [u - 0.01, at(tip), top]);
  slates.slope([L, at(f), e], [L, at(back), e], [u, at(end), top], [u, at(tip), top]); slates.slope([R, at(f), e], [R, at(back), e], [u, at(end), top], [u, at(tip), top]);
  near.push(hull(COPPER, [u - 0.05, at(tip), top - 0.02], [u + 0.05, at(tip), top - 0.02], [u, at(tip), top + 0.05], [u - 0.05, at(end), top - 0.02], [u + 0.05, at(end), top - 0.02], [u, at(end), top + 0.05]));
  return [
    hull('#6f706a', ...[u - w, u + w].flatMap((s) => [[s, at(face), foot], [s, at(face), head], [s, at(back), head], [s, at(back), head - 0.1]] as P3[])),
    ...nearOnly([hull(FRAME, ...[u - w + 0.02, u + w - 0.02].flatMap((s) => [face - 0.02, face + 0.025].flatMap((t) => [foot + 0.05, head].map((y) => [s, at(t), y] as P3))))]),
    hull(SLATE, [L, at(f), e - 0.08], [R, at(f), e - 0.08], [L, at(f), e], [R, at(f), e], [L, at(back - 0.1), e - 0.08], [R, at(back - 0.1), e - 0.08], [L, at(back - 0.1), e], [R, at(back - 0.1), e], [u, at(tip), top], [u, at(end), top]),
  ];
}

export function roofs(m: Masonry): RoofPart[] {
  const slates = new Slates(), parts: RoofPart[] = [], near: RoofPart[] = [], next = dice(15);
  const cap = (a: P3, b: P3): void => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nu = (-(b[1] - a[1]) / l) * 0.11, nv = ((b[0] - a[0]) / l) * 0.11; parts.push(hull(COPPER, ...[a, b].flatMap((p) => [[p[0] - nu, p[1] - nv, p[2] - 0.1], [p[0] + nu, p[1] + nv, p[2] - 0.1], [p[0], p[1], p[2] + 0.06]] as P3[]))); };

  const w = RANGE.w + 0.4, e = WING.u, d = RANGE.s - RANGE.v + OVER, n = RANGE.v - RANGE.n + OVER, r = RANGE.ridge, v = RANGE.v;
  parts.push(hull(SLATE, ...[w, e].flatMap((u) => [[u, v + d, slope(d) - 0.12], [u, v + d, slope(d)], [u, v - n, slope(n) - 0.12], [u, v - n, slope(n)], [u, v, r]] as P3[])));
  slates.slope([w, v + d, slope(d)], [GABLE.w, v + d, slope(d)], [GABLE.w, v, r], [w, v, r], 45);
  slates.slope([GABLE.w, v + 3, slope(3)], [GABLE.e, v + 3, slope(3)], [GABLE.e, v, r], [GABLE.w, v, r], 20);
  slates.slope([GABLE.e, v + d, slope(d)], [WING.w, v + d, slope(d)], [WING.w, v, r], [GABLE.e, v, r], 200);
  slates.slope([w, v - n, slope(n)], [WING.w, v - n, slope(n)], [WING.w, v, r], [w, v, r], 150);
  parts.push(hull(SLATE, ...[w, GABLE.w].flatMap((u) => [[u, RANGE.west + 0.3, slope(d) - 0.12], [u, RANGE.west + 0.3, slope(d)], [u, v + 5, slope(5) + 0.02], [u, v + 5, slope(5) - 0.4]] as P3[])));
  cap([w, v, r], [e, v, r]);

  const g = GABLE.u, half = (GABLE.e - GABLE.w) / 2, k = (r - 11.75) / half, front0 = GABLE.s - 0.4, foot = (s: number): P3 => [s < 0 ? GABLE.w : GABLE.e, front0, 11.75];
  parts.push(hull(SLATE, foot(-1), foot(1), [g, front0, r], [g, v, r], [GABLE.w, v + (r - 11.75) / PITCH - 0.15, 11.75], [GABLE.e, v + (r - 11.75) / PITCH - 0.15, 11.75], [GABLE.w, front0, 11.6], [GABLE.e, front0, 11.6], [GABLE.w, v + 4, 11.6], [GABLE.e, v + 4, 11.6]));
  for (const s of [GABLE.w, GABLE.e]) slates.slope([s, front0, 11.75], [s, v + (r - 11.75) / PITCH, 11.75], [g, v, r], [g, front0, r], 22);
  cap([g, v, r], [g, front0, r]);
  void k;

  const wr = WING.ridge, wd = (WING.e - WING.w) / 2, wk = (wr - 11.38) / wd, wf = wr - (wd + OVER) * wk, a = WING.n + 0.42, b = WING.s - 0.42;
  parts.push(hull(SLATE, ...[a, b].flatMap((q) => [[WING.w - OVER, q, wf - 0.12], [WING.w - OVER, q, wf], [WING.e + OVER, q, wf - 0.12], [WING.e + OVER, q, wf], [WING.u - 0.025, q, wr]] as P3[])));
  slates.slope([WING.w - OVER, b, wf], [WING.w - OVER, RANGE.s - 0.2, wf], [WING.u, RANGE.v, wr], [WING.u, b, wr], 40);
  slates.slope([WING.e + OVER, b, wf], [WING.e + OVER, TOWER.s, wf], [WING.u, TOWER.s, wr], [WING.u, b, wr], 130);
  slates.slope([WING.u, a, wr], [WING.u, TOWER.s, wr], [TOWER.w, TOWER.s, wr - 1.1 * wk], [TOWER.w, a, wr - 1.1 * wk], 0);
  cap([WING.u, a, wr], [WING.u, b, wr]);
  const north = front([WING.e, WING.n], [WING.w, WING.n], WING.e, WING.w);
  m.stone(north, WING.e, WING.w, 14.5, 16.4, [], { within: (s, y) => Math.abs(s - north.F.length / 2) < (17.3 - y) / 1.32, rough: 0.4, stain: 0 });
  const D = DORMER, dv = (D.n + D.s) / 2, y = D.top, o = 0.16, ru = 14.3;
  parts.push(hull(SLATE, ...([[ru, D.n - o], [WING.e + 0.22, D.n - o], [WING.e + 0.22, D.s + o], [ru, D.s + o]] as const).flatMap(([p, q]) => [[p, q, y - 0.1], [p, q, y]] as P3[]), [WING.e - 1.15, dv, y + 0.95], [ru - 0.4, dv, y + 0.95]));
  slates.slope([WING.e + 0.22, D.n - o, y], [WING.e + 0.22, D.s + o, y], [WING.e - 1.15, dv + 0.01, y + 0.95], [WING.e - 1.15, dv - 0.01, y + 0.95]);
  near.push(...[D.n - 0.02, D.s + 0.02].map((q) => hull(SMOOTH2, ...[q - 0.03, q + 0.03].flatMap((p) => [[WING.e + 0.02, p, 11.3], [WING.e + 0.02, p, y - 0.1], [WING.e - 0.02, p, 11.3], [WING.e - 0.02, p, y - 0.1]] as P3[]))));

  for (const u of [-9.42, -5.6, -1.57, 2.4, 6.4]) parts.push(...dormer(m, slates, u, 1, next, near));
  for (const i of range(7)) parts.push(...dormer(m, slates, -18.3 + i * 4.02, -1, next, near));
  return [...parts, ...slates.parts(), ...nearOnly(near)];
}
