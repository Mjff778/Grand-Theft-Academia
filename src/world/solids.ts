/**
 * What is solid (design doc 5.22): the ground, the buildings and everything that stands on the ground, as plain shapes.
 * Whoever draws a thing says here what people bump into; the physics module (src/physics/) reads it and is the only
 * one that knows the physics engine. No engine and no renderer here: tests and tools can fill one too.
 */

/**
 * ground, bridge, building: what one stands on. prop: trees, street furniture, barriers, fences, hedges. vehicle and
 * person: still or moving. boundary: the unseen wall round the play area, which stops the player and nothing else.
 */
export const SOLID_KINDS = ['ground', 'bridge', 'building', 'prop', 'vehicle', 'person', 'boundary'] as const;
export type SolidKind = (typeof SOLID_KINDS)[number];

/** A box: its centre and half sizes (m); its own x axis points to (cos yaw, -sin yaw), as a vehicle's nose does. */
export interface BoxSolid { shape: 'box'; x: number; y: number; z: number; hx: number; hy: number; hz: number; yaw: number }
/** An upright cylinder; `y` is its foot. */
export interface PostSolid { shape: 'post'; x: number; y: number; z: number; radius: number; height: number }
/** Triangles, in world coordinates. */
export interface MeshSolid { shape: 'mesh'; positions: Float32Array; index: Uint32Array }
export type Solid = BoxSolid | PostSolid | MeshSolid;

/** A rectangle on the ground, metres. */
export interface Area { x0: number; z0: number; x1: number; z1: number }

/** Solids that are put up and taken away together. */
export interface SolidChunk {
  readonly id: string;
  readonly kind: SolidKind;
  /** Everything in it stands in here. */
  readonly area: Readonly<Area>;
  /** Asked for when someone comes near; asked again when they come back after leaving. */
  load(): readonly Solid[] | Promise<readonly Solid[]>;
}

/** What a moving thing is made of: an upright cylinder standing on its place, or the hull round points in its own frame (as a vehicle's: x ahead, y up). */
export type MoverShape = { shape: 'post'; radius: number; height: number } | { shape: 'hull'; points: Float32Array };

/** A moving thing: `id` is its own for as long as it lives and `shape` the same object for all of the same form. */
export interface Mover {
  id: string;
  kind: 'person' | 'vehicle';
  x: number; y: number; z: number;
  /** As a box's. `pitch` lifts its nose (radians). */
  yaw: number; pitch?: number;
  shape: MoverShape;
}

/** Tells `hear` of every moving thing within `radius` m of (x, z) (a few farther ones do no harm). `hear` keeps nothing of what it is given. */
export type MoverSource = (x: number, z: number, radius: number, hear: (mover: Readonly<Mover>) => void) => void;

/** Where anything a module draws is made solid, as `scenery` is where it joins the scene. Each `add` returns what takes it away again. */
export interface Solids {
  /** Things that stand still. */
  add(kind: SolidKind, solids: readonly Solid[]): () => void;
  /** Something large that is only built when someone comes near. Its `area` may still grow before it is loaded. */
  addChunk(chunk: SolidChunk): () => void;
  /** Things that move: the source is asked every fixed step. */
  addMovers(source: MoverSource): () => void;
}

/** Small things are put up and taken away by squares of this side (m). */
export const SOLID_CELL = 64;

/** The rectangle a solid takes on the ground. */
export function solidArea(s: Solid): Area {
  switch (s.shape) {
    case 'box': {
      const c = Math.abs(Math.cos(s.yaw)), n = Math.abs(Math.sin(s.yaw));
      const ex = c * s.hx + n * s.hz, ez = n * s.hx + c * s.hz;
      return { x0: s.x - ex, z0: s.z - ez, x1: s.x + ex, z1: s.z + ez };
    }
    case 'post':
      return { x0: s.x - s.radius, z0: s.z - s.radius, x1: s.x + s.radius, z1: s.z + s.radius };
    case 'mesh': {
      const area: Area = { x0: Infinity, z0: Infinity, x1: -Infinity, z1: -Infinity };
      for (let i = 0; i < s.positions.length; i += 3) widenArea(area, s.positions[i]!, s.positions[i + 2]!);
      return area;
    }
  }
}

export function widenArea(area: Area, x: number, z: number): void {
  area.x0 = Math.min(area.x0, x);
  area.z0 = Math.min(area.z0, z);
  area.x1 = Math.max(area.x1, x);
  area.z1 = Math.max(area.z1, z);
}

/** Metres from (x, z) to the nearest point of the area; 0 inside it. */
export function distanceToArea(area: Readonly<Area>, x: number, z: number): number {
  return Math.hypot(Math.max(area.x0 - x, 0, x - area.x1), Math.max(area.z0 - z, 0, z - area.z1));
}

/** A square of small things of one kind. What is in it may change: each time it does, it is another chunk with another id. */
class Cell implements SolidChunk {
  readonly id: string;
  readonly kind: SolidKind;
  readonly area: Area;
  readonly items: readonly Solid[];
  constructor(id: string, kind: SolidKind, items: readonly Solid[]) {
    this.id = id;
    this.kind = kind;
    this.items = items;
    this.area = { x0: Infinity, z0: Infinity, x1: -Infinity, z1: -Infinity };
    for (const item of items) {
      const a = solidArea(item);
      widenArea(this.area, a.x0, a.z0);
      widenArea(this.area, a.x1, a.z1);
    }
  }
  load(): readonly Solid[] { return this.items; }
}

export class SolidRegistry implements Solids {
  private readonly held = new Map<string, SolidChunk>();
  /** The chunk that stands for each square now, by kind and place. */
  private readonly cells = new Map<string, Cell>();
  private readonly sources = new Set<MoverSource>();
  private changes = 0;

  /** Every chunk there is, by id. */
  get chunks(): ReadonlyMap<string, SolidChunk> { return this.held; }
  /** Goes up whenever `chunks` changes. */
  get revision(): number { return this.changes; }

  add(kind: SolidKind, solids: readonly Solid[]): () => void {
    const byCell = new Map<string, Solid[]>();
    for (const s of solids) {
      const a = solidArea(s), key = `${kind} ${Math.floor((a.x0 + a.x1) / 2 / SOLID_CELL)},${Math.floor((a.z0 + a.z1) / 2 / SOLID_CELL)}`;
      const list = byCell.get(key);
      if (list) list.push(s);
      else byCell.set(key, [s]);
    }
    for (const [key, items] of byCell) this.replace(key, kind, [...(this.cells.get(key)?.items ?? []), ...items]);
    let there = true;
    return () => {
      if (!there) return;
      there = false;
      for (const [key, items] of byCell) {
        const gone = new Set(items);
        this.replace(key, kind, (this.cells.get(key)?.items ?? []).filter((s) => !gone.has(s)));
      }
    };
  }

  addChunk(chunk: SolidChunk): () => void {
    if (this.held.has(chunk.id)) throw new Error(`There are solids "${chunk.id}" already`);
    this.held.set(chunk.id, chunk);
    this.changes++;
    return () => {
      if (this.held.get(chunk.id) !== chunk) return;
      this.held.delete(chunk.id);
      this.changes++;
    };
  }

  addMovers(source: MoverSource): () => void {
    this.sources.add(source);
    return () => { this.sources.delete(source); };
  }

  /** Every moving thing within `radius` m of (x, z), and perhaps some farther off. */
  movers(x: number, z: number, radius: number, hear: (mover: Readonly<Mover>) => void): void {
    for (const source of this.sources) source(x, z, radius, hear);
  }

  private replace(key: string, kind: SolidKind, items: readonly Solid[]): void {
    const before = this.cells.get(key);
    if (before) this.held.delete(before.id);
    this.changes++;
    if (items.length === 0) {
      this.cells.delete(key);
      return;
    }
    const cell = new Cell(`${key} #${this.changes}`, kind, items);
    this.cells.set(key, cell);
    this.held.set(cell.id, cell);
  }
}
