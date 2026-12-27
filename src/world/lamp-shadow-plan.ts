/**
 * Which street lamp has which shadow map, and what is to be drawn this frame (design doc 5.16.6, the ultra tier). Every
 * lamp that is a real light has a map of what stands still round it, drawn once and kept for as long as the lamp is on
 * the list, whatever its place there. For the nearest few that map is copied every frame and the people and vehicles
 * drawn on top, so that a pixel looks into one map and finds both. No three.js drawing here: lamp-shadows.ts does it.
 */
import { Vector4, type Vector3 } from 'three';
import type { LampSite } from './api.ts';
import { LAMP_NEAR } from './lamp-shadow-filter.ts';
import { rankShare } from './street-lights.ts';

/** A lamp that is a real light now: the lamp (the same object for as long as it is the same lamp), where its light is, and how near it counts as (LampFinder). */
export interface LitLamp { site: LampSite; at: Vector3; score: number }
/** Whether everything that stands still round a lamp there would be drawn now. */
export type Whole = (at: Vector3, tall: boolean) => boolean;

/** Lamps without a map yet get theirs this many a frame: all sixteen at once would hold the picture up. */
export const FIRST_AT_ONCE = 4;

interface Layer { site: LampSite | null; drawn: boolean; whole: boolean; stale: boolean }

export class LampShadowPlan {
  /**
   * For each lamp of the list, what its pixels need: the layer with what stands still round it (-1: none yet), the layer
   * with the people and vehicles in it too (-1: none), the share that one has, and the maps' near plane in metres.
   */
  readonly slots: readonly Vector4[];
  /** To be drawn this frame: what stands still round a lamp, into a layer; then copies of layers, with who moves on top. */
  readonly still: { lamp: LitLamp; layer: number }[] = [];
  readonly moving: { lamp: LitLamp; from: number; to: number }[] = [];
  private readonly layers: Layer[];
  private readonly movers: number;
  private whole: Whole = () => true;

  /** `lamps`: how many can be on the list; `movers`: for how many of them people and vehicles are drawn. */
  constructor(lamps: number, movers: number) {
    this.layers = Array.from({ length: lamps }, () => ({ site: null, drawn: false, whole: false, stale: false }));
    this.slots = this.layers.map(() => new Vector4(-1, -1, 0, 1));
    this.movers = movers;
  }

  /** Once a frame: the lamps that are on, the nearest first; `range` is where the list ends when it is not full. */
  follow(lamps: readonly LitLamp[], range: number, whole: Whole): void {
    const { layers, slots, still, moving, movers } = this;
    still.length = moving.length = 0;
    this.whole = whole;
    for (const layer of layers) if (layer.site && !lamps.some((l) => l.site === layer.site)) Object.assign(layer, { site: null, drawn: false, whole: false, stale: false });
    const own = lamps.slice(0, layers.length).map(({ site }) => {
      const layer = layers.find((l) => l.site === site) ?? layers.find((l) => l.site === null)!;
      layer.site = site;
      return layer;
    });
    own.forEach((layer, i) => { if (!layer.drawn && still.length < FIRST_AT_ONCE) still.push({ lamp: lamps[i]!, layer: layers.indexOf(layer) }); });
    const old = still.length === 0 ? own.findIndex((l) => l.stale) : -1;
    if (old >= 0) still.push({ lamp: lamps[old]!, layer: layers.indexOf(own[old]!) });

    const cut = lamps.length > movers ? lamps[movers]!.score : range;
    slots.forEach((slot, i) => {
      const layer = own[i], at = layer ? layers.indexOf(layer) : -1;
      const has = layer !== undefined && (layer.drawn || still.some((d) => d.layer === at));
      const share = has && i < movers ? rankShare(lamps[i]!.score, cut) : 0;
      slot.set(has ? at : -1, share > 0 ? layers.length + i : -1, share, layer?.site?.tall === false ? LAMP_NEAR.post : LAMP_NEAR.tall);
      if (share > 0) moving.push({ lamp: lamps[i]!, from: at, to: layers.length + i });
    });
  }

  /** What `follow` asked for has been drawn. Until this is called it goes on asking. */
  done(): void {
    for (const { lamp, layer } of this.still) Object.assign(this.layers[layer]!, { drawn: true, stale: false, whole: this.whole(lamp.at, lamp.site.tall) });
    this.still.length = this.moving.length = 0;
  }

  /** The lamp whose surroundings are on a layer. */
  lampOn(layer: number): LampSite | null { return this.layers[layer]?.site ?? null; }
  /** Something that stands still has come, gone or changed: every map is drawn again, one a frame, and serves until then. */
  changed(): void { for (const layer of this.layers) layer.stale = layer.drawn; }
  /** What is drawn round the camera has been listed anew: only the maps that lacked something are drawn again. */
  relisted(): void { for (const layer of this.layers) layer.stale ||= layer.drawn && !layer.whole; }
  /** The maps themselves are gone. */
  forget(): void { for (const layer of this.layers) layer.drawn = layer.stale = false; this.slots.forEach((s) => { s.set(-1, -1, 0, 1); }); }
}
