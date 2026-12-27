import { CanvasTexture, ClampToEdgeWrapping, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';
import type { AreaKind, RoadKind, WorldPack } from './pack-format.ts';

/** A square of ground painted into one texture: centre, half side (m), pixels per side. */
export interface GroundFrame { cx: number; cz: number; halfSize: number; size: number }

/** Fine ground over the play area (0.5 m per pixel at 1024 m); coarse ground over the whole backdrop. */
export const FINE_GROUND_SIZE = 4096;
export const COARSE_GROUND_SIZE = 2048;

export const GROUND_COLORS: Record<'base' | AreaKind | RoadKind, string> = {
  base: '#a7a99a',
  wood: '#6f8f4e',
  park: '#8fb56a',
  grass: '#9cc46f',
  pitch: '#7fb05a',
  parking: '#8e8e8b',
  paving: '#cfc8b8',
  water: '#6fa8c8',
  flowerbed: '#6b5440',
  shrubs: '#4f7438',
  sidewalk: '#c7c3ba',
  arterial: '#55575c',
  street: '#5d5f63',
  service: '#6a6b6d',
  path: '#d6cdb9',
  cycleway: '#b5574b',
  steps: '#c4bba8',
};

export const AREA_DRAW_ORDER: readonly AreaKind[] = ['wood', 'park', 'grass', 'pitch', 'parking', 'paving', 'flowerbed', 'shrubs', 'water'];
export const LINE_DRAW_ORDER: readonly RoadKind[] = ['arterial', 'street', 'service', 'path', 'cycleway', 'steps'];

type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** World metres → texel: ((x−cx+h)·size/2h, (z−cz+h)·size/2h); north (−z) at the top. */
export function worldToTexel(x: number, z: number, f: GroundFrame): [px: number, py: number] {
  const s = f.size / (2 * f.halfSize);
  return [(x - f.cx + f.halfSize) * s, (z - f.cz + f.halfSize) * s];
}

/** Add a closed decimetre ring to the current path. */
function traceRing(ctx: Ctx2D, flat: readonly number[], f: GroundFrame): void {
  for (let i = 0; i + 1 < flat.length; i += 2) {
    const [px, py] = worldToTexel(flat[i]! / 10, flat[i + 1]! / 10, f);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function paintAreas(ctx: Ctx2D, pack: WorldPack, kind: AreaKind, f: GroundFrame): void {
  const areas = pack.areas.filter((a) => a.kind === kind && a.bridge === undefined);
  if (areas.length === 0) return;
  ctx.fillStyle = GROUND_COLORS[kind];
  for (const a of areas) {
    ctx.beginPath();
    traceRing(ctx, a.ring, f);
    for (const h of a.holes) traceRing(ctx, h, f);
    ctx.fill('evenodd');
  }
}

/** Arterials and streets are first painted this much wider on each side (m), under the areas, so the asphalt reaches the kerb. */
export const ROAD_APRON = 4;
const APRON_KINDS: readonly RoadKind[] = ['arterial', 'street'];

function strokeLines(ctx: Ctx2D, pack: WorldPack, kinds: readonly RoadKind[], f: GroundFrame, extra: number): void {
  const pxPerMetre = f.size / (2 * f.halfSize);
  for (const kind of kinds) {
    const lines = pack.lines.filter((l) => l.kind === kind && l.bridge === undefined);
    if (lines.length === 0) continue;
    ctx.strokeStyle = GROUND_COLORS[kind];
    for (const l of lines) {
      ctx.lineWidth = (l.width / 10 + 2 * extra) * pxPerMetre;
      ctx.beginPath();
      for (let i = 0; i + 1 < l.points.length; i += 2) {
        const [px, py] = worldToTexel(l.points[i]! / 10, l.points[i + 1]! / 10, f);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }
}

/**
 * Base colour; arterials and streets widened by ROAD_APRON (the gap between
 * an estimated road width and the real kerb is asphalt, not bare ground);
 * areas (AREA_DRAW_ORDER); roads (LINE_DRAW_ORDER, round caps and joins);
 * then sidewalks on top so they trim the generous road widths. Each kind
 * sets its colour once, and only if it has something to draw. Roads and
 * areas on a bridge deck are drawn on the deck, not here.
 */
export function paintGround(ctx: Ctx2D, pack: WorldPack, f: GroundFrame): void {
  ctx.fillStyle = GROUND_COLORS.base;
  ctx.fillRect(0, 0, f.size, f.size);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  strokeLines(ctx, pack, APRON_KINDS, f, ROAD_APRON);
  for (const kind of AREA_DRAW_ORDER) paintAreas(ctx, pack, kind, f);
  strokeLines(ctx, pack, LINE_DRAW_ORDER, f, 0);

  paintAreas(ctx, pack, 'sidewalk', f);
}

/** Paint the ground of one frame once into a canvas texture (OffscreenCanvas when available). */
export function createGroundTexture(pack: WorldPack, f: GroundFrame, maxAnisotropy: number): CanvasTexture<HTMLCanvasElement | OffscreenCanvas> {
  const size = f.size;
  let canvas: OffscreenCanvas | HTMLCanvasElement;
  if (typeof OffscreenCanvas !== 'undefined') {
    canvas = new OffscreenCanvas(size, size);
  } else {
    canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
  }
  const ctx = canvas.getContext('2d') as Ctx2D | null;
  if (!ctx) throw new Error('Could not create a 2D canvas for the ground texture');
  paintGround(ctx, pack, f);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.wrapS = ClampToEdgeWrapping;
  texture.wrapT = ClampToEdgeWrapping;
  return texture;
}
