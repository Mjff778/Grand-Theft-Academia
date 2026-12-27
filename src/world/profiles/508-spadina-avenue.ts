import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { dormer, turned } from './kit/baldwin-north-gables.ts';
import { bar, GLASS, houseKit, IRON, nearOnly, painted, range, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { H508 as H, NO_508 } from './kit/spadina-508-plan.ts';
import { cornice, fan } from './kit/spadina-crescent-pieces.ts';

const BUFF = '#ab9a78', BEIGE = '#a19686', TRIM = '#aea595', FRAME = '#927b6c', SLATE = '#343739', LINE = '#26292b', DARK = '#2e2925', TILE = '#c4bfb2';
const K = houseKit(NO_508, { brick: BEIGE, mortar: BEIGE, frame: FRAME, sill: BUFF, surface: 'stucco', shade: '#6f6250' }), { hull, slab } = K, F = K.front(H.a0, 0, 0), N = K.east(H.side, -8.2, -2.4), B = K.east(H.bay, H.back, -8.2), free = (S: Side): Side => ({ F: S.F, s: (x) => x });

function oriel(a0: number, a1: number, d: number, y0: number, y1: number, panes: readonly (readonly [number, number])[], z: readonly [number, number], foot: number): RoofPart[] {
  const q: AB[] = [[a0, 0], [a0 + d * 1.1, d], [a1 - d * 1.1, d], [a1, 0]], ring = (y: number, g: number): P3[] => q.map(([a, b], i): P3 => [a + (i < 2 ? -g : g), i % 3 ? b + g : -0.1, y]), [l, m, r] = [K.side(q[0]!, q[1]!), K.side(q[1]!, q[2]!), K.side(q[2]!, q[3]!)];
  for (const S of [l!, r!]) K.sash(free(S), S.F.length * 0.24, S.F.length * 0.8, z[0], z[1], { rail: 0, sill: false }); for (const [p, s] of panes) K.sash(m!, p, s, z[0], z[1], { rail: 0, sill: false });
  return [
    hull(BEIGE, ...ring(y0, 0), ...ring(y1, 0)), hull(BUFF, ...ring(z[0] - 0.34, 0.07), ...ring(z[0] - 0.1, 0.09)), hull(BEIGE, ...ring(y0, 0.03), ...ring(y0 - foot, -0.32)), hull(TRIM, ...ring(y1 - 0.42, 0.05), ...ring(y1 - 0.3, 0.05)), hull(TRIM, ...ring(y1 - 0.16, 0.16), ...ring(y1, 0.24)),
    ...nearOnly([l!, m!, r!].flatMap((S) => { const n = Math.round(S.F.length / 0.13); return range(n).map((i) => { const s = ((i + 0.5) * S.F.length) / n; return bar(S.F, s - 0.035, s + 0.035, y1 - 0.29, y1 - 0.17, 0.09, TRIM); }); })),
  ];
}
const front = (): RoofPart[] => {
  const head = { frame: FRAME, ring: TRIM, deep: 0.17, sill: BUFF, light: FRAME } as const, path: AB[] = [[H.a0, 0], [0, 0], [0, -2.4]], low: AB[] = [[H.a0, 0], [-H.cut, 0]];
  return [
    K.course(low, 0, H.string, 0.02, BUFF, 'stucco'), K.course([[0, -H.cut], [0, -2.4], [H.side, -2.4], [H.side, -8.2], [H.bay, -8.2], [H.bay, H.back]], 0, H.string, 0.02, BUFF, 'stucco'), K.course([[H.a0, 0], [-4.45, 0]], 0, 0.95, 0.09, BUFF, 'stucco'), ...cornice(K, path, H.string - 0.02, H.string + 0.24, 0.13, TRIM), ...cornice(K, [[H.side, -2.4], [H.side, -8.2], [H.bay, -8.2], [H.bay, H.back]], H.string - 0.02, H.string + 0.24, 0.13, TRIM),
    ...cornice(K, [[H.a0, 0], [-7.95, 0]], 7.55, 7.98, 0.24, TRIM), ...cornice(K, [[-5.3, 0], [0, 0], [0, -2.4]], 7.6, 7.98, 0.22, TRIM), K.course([[-4.4, 0], [0, 0]], H.string + 0.24, 7.6, 0.05, BEIGE, 'stucco'), ...[-8.05, -5.75].flatMap((a) => fan(F, a, 1.75, 1.35, 3.2, 0.66, { ...head, rail: 3.17 })), ...fan(F, -2.3, 1.75, 1.15, 3.2, 0.57, { ...head, rail: 2.98 }),
    ...oriel(-7.95, -5.35, 0.72, 5.15, 7.95, [[-6.98, -6.32]], [5.65, 7.2], 0.72), ...oriel(-3.5, -0.35, 0.5, 4.95, 7.45, [[-2.72, -1.13]], [5.5, 6.95], 0.24),
    ...turned(K, -6.9, 0.16, [[1.75, 0.13], [1.85, 0.1], [3.62, 0.085], [3.68, 0.13], [3.9, 0.15], [4.02, 0.24]], TRIM), slab(-7.15, 0, -6.65, 0.34, 0, 1.75, BUFF), K.on(F, H.a0 + 0.02, H.a0 + 0.34, 0.95, 7.6, 0.08, TRIM), ...nearOnly(range(4).map((i) => K.on(F, H.a0 + 0.06 + i * 0.07, H.a0 + 0.09 + i * 0.07, 1.0, 7.5, 0.1, BEIGE))),
    ...nearOnly([-5.95, -5.25, -0.95 - 0.9].map((a) => K.on(F, a - 0.07, a + 0.07, 0.62, 0.78, 0.11, '#3a3733'))),
  ];
};
const corner = (): RoofPart[] => {
  const c = H.cut, D = K.side([-c, 0], [0, -c]), L = D.F.length, m = L / 2, y = H.soffit, out: P3[] = [[-c, 0, 0], [0, 0, 0], [0, -c, 0]], step: AB[] = [[-c - 0.1, 0], [-c + 0.25, 0.42], [-0.55, 0.5], [0.2, 0.25], [0.5, -0.5], [0.42, -c + 0.2], [0, -c - 0.05]];
  return [
    hull(BUFF, ...out.flatMap(([a, b]): P3[] => [[a, b, y], [a, b, H.string]])), hull(BEIGE, ...out.flatMap(([a, b]): P3[] => [[a, b, H.string - 0.05], [a, b, H.eave]])), hull('#c1b9a6', ...out.flatMap(([a, b]): P3[] => [[a, b, y - 0.03], [a, b, y]])),
    bar(D.F, m - 0.98, m + 0.98, 0.15, y - 0.02, 0.04, DARK), bar(D.F, m - 0.88, m + 0.88, 2.55, y - 0.12, 0.05, GLASS), ...[-1, 1].flatMap((k) => { const s = m + k * 0.45; return [bar(D.F, s - 0.42, s + 0.42, 0.2, 2.42, 0.07, '#3a332d'), bar(D.F, s - 0.31, s + 0.31, 0.38, 2.3, 0.08, GLASS), ...nearOnly([bar(D.F, m + k * 0.09 - 0.02, m + k * 0.09 + 0.02, 0.95, 1.4, 0.13, '#8d8a84')])]; }), ...nearOnly([bar(D.F, m - 0.62, m - 0.28, 1.55, 1.85, 0.09, '#c9b9b0')]),
    hull(TILE, ...step.flatMap(([a, b]): P3[] => [[a, b, 0], [a, b, 0.17]])), ...nearOnly([bar(F.F, F.s(-0.95), F.s(-0.3), 3.72, 3.98, 0.05, '#2b3036')]), ...houseNumber(F.F, F.s(-0.62), 3.76, 0.17, '508', '#d6d6d0', 0.055, 0.18), ...nearOnly([K.on(K.east(0, -2.4, -c), -2.0, -1.62, 2.1, 2.55, 0.03, '#b8492e'), K.on(F, -4.1, -3.9, 3.3, 3.62, 0.03, '#d0cec6')]),
  ];
};
const roofs = (): RoofPart[] => {
  const R = H.roof, i = 0.55, y0 = R.eave, y1 = R.top, main = [H.a0 + 0.25, H.back + 0.1, H.side + 0.05, R.front] as const, wing = [H.side - 1, H.back + 0.1, H.bay - 0.1, -8.35] as const;
  const mansard = ([a0, b0, a1, b1]: readonly [number, number, number, number]): RoofPart[] => { const lo: P3[] = [[a0, b0, y0], [a1, b0, y0], [a1, b1, y0], [a0, b1, y0]], up: P3[] = [[a0 + 0.05, b0 + 0.2, y1], [a1 - i, b0 + 0.2, y1], [a1 - i, b1 - i, y1], [a0 + 0.05, b1 - i, y1]]; return [hull(SLATE, ...lo, ...up), K.slates(range(4).map((k) => [lo[k]!, lo[(k + 1) % 4]!, up[(k + 1) % 4]!, up[k]!]), 0.22, LINE)]; };
  const face = K.front(-8, -2, R.front + 0.02); for (const a of [-6.4, -3.7]) K.sash(face, a - 0.33, a + 0.33, 8.55, 9.45, { rail: 0, sill: false, frame: TRIM });
  const rim = (path: readonly AB[], y: number): RoofPart[] => [K.course(path, y - 0.16, y + 0.02, 0.5, '#8a7a6a'), K.course(path, y - 0.03, y + 0.1, 0.56, '#80705f')];
  return [
    slab(H.a0 + 0.1, H.back + 0.1, -0.1, -0.1, y0 - 0.02, y0 + 0.05, '#7c7a75'), K.course([[H.a0, 0], [0, 0], [0, -2.4]], y0, y0 + 0.2, 0.02, BEIGE, 'stucco'), ...mansard(main), ...mansard(wing), slab(main[0], main[1] + 0.2, main[2] - i, main[3] - i, y1 - 0.02, y1 + 0.06, '#8b8b86'), slab(wing[0], wing[1] + 0.2, wing[2] - i, wing[3] - i, y1 - 0.02, y1 + 0.055, '#8b8b86'),
    ...[-6.4, -3.7].flatMap((a) => dormer(K, a - 0.5, a + 0.5, R.front, R.front - 1.6, 8.3, 9.55, 10.2, { side: SLATE, tiles: SLATE, line: LINE, trim: TRIM, over: 0.1, face: TRIM })), slab(H.a0, H.back, H.a0 + 0.3, R.front + 0.2, y0, y1 + 0.25, BEIGE), ...rim([[H.side, -2.4], [H.side, -8.2], [H.bay, -8.2], [H.bay, H.back]], 7.2),
    slab(-8.6, -11.8, -7.2, -9.2, y1, y1 + 1.0, '#9fa19e'), slab(-5.2, -7.6, -4.2, -6.8, y1, y1 + 0.3, '#5b6065'), slab(-3.6, -12.8, -2.8, -11.2, y1, y1 + 0.3, '#5b6065'), ...K.pipe(B, -8.45, 0.3, 7.0, '#80685a'),
  ];
};
const rest = (): RoofPart[] => {
  const W = K.back(H.a0, H.bay, H.back), S = K.west(H.a0, H.back, 0), g = 0.13;
  K.sash(K.east(0, -2.4, -H.cut), -2.3, -2.05, 1.55, 3.5, { rail: 0 }); K.sash(N, -4.5, -3.6, 1.55, 3.5, { rail: 0, tint: '#8f8d88' }); K.sash(B, -11.4, -10.5, 1.7, 3.4, { rail: 0.5 }); K.sash(N, -6.6, -5.6, 5.1, 6.5);
  for (const a of [-7.4, -4.4, -1]) { K.sash(W, a - 0.5, a + 0.5, 1.7, 3.4); K.sash(W, a - 0.5, a + 0.5, 5.2, 6.7); } for (const b of [-10.5, -6]) K.sash(S, b - 0.4, b + 0.4, 5.2, 6.7);
  const x0 = H.a0 - 0.02, x = [x0 - g, x0 + g] as const, box = (b0: number, b1: number, y0: number, y1: number, c: string, t = 0): RoofPart => slab(x[0] - t, b0, x[1] + t, b1, y0, y1, c), arc = (q: number, colour: string): RoofPart[] => ([-1, 1] as const).map((k) => { const a = k > 0 ? x[1] + 0.012 : x[0] - 0.012, c: AB = [0.78, 6.15], n = 5; return hull(colour, ...[a, a + k * 0.01].flatMap((v): P3[] => [[v, ...c], ...range(n + 1).map((i): P3 => { const t = (q + i / n) * (Math.PI / 2); return [v, c[0] + 0.4 * Math.cos(t), c[1] + 0.4 * Math.sin(t)]; })])); });
  return [
    box(0.2, 1.36, 3.5, 6.85, '#1d1f22'), box(0.27, 1.29, 4.55, 6.78, '#d3d6d2', 0.008), box(0.27, 1.29, 3.57, 4.55, '#2747a0', 0.008), ...arc(0, '#d6a92c'), ...arc(1, '#3a78c0'), ...arc(3, '#d9dcd4'), ...arc(2, '#2f5fae'), ...nearOnly([5.35, 5.15, 4.2, 4.0].map((y, i) => box(0.42, i % 2 ? 1.0 : 1.14, y - 0.05, y + 0.05, i < 2 ? '#3a3d42' : '#d3d6d2', 0.014))), ...[3.75, 6.6].map((y) => slab(x0 - 0.03, 0, x0 + 0.03, 0.25, y - 0.03, y + 0.03, '#1d1f22')),
    slab(H.side, -8.15, 0.95, -2.75, 0, 0.42, '#7c7466'), slab(H.side, -8.0, 0.8, -2.9, 0.4, 0.5, '#4d4b35'), ...K.fence([[0.85, -2.85, 0.42], [0.85, -8.05, 0.42]], 0.6, IRON, { pitch: 0.15, width: 0.018, thick: 0.018 }), ...nearOnly([slab(H.side, -3.6, H.side + 0.25, -3.2, 1.0, 1.5, '#8f9694'), slab(H.side, -4.8, H.side + 0.08, -3.0, 0.9, 0.97, '#c2982f')]), ...painted(N.F, [[[0.4, 3.9], [0.55, 3.9], [0.55, 4.05], [0.4, 4.05]] as Pt[]], '#8d8a84', 0.05),
  ];
};

export default {
  osm: NO_508.osm, name: '508 Spadina Avenue',
  style: 'blank', wall: BEIGE, roof: '#8b8b86', trim: TRIM, glass: GLASS, surface: 'stucco',
  doors: [{ wall: K.ab(-H.cut / 2, -H.cut / 2), width: 1.8, height: 3.3, shape: 'rect' }],
  roofParts: [...front(), ...corner(), ...roofs(), ...rest(), ...K.joinery()],
} satisfies BuildingProfile;
