/** Quality tiers (design doc 5.16.8). Pure: no three, no DOM. */
export type QualityTier = 'low' | 'mid' | 'high' | 'ultra';

export const QUALITY_TIERS: readonly QualityTier[] = ['low', 'mid', 'high', 'ultra'];

/** What a frame is allowed to cost (design doc 5.16.8). */
export interface QualitySettings {
  /** Cap on the canvas pixel ratio; the resolution governor (src/render/governor.ts) draws at this or less. */
  maxPixelRatio: number;
  /** Street lamps nearest the camera that are real point lights; the rest are painted on. */
  pointLights: number;
  /** Real beacon lights on the cruisers nearest the camera, two per car (red and blue); farther off they are painted on. */
  beaconLights: number;
  /** Where the painted lamp light fades in, metres from the eye: it takes over where the real lights stop. */
  lampFade: readonly [number, number];
  /** Ambient occlusion samples per pixel; 0 switches it off. */
  aoSamples: number;
  /** How far from the camera things are drawn into the wet ground's mirror image, metres. */
  mirrorRange: number;
  /** Steps of the march through the haze. */
  airSteps: number;
  /** Side of the key light's shadow map, texels. */
  shadowMapSize: number;
  /**
   * The near shadow map of people and vehicles (src/environment/key-shadow-node.ts): `size` its side in texels, `span`
   * the metres it covers, its centre `ahead` metres in front of the camera.
   */
  nearShadow: { size: number; span: number; ahead: number };
  /** The wet ground mirrors the trees and the street furniture as the camera sees them, not their coarse stand-ins. */
  fineMirror: boolean;
  /**
   * Finer shadow maps of what stands still, inside the wide one (src/environment/still-maps.ts), the finest first: as
   * nearShadow, `ahead` along the camera's look. With any, every shadow is as soft as the sun is wide. None: the wide
   * map alone, its edges all alike.
   */
  stillShadows: readonly { size: number; span: number; ahead: number }[];
  /** The light between the buildings is traced: what the sky gives a place, and what the walls and the ground round it send on (src/environment/light-field.ts). */
  bounce: boolean;
  /** Side of the shadow map of each street lamp that is a real light (src/world/lamp-shadows.ts), texels; 0: they throw no shadows. */
  lampShadows: number;
  /**
   * The live sky (src/environment/live-sky.ts): the width of its panorama in texels, a quarter as high, and the frames
   * one is spread over.
   */
  sky: { width: number; frames: number };
  /** Buildings within this many metres of the camera are drawn in full, farther ones as their simplified bodies (design doc 5.16.7). */
  detailRange: number;
  /**
   * Of the buildings drawn in full, those farther than this many metres cast their shadows and are mirrored in the wet
   * ground as their simplified bodies (src/world/building-blocks.ts); the camera sees them in full all the same.
   */
  wholeRange: number;
  /** Vehicles nearer than this many metres are drawn with their full body. */
  vehicleRange: number;
  /** Cars driving round the viewer at a time (src/traffic/); half of them late at night. */
  cars: number;
  /** The most people round the viewer at a time (src/npc/), those who stay where they are among them: by day, and after dark. */
  people: { day: number; night: number };
  /** Stretches the distances at which trees lose leaves (src/world/tree-field.ts): 1 draws them in full to 9 m from the eye. */
  treeDetail: number;
  /**
   * Street furniture (src/world/furniture-mesh.ts), metres from the camera: `near` its full bodies; `furniture` everything
   * but the lamp posts, and `lamps` the posts.
   */
  furniture: { near: number; furniture: number; lamps: number };
  /** Whether the resolution governor may draw fewer pixels to hold the frame rate; off, the canvas stays at the cap. */
  governor: boolean;
  /** The wet ground's mirror image is drawn at this share of the canvas's width and height. */
  mirrorScale: number;
  /** Ambient occlusion is computed at this share of the canvas's width and height. */
  aoScale: number;
}

/**
 * Measured on a fanless MacBook Air M2 in a window of about 1000 x 880 CSS pixels, camera moving and clock running
 * (2026-12-10): about 10 ms a frame at low, 14 at mid, 19 at high.
 * Ultra trades nothing for frame rate: the screen's own pixel ratio, no governor, full-resolution mirror and occlusion,
 * every building in full and an unclipped mirror at any distance (Infinity means unlimited).
 */
export const QUALITY_SETTINGS: Readonly<Record<QualityTier, QualitySettings>> = {
  low: { maxPixelRatio: 1, pointLights: 4, beaconLights: 2, lampFade: [22, 70], aoSamples: 0, mirrorRange: 200, airSteps: 12, shadowMapSize: 2048, detailRange: 200, wholeRange: 40, vehicleRange: 20, cars: 8, people: { day: 50, night: 30 }, treeDetail: 0.65, furniture: { near: 18, furniture: 80, lamps: 240 }, governor: true, mirrorScale: 0.5, aoScale: 0.5, nearShadow: { size: 1024, span: 48, ahead: 12 }, fineMirror: false, stillShadows: [], bounce: false, lampShadows: 0, sky: { width: 3072, frames: 180 } },
  mid: { maxPixelRatio: 1.25, pointLights: 6, beaconLights: 4, lampFade: [30, 90], aoSamples: 8, mirrorRange: 300, airSteps: 16, shadowMapSize: 4096, detailRange: 300, wholeRange: 40, vehicleRange: 30, cars: 14, people: { day: 90, night: 40 }, treeDetail: 0.85, furniture: { near: 25, furniture: 110, lamps: 320 }, governor: true, mirrorScale: 0.5, aoScale: 0.5, nearShadow: { size: 2048, span: 80, ahead: 20 }, fineMirror: false, stillShadows: [], bounce: false, lampShadows: 0, sky: { width: 3072, frames: 180 } },
  high: { maxPixelRatio: 1.5, pointLights: 10, beaconLights: 6, lampFade: [40, 110], aoSamples: 16, mirrorRange: 400, airSteps: 20, shadowMapSize: 4096, detailRange: 400, wholeRange: 60, vehicleRange: 45, cars: 20, people: { day: 110, night: 50 }, treeDetail: 1.25, furniture: { near: 32, furniture: 150, lamps: 420 }, governor: true, mirrorScale: 0.5, aoScale: 0.5, nearShadow: { size: 2048, span: 96, ahead: 24 }, fineMirror: false, stillShadows: [], bounce: false, lampShadows: 0, sky: { width: 4096, frames: 180 } },
  ultra: {
    maxPixelRatio: Infinity, governor: false, pointLights: 16, beaconLights: 8, lampFade: [60, 150],
    aoSamples: 32, aoScale: 1, mirrorRange: Infinity, mirrorScale: 1, airSteps: 32, shadowMapSize: 8192, detailRange: Infinity, wholeRange: Infinity, vehicleRange: 80, cars: 28, people: { day: 140, night: 60 }, treeDetail: 2,
    furniture: { near: 45, furniture: 220, lamps: 600 }, nearShadow: { size: 4096, span: 160, ahead: 40 }, fineMirror: true, stillShadows: [{ size: 4096, span: 48, ahead: 12 }, { size: 4096, span: 160, ahead: 45 }], bounce: true, lampShadows: 2048, sky: { width: 8192, frames: 180 },
  },
};

export const DEFAULT_QUALITY: QualityTier = 'mid';
export const QUALITY_STORAGE_KEY = 'otc.quality';

function asTier(value: string | null): QualityTier | null {
  return QUALITY_TIERS.find((t) => t === value) ?? null;
}

/** ?quality= first, then the stored value, then DEFAULT_QUALITY; unknown values count as absent. */
export function pickQuality(search: string, stored: string | null): QualityTier {
  return asTier(new URLSearchParams(search).get('quality')) ?? asTier(stored) ?? DEFAULT_QUALITY;
}

export interface StorageLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

type QualityListener = (tier: QualityTier, settings: QualitySettings) => void;

export class QualityStore {
  private current: QualityTier;
  private readonly listeners = new Set<QualityListener>();
  private readonly storage: StorageLike | null;

  /** Reads the tier with pickQuality; a storage that throws counts as empty. */
  constructor(search: string, storage: StorageLike | null) {
    this.storage = storage;
    let stored: string | null = null;
    try {
      stored = storage?.getItem(QUALITY_STORAGE_KEY) ?? null;
    } catch {
      stored = null;
    }
    this.current = pickQuality(search, stored);
  }

  get tier(): QualityTier {
    return this.current;
  }

  get settings(): QualitySettings {
    return QUALITY_SETTINGS[this.current];
  }

  /** Changes the tier, stores it (a throwing storage is ignored), calls the listeners. */
  set(tier: QualityTier): void {
    this.current = tier;
    try {
      this.storage?.setItem(QUALITY_STORAGE_KEY, tier);
    } catch {
      // Private mode or a disabled storage: the choice then lasts until the page is closed.
    }
    for (const fn of [...this.listeners]) fn(this.current, this.settings);
  }

  /** Calls fn now and on every change; returns the unsubscribe function. */
  subscribe(fn: QualityListener): () => void {
    this.listeners.add(fn);
    fn(this.current, this.settings);
    return () => { this.listeners.delete(fn); };
  }
}

export interface QualityQuery {
  readonly tier: QualityTier;
  readonly settings: QualitySettings;
  set(tier: QualityTier): void;
  subscribe: QualityStore['subscribe'];
}

declare module './services.ts' {
  interface Services {
    quality: QualityQuery;
  }
}
