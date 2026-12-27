import type { BuildingProfile, LocalXZ } from '../appearance/profile.ts';
import { lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { CONCRETE, FRAME, SMOOTH, shell, stair } from './kit/robarts-base.ts';
import { linkFront, linkRoof, ZINC } from './kit/robarts-link.ts';
import { onSide, ORIGIN, RAMP, type ST, TERRACE, TERRACE_FLOOR } from './kit/robarts-plan.ts';

const S = shell(ORIGIN.northLink), at = onSide(0, ORIGIN.northLink);
const PAVING = '#8b756a', FLOOR = TERRACE_FLOOR, GUARD = FLOOR + 1;
linkFront(S, 0, [14.3, 29], [3.2, 48.4], [11, 14.2]);
linkFront(S, 0, [-4.7, 48.6], [-16.4, 29], [4, 7.2]);
linkRoof(S, 0, [[12.6, 30.6], [-14.7, 30.6], [-4, 48.3], [2.6, 48.1]], [31, 48]);

const wall = (from: ST, to: ST, thick: number, y0: number, y1: number, edges = [0, 1, 3]): void => {
  const l = Math.hypot(to[0] - from[0], to[1] - from[1]), out = (p: ST): ST => { const d = -0.08 * Math.sign(thick); return [p[0] - ((to[1] - from[1]) / l) * d, p[1] + ((to[0] - from[0]) / l) * d]; };
  const a = out(from), b = out(to), n: ST = [-((b[1] - a[1]) / l) * thick, ((b[0] - a[0]) / l) * thick], o: ST[] = [a, b, [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]];
  if (y0 === y1) S.poured(0, o, 0, y1, edges);
  else S.hull(0, [[...o[0]!, 0], [...o[1]!, 0], [...o[2]!, 0], [...o[3]!, 0], [...o[0]!, y0], [...o[3]!, y0], [...o[1]!, y1], [...o[2]!, y1]], CONCRETE);
};
S.block(0, [[9.6, 38], TERRACE.inner, TERRACE.tip, TERRACE.stair, TERRACE.head, TERRACE.back, [12.5, 55.7], [9.3, 55.7], [4.3, 48]].map(([s, t]): ST => [s! - 0.1, t!]), FLOOR - 0.04, FLOOR + 0.03, PAVING);
wall(TERRACE.inner, TERRACE.tip, 0.35, GUARD, GUARD);
wall(TERRACE.tip, TERRACE.stair, 0.35, GUARD, GUARD);
wall([8.6, 36.2], TERRACE.inner, 0.35, GUARD, GUARD);
wall(TERRACE.head, TERRACE.back, 0.3, GUARD, GUARD, [0, 1, 2, 3]);
wall(TERRACE.back, [16.4, 55.9], 0.3, GUARD, GUARD, [0, 1, 2, 3]);
const sign = S.frame(0, TERRACE.tip, TERRACE.stair, [12, 44]);
S.push(...nearOnly(lettering(sign, 0.8, 4.35, 0.3, 'ROBARTS LIBRARY', '#33332f', { t: 0.09, bold: 0.17 })));
const top = at(...TERRACE.stair), low = at(...TERRACE.end), side = at(...TERRACE.head), unit = (p: LocalXZ, q: LocalXZ): LocalXZ => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
const down = unit(top, low), over = unit(top, side), flight = stair(top, down, over, 4.2, [13, 13], 0.36, 1.5, [0.12, 1.5, 2.9, 4.1]);
S.push(...flight.parts);
S.block(0, [TERRACE.stair, TERRACE.end, TERRACE.foot, TERRACE.head], 0.1, 0.23, '#8f8078');
const [ds, dt] = [(TERRACE.end[0] - TERRACE.stair[0]) / 10.9, (TERRACE.end[1] - TERRACE.stair[1]) / 10.9];
wall(TERRACE.stair, [TERRACE.stair[0] + ds * flight.length, TERRACE.stair[1] + dt * flight.length], -0.35, GUARD, 1);

S.block(0, [[-10.6, 38], [-13.4, 40.2], [-12.5, 51.4], [-12.5, 55.7], [-9.3, 55.7], [-4.3, 48]], FLOOR - 0.04, FLOOR + 0.03, PAVING);
wall([-13.6, 40], [-9.9, 36.2], 0.35, GUARD, GUARD);
wall([-12.6, 51.9], [-13.6, 40], 0.35, GUARD, GUARD);
const { top: r0, turn: r1, foot: r2, wide: w, half: h } = RAMP;
const e = Math.hypot(r2[0] - r1[0], r2[1] - r1[1]), nx = (-(r2[1] - r1[1]) / e) * (w / 2), nt = ((r2[0] - r1[0]) / e) * (w / 2);
const outer: ST[] = [[r0[0], r0[1] - w / 2], [r1[0], r0[1] - w / 2], [r1[0] + nx, r1[1] + nt], [r2[0] + nx, r2[1] + nt]], inner: ST[] = [[r0[0], r0[1] + w / 2], [r1[0] + 2, r0[1] + w / 2], [r1[0] - nx, r1[1] - nt], [r2[0] - nx, r2[1] - nt]];
const deck = (points: readonly (readonly [ST, number])[]): void => S.hull(0, points.flatMap(([[s, q], y]) => [[s, q, 0], [s, q, y]] as const), '#a39c90');
S.block(0, [[-12.7, 52.2], [-12.7, 54.9], [-19.4, 54.9], [-27, 68.8], [-30, 67.1], [-21.1, 52.2]], 0, 0.13, '#8d877c');
deck([[outer[0]!, FLOOR], [inner[0]!, FLOOR], [[r1[0] + 2, r0[1] - w / 2], h], [inner[1]!, h]]);
deck([[[r1[0] + 2, r0[1] - w / 2], h], [inner[1]!, h], [outer[1]!, h], [outer[2]!, h], [inner[2]!, h]]);
deck([[outer[2]!, h], [inner[2]!, h], [outer[3]!, 0.05], [inner[3]!, 0.05]]);
wall(outer[0]!, [r1[0] + 2, r0[1] - w / 2], 0.3, GUARD, h + 1);
wall([r1[0] + 2, r0[1] - w / 2], outer[1]!, 0.3, h + 1, h + 1);
wall(outer[1]!, outer[2]!, 0.3, h + 1, h + 1);
wall(outer[2]!, outer[3]!, 0.3, h + 1, 1);
wall(inner[2]!, inner[3]!, -0.3, h + 1, 1);

export default {
  osm: 'w20253476',
  name: 'Robarts Library (north-east link)',
  wall: FRAME,
  roof: ZINC,
  trim: SMOOTH,
  glass: '#4a5a66',
  style: 'blank',
  wallColours: [{ parts: [at(12, 45), at(18, 53), at(-10, 45)], minLength: 0.1, colour: CONCRETE }],
  roofParts: S.parts(),
} satisfies BuildingProfile;
