import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { DARK, on3, pipe, prism, range, run, slab, SPANDREL, STEEL, WHITE } from './rowell-jackman-hall-pieces.ts';
import { ROOFS, TOWER } from './rowell-jackman-hall-plan.ts';

const aerial = (a: number, b: number, y0: number, y1: number, h = 1.5): RoofPart[] => [slab(a - 0.13, b - 0.09, a + 0.13, b + 0.09, y1 - h, y1, WHITE), pipe(on3(a, b + 0.14, y0), on3(a, b + 0.14, y1 - 0.3), 0.045, STEEL, 4)];
const ring8 = (a: number, b: number, r: number): readonly (readonly [number, number])[] => range(8).map((i) => [a + r * Math.cos((i * Math.PI) / 4), b + r * Math.sin((i * Math.PI) / 4)] as const);

export function roofs(): RoofPart[] {
  const y = ROOFS.top, box = (a0: number, b0: number, a1: number, b1: number, h: number, colour = WHITE, from = 0): RoofPart => slab(a0, b0, a1, b1, y + from, y + h, colour);
  const tray = (a: number, b0: number, b1: number): RoofPart => box(a, b0, a + 0.45, b1, 0.18, WHITE, 0.05);
  return [
    box(-1.65, -1.6, 1.45, 0.7, 2.5, '#c4c2bb', 0.35), ...nearOnly([[-0.95, -1], [0.6, -1], [-0.95, 0.15], [0.6, 0.15]].flatMap(([a, b]) => [prism(ring8(a!, b!, 0.46), y + 2.5, y + 2.58, DARK)])), box(-1.5, -1.45, 1.3, 0.55, 0.36, DARK),
    box(-5.3, -2.9, -3.7, -1.4, 1.5), box(-5.2, -1.4, -4.3, 0, 1.2), box(-3.5, -0.4, -2.1, 1.1, 1.3), box(-5.3, 0.7, -4.3, 2, 1.1), box(1.6, -3.9, 3.5, -2.1, 1.6), box(-2.5, -4.1, -0.9, -2, 1.9), box(4.4, 1.2, 5.6, 2.2, 1.2),
    { type: 'crystal', colour: SPANDREL, corners: [on3(1.8, 0.2, y + 0.9), on3(1.8, 1, y + 0.9), on3(1.8, 0.2, y + 1.7), on3(1.8, 1, y + 1.7), on3(5, -1.3, y + 0.6), on3(5.3, 1, y + 0.6), on3(5, -1.3, y + 2.2), on3(5.3, 1, y + 2.2)] },
    ...run([on3(5.2, -4.3, y + 1.6), on3(5.2, -1.6, y + 1.6), on3(4.3, -0.8, y + 1.3)], 0.32, WHITE, 8),
    box(0.8, 3.05, 1.5, 16.4, 0.85, WHITE, 0.25), box(1.5, 14.5, 2.6, 15.7, 0.9, '#8a5a40'), ...nearOnly([...range(5).map((i) => box(0.9, 4.2 + i * 2.8, 1.4, 4.4 + i * 2.8, 0.27, STEEL)), box(-5.6, 4.2, -5.3, 29.4, 0.28, WHITE, 0.1), box(4.7, 4.2, 5, 30.5, 0.28, WHITE, 0.1), box(-5.6, 4.1, 4.9, 4.4, 0.28, WHITE, 0.1)]),
    ...nearOnly([[20, 22.6], [23.3, 25.4], [25.7, 28.5]].flatMap(([p, q]) => [tray(1.6, p!, q!), tray(3.9, p!, q!), ...run([on3(1.8, p! + 0.1, y + 0.2), on3(4.1, p! + 0.1, y + 0.2), on3(1.8, q! - 0.1, y + 0.2)], 0.035, STEEL, 4)])),
    ...[[-6.3, 31.7], [-3.2, 32.1]].flatMap(([a, b]) => range(2).map((i) => box(a! + i * 1.3, b!, a! + 0.8 + i * 1.3, b! + 1.7, 0.25))), box(-0.9, 28.6, 0.4, 29.4, 0.9), box(-1.2, 30, 0.1, 32, 0.6, '#9a7a62'),
    ...aerial(-5.75, 32.9, y, 24.85, 1.35), ...aerial(-1.75, 32.5, y, 26.6, 1.9), ...aerial(-0.35, 32.6, y, 26.5, 1.0), ...aerial(3.8, 32.7, y, 25.9, 1.7), ...aerial(6.1, 32.7, y, 25.7, 1.6),
    ...nearOnly([...run([on3(-1.75, 32.7, 25.2), on3(-0.35, 32.7, 25.2)], 0.04, STEEL, 4), ...run([on3(-1, 32.7, y), on3(-1, 32.7, 26.1)], 0.06, STEEL, 4), slab(-1.3, 32.4, -0.7, 32.8, 22.9, 23.6, DARK), slab(5.5, 32.6, 5.9, 32.9, 23.8, 25.3, SPANDREL)]),
    ...[1.8, -2.3].flatMap((a) => [slab(a - 0.14, TOWER.n - 0.45, a + 0.14, TOWER.n - 0.25, 26.6, 28.6, WHITE), ...nearOnly([pipe(on3(a, TOWER.n - 0.18, 25.3), on3(a, TOWER.n - 0.18, 28), 0.045, STEEL, 4), slab(a - 0.18, TOWER.n - 0.4, a + 0.18, TOWER.n + 0.05, 25.5, 26, SPANDREL)])]),
    slab(-2.4, -14.9, -1.3, -13.8, ROOFS.tower, ROOFS.tower + 0.6, WHITE), slab(-0.7, -14.4, -0.1, -13.8, ROOFS.tower, ROOFS.tower + 0.45, WHITE),
    ...nearOnly([...run([on3(-3.3, -10.2, ROOFS.crown + 0.15), on3(-5.8, -5.4, ROOFS.crown + 0.15)], 0.09, WHITE, 4), pipe(on3(-6.6, -4, 22.4), on3(-6.6, -4, 24.6), 0.08, WHITE, 6), pipe(on3(-6.6, -1.6, 23.6), on3(-6.6, -1.6, 25.6), 0.12, WHITE, 6)]),
    slab(-20.2, -25.2, -19.4, -24.6, ROOFS.block, ROOFS.block + 0.3, WHITE),
  ];
}
