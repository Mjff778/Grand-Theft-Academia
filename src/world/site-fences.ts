/**
 * Construction-site fences (spec 5.17): temporary chain-link panels along the pack's `siteFences`, merged per 200 m
 * tile like the closures and the boundary fence (barriers.ts) and hidden beyond the same range.
 *
 * A panel is 3 m wide at most (10 ft) and 1.8 m tall (6 ft): galvanised posts and top and bottom rails, one dark
 * foot under every joint, and the mesh as one double-sided sheet between the rails. The sheet's wire diamonds are drawn
 * by code into a small repeating alpha map and cut out with hashed alpha: the sheet stays in the opaque pass and writes
 * depth (fog and ambient occlusion work from depth, lighting notes 11.4), the anti-aliasing averages the cut-outs into
 * see-through mesh, and far off the map's mip levels average the wires into a faint grey instead of shimmering.
 */
import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshStandardMaterial,
  RepeatWrapping,
  type Material,
  type Object3D,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BARRIER_RANGE } from './barriers.ts';
import type { PackSiteFence } from './pack-format.ts';
import { tileKey, tileOf, type DistanceCuller, type Tile } from './tiles.ts';
import { painted } from './painted.ts';

/** Panel size (m): the widest a panel gets, and its height from the top of its feet. */
export const SITE_PANEL_WIDTH = 3.0;
export const SITE_PANEL_HEIGHT = 1.8;
/** The feet: 0.7 m long, 0.22 m wide, 0.14 m tall; the panel stands 0.12 m up, in their slots. */
const FOOT = { length: 0.7, width: 0.22, height: 0.14 };
const LIFT = 0.12;
/** From the ground to the top of a panel (m). */
export const SITE_FENCE_HEIGHT = LIFT + SITE_PANEL_HEIGHT;
const TUBE = 0.045;
const GALVANISED = '#a2a5a5';
const FOOT_COLOUR = '#4b4c4d';
/** One tile of the alpha map covers this many metres each way: four 5 cm diamonds. */
const MESH_TILE = 0.2;
/** Without a canvas (tests, no DOM) the sheet is a uniform haze this opaque: the share of the map the wires cover. */
const MESH_COVER = 0.23;

/** A box from (x1, z1) to (x2, z2) along its centre line, `width` across and `height` tall, its bottom at y1 → y2 (sheared to follow the slope). */
function beam(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, width: number, height: number, hex: string): BufferGeometry {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const g = new BoxGeometry(len, height, width).toNonIndexed().rotateY(Math.atan2(-dz, dx)).translate(x1 + dx / 2, y1 + height / 2, z1 + dz / 2);
  const pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const t = ((pos.getX(i) - x1) * dx + (pos.getZ(i) - z1) * dz) / (len * len);
    pos.setY(i, pos.getY(i) + (y2 - y1) * t);
  }
  return painted(g, hex);
}

/** The mesh sheet of one panel: a quad from the bottom rail to the top rail, its UVs in mesh tiles. */
function sheet(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number): BufferGeometry {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const bottom = LIFT + TUBE;
  const top = LIFT + SITE_PANEL_HEIGHT - TUBE;
  const u = len / MESH_TILE;
  const v = (top - bottom) / MESH_TILE;
  const g = new BufferGeometry();
  const p = [x1, y1 + bottom, z1, x2, y2 + bottom, z2, x2, y2 + top, z2, x1, y1 + bottom, z1, x2, y2 + top, z2, x1, y1 + top, z1];
  const uv = [0, 0, u, 0, u, v, 0, 0, u, v, 0, v];
  // The normal faces one side; the material draws both.
  const nx = -(z2 - z1) / len;
  const nz = (x2 - x1) / len;
  g.setAttribute('position', new Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new Float32BufferAttribute([nx, 0, nz, nx, 0, nz, nx, 0, nz, nx, 0, nz, nx, 0, nz, nx, 0, nz], 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return g;
}

/** The chain-link alpha map: white wire diamonds on black, repeating; null without a canvas. */
function meshAlphaMap(): CanvasTexture<HTMLCanvasElement | OffscreenCanvas> | null {
  const size = 128;
  let canvas: OffscreenCanvas | HTMLCanvasElement;
  if (typeof OffscreenCanvas !== 'undefined') canvas = new OffscreenCanvas(size, size);
  else if (typeof document !== 'undefined') {
    canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
  } else return null;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
  if (!ctx) return null;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  // Two families of diagonals 32 px (5 cm) apart; the period divides the tile, so it repeats without a seam.
  for (let k = -size; k <= 2 * size; k += 32) {
    ctx.beginPath();
    ctx.moveTo(k - size, -size);
    ctx.lineTo(k + 2 * size, 2 * size);
    ctx.moveTo(k + size, -size);
    ctx.lineTo(k - 2 * size, 2 * size);
    ctx.stroke();
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

/** The sheet's material: galvanised wire, cut out with hashed alpha, both sides drawn. */
export function createMeshMaterial(): MeshStandardMaterial {
  const alphaMap = meshAlphaMap();
  return new MeshStandardMaterial({
    color: GALVANISED, metalness: 0.5, roughness: 0.5, side: DoubleSide, alphaHash: true,
    ...(alphaMap ? { alphaMap } : { opacity: MESH_COVER }),
  });
}

function merged(parts: BufferGeometry[], material: Material, name: string): Mesh {
  const g = mergeGeometries(parts);
  if (!g) throw new Error(`Could not merge ${name}`);
  g.computeBoundingSphere();
  const mesh = new Mesh(g, material);
  mesh.name = name;
  return mesh;
}

/**
 * The site fences, one group per 200 m tile holding the frames and feet ('site-fence-frames') and the mesh sheets
 * ('site-fence-mesh'); every joint stands on `groundAt`. Tiles beyond BARRIER_RANGE are hidden by `culler`.
 */
export function createSiteFences(fences: readonly PackSiteFence[], groundAt: (x: number, z: number) => number, culler: DistanceCuller): Object3D {
  const group = new Group();
  group.name = 'site-fences';
  const bins = new Map<string, { tile: Tile; frames: BufferGeometry[]; sheets: BufferGeometry[] }>();
  const bin = (x: number, z: number) => {
    const tile = tileOf(x, z);
    const k = tileKey(tile);
    let b = bins.get(k);
    if (!b) bins.set(k, (b = { tile, frames: [], sheets: [] }));
    return b;
  };

  for (const fence of fences) {
    // Joints along the polyline: its corners, and evenly between them no more than a panel apart.
    const joints: { x: number; z: number; y: number }[] = [];
    const at = (x: number, z: number) => ({ x, z, y: groundAt(x, z) });
    for (let i = 0; i + 3 < fence.points.length; i += 2) {
      const x1 = fence.points[i]! / 10, z1 = fence.points[i + 1]! / 10, x2 = fence.points[i + 2]! / 10, z2 = fence.points[i + 3]! / 10;
      const len = Math.hypot(x2 - x1, z2 - z1);
      if (len < 1e-6) continue;
      const panels = Math.max(1, Math.ceil(len / SITE_PANEL_WIDTH - 1e-9));
      for (let k = i === 0 ? 0 : 1; k <= panels; k++) joints.push(at(x1 + ((x2 - x1) * k) / panels, z1 + ((z2 - z1) * k) / panels));
    }
    joints.forEach((p, k) => {
      const b = bin(p.x, p.z);
      // The foot lies along the fence: the mean direction of the panels on either side.
      const prev = joints[k - 1] ?? p;
      const next = joints[k + 1] ?? p;
      const dx = next.x - prev.x;
      const dz = next.z - prev.z;
      const d = Math.hypot(dx, dz) || 1;
      const h = FOOT.length / 2;
      b.frames.push(beam(p.x - (dx / d) * h, p.y, p.z - (dz / d) * h, p.x + (dx / d) * h, p.y, p.z + (dz / d) * h, FOOT.width, FOOT.height, FOOT_COLOUR));
      b.frames.push(painted(new BoxGeometry(TUBE, SITE_PANEL_HEIGHT, TUBE).toNonIndexed().translate(p.x, p.y + LIFT + SITE_PANEL_HEIGHT / 2, p.z), GALVANISED));
      if (k === joints.length - 1) return;
      const q = joints[k + 1]!;
      const mid = bin((p.x + q.x) / 2, (p.z + q.z) / 2);
      mid.frames.push(beam(p.x, p.y + LIFT, p.z, q.x, q.y + LIFT, q.z, TUBE, TUBE, GALVANISED));
      mid.frames.push(beam(p.x, p.y + LIFT + SITE_PANEL_HEIGHT - TUBE, p.z, q.x, q.y + LIFT + SITE_PANEL_HEIGHT - TUBE, q.z, TUBE, TUBE, GALVANISED));
      mid.sheets.push(sheet(p.x, p.y, p.z, q.x, q.y, q.z));
    });
  }

  if (bins.size === 0) return group;
  const frameMaterial = new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.45, metalness: 0.3 });
  const meshMaterial = createMeshMaterial();
  for (const [k, b] of bins) {
    const tile = new Group();
    tile.name = `site-fences ${k}`;
    if (b.frames.length > 0) tile.add(merged(b.frames, frameMaterial, 'site-fence-frames'));
    if (b.sheets.length > 0) tile.add(merged(b.sheets, meshMaterial, 'site-fence-mesh'));
    group.add(tile);
    culler.add(tile, b.tile, BARRIER_RANGE);
  }
  return group;
}
