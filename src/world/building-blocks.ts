/**
 * The buildings in the scene (design doc 5.16.7), block by block: the simplified bodies of them all, built at the start
 * and kept, and the full bodies of the blocks near the camera, built by the workers as it comes near and given up once
 * it is well away. A block shows its simplified body until its full one is there, so there is never a hole.
 *
 * A body is two meshes with the same triangles: one for the camera's picture, and one for the shadow maps and the wet
 * ground's mirror image. Those two cannot show mouldings and glazing bars, so from a short way off they have the
 * simplified body while the picture has the full one. And the picture alone leaves out, building by building, what is not
 * in the view or stands wholly behind other buildings (sight-map.ts), which in a street is most of the city: its shadow
 * may still fall where the camera looks, and the mirror image, taken from under the ground and without it, looks in
 * under the walls of what stands up a slope.
 *
 * The body people bump into (design doc 5.22) is built by the same workers when someone comes near: solidChunks.
 */
import { BufferGeometry, Frustum, Matrix4, Mesh, type Camera, type Layers, type Material, type Object3D, type Vector3 } from 'three';
import type { Upload } from '../core/upload.ts';
import type { LoadedProfile } from './appearance/profiles.ts';
import type { SignRequest } from './appearance/street-details.ts';
import { blocksOf, type BlockProblems, type BuiltBlock } from './block-build.ts';
import { bytesOf, unpackGeometry } from './block-geometry.ts';
import { inView, runsOf, type BlockPiece, type Run } from './block-pieces.ts';
import { blockWeight, type BlockPool } from './block-pool.ts';
import { BlockStream } from './block-stream.ts';
import type { BlockJob, PackFiles } from './block-worker.ts';
import { chunkBlock } from './buildings.ts';
import { FADE_KEY, fadeState, FLIP_KEY } from './detail-fade.ts';
import { DetailSwitch, distanceToBlock, wantsFull, type DetailBlock } from './detail-switch.ts';
import { FINE_LAYERS, REFLECTED_LAYER, SHADOW_LAYER } from './layers.ts';
import { MIRRORED_LAYER } from './mirror.ts';
import type { PackBuilding } from './pack-format.ts';
import type { TileTops } from './sight-map.ts';
import { buildSignMeshes, createSignMaterial } from './sign-texture.ts';
import type { MeshSolid, SolidChunk } from './solids.ts';

/** Full bodies nearer than this (m) are there when the game opens; those farther off may come a moment later. */
const START_RANGE = 100;
/** The bodies people bump into of the blocks nearer than this (m) are there when the game opens, so that whoever stands there can walk at once. */
const START_SOLIDS = 48;
/** This many bytes of new bodies are copied to the graphics card in a frame: about a millisecond's work. More where every block is drawn in full (the ultra tier), which has no frame rate to keep. */
const SEND_BYTES = 6e6;
const SEND_BYTES_WHOLE = 24e6;
/** The view is taken this much wider than it is: the anti-aliasing shifts the picture by parts of a pixel. */
const WIDER = 1.01;
/** The profiles and street entries are checked for mistakes this many buildings at a time, while no block is wanted. */
const CHECK_STEP = 100;

export interface BuildingBlocksHost {
  /** Adds to the scene; returns what takes it out again (SceneryKit.add). */
  add(object: Object3D): () => void;
  /** The building material, and the same with the dither mask, worn while a block changes between its bodies. */
  material: Material;
  fadingMaterial: Material;
  maxAnisotropy: number;
  /** Begins to copy a body to the graphics card; null (or without it) where that happens by itself when it is first drawn. */
  upload?(geometry: BufferGeometry): Upload | null;
  /** The shadow map that is drawn only now and then shows the buildings as they were: it is to be drawn again. */
  castersMoved(): void;
  /** Hears each thing wrong with a profile or a street entry, once. */
  onProblem(kind: keyof BlockProblems, line: string): void;
}

/** Tells what stands wholly behind buildings, as seen from the camera (sight-map.ts); `looks` grows whenever it may answer differently. */
export interface Sight { readonly looks: number; hides(tops: TileTops): boolean }

/** A body of a block: what the camera draws of it, and `casts`, what the shadow maps and the mirror image draw, always all of it. */
interface Body {
  picture: Mesh;
  casts: Mesh;
  pieces: readonly BlockPiece[];
  /** What the picture draws: `runs` are its geometry's groups. */
  runs: Run[];
  spare: Run[];
  /** The pieces that stand wholly behind others, as of the look `looked` (Sight.looks). */
  hidden: boolean[];
  looked: number;
}
interface Block { key: string; area: DetailBlock; far: Body | null; full: Body & { remove(): void } | null; signs: Mesh[] }

/** Every shadow map draws it, and the mirror image, but not the camera. */
function behind(layers: Layers): void {
  layers.set(REFLECTED_LAYER);
  layers.enable(SHADOW_LAYER);
  for (const layer of FINE_LAYERS) layers.enable(layer);
}

const trianglesOf = ({ casts }: Body): number => casts.geometry.index!.count / 3;

function wear({ picture, casts }: Body, material: Material, inPicture: boolean, casting: boolean, share: number, flip: number): void {
  picture.visible = inPicture;
  casts.visible = casting;
  (picture.material as Material[])[0] = casts.material = material;
  for (const { userData } of [picture, casts]) {
    userData[FADE_KEY] = share;
    userData[FLIP_KEY] = flip;
  }
}

export class BuildingBlocks {
  private readonly host: BuildingBlocksHost;
  private readonly blocks: Block[];
  private readonly places: ReadonlyMap<string, number>;
  private readonly weights: ReadonlyMap<string, number>;
  private readonly pool: BlockPool;
  private readonly stream: BlockStream;
  private readonly detail: DetailSwitch;
  /** Each block's mix as its meshes show it; NaN: to be set whatever it is. */
  private readonly shown: Float32Array;
  /** Per block: near enough that its full body, when it is drawn, is the one in the shadow map and the mirror image too. */
  private readonly whole: boolean[];
  /** Per block: wholly behind others, its signs too. */
  private readonly unseen: boolean[];
  private sight: Sight | null = null;
  private readonly view = new Frustum();
  private readonly projection = new Matrix4();
  /** Full bodies built and not yet in the scene. */
  private readonly arrived: BuiltBlock[] = [];
  /** The body on its way to the graphics card: a full one joins the scene once it is there, a simplified one is in it. */
  private sending: { body: Body; upload: Upload | null; block: BuiltBlock | null } | null = null;
  /** The simplified bodies still to be sent, the nearest last: else a turn of the head would send all it shows at once. Null until the first frame. */
  private unsent: Body[] | null = null;
  private readonly signs: { first: number; key: string; requests: SignRequest[] }[] = [];
  private readonly reported = new Set<string>();
  /** Bodies people bump into: each that is being built, for all who wait for it, and those the start builds ahead, until someone takes them. */
  private readonly solidsAsked = new Map<string, { coming: Promise<MeshSolid>; resolve(solid: MeshSolid): void; reject(err: Error): void }>();
  private readonly solidsAhead = new Map<string, Promise<MeshSolid>>();
  private begun: Promise<void> | null = null;
  private readonly buildingCount: number;
  /** Buildings whose profiles and entries have been given out for checking, and those that have been checked. */
  private checking = 0;
  private checked = 0;
  /** A full body has come into view since the cached shadow map was last asked to be drawn again. */
  private stale = false;
  private detailTriangles = 0;
  private signCount = 0;
  private farTriangles = 0;

  constructor(buildings: readonly PackBuilding[], profiles: ReadonlyMap<string, LoadedProfile>, pool: BlockPool, host: BuildingBlocksHost) {
    this.host = host;
    this.pool = pool;
    this.buildingCount = buildings.length;
    const blocks = blocksOf(buildings);
    this.blocks = [...blocks].map(([key, inside]) => {
      // Its square, widened to what stands in it: a building is filed by its centroid and may stick out of the square.
      const area = chunkBlock(key);
      for (const b of inside) {
        // The parts too: a terrace or a wing may reach past the outline, and people look for floors only inside the area.
        for (const ring of [b.footprint, ...b.parts.map((p) => p.ring)]) {
          for (let i = 0; i + 1 < ring.length; i += 2) widen(area, ring[i]! / 10, ring[i + 1]! / 10);
        }
      }
      return { key, area, far: null, full: null, signs: [] };
    });
    this.places = new Map(this.blocks.map((b, i) => [b.key, i]));
    this.weights = new Map([...blocks].map(([key, inside]) => [key, blockWeight(inside, profiles)]));
    const areas = this.blocks.map((b) => b.area);
    this.stream = new BlockStream(areas);
    this.detail = new DetailSwitch(areas, false);
    this.shown = new Float32Array(areas.length).fill(NaN);
    this.whole = areas.map(() => false);
    this.unseen = areas.map(() => false);
    this.pool.onBuilt = (block) => this.receive(block);
    this.pool.onChecked = (problems) => {
      this.checked = this.checking;
      this.report(problems);
    };
    this.pool.onFailed = (job, message) => {
      if (job.body === 'solid') {
        this.solidsAsked.get(job.key)?.reject(new Error(`The solid buildings of block ${job.key} could not be built: ${message}`));
        this.solidsAsked.delete(job.key);
        return;
      }
      console.error(`The buildings of block ${job.key} could not be built in full: ${message}`);
      this.stream.failed(this.places.get(job.key)!);
    };
  }

  /**
   * Sets the workers to it: every simplified body, and the full ones within `range` of the camera. Call it before the
   * rest of the world is built, which keeps the main thread busy while they work.
   */
  begin(baseUrl: string, files: PackFiles, eye: Vector3, range: number): void {
    const near = this.stream.ask(eye.x, eye.z, range, Infinity).map((i) => this.blocks[i]!);
    const full = (from: readonly Block[]): BlockJob[] => from.map(({ key }) => ({ key, body: 'full' }));
    const atOnce = (b: Block): boolean => distanceToBlock(b.area, eye.x, eye.z) <= START_RANGE;
    const solid = this.blocks.filter((b) => distanceToBlock(b.area, eye.x, eye.z) <= START_SOLIDS);
    for (const { key } of solid) this.solidsAhead.set(key, this.comingSolid(key));
    const first: BlockJob[] = [
      ...this.blocks.map(({ key }): BlockJob => ({ key, body: 'far' })), ...full(near.filter(atOnce)), ...solid.map(({ key }): BlockJob => ({ key, body: 'solid' })),
    ];
    this.begun = this.pool.start(baseUrl, files, first, full(near.filter((b) => !atOnce(b))), (key) => this.weights.get(key)!);
  }

  /** From now on aim() leaves out what `sight` says is hidden. */
  hideBy(sight: Sight): void {
    this.sight = sight;
  }

  /** Once the bodies the game opens with are built, puts them in the scene. */
  async open(): Promise<void> {
    await this.begun;
    if (this.signs.length > 0) {
      // In the order of the buildings in the pack: where the atlas is full, the later signs stay blank.
      const requests = this.signs.sort((a, b) => a.first - b.first);
      const material = createSignMaterial(requests.flatMap((s) => s.requests), this.host.maxAnisotropy);
      for (const mesh of buildSignMeshes({ byChunk: () => new Map(requests.map((s) => [s.key, s.requests])) }, material)) {
        this.host.add(mesh);
        this.blocks[this.places.get(mesh.name.slice(mesh.name.indexOf(' ') + 1))!]!.signs.push(mesh);
      }
    }
    while (this.arrived.length > 0) {
      const block = this.arrived.shift()!, body = this.bodyOf(block, `buildings ${block.key}`);
      // All at once: nobody is playing yet.
      this.host.upload?.(body.casts.geometry)?.step(Infinity);
      this.join(block, body);
    }
  }

  /**
   * Every frame: new full bodies join, each block shows the body its distance asks for, and more are asked for or given
   * up. Full bodies farther than `wholeRange` metres have their simplified ones in the shadow map and the mirror image.
   */
  frame(eye: Vector3, range: number, dt: number, wholeRange = Infinity): void {
    // While held, a tool is at work on the meshes: what has been built waits.
    if (this.detail.held) return;
    this.send(eye, range);
    const switched = this.detail.frame(eye.x, eye.z, range, dt);
    if (this.measure(eye, wholeRange) || switched) this.show();
    for (const i of this.stream.spare(eye.x, eye.z, range)) {
      if (this.detail.mix[i] === 0) this.leave(i);
    }
    for (const i of this.stream.ask(eye.x, eye.z, range, this.pool.idle)) this.pool.build({ key: this.blocks[i]!.key, body: 'full' });

    if (this.pending > 0) return;
    if (this.stale && this.detail.mix.every((mix) => mix === 0 || mix === 1)) {
      this.stale = false;
      this.host.castersMoved();
    }
    if (this.checked === this.checking && this.checking < this.buildingCount && this.pool.idle > 0) {
      const from = this.checking;
      this.checking = Math.min(this.buildingCount, from + CHECK_STEP);
      this.pool.check(from, this.checking);
    }
  }

  /**
   * Every frame, after frame(), from where the camera now is: what of the bodies its picture draws. While held too: a tool
   * may hide a mesh, and this only says what of it there is to draw.
   */
  aim(camera: Camera): void {
    camera.updateMatrixWorld();
    const { view, projection, sight } = this, e = projection.copy(camera.projectionMatrix).elements;
    e[0]! /= WIDER;
    e[5]! /= WIDER;
    view.setFromProjectionMatrix(projection.multiply(camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth);
    this.blocks.forEach((b, i) => {
      let unseen = sight !== null;
      for (const body of [b.far, b.full]) {
        if (!body?.picture.visible) continue;
        const { pieces, hidden } = body;
        if (sight && sight.looks !== body.looked) {
          body.looked = sight.looks;
          pieces.forEach((p, k) => { hidden[k] = sight.hides(p.tops); });
        }
        unseen &&= hidden.every(Boolean);
        runsOf(pieces, (p, k) => !hidden[k] && inView(view.planes, p.box), body.runs, body.spare);
      }
      if (unseen === this.unseen[i]) return;
      this.unseen[i] = unseen;
      for (const { layers } of b.signs) {
        if (unseen) behind(layers);
        else layers.set(0);
      }
    });
  }

  /** Copies the next bytes to the graphics card: first the full bodies as they are built, then the simplified ones, from near to far. */
  private send(eye: Vector3, range: number): void {
    this.unsent ??= this.blocks.map((b) => ({ body: b.far!, away: distanceToBlock(b.area, eye.x, eye.z) })).sort((a, b) => b.away - a.away).map(({ body }) => body);
    for (let room = range === Infinity ? SEND_BYTES_WHOLE : SEND_BYTES; room > 0;) {
      this.sending ??= this.nextToSend();
      if (!this.sending) return;
      const { body, upload, block } = this.sending, i = block ? this.places.get(block.key)! : -1;
      // The camera may have left while it was being built.
      if (block && this.stream.beyond(i, eye.x, eye.z, range)) {
        body.casts.geometry.dispose();
        this.stream.gave(i);
        this.sending = null;
        continue;
      }
      const copied = upload?.step(room) ?? 0;
      if (copied >= room) return;
      // Where it is copied when it is drawn, it counts all the same.
      room -= upload ? copied : block ? bytesOf(block.geometry) : 0;
      this.sending = null;
      if (block) this.join(block, body);
    }
  }

  private nextToSend(): BuildingBlocks['sending'] {
    const block = this.arrived.shift() ?? null;
    const body = block ? this.bodyOf(block, `buildings ${block.key}`) : this.unsent!.pop();
    return body ? { body, block, upload: this.host.upload?.(body.casts.geometry) ?? null } : null;
  }

  /** The simplified bodies of all blocks, for whoever draws or traces the whole campus. */
  farBodies(): readonly Mesh[] {
    return this.blocks.flatMap((b) => (b.far ? [b.far.casts] : []));
  }

  /** Each block as people bump into it, built when it is asked for. */
  solidChunks(): SolidChunk[] {
    return this.blocks.map(({ key, area }) => ({ id: `buildings ${key}`, kind: 'building', area, load: async () => [await this.solid(key)] }));
  }

  private solid(key: string): Promise<MeshSolid> {
    const ahead = this.solidsAhead.get(key);
    if (ahead) {
      this.solidsAhead.delete(key);
      return ahead;
    }
    // The physics and the people's floors may ask for the same one at the same time.
    const asked = this.solidsAsked.get(key);
    if (asked) return asked.coming;
    const coming = this.comingSolid(key);
    this.pool.build({ key, body: 'solid' });
    return coming;
  }

  /** Resolves when the workers have built it. */
  private comingSolid(key: string): Promise<MeshSolid> {
    let settle: { resolve(solid: MeshSolid): void; reject(err: Error): void };
    const coming = new Promise<MeshSolid>((resolve, reject) => { settle = { resolve, reject }; });
    this.solidsAsked.set(key, { coming, ...settle! });
    // Nobody may be listening yet to what the start builds ahead.
    coming.catch(() => {});
    return coming;
  }

  /** Holds the switching, and the coming and going of full bodies (see WorldQuery.holdDetail); after it every block is set again. */
  hold(): () => void {
    const release = this.detail.hold();
    return () => {
      release();
      this.shown.fill(NaN);
    };
  }

  /** Full bodies being built, or built and waiting to join. */
  get pending(): number {
    return this.stream.asked;
  }

  counts(): { blocks: number; full: number; far: number; loaded: number; pending: number; hidden: number; fullTriangles: number; farTriangles: number } {
    const loaded = this.blocks.filter((b) => b.full !== null);
    return {
      blocks: this.blocks.length,
      full: this.detail.mix.filter((m) => m > 0).length,
      far: this.detail.mix.filter((m) => m < 1).length,
      loaded: loaded.length,
      pending: this.pending,
      hidden: this.unseen.filter(Boolean).length,
      fullTriangles: loaded.reduce((n, b) => n + trianglesOf(b.full!), 0),
      farTriangles: this.farTriangles,
    };
  }

  /** The street entries' details and signs, and whether the profiles and entries have been checked yet. */
  streetCounts(): { detailTriangles: number; signs: number; checked: boolean } {
    return { detailTriangles: this.detailTriangles, signs: this.signCount, checked: this.checked === this.buildingCount };
  }

  private receive(block: BuiltBlock): void {
    this.report(block.problems);
    if (block.body === 'solid') {
      this.solidsAsked.get(block.key)?.resolve({ shape: 'mesh', positions: block.geometry.channels[0]!.array, index: block.geometry.index as Uint32Array });
      this.solidsAsked.delete(block.key);
      return;
    }
    if (block.body === 'full') {
      this.arrived.push(block);
      return;
    }
    const b = this.blocks[this.places.get(block.key)!]!;
    b.far = this.bodyOf(block, `buildings-far ${block.key}`);
    this.add(b.far);
    this.farTriangles += trianglesOf(b.far);
    // Both bodies have the same signs and street details, and this one is always there: they are taken from it.
    this.detailTriangles += block.detailTriangles;
    this.signCount += block.signs.length;
    if (block.signs.length > 0) this.signs.push({ first: block.firstSign, key: block.key, requests: block.signs });
  }

  private bodyOf(block: BuiltBlock, name: string): Body {
    const geometry = unpackGeometry(block.geometry);
    const { min, max } = geometry.boundingBox!;
    if (!geometry.boundingBox!.isEmpty()) {
      const { area } = this.blocks[this.places.get(block.key)!]!;
      widen(area, min.x, min.z);
      widen(area, max.x, max.z);
    }
    const casts = new Mesh(geometry, this.host.material);
    casts.name = `${name} casts`;
    behind(casts.layers);
    // The same attributes and index, and so the same buffers on the graphics card, with groups of its own. Until aim() it is all drawn.
    const part = new BufferGeometry(), runs: Run[] = [{ start: 0, count: geometry.index!.count, materialIndex: 0 }];
    part.attributes = geometry.attributes;
    part.index = geometry.index;
    part.groups = runs;
    part.boundingSphere = geometry.boundingSphere;
    part.boundingBox = geometry.boundingBox;
    const picture = new Mesh<BufferGeometry, Material[]>(part, [this.host.material]);
    picture.name = name;
    picture.layers.set(MIRRORED_LAYER);
    return { picture, casts, pieces: block.pieces, runs, spare: [], hidden: block.pieces.map(() => false), looked: NaN };
  }

  private add({ picture, casts }: Body): () => void {
    const out = [this.host.add(picture), this.host.add(casts)];
    return () => { for (const take of out) take(); };
  }

  /** A full body joins the scene, hidden until the next frame's switching shows it. */
  private join(block: BuiltBlock, body: Body): void {
    const i = this.places.get(block.key)!;
    body.picture.visible = body.casts.visible = false;
    this.blocks[i]!.full = { ...body, remove: this.add(body) };
    this.stream.came(i);
    this.detail.setReady(i, true);
    this.shown[i] = NaN;
  }

  private leave(i: number): void {
    const b = this.blocks[i]!;
    const { picture, casts, remove } = b.full!;
    remove();
    for (const mesh of [picture, casts]) {
      mesh.geometry.dispose();
      // The renderer keeps what it knows of a mesh under its material, which lives on: the mesh itself must say that it is gone.
      mesh.dispatchEvent({ type: 'dispose' });
    }
    b.full = null;
    this.stream.gave(i);
    this.detail.setReady(i, false);
  }

  /** Which blocks are near enough to be whole in every picture; true when that changed for one that is drawn in full. */
  private measure(eye: Vector3, wholeRange: number): boolean {
    let changed = false;
    this.blocks.forEach((b, i) => {
      const whole = wantsFull(this.whole[i]!, distanceToBlock(b.area, eye.x, eye.z), wholeRange);
      if (whole === this.whole[i]) return;
      this.whole[i] = whole;
      if (this.shown[i] !== 1) return;
      // The shadow map still has the other body.
      this.shown[i] = NaN;
      this.stale = changed = true;
    });
    return changed;
  }

  private show(): void {
    const { material, fadingMaterial } = this.host;
    this.blocks.forEach((b, i) => {
      const mix = this.detail.mix[i]!;
      if (mix === this.shown[i]) return;
      // From the first frame on the map is drawn with what is there; what comes into view later is not in it yet.
      if (mix === 1 && this.shown[i]! < 1) this.stale = true;
      this.shown[i] = mix;
      const s = fadeState(mix);
      const worn = s.fading ? fadingMaterial : material;
      // While the bodies change over, both are drawn everywhere, each its share.
      const standIn = mix === 1 && !this.whole[i];
      if (b.full) wear(b.full, worn, s.full, s.full && !standIn, s.fullShare, 0);
      wear(b.far!, worn, s.far, s.far || standIn, s.farShare, 1);
      for (const sign of b.signs) sign.visible = s.full;
    });
  }

  private report(problems: BlockProblems): void {
    for (const kind of ['profiles', 'streets'] as const) {
      for (const line of problems[kind]) {
        if (this.reported.has(line)) continue;
        this.reported.add(line);
        this.host.onProblem(kind, line);
      }
    }
  }
}

function widen(area: DetailBlock, x: number, z: number): void {
  area.x0 = Math.min(area.x0, x);
  area.z0 = Math.min(area.z0, z);
  area.x1 = Math.max(area.x1, x);
  area.z1 = Math.max(area.z1, z);
}
