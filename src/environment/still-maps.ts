/**
 * The near shadow maps of what stands still (design doc 5.16.5): the ultra tier's sharp shadows. One or more maps lie
 * inside the cached 640 m one (environment.ts, SHADOW), each smaller and finer than the next, centred on what the
 * camera looks at. They are cached too: a map is drawn again when what it should show has moved a share of its side,
 * or when the light has turned, and no more than one a frame, so a step of the sun is spread over a few frames.
 * Besides the ordinary scene each shows a layer of its own with fine stand-ins for what the camera sees drawn by
 * distance (trees with all their leaves, whole benches and bikes: src/world/fine-casters.ts), which read from here
 * where each map lies.
 */
import { DirectionalLight, Vector3, type Camera } from 'three';
import { FINE_LAYERS } from '../world/api.ts';
import type { StillMap } from './api.ts';

/** One map's side in texels, the metres it covers, and how far ahead of the camera, along its look, it is centred. */
export interface StillMapSize { size: number; span: number; ahead: number }

/**
 * A map is drawn again when its place has moved `slack` of its side or the light has turned `turn` radians (at 20 m a
 * shadow moves a centimetre by then). The lights stand `distance` metres off: a tower that far away still casts into
 * the map when the sun is low.
 */
export const STILL = { slack: 0.08, turn: 0.0005, distance: 1000 };

class Still implements StillMap {
  readonly light = new DirectionalLight();
  readonly layer: number;
  readonly centre = new Vector3();
  readonly dir = new Vector3();
  span = 0;
  drawn = 0;
  private ahead = 0;
  /** What asked for it to be drawn, and the turn it was last drawn in. */
  private stale = true;
  private at = 0;
  private readonly wanted = new Vector3();

  constructor(layer: number, index: number) {
    const { light } = this, { shadow } = light;
    this.layer = layer;
    light.name = `still-shadow-light ${index}`;
    light.castShadow = true;
    // The soft filter works out its own offsets from the surface (shadow-filter.ts).
    shadow.bias = 0;
    shadow.normalBias = 0.01;
    shadow.camera.near = 1;
    shadow.camera.far = STILL.distance * 2;
    shadow.camera.layers.enable(layer);
    shadow.autoUpdate = false;
  }

  resize({ size, span, ahead }: StillMapSize): void {
    const { shadow } = this.light, { camera } = shadow;
    shadow.mapSize.set(size, size);
    this.span = span;
    this.ahead = ahead;
    camera.left = camera.bottom = -span / 2;
    camera.right = camera.top = span / 2;
    camera.updateProjectionMatrix();
    this.stale = true;
  }

  /** Whether the map no longer serves a camera at `eye` looking along `look` with the light from `dir`; remembers where it should be. */
  due(eye: Vector3, look: Vector3, dir: Vector3, across: readonly [Vector3, Vector3]): boolean {
    this.wanted.copy(eye).addScaledVector(look, this.ahead);
    if (this.stale || this.drawn === 0) return true;
    const moved = across.reduce((sum, axis) => sum + (this.wanted.dot(axis) - this.centre.dot(axis)) ** 2, 0);
    return Math.sqrt(moved) > STILL.slack * this.span || this.dir.angleTo(dir) > STILL.turn;
  }

  /** Lays the map where `due` found it should be, in whole texels across the light, and asks for it to be drawn. */
  draw(dir: Vector3, [right, up]: readonly [Vector3, Vector3], turn: number): void {
    const { light, centre, wanted } = this, texel = this.span / light.shadow.mapSize.x;
    const r = Math.round(wanted.dot(right) / texel) * texel, u = Math.round(wanted.dot(up) / texel) * texel, along = wanted.dot(dir);
    centre.copy(right).multiplyScalar(r).addScaledVector(up, u).addScaledVector(dir, along);
    this.dir.copy(dir);
    // Not in the scene: their world matrices are not updated by the render.
    light.target.position.copy(centre);
    light.target.updateMatrixWorld();
    light.position.copy(centre).addScaledVector(dir, STILL.distance);
    light.updateMatrixWorld();
    light.shadow.needsUpdate = true;
    this.stale = false;
    this.at = turn;
    this.drawn++;
  }

  get lastDrawn(): number { return this.at; }
  outdate(): void { this.stale = true; }

  /** Gives the map's memory back; it is made again when the tier is chosen again. */
  free(): void {
    this.light.shadow.map?.setSize(1, 1);
    this.stale = true;
  }
}

const WORLD_UP = new Vector3(0, 1, 0);

export class StillMaps {
  private readonly made: readonly Still[] = FINE_LAYERS.map((layer, i) => new Still(layer, i));
  private active: readonly Still[] = [];
  private turn = 0;
  private readonly eye = new Vector3();
  private readonly look = new Vector3();
  private readonly across: readonly [Vector3, Vector3] = [new Vector3(), new Vector3()];

  /** The maps in use, the finest first; none at a tier without them. */
  get all(): readonly StillMap[] { return this.active; }
  /** The lights that cast into them, in use or not: never in the scene, they light nothing. */
  readonly lights: readonly DirectionalLight[] = this.made.map((m) => m.light);

  /** The finest first; at most FINE_LAYERS.length of them. */
  setSizes(sizes: readonly StillMapSize[]): void {
    if (sizes.length > this.made.length) throw new Error(`still maps: ${sizes.length} asked for, there are ${this.made.length} layers for them`);
    this.active = this.made.slice(0, sizes.length);
    this.active.forEach((m, i) => { m.resize(sizes[i]!); });
    for (const m of this.made.slice(sizes.length)) m.free();
  }

  /** Something that stood still has changed (a block of buildings has come in): every map is drawn again, in turn. */
  changed(): void { for (const m of this.active) m.outdate(); }

  /** Asks for the maps that are due to be drawn: all of them the first time, then one a frame, the one drawn longest ago. Returns how many. */
  follow(camera: Camera, dir: Vector3): number {
    if (this.active.length === 0) return 0;
    const { eye, look, across } = this;
    camera.updateMatrixWorld();
    eye.setFromMatrixPosition(camera.matrixWorld);
    camera.getWorldDirection(look);
    across[0].crossVectors(WORLD_UP, dir).normalize();
    across[1].crossVectors(dir, across[0]).normalize();
    this.turn++;
    const due = this.active.filter((m) => m.due(eye, look, dir, across));
    const first = due.filter((m) => m.drawn === 0);
    const now = first.length > 0 ? first : due.sort((a, b) => a.lastDrawn - b.lastDrawn).slice(0, 1);
    for (const m of now) m.draw(dir, across, this.turn);
    return now.length;
  }

  dispose(): void { for (const { light } of this.made) light.dispose(); }
}
