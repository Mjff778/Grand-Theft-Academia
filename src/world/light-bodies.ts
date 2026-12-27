/**
 * What light bounces off on the campus, for the environment to trace it by at the ultra tier (design doc 5.16.5;
 * src/environment/light-field.ts): the bodies the world is drawn from, as bare triangles with one colour each, and the
 * trees as their crowns. Colours are shares of the light sent back, linear.
 */
import type { BufferGeometry } from 'three';
import type { LampSite, LightMesh } from './api.ts';
import type { FacadeGridTable } from './facade-grid.ts';
import { FACADE_MEAN, FACADE_STYLES } from './facade-texture.ts';
import { GROUND_ATTRIBUTE } from './ground-kinds.ts';
import type { Rgb } from './ground-look-kit.ts';
import { groundLookTables } from './ground-looks.ts';
import { LAMP_LIGHT, LAMP_POWER } from './lamp-pools.ts';
import { GLASS_DIFFUSE, SURFACE_KINDS } from './surface-material.ts';
import type { TreeSource } from './tree-field.ts';
import { TREE_INSTANCE } from './tree-material.ts';

/** What a pane sends on of the sky and the street by mirroring them, taken over all the angles light comes from. */
export const GLASS_MIRRORS = 0.08;
/** How dark a window is that the shader draws on a wall. */
export const DRAWN_GLASS = 0.06;
/** LightMesh.drawn: the bit that tells a pane from a wall with windows. */
export const PANE = 0x80000000;
/** Floats a wall takes in LightMesh.walls. */
export const WALL_FLOATS = 12;
/** The crown's outer leaves are loose: as a body it is a little smaller than its radius. */
const CROWN_BODY = 0.95;
/** The least half height of a crown, metres. */
const LEAST_CROWN = 0.5;
/** A trunk as a body: its sides, how much of its foot's radius it has left at the leaves, how far it goes up into them (metres), and its colour. */
const TRUNK = { sides: 5, taper: 0.7, into: 1.5, colour: [0.1, 0.078, 0.06] } as const;

const GLASS = SURFACE_KINDS.indexOf('glass'), WALL = SURFACE_KINDS.indexOf('wall');

/** A colour in one number, eight bits a channel; as square roots, so that asphalt and bark keep theirs. */
export function packAlbedo(r: number, g: number, b: number): number {
  const byte = (v: number): number => Math.round(Math.sqrt(Math.min(1, Math.max(0, v))) * 255);
  return byte(r) | (byte(g) << 8) | (byte(b) << 16);
}
/** The colour again, as the shader reads it. */
export const unpackAlbedo = (packed: number): Rgb => [((packed & 255) / 255) ** 2, (((packed >> 8) & 255) / 255) ** 2, (((packed >> 16) & 255) / 255) ** 2];

/** The triangles of a geometry, each with the colour `colourAt` gives for its first corner. */
function body(geometry: BufferGeometry, colourAt: (corner: number) => number): LightMesh {
  const at = geometry.getAttribute('position');
  let position = at.array as Float32Array;
  if (!(position instanceof Float32Array) || position.length !== at.count * 3) {
    position = new Float32Array(at.count * 3);
    for (let i = 0; i < at.count; i++) position.set([at.getX(i), at.getY(i), at.getZ(i)], i * 3);
  }
  const index = (geometry.index?.array as Uint16Array | Uint32Array | undefined) ?? Uint32Array.from({ length: at.count }, (_, i) => i);
  const colour = new Uint32Array(index.length / 3);
  for (let t = 0; t < colour.length; t++) colour[t] = colourAt(index[t * 3]!);
  return { position, index, colour };
}

/** A block of buildings (GeometryBuilder's attributes), with its windows; `grids` is the table its facadeGrid numbers name. */
export function buildingBody(geometry: BufferGeometry, grids: Pick<FacadeGridTable, 'windowOf'>): LightMesh {
  const at = geometry.getAttribute('position'), normal = geometry.getAttribute('normal'), uv = geometry.getAttribute('uv');
  const colour = geometry.getAttribute('color'), surface = geometry.getAttribute('surface'), layer = geometry.getAttribute('facadeLayer'), grid = geometry.getAttribute('facadeGrid');
  const out = body(geometry, (i) => {
    const kind = surface.getX(i);
    if (kind === GLASS) return packAlbedo(colour.getX(i) * GLASS_DIFFUSE + GLASS_MIRRORS, colour.getY(i) * GLASS_DIFFUSE + GLASS_MIRRORS, colour.getZ(i) * GLASS_DIFFUSE + GLASS_MIRRORS);
    const w = kind === WALL ? grids.windowOf(grid.getX(i)) : null, share = w ? (w.x1 - w.x0) * (w.y1 - w.y0) : 0, glass = DRAWN_GLASS * share;
    const wall = kind === WALL ? (1 - share) * FACADE_MEAN[FACADE_STYLES[layer.getX(i)]!] : 1;
    return packAlbedo(colour.getX(i) * wall + glass, colour.getY(i) * wall + glass, colour.getZ(i) * wall + glass);
  });
  const { index } = out, drawn = new Uint32Array((index.length / 3) * 2), walls: number[] = [];
  /** The wall of this triangle, as a row of `walls`. */
  const wallOf = (corners: readonly number[], w: NonNullable<ReturnType<FacadeGridTable['windowOf']>>): number[] => {
    const i = corners[0]!, along = [-normal.getZ(i), normal.getX(i)] as const, s = (k: number): number => at.getX(k) * along[0] + at.getZ(k) * along[1];
    /** How the grid's coordinate goes with the place, from the two corners farthest apart: a slope and where it begins. */
    const line = (place: (k: number) => number, coordinate: (k: number) => number): [number, number] => {
      const sorted = [...corners].sort((a, b) => place(a) - place(b)), a = sorted[0]!, b = sorted[2]!, slope = (coordinate(b) - coordinate(a)) / Math.max(place(b) - place(a), 1e-6);
      return [slope, coordinate(a) - place(a) * slope];
    };
    const [across, begins] = line(s, (k) => uv.getX(k)), [up, floor] = line((k) => at.getY(k), (k) => uv.getY(k));
    return [across * along[0], across * along[1], begins, surface.getY(i), up, floor, DRAWN_GLASS, 0, w.x0, w.y0, w.x1, w.y1];
  };
  let last: number[] = [];
  for (let t = 0; t < index.length / 3; t++) {
    const corners = [index[t * 3]!, index[t * 3 + 1]!, index[t * 3 + 2]!], i = corners[0]!, kind = surface.getX(i);
    if (kind === GLASS) {
      drawn[t * 2] = PANE + surface.getZ(i);
      drawn[t * 2 + 1] = surface.getY(i);
      continue;
    }
    const w = kind === WALL ? grids.windowOf(grid.getX(i)) : null;
    if (!w) continue;
    const row = wallOf(corners, w);
    // The next triangle is most often of the same wall.
    if (!row.every((v, k) => Math.abs(v - last[k]!) < 1e-3)) {
      walls.push(...row);
      last = row;
    }
    drawn[t * 2] = walls.length / WALL_FLOATS;
  }
  return { ...out, drawn, walls: new Float32Array(walls) };
}

/** Ground (ground-mesh.ts), in the mean colour of each kind. */
export function groundBody(geometry: BufferGeometry): LightMesh {
  const ground = geometry.getAttribute(GROUND_ATTRIBUTE);
  const low = groundLookTables('low'), high = groundLookTables('high');
  const colours = low.colour.map((c, k) => packAlbedo(...(low.family[k]! >= 0 ? c : high.colour[k]!)));
  return body(geometry, (i) => colours[Math.round(ground.getX(i))]!);
}

/** Anything else: in its corners' colours if it has them, or all in this one. */
export function plainBody(geometry: BufferGeometry, plain: Rgb): LightMesh {
  const colour = geometry.getAttribute('color') as ReturnType<BufferGeometry['getAttribute']> | undefined, all = packAlbedo(...plain);
  return body(geometry, colour ? (i) => packAlbedo(colour.getX(i), colour.getY(i), colour.getZ(i)) : () => all);
}

/** Every tree's crown (LightBodies.crowns). */
export function treeCrowns({ all }: Pick<TreeSource, 'all'>): Float32Array {
  const n = all.length / TREE_INSTANCE, out = new Float32Array(n * 8);
  for (let i = 0; i < n; i++) {
    const [x, y, z, , height, radius, base] = all.subarray(i * TREE_INSTANCE) as unknown as [number, number, number, number, number, number, number];
    const half = Math.max(LEAST_CROWN, (height - base) / 2), o = i * TREE_INSTANCE, turned = all[o + 19]!;
    const mixed = (k: number): number => all[o + 12 + k]! * (1 - turned) + all[o + 16 + k]! * turned;
    out.set([x, y + base + half, z, radius * CROWN_BODY, half, mixed(0), mixed(1), mixed(2)], i * 8);
  }
  return out;
}

/** Every tree's trunk, from under the ground into its leaves: thin, but a mirror shows a crown without one as floating. */
export function treeTrunks({ all }: Pick<TreeSource, 'all'>): LightMesh {
  const { sides, taper, into } = TRUNK, n = all.length / TREE_INSTANCE, position = new Float32Array(n * sides * 6), index = new Uint32Array(n * sides * 6);
  for (let i = 0; i < n; i++) {
    const [x, y, z, , height, , base] = all.subarray(i * TREE_INSTANCE) as unknown as [number, number, number, number, number, number, number], radius = all[i * TREE_INSTANCE + 20]!;
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * Math.PI * 2, o = (i * sides + k) * 6, foot = (i * sides + k) * 2, next = (i * sides + ((k + 1) % sides)) * 2;
      position.set([x + Math.cos(a) * radius, y - 0.3, z + Math.sin(a) * radius, x + Math.cos(a) * radius * taper, y + Math.min(height, base + into), z + Math.sin(a) * radius * taper], o);
      index.set([foot, foot + 1, next, next, foot + 1, next + 1], o);
    }
  }
  return { position, index, colour: new Uint32Array(index.length / 3).fill(packAlbedo(...TRUNK.colour)) };
}

/** Every street lamp (LightBodies.lamps). */
export function lampLights(sites: readonly LampSite[]): Float32Array {
  const out = new Float32Array(sites.length * 8);
  sites.forEach(({ x, y, z, tall }, i) => { const kind = tall ? 'tall' : 'post'; out.set([x, y, z, LAMP_LIGHT[kind], ...LAMP_LIGHT.colour, LAMP_POWER[kind].candela], i * 8); });
  return out;
}
