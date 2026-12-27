import type { RoofPart } from '../../appearance/profile.ts';
import { lettering, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { bar, box, CENTRE, CURATORIAL, DOME, ngon, PLANETARIUM, pt, range, rect, TERRACE, uv, wall, type UV } from './royal-ontario-museum-plan.ts';
import { face } from './stonework.ts';

const CONCRETE = '#b1a794';
const COPING = '#c3bcae', RIBBON = '#3f5157', DARK = '#2e3132', GRAVEL = '#b5ae9f', METAL = '#8f9694';
const GREY = '#aca399';
const WHITE = '#dcddd9';

const middle = (): RoofPart[] => [
  { type: 'crystal', colour: METAL, corners: [-11.5, 26].flatMap((u) => [pt(u, -7.6, CENTRE.top - 0.3), pt(u, -7.6, CENTRE.top + 0.35), pt(u, 0.6, CENTRE.top + 1.7), pt(u, 7.8, CENTRE.top + 0.35), pt(u, 7.8, CENTRE.top - 0.3)]) },
  ...nearOnly(range(31).map((i): RoofPart => { const u = -11 + i * 1.22; return { type: 'crystal', colour: '#7e8583', corners: [-0.04, 0.04].flatMap((d) => [pt(u + d, -7.6, CENTRE.top + 0.42), pt(u + d, 0.6, CENTRE.top + 1.78), pt(u + d, 7.8, CENTRE.top + 0.42), pt(u + d, 0.6, CENTRE.top + 1.5)]) }; })),
  ...([[4, -20.3, 4, 1.3], [8.7, -13.9, 3, 1]] as const).map(([u, v, l, w]): RoofPart => {
    const d = [0.42, -0.91] as const, p = (s: number, t: number, h: number) => pt(u + d[0] * s - d[1] * t, v + d[1] * s + d[0] * t, h);
    return { type: 'crystal', colour: '#d9dcdb', glass: RIBBON, corners: [21.4, 22.5].flatMap((h) => [p(-l, -w, h), p(l * 0.7, -w, h), p(l, w, h), p(-l * 0.7, w, h)]), bands: [{ from: p(-l * 0.75, 0, 22.5), to: p(l * 0.75, 0, 22.5), width: 1.5 * w }] };
  }),
  ...([[24.6, 27.2], [-22.8, -18.4]] as const).flatMap(([p, q]) => range(20).map((i): RoofPart => { const v = 21.5 + i * 2.28; return { type: 'crystal', colour: '#9a9c98', glass: '#5d7076', corners: [p, q].flatMap((u) => [pt(u, v, 17.4), pt(u, v + 1.7, 17.4), pt(u, v, 18.7), pt(u, v + 1.7, 17.6)]), bands: [{ from: pt(p + 0.15, v + 0.85, 18.15), to: pt(q - 0.15, v + 0.85, 18.15), width: 1.5 }] }; })),
];

const curatorial = (): RoofPart[] => {
  const Q = CURATORIAL, U = Q.upper, mid = (a: number, b: number) => (a + b) / 2;
  const sides = [
    { v: wall('s', Q.south, mid(Q.west, Q.east), Q.east - Q.west), sills: [2.6, 6.3, 10, 13.7, 17.4, 21.1], foot: 0 }, { v: wall('e', Q.east, mid(Q.north, Q.south), Q.south - Q.north), sills: [21.1], foot: 17.4 },
    { v: wall('w', Q.west, mid(Q.north, Q.south), Q.south - Q.north), sills: [21.1], foot: 17.4 }, { v: wall('n', Q.north, mid(Q.west, Q.east), Q.east - Q.west), sills: [], foot: 20 },
  ];
  const upper = [wall('s', U.south, mid(U.west, U.east), U.east - U.west), wall('e', U.east, mid(U.north, U.south), U.south - U.north), wall('w', U.west, mid(U.north, U.south), U.south - U.north), wall('n', U.north, mid(U.west, U.east), U.east - U.west)];
  return [
    ...sides.flatMap(({ v: { F, length }, sills, foot }): RoofPart[] => {
      const e = length / 2;
      return [
        { type: 'wallCourse', path: [F.at(-e - 0.1, 0.1), F.at(e + 0.1, 0.1)], y: foot, height: Q.top - foot - 0.1, depth: 0.25, colour: CONCRETE }, bar(F, -e - 0.2, e + 0.2, Q.top - 0.35, Q.top + 0.2, 0.22, COPING, -0.5),
        ...(sills.length ? [{ type: 'stripWindows' as const, windows: sills.map((y) => ({ left: F.at(-e + 0.6, 0.1), right: F.at(e - 0.6, 0.1), y, height: 1.35, lights: range(Math.round(length / 2.4)).map(() => 1) })), glass: RIBBON, colour: DARK, bar: 0.08, deep: 0.05 }] : []),
        ...nearOnly(sills.flatMap((y) => [bar(F, -e, e, y - 0.16, y, 0.24, COPING), bar(F, -e, e, y + 1.35, y + 1.6, 0.34, CONCRETE), ...range(Math.floor(length / 4.8)).map((i) => bar(F, -e + 4.8 * (i + 0.6), -e + 4.8 * (i + 0.6) + 0.05, y + 1.6, y + 3.5, 0.115, '#8f8675'))])),
      ];
    }),
    ...upper.flatMap(({ F, length }): RoofPart[] => [{ type: 'wallCourse', path: [F.at(-length / 2 - 0.1, 0.1), F.at(length / 2 + 0.1, 0.1)], y: Q.top - 0.2, height: U.top - Q.top + 0.1, depth: 0.25, colour: CONCRETE }, bar(F, -length / 2 - 0.16, length / 2 + 0.16, U.top - 0.3, U.top + 0.18, 0.18, COPING, -0.5)]),
    box(rect(Q.west + 0.5, Q.east - 0.5, Q.north + 0.5, Q.south - 0.5), Q.top - 0.5, Q.top + 0.05, GRAVEL), box(rect(U.west + 0.5, U.east - 0.5, U.north + 0.5, U.south - 0.5), U.top - 0.5, U.top + 0.05, GRAVEL),
    box(rect(0.5, 8.5, 56.4, 60), U.top, U.top + 2.6, '#c9cbc8'), box(rect(-16, -11, 47, 51), U.top, U.top + 1.6, METAL), box(rect(-1.4, 6, 62.5, 66.5), Q.top, Q.top + 3.6, '#cfd1ce'), box(rect(-9, 9, 21.5, 24.5), Q.top, Q.top + 2.1, '#a8aba6'),
    ...nearOnly(range(12).map((i) => box(rect(-13 + (i % 6) * 4.4, -12.7 + (i % 6) * 4.4, 53 + Math.floor(i / 6) * 2.4, 53.3 + Math.floor(i / 6) * 2.4), U.top, U.top + 2.9, METAL))),
  ];
};

const planetarium = (): RoofPart[] => {
  const P = PLANETARIUM, D = DOME, R = P.room, circle = (r: number, n = 24): UV[] => ngon(D.u, D.v, r, n);
  const corners = P.box.map(([u, v]) => pt(u, v, 0)), frame = (i: number) => face([corners[i]![0], corners[i]![2]], [corners[(i + 7) % 8]![0], corners[(i + 7) % 8]![2]], uv(D.u, D.v));
  const walls = range(8).map(frame), right = walls[3]!, name = 'MCLAUGHLIN PLANETARIUM', front = wall('e', D.u + R - 0.35, D.v, 6);
  return [
    { type: 'crystal', colour: GREY, corners: [P.low, P.top].flatMap((h) => P.box.map(([u, v]) => pt(u, v, h))) },
    { type: 'crystal', colour: '#aab4cc', corners: [P.low - 0.03, P.low + 0.05].flatMap((h) => P.box.map(([u, v]) => pt(D.u + (u - D.u) * 0.985, D.v + (v - D.v) * 0.985, h))) },
    { type: 'crystal', colour: DARK, corners: [P.top - 0.2, D.foot + 0.1].flatMap((h) => circle(D.r - 0.9).map(([u, v]) => pt(u, v, h))) },
    { type: 'dome', at: uv(D.u, D.v), radius: D.r, height: D.top - D.foot, y: D.foot, colour: WHITE },
    box(circle(D.r - 0.25), D.foot - 0.12, D.foot, '#5f6361'),
    ...nearOnly(walls.flatMap((F) => [bar(F, F.length - 0.04, F.length + 0.04, P.low, P.top, 0.03, '#6f6960', -0.05), ...[4.9, 7].map((y) => bar(F, 0.05, F.length - 0.05, y, y + 0.03, 0.012, '#958c82', -0.05)), bar(F, 0, F.length, P.top - 0.12, P.top + 0.1, 0.05, '#8e867c', -0.3)])),
    ...([[5.6, 80.4], [29.2, 80.4], [29.2, 103.6], [5.6, 103.6]] as const).map(([u, v]) => box(rect(u - 1.2, u + 1.2, v - 1.2, v + 1.2), 0, P.low + 0.1, GREY)), box(circle(R), 0, P.low + 0.1, '#5b5044'),
    bar(front.F, -3.4, 3.4, P.terrace, P.low, 0.2, DARK, -1), { type: 'stripWindows', windows: [{ left: front.F.at(-3.1, 0.22), right: front.F.at(3.1, 0.22), y: P.terrace, height: 2.3, lights: [1, 1, 1, 1, 1, 1] }], glass: '#4a5450', colour: '#a7aba8', bar: 0.09 },
    ...nearOnly(lettering(right, right.length / 2 + 0.6 - textWidth(name, 0.46) / 2, 3.75, 0.46, name, '#26282a', { t: 0, deep: 0.08, bold: 0.2 })),
    { type: 'crystal', colour: GREY, corners: [3.4, 10.9].flatMap((h) => rect(11.6, 23.6, 71.9, 78.4).map(([u, v]) => pt(u, v, h))) }, { type: 'crystal', colour: DARK, corners: [10.9, 11.5].flatMap((h) => rect(11.9, 23.3, 71.9, 78.6).map(([u, v]) => pt(u, v, h))) },
  ];
};
const terrace = (): RoofPart[] => {
  const edge = TERRACE[3]![0], y = PLANETARIUM.terrace;
  return [
    box(TERRACE, 0, y, '#aaa297'), ...range(3).map((i) => box(rect(edge - 0.3, edge + 0.4 * (i + 1), DOME.v - 3.4, DOME.v + 3.4), 0, +(y - 0.15 * (i + 1)).toFixed(2), '#b2aa9e')),
    ...([[TERRACE[3]!, TERRACE[2]!, 0.28], [TERRACE[2]!, TERRACE[1]!, 0]] as const).flatMap(([p, q, t]): RoofPart[] => {
      const s: UV = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], l = Math.hypot(q[0] - s[0], q[1] - s[1]), along = [(q[0] - s[0]) / l, (q[1] - s[1]) / l] as const;
      const strip = (from: number, to: number, w: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [y0, y1].flatMap((h) => [from, to].flatMap((k) => [0.06 - w, 0.06 + w].map((d) => pt(s[0] + along[0] * k + along[1] * d, s[1] + along[1] * k - along[0] * d, h)))) });
      return [strip(0, l, 0.015, y + 0.08, y + 0.95, '#a3b1ad'), ...nearOnly([strip(0, l, 0.035, y + 0.95, y + 1.02, METAL), ...range(Math.floor(l / 1.5) + 1).map((k) => strip(k * 1.5, k * 1.5 + 0.05, 0.03, y, y + 0.97, METAL))])];
    }),
  ];
};

export const southParts = (): RoofPart[] => [...middle(), ...curatorial(), ...planetarium(), ...terrace()];
