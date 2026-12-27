import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { LINK, LINK_EAST, LINK_LENGTH, LINK_WEST, linkAt } from './kit/pratt-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { squareWindow, type Face } from './kit/stonework.ts';

const PANEL = '#dddedb', JOINT = '#bfc1be', EDGE = '#cbccc8', PLANK = '#d3d0c8', GAP = '#a29f97';
const FRAME = '#54827f', DARK_FRAME = '#2b4a4a', GLASS = '#56718a';
const ROOF = '#5a5f63', KERB = '#e2e3e0';

const { clear, sill, head, top, width: W } = LINK, L = LINK_LENGTH, PANES = 11, TRANSOM = head - 0.42;
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const slab = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [linkAt(u0, v0), linkAt(u1, v0), linkAt(u1, v1), linkAt(u0, v1)], y: y0, height: y1 - y0, colour });

const side = (F: Face, pratt: 'left' | 'right'): RoofPart[] => {
  const n = F.length, p = n / PANES, dark = (i: number): boolean => (pratt === 'left' ? i < 1.5 : i > PANES - 1.5);
  const joints: CrystalPoint[] = [F.at3(0, 0.03, clear + 0.14), F.at3(n, 0.03, clear + 0.14), F.at3(n, 0.03, sill - 0.08), F.at3(0, 0.03, sill - 0.08)];
  return [
    bar(F, 0, n, clear + 0.12, sill - 0.06, 0.03, PANEL), bar(F, 0, n, clear - 0.06, clear + 0.12, 0.08, EDGE), bar(F, 0, n, sill - 0.06, sill, 0.09, EDGE), { type: 'scoreLines', faces: [joints], dir: 'ribs', pitch: p / 2, width: 0.014, colour: JOINT, out: 0.012 },
    squareWindow(F, n / 2, sill, n, head - sill, PANES, 1, FRAME, GLASS, { out: 0.04, bar: 0.07 }),
    bar(F, 0, n, head, top - 0.32, 0.05, PANEL), bar(F, 0, n, top - 0.32, top + 0.1, 0.1, KERB),
    ...nearOnly([...Array.from({ length: PANES + 1 }, (_, i) => { const s = Math.min(n - 0.035, Math.max(0.035, i * p)); return bar(F, s - 0.035, s + 0.035, sill, head, 0.12, dark(i) ? DARK_FRAME : FRAME, 0.02); }), bar(F, 0, n, TRANSOM - 0.03, TRANSOM + 0.03, 0.11, FRAME, 0.02), bar(F, 0, n, head - 0.05, head, 0.11, DARK_FRAME, 0.02)]),
  ];
};
const planks = Math.round(L / 0.42);

export default {
  osm: 'w1026901982',
  name: 'Sandford Fleming-Pratt Link',
  style: 'blank', wall: PANEL, roof: ROOF, trim: FRAME, glass: GLASS,
  roofParts: [
    ...side(LINK_WEST, 'right'), ...side(LINK_EAST, 'left'),
    slab(0.02, 0.03, W - 0.02, L - 0.03, clear - 0.05, clear + 0.06, PLANK), ...nearOnly([...Array.from({ length: planks - 1 }, (_, i) => { const v = ((i + 1) * L) / planks; return slab(0.18, v - 0.012, W - 0.18, v + 0.012, clear - 0.058, clear, GAP); }), ...[0.02, W - 0.17].map((u) => slab(u, 0.03, u + 0.15, L - 0.03, clear - 0.08, clear, EDGE))]),
    ...[[0.02, 0.24], [W - 0.24, W - 0.02]].map(([u0, u1]) => slab(u0!, 0.03, u1!, L - 0.03, top - 0.12, top + 0.1, KERB)),
  ],
} satisfies BuildingProfile;
