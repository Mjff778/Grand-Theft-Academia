/**
 * Street lights, lit (design doc 5.16.6): a glowing lens in every lamp, a soft halo in the haze round it, and real
 * point lights on the nearest few so the wet road under them shines. How far on they are is LOOK.lamps (the day cycle).
 * The lamps' posts are drawn by furniture-mesh.ts, which also says where the lamps are (furnitureLampSites); they come
 * here through the `scenery` service (api.ts), as any other lamps do, which hands the whole list to `setSites`.
 * At the ultra tier the real lights throw shadows (lamp-shadows.ts).
 */
import {
  AdditiveBlending, Color, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, PointLight, Sphere, Vector3, type BufferGeometry,
  type Camera,
} from 'three';
import { MeshBasicNodeMaterial, MeshStandardNodeMaterial } from 'three/webgpu';
import { attribute, cameraPosition, cameraWorldMatrix, Fn, length, positionGeometry, smoothstep, uv, varying, vec3, vec4 } from 'three/tsl';
import { LIGHT_ONLY } from '../core/glow-nodes.ts';
import type { N } from '../core/noise-nodes.ts';
import { emitter, ownLight } from '../core/lighting-contract.ts';
import { LOOK } from '../environment/api.ts';
import type { LampSite } from './api.ts';
import { box, rect, sweep, turned, type Finish } from './furniture-models/shapes.ts';
import { LAMP_LIGHT, LAMP_POWER } from './lamp-pools.ts';
import type { LitLamp } from './lamp-shadow-plan.ts';
import type { LampShadows } from './lamp-shadows.ts';
import { LAMP_POOL_NAME } from './furniture-models/material.ts';
import { LightPool, POOL_DECAY } from './light-pool.ts';
import { instancePosition, NearInstances, ViewWatch, type Instance } from './near-instances.ts';
import { paintLampPools, STREET_WEST } from './surface-nodes.ts';

export type { LampSite } from './api.ts';

/** A lamp that knows which way it faces (radians, as FurnitureItem.yaw): a street light's panel is longer than wide. */
export interface LampHead extends LampSite { yaw?: number }

/** Multiplied up so that the lens blooms. */
const LAMP_COLOR = new Color(...LAMP_LIGHT.colour);
/** A street light's panel is small and very bright, a lantern's glass large and milder. */
const LENS_GLOW = { tall: 26, post: 13 } as const;
/** Metres: no lamp farther off is a real light, however few there are. */
export const REAL_LIGHT_RANGE = 170;

/** The most real lights any quality tier asks for; the pool holds that many, so a tier switch only changes how many are on. */
export const MAX_REAL_LIGHTS = 16;

/** The last share of the way to the first lamp left out over which a lamp fades out (see rankShare). */
const RANK_FADE = 0.15;

/**
 * The share of its light a lamp gets that is `score` away when the first one left out is `cut` away: full up to
 * 85% of that, nothing at it. Two lamps that change places at the end of the list are both dark then; the band is
 * narrow, so that the others, each a light paid for at every pixel, shine in full.
 */
export function rankShare(score: number, cut: number): number {
  const t = Math.min(1, Math.max(0, (cut - score) / (cut * RANK_FADE)));
  return t * t * (3 - 2 * t);
}

/**
 * The share of a real light a lamp `distance` m from the eye (level) keeps where the light under it is also painted
 * on (surface-nodes.ts distantLampLight, between LOOK.lampFade's two distances): the two add up to one lamp's light.
 */
export function unpaintedShare(distance: number, from: number, to: number): number {
  const t = Math.min(1, Math.max(0, (distance - from) / Math.max(to - from, 1e-3)));
  return 1 - t * t * (3 - 2 * t);
}

/** How much farther away a lamp counts as, by whether it stands ahead (1) or behind (-1): without a step anywhere. */
export function behindFactor(ahead: number): number {
  const t = Math.min(1, Math.max(0, (0.15 - ahead) / 0.75));
  return 1 + 2 * t * t * (3 - 2 * t);
}

/** A path lamp counts as this much farther away than a street light: of two as near, the street light is the real one. */
const POST_BEHIND_TALL = 1.2;

/** The lamps in square cells, to find the nearest few without looking at them all. */
const CELL = 40;
export class LampFinder {
  /** The lamps found by `find`, nearest first, as indices; how many; and their scores. One more than asked for, when there is one. */
  readonly found = new Int32Array(MAX_REAL_LIGHTS + 1);
  readonly scores = new Float64Array(MAX_REAL_LIGHTS + 1);
  count = 0;
  private readonly sites: readonly LampSite[];
  private readonly cells = new Map<number, number[]>();

  constructor(sites: readonly LampSite[]) {
    this.sites = sites;
    sites.forEach((s, i) => {
      const key = LampFinder.key(Math.floor(s.x / CELL), Math.floor(s.z / CELL)), list = this.cells.get(key);
      if (list) list.push(i);
      else this.cells.set(key, [i]);
    });
  }

  private static key(i: number, k: number): number {
    return (i + 4096) * 8192 + k + 4096;
  }

  /** The `most` + 1 lamps that count as nearest to `eye` looking along `forward`, within REAL_LIGHT_RANGE. */
  find(eye: Vector3, forward: Vector3, most: number): void {
    const { found, scores, sites } = this, room = Math.min(most + 1, found.length);
    this.count = 0;
    const i0 = Math.floor((eye.x - REAL_LIGHT_RANGE) / CELL), i1 = Math.floor((eye.x + REAL_LIGHT_RANGE) / CELL);
    const k0 = Math.floor((eye.z - REAL_LIGHT_RANGE) / CELL), k1 = Math.floor((eye.z + REAL_LIGHT_RANGE) / CELL);
    for (let i = i0; i <= i1; i++) {
      for (let k = k0; k <= k1; k++) {
        const list = this.cells.get(LampFinder.key(i, k));
        if (!list) continue;
        for (let n = 0; n < list.length; n++) {
          const s = sites[list[n]!]!, dx = s.x - eye.x, dy = s.y - eye.y, dz = s.z - eye.z;
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
          const score = d * behindFactor((dx * forward.x + dy * forward.y + dz * forward.z) / Math.max(d, 1e-3)) * (s.tall ? 1 : POST_BEHIND_TALL);
          if (score >= REAL_LIGHT_RANGE || (this.count === room && score >= scores[room - 1]!)) continue;
          let at = this.count < room ? this.count++ : room - 1;
          for (; at > 0 && scores[at - 1]! > score; at--) {
            scores[at] = scores[at - 1]!;
            found[at] = found[at - 1]!;
          }
          scores[at] = score;
          found[at] = list[n]!;
        }
      }
    }
  }
}

/** Glass and diffusers by day: milky, in the light of the sky like everything else. */
const GLASS: Finish = { colour: '#cfccc2', roughness: 0.28 };
/**
 * The lenses, about the lamp's place: a street light's panel sits flat under the cobra head and shows a little below
 * it, so that it is also seen from afar; a post lamp's is the acorn of its lantern.
 */
export function lensGeometry(tall: boolean): { near: BufferGeometry; far: BufferGeometry } {
  if (tall) {
    return {
      near: sweep([[0, 0.012, 0], [0, -0.012, 0], [0, -0.022, 0]], rect(1, 1, 0.06), GLASS, { side: [1, 0, 0], caps: 'end', scale: [[0.23, 0.46], [0.225, 0.455], [0.19, 0.42]] }),
      far: box([0, -0.004, 0], [0.23, 0.032, 0.46], GLASS, ['+y']),
    };
  }
  const acorn = [[0.1, -0.25], [0.128, -0.2], [0.17, -0.1], [0.186, 0], [0.176, 0.09], [0.145, 0.19]] as const;
  return { near: turned(acorn, 14, GLASS), far: turned([acorn[0], acorn[3], acorn[5]], 6, GLASS) };
}

/** Lenses farther off than this are drawn larger, up to two and a half times, and dimmer for it: smaller than a pixel they would flicker. */
const LENS_STEADY = 110;
const lensSize = (distance: number): number => Math.min(2.5, Math.max(1, distance / LENS_STEADY));
/** Metres: how far the lenses are drawn; by day no farther than lamp posts are, or they would float. */
const LENS_RANGE = { near: 30, day: 300, night: 2500 } as const;

/** Glass by day, light by night. */
function lensMaterial(glow: number): MeshStandardNodeMaterial {
  const material = new MeshStandardNodeMaterial({ color: GLASS.colour, roughness: GLASS.roughness, metalness: 0 });
  material.name = 'lamp-lens';
  material.positionNode = instancePosition('whole');
  const size: N = varying((attribute('tint', 'vec4') as N).w);
  material.emissiveNode = vec3(LAMP_COLOR.r, LAMP_COLOR.g, LAMP_COLOR.b).mul(LOOK.lamps).mul(size.pow(-1.5).mul(glow)) as never;
  return material;
}

/** Metres across; and where, from the eye, halos begin to fade and are gone. */
const HALO = { tall: 7, post: 3.2, from: 170, to: 250 } as const;

/** Halos: a soft disc facing the camera at every lamp, standing for the lamp's light caught in the haze. */
function haloMaterial(): MeshBasicNodeMaterial {
  const material = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false });
  material.name = 'lamp-halo';
  const halo: N = attribute('halo', 'vec4');
  const share: N = smoothstep(HALO.to, HALO.from, length(halo.xyz.sub(cameraPosition)));
  // Turned to whichever camera draws, the mirror image's too; one that has faded out shrinks to nothing and covers no pixel.
  material.positionNode = Fn(() => {
    const g: N = positionGeometry, size: N = halo.w.mul(share.greaterThan(0).select(1, 0));
    const across: N = (cameraWorldMatrix as N).mul(vec4(g.x, g.y, 0, 0)).xyz;
    return halo.xyz.add(across.mul(size));
  })();
  const falloff: N = smoothstep(1.0, 0.0, length(uv().sub(0.5).mul(2)));
  const light: N = falloff.mul(falloff).mul(falloff).mul(0.3).mul(LOOK.lamps).mul(varying(share));
  material.colorNode = vec4(vec3(LAMP_COLOR.r, LAMP_COLOR.g, LAMP_COLOR.b).mul(light), 1);
  // Light only: nothing of the quad goes into the scene pass's normals and motion (core/glow-nodes.ts).
  material.mrtNode = LIGHT_ONLY;
  return material;
}

export interface StreetLights {
  group: Group;
  /** Lists the lenses in view and puts the `realLights` real lights on the lamps nearest the camera. */
  update(camera: Camera, realLights: number): void;
  /** Replaces the lamps: every lens and halo is rebuilt (lamps come and go rarely, never per frame). */
  setSites(sites: readonly LampSite[]): void;
  readonly sites: readonly LampSite[];
}

/** `shadows`: those of the real lights, told every frame which lamps these are. */
export function createStreetLights(initial: readonly LampSite[] = [], shadows: LampShadows | null = null): StreetLights {
  const group = new Group();
  group.name = 'street-lights';
  let sites: readonly LampHead[] = [];
  let finder = new LampFinder(sites);

  const kinds = [true, false].map((tall) => ({ tall, name: tall ? 'lamp-lenses-tall' : 'lamp-lenses', levels: lensGeometry(tall), material: lensMaterial(tall ? LENS_GLOW.tall : LENS_GLOW.post) }));
  const haloShape = new PlaneGeometry(1, 1), haloLook = haloMaterial();
  let lenses: NearInstances[] = [];
  let halos: Mesh<InstancedBufferGeometry> | null = null;
  let watch = new ViewWatch(), range = NaN, painted = true;

  const setSites = (next: readonly LampSite[]): void => {
    // The models and materials are shared between rebuilds; only the instance buffers go.
    for (const list of lenses) {
      group.remove(list.group);
      list.dispose();
    }
    if (halos) {
      group.remove(halos);
      halos.geometry.dispose();
      halos = null;
    }
    sites = [...next];
    finder = new LampFinder(sites);
    watch = new ViewWatch();
    lenses = kinds.flatMap(({ tall, name, levels, material }) => {
      const instances = sites.filter((s) => s.tall === tall).map(({ x, y, z, yaw }): Instance => ({ x, y, z, yaw: yaw ?? 0 }));
      return instances.length > 0 ? [new NearInstances({ name, levels, instances, material, size: lensSize })] : [];
    });
    for (const list of lenses) group.add(emitter(list.group));
    if (sites.length > 0) {
      const geometry = new InstancedBufferGeometry();
      for (const [key, value] of Object.entries(haloShape.attributes)) geometry.setAttribute(key, value);
      geometry.setIndex(haloShape.index);
      geometry.setAttribute('halo', new InstancedBufferAttribute(new Float32Array(sites.flatMap((s) => [s.x, s.y - (s.tall ? 0.3 : 0), s.z, s.tall ? HALO.tall : HALO.post])), 4));
      geometry.instanceCount = sites.length;
      geometry.boundingSphere = new Sphere(new Vector3(), 1e5);
      halos = emitter(new Mesh(geometry, haloLook));
      halos.name = 'lamp-halos';
      halos.frustumCulled = false;
      halos.renderOrder = 10;
      group.add(halos);
    }
    // Painted at the next update: lamps often come in several sets at start-up, and the picture takes a while.
    painted = false;
  };
  setSites(initial);

  const lights: PointLight[] = [];
  for (let i = 0; i < MAX_REAL_LIGHTS; i++) {
    lights.push(new PointLight(LAMP_COLOR, 0, 60, POOL_DECAY));
  }
  const pool = ownLight(new LightPool(lights, shadows));
  pool.name = LAMP_POOL_NAME;
  group.add(pool);

  const forward = new Vector3(), lit: LitLamp[] = [];
  return {
    group,
    setSites,
    get sites() { return sites; },
    update(camera, realLights) {
      if (!painted) {
        paintLampPools(sites);
        painted = true;
      }
      const on = LOOK.lamps.value;
      if (halos) halos.visible = on > 0;
      const wanted = on > 0 ? LENS_RANGE.night : LENS_RANGE.day;
      if (watch.moved(camera) || range !== wanted) {
        range = wanted;
        for (const list of lenses) list.fill(watch.view, LENS_RANGE.near, range);
      }
      // Real lights on the nearest lamps ahead of the camera: the last of them dimmer, and each by as much of its light as
      // is painted on.
      const most = on > 0 ? Math.min(realLights, MAX_REAL_LIGHTS) : 0;
      if (most > 0) {
        camera.getWorldDirection(forward);
        finder.find(camera.position, forward, most);
      } else finder.count = 0;
      const cut = finder.count > most ? finder.scores[most]! : REAL_LIGHT_RANGE, fade = LOOK.lampFade.value;
      lit.length = 0;
      for (let i = 0; i < lights.length; i++) {
        const light = lights[i]!;
        light.visible = i < realLights;
        if (i >= Math.min(most, finder.count)) {
          light.intensity = 0;
          continue;
        }
        const s = sites[finder.found[i]!]!;
        // Inside the head or the lantern, whose own outside it then does not light.
        light.position.set(s.x, s.y + (s.tall ? 0.03 : 0), s.z);
        const kept = unpaintedShare(Math.hypot(s.x - camera.position.x, s.z - camera.position.z), fade.x, fade.y);
        light.intensity = (s.tall ? LAMP_POWER.tall.candela : LAMP_POWER.post.candela) * on * rankShare(finder.scores[i]!, cut) * kept;
        light.distance = s.tall ? LAMP_LIGHT.tall : LAMP_LIGHT.post;
        lit.push({ site: s, at: light.position, score: finder.scores[i]! });
      }
      shadows?.follow(lit, cut);
    },
  };
}
