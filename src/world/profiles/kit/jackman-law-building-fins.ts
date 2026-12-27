import type { RoofPart } from '../../appearance/profile.ts';
import { CRESCENT, EAST_FINS, FIN, finAt, frame, NORTH_LEN, north, PARAPET, range, SE, SKY, SOFFIT, SW, SWEEP, sweep, TIP, west, WEST_FINS, westFin, HEEL, NW, type Frame } from './jackman-law-building-plan.ts';
import { bay, fin, GLASS, MULLION, PANEL, rhythm, SPANDREL, STEEL, type Storey } from './jackman-law-building-walls.ts';
import { nearOnly } from './near-only.ts';

const UPPER: Storey = { y0: FIN.mid, y1: FIN.top, sill: FIN.l4, head: FIN.head, joint: PARAPET - 3.04 }, LOWER: Storey = { y0: FIN.foot, y1: FIN.mid, sill: FIN.l3, head: FIN.mid - 0.06 };
const SLABS = [FIN.foot, FIN.joint, FIN.mid + 0.2, 12.4, FIN.top + 0.28];

type Row = readonly [number, number, number, number];
const EAST_A = rhythm([60, 153, 240, 325, 412, 500, 586, 673, 760, 846, 933, 1018, 1105, 1193, 1279, 1365, 1452, 1538, 1624, 1712, 1798, 1884, 1970], [
  [97, 145, 97, 145], [162, 193, 162, 205], [250, 278, 288, 320], [335, 375, 335, 380], [455, 493, 450, 493], [508, 550, 548, 578], [595, 627, 622, 664], [682, 726, 682, 713], [796, 838, 768, 798], [855, 885, 855, 895], [942, 970, 978, 1010],
  [1027, 1070, 1027, 1070], [1153, 1185, 1140, 1185], [1201, 1240, 1240, 1270], [1313, 1357, 1313, 1357], [1412, 1444, 1374, 1405], [1488, 1530, 1461, 1490], [1546, 1578, 1546, 1590], [1633, 1667, 1675, 1704], [1720, 1763, 1720, 1763], [1845, 1876, 1835, 1876], [1892, 1930, 1930, 1960],
] satisfies Row[]);
const EAST_B = rhythm([82, 164, 246, 330, 412, 495, 577, 659, 742, 825, 907, 990, 1073, 1155, 1238, 1320, 1403, 1487, 1569, 1651, 1733, 1815, 1913], [
  [112, 155, 112, 155], [212, 238, 172, 200], [281, 322, 255, 283], [340, 375, 340, 382], [420, 448, 458, 487], [503, 543, 503, 543], [625, 651, 612, 651], [668, 710, 705, 733], [780, 817, 780, 817], [871, 900, 833, 860], [940, 982, 916, 943],
  [998, 1025, 998, 1038], [1120, 1147, 1120, 1147], [1155, 1238, 1155, 1238], [1238, 1320, 1238, 1320], [1328, 1355, 1328, 1355], [1440, 1479, 1440, 1479], [1532, 1561, 1495, 1523], [1605, 1643, 1578, 1605], [1660, 1688, 1660, 1700], [1778, 1807, 1768, 1807], [1824, 1866, 1880, 1905],
] satisfies Row[]);
const WEST = rhythm([93, 180, 267, 355, 442, 528, 615, 703, 790, 876, 963, 1051, 1138, 1225, 1312, 1398, 1486, 1572, 1659, 1746, 1833, 1930], [
  [102, 143, 102, 143], [216, 259, 216, 259], [318, 347, 276, 305], [390, 433, 390, 433], [450, 478, 490, 519], [537, 565, 576, 606], [624, 667, 624, 667], [753, 781, 712, 740], [799, 841, 799, 841], [911, 954, 911, 954], [1012, 1041, 972, 1000],
  [1087, 1130, 1060, 1088], [1147, 1175, 1147, 1190], [1233, 1262, 1272, 1303], [1321, 1363, 1321, 1363], [1448, 1476, 1407, 1437], [1494, 1537, 1494, 1537], [1608, 1650, 1608, 1650], [1708, 1737, 1668, 1697], [1797, 1824, 1756, 1784], [1845, 1892, 1845, 1892],
] satisfies Row[]);
const SOUTH = rhythm([403, 558, 710, 864, 1018, 1172, 1325, 1478, 1632, 1786], [
  [487, 543, 487, 543], [617, 695, 573, 650], [725, 803, 725, 780], [880, 955, 880, 955], [1080, 1155, 1034, 1110], [1190, 1262, 1232, 1310], [1388, 1462, 1412, 1462], [1540, 1615, 1495, 1570], [1648, 1700, 1648, 1700],
] satisfies Row[]);

const edges = (F: Frame, s0 = 0, s1 = F.len): RoofPart[] => [F.box(s0, s1, -0.22, 0.07, SOFFIT, FIN.foot, STEEL), F.box(s0, s1, -0.3, 0.04, FIN.top, PARAPET, STEEL)];
const both = (F: Frame, b: { upper: readonly [number, number]; lower: readonly [number, number] }, o: Parameters<typeof bay>[3] = {}): RoofPart[] => [...bay(F, b.lower, LOWER, o), ...bay(F, b.upper, UPPER, o)];

function crescent(): RoofPart[] {
  const bays = [...EAST_A, ...EAST_B];
  return [
    ...bays.flatMap((b, k) => {
      const F = frame(CRESCENT, sweep(finAt(k)), sweep(finAt(k + 1)));
      return [...both(F, b), ...edges(F)];
    }),
    ...range(EAST_FINS).flatMap((k) => { const s = finAt(k) + (k === 0 ? 0.15 : 0); return fin(frame(CRESCENT, sweep(s - 1), sweep(s + 1)), 1, SLABS, FIN.joint, k + 3); }),
  ];
}
function hoskin(): RoofPart[] {
  const F = frame(CRESCENT, SW, SE), p = F.len / 9;
  return [
    ...SOUTH.flatMap((b, k) => both(frame(CRESCENT, F.w(k * p, 0), F.w((k + 1) * p, 0)), b)), ...edges(F),
    ...range(10).flatMap((k) => fin(F, k === 0 ? 0.15 : k === 9 ? F.len - 0.15 : k * p, SLABS, FIN.joint, k + 50)),
  ];
}
const OVER: readonly Row[] = ([[355, 411], [433, 473], [551, 592], [670, 728], [845, 883], [905, 962], [1060, 1120], [1198, 1237], [1296, 1355], [1380, 1416], [1500, 1536], [1612, 1668], [1787, 1824]] as const).map(([a, b]) => [a, b, a, b]);
function court(): RoofPart[] {
  const out: RoofPart[] = [], last = westFin(WEST_FINS - 1);
  WEST.forEach((b, i) => {
    const k = WEST_FINS - 1 - i, F = frame(CRESCENT, west(westFin(k)), west(westFin(k - 1)));
    out.push(...both(F, b), ...edges(F));
  });
  const W = frame(CRESCENT, west(last), west(0));
  out.push(...range(WEST_FINS).flatMap((k) => fin(W, W.len - (k === 0 ? 0.15 : westFin(k)), SLABS, FIN.joint, k + 71)));
  const N = frame(CRESCENT, west(SKY.d1), west(last)), s = (px: number): number => SKY.d1 - (last + (1835 - px) / 73.56);
  const y: Storey = { y0: SKY.y - 0.5, y1: FIN.top, sill: SKY.y + 0.12, head: FIN.head, joint: PARAPET - 3.04 };
  const cuts = OVER.map(([a, b]) => [s(a), s(b)] as const);
  cuts.forEach(([a, b], i) => {
    const from = i === 0 ? 0 : (cuts[i - 1]![1] + a) / 2, to = i === cuts.length - 1 ? N.len - 0.12 : (b + cuts[i + 1]![0]) / 2;
    const G = frame(CRESCENT, N.w(from, 0), N.w(to, 0));
    out.push(...bay(G, [(a - from) / G.len, (b - from) / G.len], y, { s0: 0, s1: G.len, blade: false }));
  });
  out.push(N.box(0, N.len, -0.3, 0.04, FIN.top, PARAPET, STEEL));
  const ring = [NW, HEEL[1]!, west(SKY.d1)];
  for (let i = 0; i < 2; i++) { const G = frame(CRESCENT, ring[i]!, ring[i + 1]!); out.push(G.box(0, G.len, -0.21, 0, 10.6, FIN.top, PANEL), G.box(0, G.len, -0.3, 0.04, FIN.top, PARAPET, STEEL)); }
  return out;
}

function glassWall(): RoofPart[] {
  const F = frame(CRESCENT, TIP, NW), panel = 1.05, len = NORTH_LEN - panel, n = 22, w = len / n, out: RoofPart[] = [], near: RoofPart[] = [];
  const at = (s: number) => { const p = F.p(s, -0.16, 0); return [p[0], p[2]] as const; };
  for (const [a, b] of [[FIN.foot, FIN.l3], [FIN.mid - 0.3, FIN.l4], [FIN.head, FIN.top]] as const) out.push(F.box(0.05, len, -0.21, -0.06, a, b, SPANDREL));
  for (const [a, b] of [[FIN.l3, FIN.mid - 0.3], [FIN.l4, FIN.head]] as const) out.push({ type: 'stripWindows', colour: MULLION, glass: GLASS, bar: 0.05, deep: 0.12, out: 0.09, windows: range(n / 2).map((i) => ({ left: at(0.05 + i * 2 * w), right: at(Math.min(len, 0.05 + (i * 2 + 2) * w)), y: a, height: b - a, lights: [1, 1] })) });
  for (const i of range(n + 1)) near.push(F.box(i * w - 0.02 + 0.03, i * w + 0.05, -0.08, -0.03, FIN.foot, FIN.top, MULLION));
  out.push(F.box(len, F.len, -0.21, 0, FIN.foot, FIN.top, PANEL), ...edges(F));
  const E = frame(CRESCENT, sweep(finAt(EAST_FINS - 1) + 0.15), sweep(SWEEP)), e = (s: number) => { const p = E.p(s, -0.16, 0); return [p[0], p[2]] as const; };
  for (const [a, b] of [[FIN.foot, FIN.l3], [FIN.mid - 0.3, FIN.l4], [FIN.head, FIN.top]] as const) out.push(E.box(0, E.len, -0.21, -0.06, a, b, SPANDREL));
  out.push({ type: 'stripWindows', colour: MULLION, glass: GLASS, bar: 0.05, deep: 0.12, out: 0.09, windows: ([[FIN.l3, FIN.mid - 0.3], [FIN.l4, FIN.head]] as const).map(([a, b]) => ({ left: e(0), right: e(E.len - 0.03), y: a, height: b - a })) }, ...edges(E));
  const core = [sweep(SWEEP - 1.6, -0.19), sweep(SWEEP - 0.1, -0.1), north(1.6, -0.19)];
  out.push({ type: 'crystal', colour: SPANDREL, corners: [SOFFIT, PARAPET - 0.1].flatMap((y) => core.map((p) => [p[0] - CRESCENT[0], y, p[1] - CRESCENT[1]] as const)) });
  out.push(F.box(-0.04, 0.06, -0.1, 0.02, SOFFIT, PARAPET, MULLION));
  return [...out, ...nearOnly(near)];
}

export const box = (): RoofPart[] => [...crescent(), ...hoskin(), ...court(), ...glassWall()];
