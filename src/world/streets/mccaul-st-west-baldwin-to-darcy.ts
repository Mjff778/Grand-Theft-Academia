import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { awning, gooseneck, plain, tar } from '../profiles/kit/baldwin-henry-shops.ts';
import { letters, nearOnly, painted, range, type P3, type Pt } from '../profiles/kit/baldwin-north-pieces.ts';
import type { AB } from '../profiles/kit/baldwin-north-plan.ts';
import { houseNumber } from '../profiles/kit/baldwin-south-pieces.ts';
import { filling } from '../profiles/kit/ross-gables.ts';
import { railing, shoulder, steep, wing } from '../profiles/kit/darcy-mansards.ts';
import { S162, S164, SHOPS_162, SHOPS_164 } from '../profiles/kit/darcy-mccaul-plan.ts';
import { flaking, westHouse } from '../profiles/kit/mccaul-west-pieces.ts';
import { hung, tag } from '../profiles/kit/shop-walls.ts';

const PANE = '#3c4447', IRON = '#232527', TIMBER = '#86705a';

const STUCCO = '#a68d76', GREYED = '#a6a6a1', CREAM = '#b4aa94', TILES = { tiles: '#5d4c42', line: '#4b3d35' }, WOOD = '#5a3f30', FASCIA = '#55443a', MINT = '#3f7d4c', TILE = '#c9c9c4', BLACK = '#26272a', PALE = '#c8c8c3';
const H = S164, T4 = westHouse(SHOPS_164, { brick: STUCCO, mortar: '#93938f', frame: WOOD, sill: '#8d7763', surface: 'painted-brick' }, H.S, [H.a0, H.a1]);
const doughnuts = (): RoofPart[] => {
  const T = T4, { K, slab, hull, skin } = T, F = T.face(H.wall), [d0, d1] = H.doors.left, [e0, e1] = H.doors.right, D = K.lift(K.front(H.a0, H.a1, H.doors.b), 0.02), y = 4.12;
  const beige = { colour: STUCCO, kind: 'stucco' as const, mortar: STUCCO }, white = { colour: GREYED, kind: 'painted-brick' as const, mortar: '#8d8d89' }, cream = { colour: CREAM, kind: 'stucco' as const, mortar: CREAM };
  for (const [p, q, frame] of [[-111.65, -110.85, WOOD], [-109.75, -108.95, WOOD], [-106.1, -105.3, PALE], [-104.25, -103.45, PALE]] as const) K.sash(F, p, q, 4.68, 6.7, { frame, sill: frame === PALE ? PALE : '#8d7763', rail: 0.36 });
  for (const [p, q, frame] of [[-111.15, -110.45, WOOD], [-110.05, -109.35, WOOD], [-105.65, -104.9, PALE], [-104.5, -103.8, PALE]] as const) K.sash(F, p, q, 8.12, 8.92, { frame, sill: frame === PALE ? PALE : WOOD, rail: 0 });
  K.sash(F, -111.85, -109.0, 0.95, 2.66, { frame: TILE, sill: false, rail: 0 }); K.sash(F, -105.62, -102.92, 0.62, 2.72, { frame: BLACK, sill: false, rail: 0 }); K.sash(F, -105.62, -102.92, 2.92, 3.42, { frame: BLACK, sill: false, rail: 0 });
  const eave = (p: number, q: number, colour: string): RoofPart[] => [slab(p, H.wall - 0.05, q, H.wall + 0.42, 7.96, 8.16, colour), ...nearOnly([p + 0.2, q - 0.2].map((a) => slab(a - 0.07, H.wall, a + 0.07, H.wall + 0.32, 7.6, 7.98, colour)))];
  return [
    skin([[H.a0, H.wall], [H.party, H.wall]], y, H.eave, beige), skin([[H.party, H.wall], [H.a1, H.wall]], y, H.eave, white), skin([[H.a0, H.back0], [H.a0, H.wall]], 0, H.eave, cream), skin([[H.a1, H.wall], [H.a1, H.back0]], 0, H.eave, white),
    ...T.slopes(H.a0 - 0.1, H.a1 + 0.1, H.wall, TILES, FASCIA, FASCIA, [H.a0 + 0.55, H.a1 - 0.6, H.wall]), ...T.end(H.a0, -1, H.back0, H.wall, cream), ...T.end(H.a1, 1, H.back0, H.wall, white), ...T.rake(H.a0 - 0.1, -1, CREAM), ...T.rake(H.a1 + 0.1, 1, FASCIA), ...eave(H.a0 - 0.45, H.a0 + 0.72, FASCIA), ...eave(-108.5, -106.4, FASCIA), ...eave(H.a1 - 0.72, H.a1 + 0.35, FASCIA),
    ...H.dormers.flatMap((g, i): RoofPart[] => {
      const p = g.a - 1.62, q = g.a + 1.62, m = (g.y - g.foot) / (g.half + 0.14), back = 2.4;
      return [
        K.block4(p, back, q, H.wall + 0.08, H.eave - 0.05, g.foot + 0.06, i ? GREYED : STUCCO, i ? 'painted-brick' : 'stucco', i ? '#8d8d89' : STUCCO), ...K.pitched('b', g.a, g.a - g.half - 0.14, g.a + g.half + 0.14, back, H.wall + 0.5, g.y, g.foot, TILES.tiles, TILES.line, { thick: 0.12 }), ...K.barge(g.a - g.half - 0.14, g.a + g.half + 0.14, g.foot, [g.a, g.y], H.wall + 0.53, FASCIA, 0.2),
        filling(K, { ...g, half: g.half }, H.wall + 0.32, g.foot, g.y - 0.2, i ? '#6a5548' : '#b0a28f', { edge: 0.12 }), slab(g.a - g.half - 0.1, H.wall, g.a + g.half + 0.1, H.wall + 0.48, g.foot - 0.12, g.foot + 0.04, FASCIA),
        ...nearOnly(range(5).map((j) => { const v = g.foot + 0.2 + j * 0.22, x = Math.max(0.05, (g.y - 0.3 - v) / m); return K.on(K.front(H.a0, H.a1, H.wall + 0.32), g.a - x, g.a + x, v, v + 0.025, 0.055, i ? '#56443a' : '#8f8372'); })),
      ];
    }),
    ...flaking(F, H.a0 + 0.2, H.party - 0.2, 4.2, 4.6, 8, 41, '#8a5a46'), ...flaking(F, H.party + 0.2, H.a1 - 0.2, 4.2, 7.8, 12, 42, '#8a7466'), K.on(F, H.party - 0.05, H.party + 0.05, 4.2, 8.2, 0.06, IRON), ...gooseneck(F.F, F.s(-104.85), 5.0, IRON),
    skin([[H.a0, H.wall], [d0, H.wall]], 2.7, y - 0.1, { colour: TILE, kind: 'stucco', mortar: TILE }, 0.1), skin([[d1, H.wall], [H.party, H.wall]], 0, y - 0.1, { colour: TILE, kind: 'stucco', mortar: TILE }, 0.1), K.on(F, d0, d1, 2.98, y - 0.1, 0.005, TILE), ...[[H.a0, -111.9], [-108.95, d0]].map(([p, q]) => K.on(F, p!, q!, 0.88, 2.72, 0.005, TILE)), K.on(F, H.a0, d0, 0, 0.9, 0.05, MINT), K.on(F, H.a0, H.party - 0.02, 2.76, 3.0, 0.1, MINT), K.on(F, H.a0 - 0.08, H.party - 0.02, y - 0.16, y + 0.04, 0.28, MINT), K.on(F, d1 + 0.02, H.party - 0.02, 0, 2.8, 0.03, MINT),
    { type: 'scoreLines', dir: 'ribs', pitch: 0.3, width: 0.02, out: 0.112, colour: '#adada8', faces: [[K.at3(H.a0, H.wall, 3.02), K.at3(H.party, H.wall, 3.02), K.at3(H.party, H.wall, y - 0.2), K.at3(H.a0, H.wall, y - 0.2)]] },
    ...painted(F.F, [[[-111.95, 3.12], [-109.95, 3.2], [-110.0, 3.8], [-111.85, 3.72]].map(([a, v]): Pt => [F.s(a!), v!])], MINT, 0.05), ...painted(F.F, [[[-111.88, 3.18], [-110.02, 3.25], [-110.07, 3.74], [-111.8, 3.67]].map(([a, v]): Pt => [F.s(a!), v!])], '#d2d1cb', 0.065), ...letters(F.F, F.s(-110.95), 3.47, 0.2, 'KRUSTY KREAM', '#b0322f', 0.08, 1.65, 0.22), ...letters(F.F, F.s(-110.95), 3.25, 0.14, 'DOUGHNUTS', MINT, 0.08, 1.1, 0.18), ...letters(F.F, F.s(-108.65), 3.36, 0.24, 'DOUGHNUT CAFE', MINT, 0.05, 2.0, 0.2),
    ...T.door(D, d0 + 0.08, d1 - 0.06, 0.1, 2.35, { frame: TILE, leaf: BLACK, panes: [[0.12, 0.1, 0.88, 0.94]] }), slab(d0, H.doors.b, d1, H.wall + 0.04, 0, 0.1, '#5b5d5e'), K.on(D, d0, d1, 2.35, H.doors.clear, 0.02, TILE),
    K.on(F, H.party + 0.01, e0 + 0.06, 0, y - 0.1, 0.03, BLACK), K.on(F, e0, H.a1, 3.44, y - 0.1, 0.01, BLACK), K.on(F, e0, e1, 3.0, 3.46, 0.0, BLACK), ...[[e1, -105.65], [-102.88, H.a1]].map(([p, q]) => K.on(F, p!, q!, 0, 3.46, 0.04, BLACK)), K.on(F, -105.65, -102.88, 0, 0.6, 0.02, '#8d8b86'), K.on(F, -105.65, -102.88, 2.74, 2.9, 0.04, BLACK), K.on(F, H.party, H.a1 + 0.06, y - 0.14, y + 0.04, 0.3, BLACK),
    ...T.door(D, e0 + 0.02, -106.12, 0.12, 2.5, { frame: BLACK, leaf: '#9c3230', panes: [[0.16, 0.36, 0.84, 0.92]] }), K.on(D, -106.14, e1, 0, H.doors.clear, 0.03, BLACK), K.on(D, e0, e1, 2.5, H.doors.clear, 0.02, PANE), slab(e0, H.doors.b, e1, H.wall + 0.04, 0, 0.12, '#6b6a67'),
    ...awning(K, -105.7, -102.7, H.wall + 0.05, H.wall + 0.75, 2.98, 2.72, '#c9c4b4', 0.16, '#c99a3c'), ...nearOnly(range(8).map((i) => { const a = -105.55 + i * 0.375; return hull('#c99a3c', ...[a, a + 0.18].flatMap((v): P3[] => [[v, H.wall + 0.08, 2.985], [v, H.wall + 0.74, 2.74], [v, H.wall + 0.08, 3.0], [v, H.wall + 0.74, 2.755]])); })),
    F.F.solid([[-106.0, 3.44], [-103.4, 3.44], [-103.32, 3.85], [-103.7, 4.18], [-104.7, 4.36], [-105.7, 4.18], [-106.08, 3.85]].map(([a, v]): Pt => [F.s(a!), v!]), 0, 0.34, '#5c4334'), ...letters(F.F, F.s(-104.7), 3.86, 0.32, 'OTTO S', '#c9aa62', 0.35, 1.7, 0.2), ...letters(F.F, F.s(-104.7), 3.55, 0.22, 'COFFEE', '#c9aa62', 0.35, 1.5, 0.18),
    ...((): RoofPart[] => { const b = hung(F.F, F.s(-102.52), [0.05, 0.6], [2.5, 3.85], 0.1, BLACK); return [...b.box, ...nearOnly([b.left, b.right].flatMap((f) => ['C', 'U', 'P'].flatMap((c, i) => letters(f, b.width / 2, 3.42 - i * 0.4, 0.3, c, '#c9862f', 0.01, 0.5))))]; })(),
    ...sides(),
  ];
};
const sides = (): RoofPart[] => {
  const T = T4, { K, slab, hull, skin } = T, W = T.left(H.a0, 0.1), E = T.right(H.a1, 0.1), g = H.wing, L = H.low, cream = { colour: CREAM, kind: 'stucco' as const, mortar: CREAM }, siding = { colour: '#b1b2ae', kind: 'siding' as const, mortar: '#9a9b97' }, R = K.lift(K.east(L.a1, -30, 20), 0.1);
  T.lights(W, [[4.6, 4.7, 5.8, 0.3], [0.6, 4.7, 5.9, 0.34], [2.2, 7.4, 8.4, 0.26], [0.9, 7.4, 8.4, 0.26], [-5.2, 3.9, 5.2, 0.4], [-9.4, 3.9, 5.2, 0.4]], { frame: '#7c7a74', sill: false }); T.lights(E, [[3.0, 4.7, 5.9, 0.36], [-0.6, 4.7, 5.9, 0.36], [-5.4, 3.8, 5.2, 0.42], [-9.2, 3.8, 5.2, 0.42], [-7.2, 1.2, 2.4, 0.4]], { frame: PALE, sill: false }); T.lights(R, [[-17, 3.4, 4.6, 0.42], [-20.6, 3.4, 4.6, 0.42]], { frame: PALE, sill: false });
  const B = L.outline, path: AB[] = [[L.a1, g.b], [B[2]![0], B[2]![1]], [B[1]![0], B[1]![1]], [B[0]![0], g.b]], lid = (y: number, o: number): P3[] => [[H.a0 + 0.2 - o, g.b, y], [H.a0 + 0.2 - o, B[1]![1] - o, y], [L.a1 + o, B[2]![1] - o, y], [L.a1 + o, g.b, y]];
  return [
    ...wing(T, { a0: H.a0, a1: H.a1, b: g.b, eave: g.eave, ridge: g.ridge }, H.back0 + 0.1, siding, { tiles: '#56595b', line: '#46494b' }, '#8e8f8c'), skin([[H.a0, g.b], [H.a0, H.back0]], 0, g.eave, cream, 0.09), skin([...path].reverse(), 0, L.top - 0.3, { colour: '#8d6a5c', kind: 'painted-brick', mortar: '#7a5a4e' }), hull('#7f8587', ...lid(L.top + 0.26, 0.14), ...lid(L.top - 0.08, 0.14)),
    K.on(W, -2.8, H.wall - 0.02, 0, 3.3, 0.04, '#6d6660'), ...tag(W.F, W.s(-2.2), 0.7, 5, 1.55, '#6a8f4c', '#6b5487', 3, 0.055, 0.24), ...tag(W.F, W.s(3.9), 0.75, 1, 1.9, '#2c2d30', '', 7, 0.055, 0.14), ...nearOnly([K.on(W, 2.7, 2.76, 3.4, 6.4, 0.05, IRON), K.on(W, 2.7, 5.6, 6.36, 6.42, 0.05, IRON)]), ...nearOnly([K.on(W, 5.2, 6.2, 3.3, 4.0, 0.2, '#c9c9c4'), ...letters(W.F, W.s(5.7), 3.54, 0.2, 'KRUSTY', '#b0322f', 0.215, 0.85, 0.2)]),
    ...nearOnly([K.on(E, 4.9, 5.0, 0.5, 4.2, 0.1, IRON), K.on(E, 1.2, 2.0, 3.1, 3.7, 0.36, '#b4b6b4'), K.on(E, -4.2, -3.4, 2.7, 3.3, 0.36, '#b4b6b4'), K.on(E, -11.8, H.wall - 0.02, 0, 0.75, 0.03, '#8b8984')]), ...T.door(E, -11.4, -10.5, 0.1, 2.2, { frame: PALE, leaf: '#5a5f62' }),
    slab(H.deck.a0, H.deck.b0, H.deck.a1, g.b - 0.1, H.deck.y - 0.16, H.deck.y, TIMBER), ...[H.deck.a0 + 0.12, H.deck.a1 - 0.12].map((a) => slab(a - 0.08, H.deck.b0 + 0.06, a + 0.08, H.deck.b0 + 0.22, 0, H.deck.y, TIMBER)), ...railing(K, [H.deck.a0, H.deck.b0 + 0.1], [H.deck.a1, H.deck.b0 + 0.1], H.deck.y, 0.95, TIMBER, 0.2), ...railing(K, [H.deck.a1 - 0.06, H.deck.b0 + 0.1], [H.deck.a1 - 0.06, g.b - 0.2], H.deck.y, 0.95, TIMBER, 0.2),
  ];
};

const COAL = '#4a4d52', SEAM = '#3f4247', NIGHT = '#26282b', SLATE = { tiles: '#44474c', line: '#36393d' };
const G = S162, T2 = westHouse(SHOPS_162, { brick: COAL, mortar: SEAM, frame: NIGHT, sill: '#3a3d42', surface: 'painted-brick' }, { front: [G.wall, G.eave], ridge: [1, G.curb], back: [G.back, G.eave] }, [G.a0, G.a1]);
const kitchens = (): RoofPart[] => {
  const T = T2, { K, slab, hull, skin } = T, F = T.face(G.wall), B = T.face(G.face), dark = { colour: COAL, kind: 'painted-brick' as const, mortar: SEAM }, [[p0, p1], [q0, q1]] = [G.bays[0]!, G.bays[1]!], y = G.floor, bare = { colour: '#77746e', kind: 'stucco' as const, mortar: '#77746e' };
  const path: AB[] = [[G.a0, G.back], [G.a0, G.face], [p1, G.face], [p1, G.wall], [q0, G.wall], [q0, G.face], [G.a1, G.face], [G.a1, G.back]];
  for (const [S, p, q] of [[B, -124.55, -123.72], [F, -122.1, -121.25], [F, -120.5, -119.68], [B, -118.15, -117.35]] as const) K.sash(S, p, q, 4.72, 6.2, { frame: '#8c8e8f' });
  K.sash(B, -125.1, -122.98 - 0.25, 0.95, 3.2, { rail: 0, sill: false }); K.sash(B, -118.72, -116.72, 3.0, 3.75, { rail: 0, sill: false });
  const hood = (a: number): RoofPart[] => {
    const w = 0.52, b = G.wall - 0.2, back = 4.5, top = 8.95, r = 0.62, arc = (R: number, v: number): P3[] => range(7).map((i): P3 => [a + R * Math.cos((i * Math.PI) / 6), v, top + R * 0.95 * Math.sin((i * Math.PI) / 6)]), S = K.lift(K.front(G.a0, G.a1, b), 0.02), s = S.s(a);
    K.sash(S, a - 0.36, a + 0.36, 7.95, 8.95, { rail: 0.5, frame: '#8c8e8f', sill: NIGHT });
    return [hull(COAL, ...[b, back].flatMap((v): P3[] => [[a - w, v, 7.75], [a + w, v, 7.75], ...arc(w, v)])), ...range(6).map((i) => hull(NIGHT, ...[b + 0.14, back].flatMap((v) => [arc(r + 0.08, v)[i]!, arc(r + 0.08, v)[i + 1]!, arc(r - 0.1, v)[i]!, arc(r - 0.1, v)[i + 1]!]))), ...painted(S.F, [range(7).map((i): Pt => [s + 0.36 * Math.cos((i * Math.PI) / 6), 8.95 + 0.36 * Math.sin((i * Math.PI) / 6)])], '#5a6266', 0.03)];
  };
  return [
    skin(path, 0, G.eave, dark), skin([[G.a1, G.back], [G.a0, G.back]], 0, G.curb - 0.1, dark),
    ...steep(K, { a0: G.a0 + 0.2, a1: G.a1 - 0.2, b: G.wall, y0: G.eave + 0.05, y1: G.curb, set: 0.85, back: 4.4 }, SLATE, NIGHT, { out: 0.42 }), ...nearOnly(range(26).map((i) => { const a = G.a0 + 0.3 + i * 0.355; return K.on(F, a, a + 0.17, 6.98, 7.18, 0.16, '#3c3f44'); })), ...G.dormers.flatMap(hood),
    ...([[G.a0, -1], [G.a1, 1]] as const).flatMap(([a, k]) => [...shoulder(K, a, k, [[G.wall + 0.25, G.eave + 0.3], [G.wall - 0.7, G.curb + 0.25], [G.back, G.curb + 0.1]], G.eave - 0.1, 0.26, COAL, '#55585c'), ...K.stack(a - k * 0.35, 0.6, 0.6, 0.8, G.curb - 0.1, G.curb + 1.15, COAL, SEAM, '#55585c', 1)]), slab(G.a0 + 0.2, G.back, G.a1 - 0.2, 4.7, G.curb - 0.06, G.curb + 0.03, '#5b5f61'),
    ...([[B, -124.55, -123.72], [F, -122.1, -121.25], [F, -120.5, -119.68], [B, -118.15, -117.35]] as const).map(([S, p, q]) => K.on(S, p - 0.1, q + 0.1, 6.22, 6.42, 0.05, '#3c3f44')),
    ...[['#4f8f8c', '#c9c4b2'], ['#a8423a', '#d3b26a'], ['#b9b3a4', '#a8423a']].flatMap(([field, mark], i) => { const p = -125.02 + i * 0.58; return nearOnly([K.on(B, p, p + 0.52, 1.02, 3.1, 0.1, field!), K.on(B, p + 0.1, p + 0.42, 1.2, 1.55, 0.112, mark!), ...range(3).map((j) => K.on(B, p + 0.16, p + 0.36, 1.85 + j * 0.38, 2.1 + j * 0.38, 0.112, mark!))]); }),
    ...T.door(F, -122.2, -121.15, y, 3.5, { frame: NIGHT, leaf: NIGHT, light: 0.75, panes: [[0.1, 0.08, 0.9, 0.95]] }), ...T.door(F, -120.57, -119.6, y, 3.5, { frame: NIGHT, leaf: NIGHT, light: 0.75, panes: [[0.1, 0.42, 0.9, 0.95]] }),
    hull('#b8602c', ...[[0.05, 1], [0.6, 0.6]].flatMap(([t, k]) => range(7).map((i): P3 => [-121.72 + 0.82 * Math.cos((i * Math.PI) / 6), G.wall + t!, 3.6 + 0.68 * k! * Math.sin((i * Math.PI) / 6)]))), ...letters(K.lift(F, 0.4).F, F.s(-121.72), 3.66, 0.17, 'WOK ON BY', '#d8d2c2', 0.13, 1.2, 0.2),
    ...awning(K, -120.85, -119.5, G.wall + 0.05, G.wall + 0.55, 4.12, 3.86, NIGHT, 0.24), ...letters(K.lift(F, 0.44).F, F.s(-120.17), 3.67, 0.17, 'BUN THEORY', '#d6d4cc', 0.05, 1.15, 0.2),
    K.on(B, -118.9, -116.6, 3.83, 4.36, 0.14, '#1d1e20'), ...letters(B.F, B.s(-118.0), 3.98, 0.27, 'BUN', '#d6d4cc', 0.155, 0.8, 0.22), K.on(B, -117.55, -116.75, 3.92, 4.27, 0.16, '#c99a35'), ...letters(B.F, B.s(-117.15), 4.01, 0.2, 'LAB', '#1d1e20', 0.175, 0.6, 0.22), ...[0, 1].flatMap((i) => T.door(B, -118.75 + i, -117.75 + i, y, 2.98, { frame: NIGHT, leaf: NIGHT, panes: [[0.08, 0.04, 0.92, 0.96]], knob: i ? 'l' : 'r' })),
    ...houseNumber(K.lift(T.right(G.a1), 0).F, T.right(G.a1).s(5.3), 2.6, 0.2, '162', '#c5c4be', 0.02), ...landing(), 
    ...tag(T.right(G.a1).F, T.right(G.a1).s(1.4), 0.5, 2, 1.7, '#c99a35', '#8f3531', 4, 0.02, 0.3), ...nearOnly(range(8).map((i) => K.on(T.right(G.a1), 2.4, 2.46, 2.6 + i * 0.3, 2.64 + i * 0.3, 0.12, IRON))), K.on(T.right(G.a1), 2.0, 2.06, 0.4, 6.8, 0.06, IRON),
    skin([[G.block.a1, G.back], [G.block.a1, G.block.b], [G.block.a0, G.block.b], [G.block.a0, G.back]], 0, G.block.top, bare), ...tar(K, G.block.a0, G.block.b, G.block.a1, G.back, G.block.top, TIMBER, '#6b6964', 0.12), ...railing(K, [G.block.a0 + 0.1, G.block.b + 0.1], [G.block.a1 - 0.1, G.block.b + 0.1], G.block.top + 0.05, 1.0, TIMBER, 0.24), ...railing(K, [G.block.a1 - 0.1, G.block.b + 0.1], [G.block.a1 - 0.1, G.back - 0.1], G.block.top + 0.05, 1.0, TIMBER, 0.24), ...railing(K, [G.block.a0 + 0.1, G.block.b + 0.1], [G.block.a0 + 0.1, G.back - 0.1], G.block.top + 0.05, 1.0, TIMBER, 0.24),
    ...tag(T.right(G.block.a1).F, T.right(G.block.a1).s(-3.2), 0.6, 4, 1.8, '#4f7f8c', '#2c2d30', 9, 0.02, 0.26), slab(G.shed.a0 - 0.1, G.shed.b - 0.1, G.shed.a1 + 0.1, G.block.b, G.shed.top, G.shed.top + 0.1, '#6f7274'), ...backs(),
  ];
};
const backs = (): RoofPart[] => {
  const T = T2, { K } = T, R = T.rearFace(G.back), Q = T.rearFace(G.block.b), E = T.right(G.a1), W = T.left(G.a0, 0.1);
  T.lights(E, [[3.6, 4.7, 5.9, 0.36], [-0.4, 4.7, 5.9, 0.36]], { sill: false }); T.lights(W, [[1.6, 4.7, 5.9, 0.4]], { sill: false }); for (const a of [-123.4, -118.9]) { K.sash(R, a - 0.4, a + 0.4, 7.9, 9.1, { sill: false }); K.sash(Q, a - 0.5, a + 0.5, 4.2, 5.4, { sill: false }); }
  return T.door(R, -121.6, -120.7, G.block.top + 0.05, 9.05, { frame: NIGHT, leaf: '#55585b' });
};
const landing = (): RoofPart[] => {
  const { K, slab } = T2, y = G.floor, b = G.landing, e = G.a1 + 0.02;
  return [
    slab(G.a0 + 0.05, G.wall, e, b, 0, y, '#8b8983'), ...range(3).flatMap((i) => [slab(e, G.face + 0.08, e + 0.3 * (3 - i), b, 0, (y * (i + 1)) / 4, '#8b8983'), slab(e + 0.3 * (3 - i) - 0.06, G.face + 0.08, e + 0.3 * (3 - i) + 0.005, b, (y * (i + 1)) / 4 - 0.05, (y * (i + 1)) / 4 + 0.008, '#b89a35')]), slab(e - 0.06, G.face + 0.08, e + 0.005, b, y - 0.05, y + 0.008, '#b89a35'),
    ...tag(K.front(G.a0, G.a1, b).F, 0.7, 0.12, 6, 0.62, '#c9c8c2', '', 5, 0.015, 0.14), ...K.fence([[G.a0 + 0.12, G.face + 0.1, y], [G.a0 + 0.12, b - 0.06, y], [e - 0.1, b - 0.06, y], [e + 0.92, b - 0.06, 0.05]], 1.0, IRON, { pitch: 0.42 }),
  ];
};

const base = { archetype: 'shop-row' as const, roofShape: { shape: 'flat' as const }, shop: { height: 3.6 }, shops: [] };
const entries: StreetEntry[] = [
  { ...base, osm: SHOPS_162.osm, front: T2.K.ab(-121, G.wall), note: '162 McCaul Street', wall: COAL, roof: '#5b5f61', trim: NIGHT, glass: PANE, bands: plain(SEAM, 'painted-brick'), parts: [...kitchens(), ...T2.K.joinery()] },
  { ...base, osm: SHOPS_164.osm, front: T4.K.ab(-110, H.wall), note: '164 and 166 McCaul Street', wall: STUCCO, roof: TILES.tiles, trim: FASCIA, glass: PANE, bands: plain('#93938f', 'painted-brick'), parts: [...doughnuts(), ...T4.K.joinery()] },
];
export default entries;
