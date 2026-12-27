import type { RoofPart } from '../../appearance/profile.ts';
import { CROSS, east, FRONT, GATE, north, octagon, side, south, TOWER, TURRET, west, type Side } from './burwash-hall-plan.ts';
import { bar, box, coping, COPPER, forward, gable, GRAVEL, hull, jointed, laid, LEAD, LIME, on, pipe, pointed, quoins, range, ring, spandrels, string, UNDER, VOID, WEATHER, wedge, win } from './burwash-hall-walls.ts';
import { nearOnly } from './near-only.ts';
import type { Face } from './stonework.ts';

const out: RoofPart[] = [];
const W = west(FRONT.a, FRONT.b0, FRONT.b1), E = east(TOWER.a1, TOWER.b0, TOWER.b1);

const portal = (w: Side, at: number, o: { w: number; spring: number; rise: number; open: number; clear: number; deep: number }): void => {
  const [F, s] = on(w, at), { spring, rise, open, clear, deep } = o, X = o.w / 2;
  out.push(...spandrels(F, s, o.w, spring, rise, clear + 0.05, -deep, 0.03, LIME, 4), ...[-1, 1].map((d) => bar(F, Math.min(s + d * X, s + d * (open / 2 + 0.12)), Math.max(s + d * X, s + d * (open / 2 + 0.12)), 0, spring, 0.03, LIME, -deep)));
  out.push(...nearOnly([
    ...range(3).flatMap((k) => { const v = o.w + k * 0.34, t = 0.08 + k * 0.07; return [...ring(F, s, v, spring, rise + k * 0.14, 0.18, -0.1, t, k === 1 ? WEATHER : LIME, 4), ...[-1, 1].map((d) => bar(F, s + d * (v / 2 + 0.09) - 0.09, s + d * (v / 2 + 0.09) + 0.09, 0, spring, t, k === 1 ? WEATHER : LIME))]; }),
    ...ring(F, s, o.w + 1.06, spring, rise + 0.44, 0.15, -0.05, 0.34, WEATHER, 4), ...[-1, 1].map((d) => bar(F, s + d * (X + 0.61) - 0.13, s + d * (X + 0.61) + 0.13, spring - 0.22, spring + 0.06, 0.36, WEATHER)),
    ...[-1, 1].map((d) => bar(F, s + d * (X + 0.27) - 0.29, s + d * (X + 0.27) + 0.29, 0, 0.32, 0.32, WEATHER)),
  ]));
};
const BIG = { w: 2.62, spring: 1.42, rise: 1.62, open: GATE.b1 - GATE.b0, clear: GATE.clear, deep: 0.5 }, LITTLE = { w: 1.76, spring: 1.4, rise: 1.18, open: CROSS.a1 - CROSS.a0, clear: CROSS.clear, deep: 0.42 };
portal(W, GATE.mid, BIG); portal(E, GATE.mid, BIG);
const FN = north(FRONT.b0, FRONT.a, 0), FS = south(FRONT.b1, FRONT.a, 0);
portal(FN, CROSS.mid, LITTLE); portal(FS, CROSS.mid, LITTLE);

const tall = (F: Face, s: number, o: { sill: number; low: number; high: number; spring: number; rise: number; w: number }): void => {
  const { sill, low, high, spring, rise, w } = o, light = (w - 0.13) / 2;
  out.push(bar(F, s - w / 2 - 0.36, s + w / 2 + 0.36, sill - 0.1, spring, 0.025, LIME), ...win(F, s, [sill, low], 2, { bare: true, light }), ...pointed(F, s, high, w, spring, rise, { sill: false }));
  out.push(...nearOnly([
    wedge(F, s - w / 2 - 0.36, s + w / 2 + 0.36, sill - 0.32, sill - 0.06, 0.15, 0.26, WEATHER), bar(F, s - w / 2 - 0.05, s + w / 2 + 0.05, high - 0.16, high - 0.02, 0.2, WEATHER),
    ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.1) - 0.1, s + d * (w / 2 + 0.1) + 0.1, sill, spring, 0.17, LIME)),
    ...[-1, 1].flatMap((d) => { const c = s + (d * w) / 4, p = w / 2 - 0.16; return [bar(F, c - p / 2, c + p / 2, low + 0.22, high - 0.42, 0.045, '#857c6e'), ...ring(F, c, p, high - 0.44, 0.16, 0.06, 0.02, 0.13, LIME, 2), F.solid([[c - p / 2, low + 0.2], [c + p / 2, low + 0.2], [c, low + 0.42]], 0.02, 0.12, LIME)]; }),
    bar(F, s - 0.06, s + 0.06, low, high, 0.15, LIME),
  ]));
};
for (const b of [-9.27, -6.92]) tall(...on(W, b), { sill: 5.2, low: 6.6, high: 7.85, spring: 8.95, rise: 1.0, w: 1.06 });
for (const b of [-9.55, -7.15]) tall(...on(E, b), { sill: 5.6, low: 6.95, high: 8.1, spring: 9.55, rise: 0.8, w: 1.16 });

{
  const F = W.F, L = F.length, m = L / 2;
  const stage = (G: Face, s: number, w: number, k: number): void => {
    for (const [y0, y1, t] of [[0, 3.55, 0.8], [3.5, 6.35, 0.42]] as const) { out.push(bar(G, s - w / 2, s + w / 2, y0, y1, t * k, LIME), wedge(G, s - w / 2 - 0.03, s + w / 2 + 0.03, y1 - 0.05, y1 + 0.75 * k, 0.7 * k, t * k + 0.05, WEATHER)); jointed(G, s - w / 2, s + w / 2, y0, y1, t * k); }
    out.push(bar(G, s - w / 2, s + w / 2, 6.3, 8.7, 0.2 * k, LIME), G.solid([[s - w / 2 - 0.05, 8.65], [s + w / 2 + 0.05, 8.65], [s, 9.35]], -0.02, 0.2 * k + 0.08, WEATHER)); jointed(G, s - w / 2, s + w / 2, 6.7, 8.6, 0.2 * k);
    out.push(...nearOnly([bar(G, s - w / 2 - 0.05, s + w / 2 + 0.05, 0, 0.45, 0.86 * k, WEATHER)]));
  };
  for (const s of [0.42, L - 0.42]) stage(F, s, 0.82, 1);
  stage(FN.F, FN.s(FRONT.a + 0.38), 0.74, 0.6); stage(FS.F, FS.s(FRONT.a + 0.38), 0.74, 0.6);
  for (const s of [0, L]) out.push(...quoins(F, s, s ? -1 : 1, 9.0, FRONT.parapet, 0.5));
  out.push(...gable(F, [0.93, FRONT.parapet + 0.02], [m - 0.05, 11.62], [L - 0.93, FRONT.parapet + 0.02], { thick: 0.4, knees: false }), ...coping(F, 0, 0.95, FRONT.parapet), ...coping(F, L - 0.95, L, FRONT.parapet));
  out.push(...string(F, 0.85, L - 0.85, 4.55), ...string(F, 0.5, L - 0.5, 10.25));
  for (const w of [FN, FS]) {
    const s = w.s(-7.85);
    out.push(...win(w.F, s, [4.95, 6.35], 2, { cusps: true }), ...win(w.F, s, [7.35, 8.85], 2, { cusps: true }));
    const [p, q] = [w.s(FRONT.a + 0.05), w.s(-0.05)].sort((x, y) => x - y) as [number, number];
    out.push(...coping(w.F, p, q, FRONT.parapet, 0.45, [-9.4, -7.6, -5.8, -2.6].map((a) => w.s(a))), ...pipe(w.F, w.s(-5.0), 9.7));
  }
  out.push(box(FRONT.a + 0.4, FRONT.b0 + 0.4, 0, FRONT.b1 - 0.4, FRONT.top - 0.02, FRONT.top + 0.06, GRAVEL));
}

{
  const { a0, a1, b0, b1, top, parapet } = TOWER, faces: [Side, number][] = [[west(a0, b0, b1), -8.45], [E, -8.45], [north(b0, a0, a1), 4.4], [south(b1, a0, a1), 4.2]];
  for (const [w, mid] of faces) {
    const F = w.F, L = F.length, s = w.s(mid);
    out.push(...string(F, 0, L, 15.02, 0.22, 0.2), ...pointed(F, s, 15.4, 1.24, 17.55, 1.0, { louvred: true }));
    out.push(bar(F, -0.12, L + 0.12, top - 0.05, parapet, 0.12, LIME, -0.42), bar(F, -0.2, L + 0.2, parapet - 0.02, parapet + 0.16, 0.2, WEATHER, -0.5));
    jointed(F, 0, L, top + 0.2, parapet, 0.12);
    out.push(...nearOnly([bar(F, -0.2, L + 0.2, top - 0.05, top + 0.12, 0.22, WEATHER), ...range(12).map((i) => { const c = 0.4 + (i * (L - 0.8)) / 11; return wedge(F, c - 0.12, c + 0.12, top - 0.34, top - 0.04, 0, 0.16, WEATHER); }), ...[0.2, 0.5, 0.8].map((k) => bar(F, L * k - 0.06, L * k + 0.06, top + 0.45, parapet - 0.02, 0.135, VOID))]));
    for (const [c, d] of [[0, 1], [L, -1]] as const) { const a = w === E || w === faces[3]![0] ? c === (w === E ? 0 : L) : false; if (!a) out.push(...quoins(F, c, d, w === faces[0]![0] ? FRONT.parapet + 0.2 : 10.5, top - 0.3, 0.34)); }
  }
  out.push(box(a0 + 0.3, b0 + 0.3, a1 - 0.3, b1 - 0.3, top - 0.02, top + 0.08, GRAVEL));
  const F = E.F, m = E.s(GATE.mid), L = F.length, dress = (y0: number, y1: number, x: number, t: number, c = LIME): RoofPart => bar(F, m - x, m + x, y0, y1, t, c);
  out.push(...string(F, 1.4, L, 5.25, 0.2, 0.18), dress(3.95, 5.3, 0.72, 0.06), ...nearOnly([dress(4.05, 5.15, 0.56, 0.1, WEATHER), F.solid([[m - 0.38, 5.02], [m + 0.38, 5.02], [m + 0.38, 4.5], [m, 4.1], [m - 0.38, 4.5]], 0, 0.2, LIME), dress(4.6, 4.7, 0.36, 0.23, WEATHER), bar(F, m - 0.05, m + 0.05, 4.2, 5, 0.23, WEATHER)]));
  for (const b of [-7.25, -9.7]) out.push(...win(F, E.s(b), [12.4, 13.85], 1, { light: 0.26 }));
  out.push(...string(F, 1.4, L, 11.0, 0.16, 0.12));
  const B = east(9.55, -12.5, -10.95), bl = B.length;
  out.push(...quoins(B.F, 0, 1, 0, 10.2, 0.3), ...quoins(B.F, bl, -1, 0, 10.2, 0.3), wedge(forward(F, 0.5), L - 1.95, L - 0.3, 10.3, 11.3, 0.95, 0.06, WEATHER, -0.6), bar(B.F, -0.04, bl + 0.04, 0, 5.3, 0.28, LIME), wedge(B.F, -0.06, bl + 0.06, 5.25, 5.75, 0.45, 0.33, WEATHER));
  jointed(B.F, 0, bl, 0, 5.3, 0.28);
}

for (const [w, at, half, hood] of [[W, GATE.mid, 2.05, 3.9], [E, GATE.mid, 2.05, 3.9], [FN, CROSS.mid, 1.5, 3.2], [FS, CROSS.mid, 1.5, 3.2]] as const) {
  const s = w.s(at), L = w.F.length, high = w === E ? TOWER.top - 0.3 : 10.2; laid(w.F, 0, s - half, 0, hood); laid(w.F, s + half, L, 0, hood); laid(w.F, 0, L, hood, high);
}
for (const w of [west(TOWER.a0, TOWER.b0, TOWER.b1), north(TOWER.b0, TOWER.a0, TOWER.a1), south(TOWER.b1, TOWER.a0, TOWER.a1)]) laid(w.F, 0, w.F.length, 10.5, TOWER.top - 0.3);
for (const w of [south(GATE.b0, CROSS.a1, TOWER.a1 - 0.5), north(GATE.b1, CROSS.a1, TOWER.a1 - 0.5)]) laid(w.F, 0, w.F.length, 0, GATE.clear - 0.05);

{
  const { a, b, r, top, cap } = TURRET;
  const drum = (y0: number, y1: number, e: number, colour: string, e1 = e): RoofPart => hull(colour, ...octagon(a, b, r + e).map(([p, q]) => [p, q, y0] as const), ...octagon(a, b, r + e1).map(([p, q]) => [p, q, y1] as const));
  out.push(drum(top - 0.2, cap, -0.03, LIME), drum(cap - 0.02, cap + 0.14, 0.12, WEATHER), drum(cap + 0.12, cap + 0.34, 0.16, COPPER, 0.05));
  out.push(...[5.4, 10.6, 15.05, top - 0.25].map((y) => drum(y, y + 0.24, 0.1, WEATHER, 0.02)), ...nearOnly([drum(22.6, 22.75, 0.06, WEATHER, 0.02), drum(0, 0.5, 0.1, WEATHER, 0.08)]));
  const O = octagon(a, b, r);
  range(8).forEach((i) => {
    const p = O[i]!, q = O[(i + 1) % 8]!, mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] as const;
    if (mid[0] < TOWER.a1 && mid[1] < TOWER.b1) return;
    const w = side(q, p), F = w.F; jointed(F, 0, F.length, top + 0.1, cap, -0.028); laid(F, 0.02, F.length - 0.02, 0.5, top - 0.3);
    if (Math.abs(mid[1] - b) < 0.3) for (const y of [3.4, 8, 12.6, 17.1]) out.push(...win(F, F.length / 2, [y, y + 0.95], 1, { light: 0.2, teeth: false }));
    if (Math.abs(mid[0] - a) < 0.3) for (const y of [6.2, 21]) out.push(...win(F, F.length / 2, [y, y + 0.9], 1, { light: 0.2, teeth: false }));
  });
}

{
  const { b0, b1, clear } = GATE, y = clear - 0.05;
  out.push(box(FRONT.a + 0.45, b0 - 0.03, TOWER.a1 - 0.45, b1 + 0.03, y, clear + 0.04, '#62586c'));
  out.push(...[[FRONT.b0 + 0.4, b0 + 0.02], [b1 - 0.02, FRONT.b1 - 0.4]].map(([p, q]) => box(CROSS.a0 - 0.03, p!, CROSS.a1 + 0.03, q!, CROSS.clear - 0.05, CROSS.clear + 0.04, '#62586c')));
  out.push(...nearOnly([-8.9, -6.5, -4.1, -1.7, 0.7, 3.1, 5.5, 7.9].flatMap((a) => [box(a - 0.12, b0, a + 0.12, b1, y - 0.14, y, UNDER), ...[b0, b1].map((b) => { const d = b === b0 ? 1 : -1; return hull(UNDER, ...[a - 0.12, a + 0.12].flatMap((p) => [[p, b, 2.35], [p, b, y - 0.1], [p, b + d * 0.5, y - 0.1]] as const)); })])));
  const c = GATE.mid;
  out.push(...nearOnly([box(-3.02, c - 0.02, -2.98, c + 0.02, 2.75, y, LEAD), box(-3.16, c - 0.16, -2.84, c + 0.16, 2.72, 2.78, LEAD), box(-3.14, c - 0.14, -2.86, c + 0.14, 2.28, 2.32, LEAD)]), box(-3.1, c - 0.1, -2.9, c + 0.1, 2.32, 2.72, '#d8c48c'));
  for (const b of [b0 + 0.09, b1 - 0.09]) { const g = 7.15, h = 8.35; out.push(...nearOnly([...[0.2, 1.15, 2.05].map((v) => box(g, b - 0.02, h, b + 0.02, v, v + 0.05, '#24272a')), ...range(11).map((i) => box(g + i * 0.118, b - 0.012, g + i * 0.118 + 0.024, b + 0.012, 0.1, 2.25, '#24272a'))])); }
}

export const GATE_PARTS: readonly RoofPart[] = out;
