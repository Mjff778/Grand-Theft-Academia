import { Color, Mesh, MeshStandardMaterial } from 'three';
import { fromFlat, type PackArea, type PackHedge } from './pack-format.ts';
import { densify, pointsFromFlat } from './polyline.ts';
import { ROAD_DROP } from './ground-kinds.ts';
import { addRaisedAreas, TriangleSink, type RaisedStyle } from './raised-areas.ts';
import type { TerrainSurface } from './terrain-surface.ts';
import { VEGETATION_ROUGHNESS } from './surface-material.ts';

const HEDGE = '#4a6f33';
const HEDGE_TOP = '#5a8040';
/** Mulch sides; the top is leaves with patches of one flower colour (picked per bed). */
const FLOWERBED_SIDE = '#5e4a38';
const FLOWERBED_LEAVES = ['#5f8a3a', '#6f9a44'] as const;
export const FLOWER_COLOURS = ['#c56a86', '#d9b145', '#9576b8', '#d27f4f', '#e6e1d2'] as const;
/** Hedge sides and bed sides reach this far below the terrain: past road level, wherever they stand. */
const HEDGE_SINK = 0.1 + ROAD_DROP;
const BED_SINK = 0.25;
const SHRUBS: RaisedStyle = { lift: 1, top: '#4f7a36', side: '#45692f', sink: BED_SINK };

/** Deterministic hash of an index to [0, 1). */
export function hash01(i: number): number {
  let h = Math.imul(i + 0x9e3779b9, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 2 ** 32;
}

/** A hedge as a box along its line, its top following the ground. */
export function addHedge(sink: TriangleSink, hedge: PackHedge, surface: TerrainSurface): void {
  const pts = densify(pointsFromFlat(hedge.points), 2);
  const half = hedge.width / 20;
  const height = hedge.height / 10;
  const side = new Color(HEDGE);
  const top = new Color(HEDGE_TOP);
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 1e-6) continue;
    const nx = (-(b[1] - a[1]) / len) * half;
    const nz = ((b[0] - a[0]) / len) * half;
    const ha = surface.heightAt(a[0], a[1]);
    const hb = surface.heightAt(b[0], b[1]);
    // Corners: l/r side, bottom/top, at a and b.
    const v = (p: readonly number[], s: number, h: number) => [p[0]! + nx * s, h, p[1]! + nz * s];
    const alb = v(a, -1, ha - HEDGE_SINK), blb = v(b, -1, hb - HEDGE_SINK), alt = v(a, -1, ha + height), blt = v(b, -1, hb + height);
    const arb = v(a, 1, ha - HEDGE_SINK), brb = v(b, 1, hb - HEDGE_SINK), art = v(a, 1, ha + height), brt = v(b, 1, hb + height);
    sink.add(alb, blb, blt, side, [-nx, 0, -nz]);
    sink.add(alb, blt, alt, side, [-nx, 0, -nz]);
    sink.add(arb, brb, brt, side, [nx, 0, nz]);
    sink.add(arb, brt, art, side, [nx, 0, nz]);
    sink.add(alt, blt, brt, top, [0, 1, 0]);
    sink.add(alt, brt, art, top, [0, 1, 0]);
    const dx = b[0] - a[0], dz = b[1] - a[1];
    if (i === 1) {
      sink.add(alb, arb, art, side, [-dx, 0, -dz]);
      sink.add(alb, art, alt, side, [-dx, 0, -dz]);
    }
    if (i === pts.length - 1) {
      sink.add(blb, brb, brt, side, [dx, 0, dz]);
      sink.add(blb, brt, blt, side, [dx, 0, dz]);
    }
  }
}

/** Hedges, flowerbeds (0.3 m beds) and shrub areas (1 m clumps) in one mesh. */
export function createGreenery(areas: readonly PackArea[], hedges: readonly PackHedge[], surface: TerrainSurface): Mesh {
  const sink = new TriangleSink();
  for (const h of hedges) addHedge(sink, h, surface);
  areas.forEach((a, i) => {
    const area = { ring: fromFlat(a.ring), holes: a.holes.map(fromFlat) };
    if (a.kind === 'flowerbed') {
      const flower = FLOWER_COLOURS[Math.floor(hash01(i) * FLOWER_COLOURS.length)]!;
      addRaisedAreas(sink, [area], { lift: 0.3, top: FLOWERBED_LEAVES[0], topMix: [FLOWERBED_LEAVES[1], flower], side: FLOWERBED_SIDE, sink: BED_SINK }, surface);
    } else if (a.kind === 'shrubs') {
      addRaisedAreas(sink, [area], SHRUBS, surface);
    }
  });
  const mesh = new Mesh(sink.geometry(), new MeshStandardMaterial({ vertexColors: true, roughness: VEGETATION_ROUGHNESS, metalness: 0 }));
  mesh.name = 'greenery';
  return mesh;
}
