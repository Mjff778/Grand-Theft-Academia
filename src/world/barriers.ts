import {
  BoxGeometry,
  CanvasTexture,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  SRGBColorSpace,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { standingMatrix, vehicleModel, wheelLifts, type ParkedVehicle, type VehicleKind } from '../vehicle-models/api.ts';
import { beaconPhase } from './beacons.ts';

import type { BarrierBox, PlacedItem, SignFace } from './closure-layout.ts';
import { painted } from './painted.ts';
import { tileKey, tileOf, type DistanceCuller, type Tile } from './tiles.ts';
import { BARRIER_ROUGHNESS, SIGN_ROUGHNESS } from './surface-material.ts';

export type { BarrierBox, SignFace };

/** Closures and fences farther than this (m) from the camera are not drawn (as street furniture). */
export const BARRIER_RANGE = 250;

const SIGN_WHITE = '#ffffff';

// ---- Sign atlas -------------------------------------------------------------------------------

const ATLAS_W = 1024;
const ATLAS_H = 1024;
type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

interface Cell {
  x: number; y: number; w: number; h: number; lines: string[]; ground: string;
  /** A right arrow under the text. */
  arrow?: boolean;
}

/** Cell of each sign in atlas pixels, sized to the sign's aspect. */
const CELLS: Record<SignFace, Cell> = {
  // Sign Rb-92: black on white.
  'road-closed': { x: 0, y: 0, w: 512, h: 256, lines: ['ROAD CLOSED'], ground: '#ffffff' },
  'sidewalk-closed': { x: 0, y: 256, w: 512, h: 256, lines: ['SIDEWALK', 'CLOSED'], ground: '#ffffff' },
  filming: { x: 512, y: 0, w: 384, h: 512, lines: ['FILMING', 'IN', 'PROGRESS'], ground: '#ffffff' },
  detour: { x: 0, y: 512, w: 512, h: 256, lines: ['DETOUR'], ground: '#f07c2a', arrow: true },
};

/** Black text on white (orange for DETOUR), one cell per sign; null where no canvas exists (tests). */
function createSignAtlas(): CanvasTexture<HTMLCanvasElement | OffscreenCanvas> | null {
  let canvas: OffscreenCanvas | HTMLCanvasElement;
  if (typeof OffscreenCanvas !== 'undefined') canvas = new OffscreenCanvas(ATLAS_W, ATLAS_H);
  else if (typeof document !== 'undefined') {
    canvas = document.createElement('canvas');
    canvas.width = ATLAS_W;
    canvas.height = ATLAS_H;
  } else return null;
  const ctx = canvas.getContext('2d') as Ctx2D | null;
  if (!ctx) return null;
  for (const c of Object.values(CELLS)) {
    ctx.fillStyle = c.ground;
    ctx.fillRect(c.x, c.y, c.w, c.h);
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 10;
    ctx.strokeRect(c.x + 12, c.y + 12, c.w - 24, c.h - 24);
    ctx.fillStyle = '#111111';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // With an arrow the text takes the top half.
    const textH = c.arrow ? c.h / 2 + 10 : c.h;
    const lineH = Math.min((textH - 60) / c.lines.length, 96);
    let size = lineH * 0.85;
    ctx.font = `bold ${size}px sans-serif`;
    const widest = Math.max(...c.lines.map((l) => ctx.measureText(l).width));
    if (widest > c.w - 40) {
      size *= (c.w - 40) / widest;
      ctx.font = `bold ${size}px sans-serif`;
    }
    c.lines.forEach((line, i) => ctx.fillText(line, c.x + c.w / 2, c.y + textH / 2 + (i - (c.lines.length - 1) / 2) * lineH));
    if (c.arrow) {
      const y = c.y + c.h * 0.72;
      const x0 = c.x + c.w * 0.22;
      const x1 = c.x + c.w * 0.78;
      ctx.fillRect(x0, y - 14, x1 - x0 - 50, 28);
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x1 - 60, y - 42);
      ctx.lineTo(x1 - 60, y + 42);
      ctx.closePath();
      ctx.fill();
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// ---- Geometry ---------------------------------------------------------------------------------

/** Map every face's UVs into the sign's atlas cell. */
function printed(g: BufferGeometry, face: SignFace): BufferGeometry {
  const c = CELLS[face];
  const uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (c.x + uv.getX(i) * c.w) / ATLAS_W, 1 - (c.y + (1 - uv.getY(i)) * c.h) / ATLAS_H);
  }
  return g;
}

/** Collects geometry per 200 m tile and per material slot. */
class TileBins {
  readonly bins = new Map<string, { tile: Tile; lit: BufferGeometry[]; signs: BufferGeometry[]; pickets: Matrix4[] }>();

  at(x: number, z: number) {
    const tile = tileOf(x, z);
    const k = tileKey(tile);
    let b = this.bins.get(k);
    if (!b) {
      b = { tile, lit: [], signs: [], pickets: [] };
      this.bins.set(k, b);
    }
    return b;
  }
}

/** Boundary fence: black iron, 1.2 m, rails top and bottom, posts every 2.4 m, pickets every 0.25 m. */
const FENCE_COLOUR = '#22262a';
export const FENCE_HEIGHT = 1.2;
const RAIL = 0.05;
const RAIL_Y = [0.15, FENCE_HEIGHT - RAIL / 2];
const POST_EVERY = 2.4;
const PICKET_EVERY = 0.25;
const PICKET = 0.025;

/** A rail from (x1, y1, z1) to (x2, y2, z2) at its centre line, sheared to follow the slope. */
function rail(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number): BufferGeometry {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const g = new BoxGeometry(len, RAIL, RAIL).toNonIndexed().rotateY(Math.atan2(-dz, dx)).translate(x1 + dx / 2, y1, z1 + dz / 2);
  const pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const t = ((pos.getX(i) - x1) * dx + (pos.getZ(i) - z1) * dz) / (len * len); // 0 at the start, 1 at the end
    pos.setY(i, pos.getY(i) + (y2 - y1) * t);
  }
  return painted(g, FENCE_COLOUR);
}

function addFences(bins: TileBins, fences: readonly number[], groundAt: (x: number, z: number) => number): void {
  let prevX = NaN;
  let prevZ = NaN;
  for (let i = 0; i + 3 < fences.length; i += 4) {
    const x1 = fences[i]! / 10;
    const z1 = fences[i + 1]! / 10;
    const x2 = fences[i + 2]! / 10;
    const z2 = fences[i + 3]! / 10;
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (len < 1e-6) continue;
    const joined = Math.abs(x1 - prevX) < 1e-6 && Math.abs(z1 - prevZ) < 1e-6;
    prevX = x2;
    prevZ = z2;
    const at = (t: number) => {
      const x = x1 + (x2 - x1) * t;
      const z = z1 + (z2 - z1) * t;
      return { x, z, y: groundAt(x, z) };
    };
    // Posts and rails, bay by bay; a joined segment shares its first post with the one before.
    const bays = Math.max(1, Math.ceil(len / POST_EVERY));
    for (let k = 0; k <= bays; k++) {
      const p = at(k / bays);
      if (!(k === 0 && joined)) {
        bins.at(p.x, p.z).lit.push(painted(new BoxGeometry(0.1, FENCE_HEIGHT, 0.1).toNonIndexed().translate(p.x, p.y + FENCE_HEIGHT / 2, p.z), FENCE_COLOUR));
      }
      if (k === bays) break;
      const q = at((k + 1) / bays);
      const bin = bins.at((p.x + q.x) / 2, (p.z + q.z) / 2);
      for (const ry of RAIL_Y) bin.lit.push(rail(p.x, p.y + ry, p.z, q.x, q.y + ry, q.z));
    }
    // Pickets: evenly spaced, as close to 0.25 m as the length allows, both ends included.
    const gaps = Math.max(1, Math.round(len / PICKET_EVERY));
    for (let k = joined ? 1 : 0; k <= gaps; k++) {
      const p = at(k / gaps);
      bins.at(p.x, p.z).pickets.push(new Matrix4().makeTranslation(p.x, p.y + FENCE_HEIGHT / 2, p.z));
    }
  }
}

function mergedMesh(parts: BufferGeometry[], material: Material, name: string): Mesh {
  const g = mergeGeometries(parts);
  if (!g) throw new Error(`Could not merge ${name}`);
  g.computeBoundingSphere();
  const mesh = new Mesh(g, material);
  mesh.name = name;
  return mesh;
}

/** A wheel off the ground by less than this (m) stays on the body. */
const WHEEL_GAP = 0.01;

/** A vehicle (src/vehicle-models) at (x, z), turned by `yaw`, standing on its wheels. */
export function parkVehicle(kind: VehicleKind, x: number, z: number, yaw: number, groundAt: (x: number, z: number) => number): ParkedVehicle {
  const { axles } = vehicleModel(kind);
  const matrix = standingMatrix(axles, x, z, yaw, groundAt);
  const lifts = wheelLifts(axles, matrix, groundAt);
  const vehicle: ParkedVehicle = { kind, matrix, phase: beaconPhase(x, z) };
  if (lifts.some((l) => Math.abs(l) > WHEEL_GAP)) vehicle.wheelLift = lifts;
  return vehicle;
}

/** The closures' vehicles. */
export function parkedVehicles(placed: readonly PlacedItem[], groundAt: (x: number, z: number) => number): ParkedVehicle[] {
  return placed.flatMap((p) => (p.item.model ? [parkVehicle(p.item.model, p.x, p.z, p.yaw, groundAt)] : []));
}

/**
 * Road closures (spec 5.10), as placed by placeClosures, and the boundary fence, merged per 200 m tile;
 * every box stands on `groundAt` at its own centre. The vehicles are left out: they are drawn one by one (parkedVehicles).
 * Tiles beyond BARRIER_RANGE are hidden by `culler`.
 */
export function createBarriers(closures: readonly PlacedItem[], fences: readonly number[], groundAt: (x: number, z: number) => number, culler: DistanceCuller): Object3D {
  const group = new Group();
  group.name = 'barriers';
  const bins = new TileBins();

  for (const p of closures) {
    const { item } = p;
    if (item.model) continue;
    // The closure frame's yaw: the item's own turn is taken back off, boxes carry theirs.
    const yaw = p.yaw - item.turn;
    const ux = Math.cos(yaw);
    const uz = -Math.sin(yaw);
    const vx = -Math.sin(yaw);
    const vz = -Math.cos(yaw);
    const ox = p.x - ux * item.u - vx * item.v;
    const oz = p.z - uz * item.u - vz * item.v;
    const bin = bins.at(p.x, p.z);
    for (const box of item.boxes) {
      const x = ox + ux * box.u + vx * box.v;
      const z = oz + uz * box.u + vz * box.v;
      // Local box: x along u, z along −v; turned by its own turn, then by yaw, about y.
      const g = new BoxGeometry(box.w, box.h, box.d).toNonIndexed().rotateY(yaw + (box.turn ?? 0)).translate(x, groundAt(x, z) + box.y, z);
      if (box.sign) bin.signs.push(printed(g, box.sign));
      else bin.lit.push(painted(g, box.colour));
    }
  }
  addFences(bins, fences, groundAt);

  const lit = new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: BARRIER_ROUGHNESS, metalness: 0 });
  let signMaterial: Material | null = null;
  const picketGeometry = new BoxGeometry(PICKET, FENCE_HEIGHT, PICKET);
  const picketMaterial = new MeshStandardMaterial({ color: FENCE_COLOUR, roughness: BARRIER_ROUGHNESS, metalness: 0 });

  for (const [k, bin] of bins.bins) {
    const tile = new Group();
    tile.name = `barriers ${k}`;
    if (bin.lit.length > 0) tile.add(mergedMesh(bin.lit, lit, 'barrier-boxes'));
    if (bin.signs.length > 0) {
      if (!signMaterial) {
        const atlas = createSignAtlas();
        signMaterial = atlas ? new MeshStandardMaterial({ map: atlas, roughness: SIGN_ROUGHNESS, metalness: 0 }) : new MeshStandardMaterial({ color: SIGN_WHITE, roughness: SIGN_ROUGHNESS, metalness: 0 });
      }
      tile.add(mergedMesh(bin.signs, signMaterial, 'barrier-signs'));
    }
    if (bin.pickets.length > 0) {
      const mesh = new InstancedMesh(picketGeometry, picketMaterial, bin.pickets.length);
      bin.pickets.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.name = 'fence-pickets';
      tile.add(mesh);
    }
    group.add(tile);
    culler.add(tile, bin.tile, BARRIER_RANGE);
  }
  return group;
}
