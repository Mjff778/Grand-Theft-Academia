import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, IRON, letters, nearOnly, range, shrub, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { HALL as H, NO_25 } from './kit/cecil-east-plan.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#685548', SEAM = '#57473c', DARK = '#33363a', PANE = '#2e363d', FLAT = '#4b4e51';
const K = houseKit(NO_25, { brick: BRICK, mortar: SEAM, frame: DARK, sill: false }), { slab, hull, on } = K, up = (S: Side): Side => K.lift(S, 0.02);
const N = up(K.front(H.a0, H.a1, H.front)), W = up(K.east(H.a1, H.back, H.front)), E = up(K.west(H.a0, H.core.b, H.front)), B = up(K.back(H.core.a1, H.a1, H.back)), T = up(K.back(H.a1, H.tower.a1, H.tower.b1));

const ribbon = (S: Side, p: number, q: number, y0: number, y1: number, each = 5.7): RoofPart[] => {
  const n = Math.max(1, Math.round((q - p) / each)), u = (q - p) / n, m = Math.max(1, Math.round(u / 1.42));
  return [on(S, p, q, y0 - 0.05, y1 + 0.05, 0.015, DARK), ...range(n).flatMap((i) => { K.sash(S, p + u * i + 0.03, p + u * (i + 1) - 0.03, y0, y1, { lights: m, rail: 0, sill: false, tint: PANE }); return nearOnly(range(m).filter((j) => j % 3 === i % 3).flatMap((j) => { const a = p + u * i + (j * u) / m; return [on(S, a + 0.05, a + u / m - 0.05, y0 + 0.52, y0 + 0.6, 0.1, DARK), on(S, a + u / m - 0.12, a + u / m - 0.05, y0 + 0.05, y0 + 0.55, 0.1, DARK)]; })); })];
};
const windows = (): RoofPart[] => H.bands.flatMap(([y0, y1]) => [...ribbon(N, H.a0 + 0.02, H.a1 - 0.02, y0, y1), ...ribbon(W, -9.6, H.front - 0.02, y0, y1, 5), ...ribbon(W, -11.4, -10.35, y0 + 0.35, y1 - 0.25), ...ribbon(E, -8.2, H.front - 0.02, y0, y1, 3.6), ...ribbon(B, H.core.a1 + 0.6, H.a1 - 1.2, y0, y1)]);
const foot = (): RoofPart[] => {
  const R = H.recess, piers = [69.1, 74.9, 80.7], edges = [R.a0, ...piers.flatMap((a) => [a - 0.45, a + 0.45]), R.a1];
  return [
    slab(R.a0, R.b, R.a1, H.front, R.y, R.y + 0.06, '#5d554c'), ...piers.map((a) => K.block4(a - 0.45, R.b, a + 0.45, H.front - 0.02, 0, R.y + 0.02, BRICK, 'brick', SEAM)),
    ...range(4).flatMap((i): RoofPart[] => {
      const p = edges[i * 2]!, q = edges[i * 2 + 1]!, b = H.front - 0.55, S = K.lift(K.front(p, q, b), 0.02), prof: [number, number][] = [[R.b, 0], [b, 0], [b, 1.95], [R.b, 3.1]];
      K.sash(S, p + 0.05, q - 0.05, 0.35, 1.92, { lights: 6, rail: 0, sill: false, tint: '#3a4147' });
      return [hull('#3c4147', ...[p, q].flatMap((a) => prof.map(([v, y]): P3 => [a, v, y]))), ...nearOnly(range(3).map((j) => { const a = p + ((j + 1) * (q - p)) / 4; return hull(DARK, ...[a - 0.035, a + 0.035].flatMap((u): P3[] => [[u, b + 0.03, 1.95], [u, R.b, 3.14], [u, b, 1.9], [u, R.b, 3.05]])); }))];
    }),
    slab(R.a0, H.front + 0.55, 92.6, H.front + 0.72, 0, 0.5, '#8b867c'), slab(R.a0, H.front + 0.05, 92.6, H.front + 0.6, 0, 0.36, '#57503f'), ...K.fence([[R.a0, H.front + 0.64, 0.5], [78, H.front + 0.64, 0.5], [92.6, H.front + 0.64, 0.5]], 1.05, IRON, { pitch: 0.14 }), ...[66, 71.5, 77.4, 83].flatMap((a, i) => shrub(K, a, H.front + 0.32, 0.3, 0.95 + (i % 2) * 0.3, 60 + i)),
  ];
};
const entry = (): RoofPart[] => {
  const R = H.entry, G = K.lift(K.front(R.a0, R.a1, R.b), 0.02), c = (R.a0 + R.a1) / 2;
  K.sash(G, R.a0 + 0.1, R.a1 - 0.1, 0.1, 2.75, { lights: 4, rail: 0.78, sill: false, tint: PANE });
  return [
    ...range(6).map((i) => { const a = 87.5 + i * 0.98; return on(N, a, a + 0.4, 0.55, 2.65, 0.012, '#2a2d30'); }), ...range(3).map((i) => { const b = -6.3 - i * 1.25; return on(W, b - 0.4, b, 0.4, 2.6, 0.012, '#2a2d30'); }), slab(R.a0, R.b, R.a1, H.front, R.y, R.y + 0.06, '#5d554c'),
    ...nearOnly([on(G, c - 0.03, c + 0.03, 0.1, 2.1, 0.12, '#9a9c9a')]), ...letters(N.F, N.s(90.6), 3.0, 0.3, 'STEELWORKERS HALL', '#29231f', 0.03, 5.6), slab(R.a0, R.b, R.a1, -2.3, 0, 0.12, '#98938a'), ...K.fence([[R.a0 + 0.1, H.front + 0.1, 0.1], [R.a0 + 0.1, -2.4, 0.1]], 0.95, IRON, { pitch: 1.1 }),
  ];
};
const roof = (): RoofPart[] => {
  const y = H.top, unit = (a0: number, b0: number, a1: number, b1: number, y0: number, h: number, c = '#a9a9a3'): RoofPart => slab(a0, b0, a1, b1, y0, y0 + h, c), R = H.rear;
  return [
    ...deck(K, H.a0, H.back, H.a1, H.front, y, FLAT, '#5b473b', 0.32), ...deck(K, H.a1, H.tower.b0, H.tower.a1, H.tower.b1, H.tower.top, FLAT, '#5b473b', 0.32), ...deck(K, H.core.a0, H.core.b, H.core.a1, H.back, y, FLAT, '#5b473b', 0.32), ...deck(K, H.core.a1, R.b, R.a1, H.back, R.top, '#6a5648', '#5b473b', 0.2),
    slab(64.2, -13.6, 69.6, -8.4, y, y + 2.1, BRICK), slab(64.1, -13.7, 69.7, -8.3, y + 2.1, y + 2.2, '#5b473b'), unit(71, -12.4, 73.6, -10.2, y, 1.1), unit(66.2, -7.6, 69.4, -6.0, y, 1.3), ...nearOnly([unit(80, -11.4, 80.7, -10.7, y, 0.6), unit(88.4, -13.2, 89, -12.6, y, 0.6), unit(84.5, -8.2, 85, -7.7, y, 0.5)]),
    unit(76.0, -21.8, 78.6, -19.8, R.top, 1.5), unit(79.2, -21.6, 81.2, -19.7, R.top, 1.3), unit(84.0, -21.4, 85.4, -20.0, R.top, 1.0), ...nearOnly([on(T, 98.0, 98.9, 0.05, 2.2, 0.05, '#3a332e')]),
  ];
};
const back = (): RoofPart[] => {
  const S = up(K.back(H.core.a1, H.rear.a1, H.rear.b)), C = up(K.back(H.core.a0, H.core.a1, H.core.b)); for (const a of [70, 75.2, 86.4, 91.6]) K.sash(S, a - 1.2, a + 1.2, 1.2, 2.4, { lights: 3, rail: 0 });
  for (const y of [4.6, 8.1, 11.6]) K.sash(C, 63.8, 64.9, y, y + 1.2, { rail: 0 }); for (const y of [5.6, 9.1]) K.sash(E, -14.9, -14.1, y, y + 0.9, { rail: 0 });
  return [...K.door(S, 80.4, 81.5, 0.05, 2.3, { frame: DARK, leaf: '#4a423b' }), ...K.door(E, -17.2, -16.1, 0.05, 2.3, { frame: DARK, leaf: '#3a332e' })];
};

export default {
  osm: NO_25.osm, name: 'Steelworkers Hall', style: 'blank', wall: BRICK, roof: FLAT, trim: DARK, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(95.4, H.front), width: 1.8, height: 2.6, shape: 'rect' }],
  roofParts: [...windows(), ...foot(), ...entry(), ...roof(), ...back(), ...K.joinery()],
} satisfies BuildingProfile;
