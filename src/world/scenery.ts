/**
 * The `scenery` service (api.ts; design doc 5.16.13): the one way objects join the game's scene. It switches their
 * shadows on, keeps what the wet ground's mirror image may leave out, and keeps the list of lamps.
 */
import { Box3, Sphere, Vector3, type Camera, type Mesh, type Object3D } from 'three';
import { shadowed } from '../core/lighting-contract.ts';
import type { LampSite, Scenery, SceneryOptions } from './api.ts';
import { MOVER_LAYER } from './layers.ts';

/** What the scenery needs of the scene and of the street lights. */
export interface SceneryHost {
  scene: Pick<Object3D, 'add' | 'remove'>;
  lights: { setSites(sites: readonly LampSite[]): void };
}

export interface SceneryKit extends Scenery {
  /** As `add`, with each child of `object` counted on its own for the mirror image (a group of tiles). */
  addParts(object: Object3D, options?: SceneryOptions): () => void;
  /** Adds `object` with shadows on, and never draws it in the mirror image (the ground outside the play area). */
  addUnmirrored(object: Object3D, options?: SceneryOptions): () => void;
  /**
   * Round the drawing of the mirror image: `beforeMirror` hides what stands farther than `range` metres from the
   * camera and what is never mirrored; `afterMirror` shows it again.
   */
  beforeMirror(camera: Camera, range: number): void;
  afterMirror(): void;
  /** What has been put on MOVER_LAYER, in the order it came: people, animals and vehicles, driving or parked. */
  movers(): readonly Object3D[];
}

interface Unit {
  object: Object3D;
  /** The bounding sphere: in the world for a fixed object; for a moving one, round its own origin. */
  centre: Vector3;
  radius: number;
  moving: boolean;
  cast: boolean;
}

/** Puts every mesh under `object` on MOVER_LAYER (a mesh's layers are its own, not its parent's): the near shadow map draws it, the cached one does not. */
function toMovers(object: Object3D): void {
  object.traverse((o) => { if ((o as Mesh).isMesh) o.layers.set(MOVER_LAYER); });
}

export function createScenery(host: SceneryHost): SceneryKit {
  const units = new Set<Unit>();
  const never = new Set<Object3D>();
  const movers = new Set<Object3D>();
  const lampSets = new Set<readonly LampSite[]>();
  const hidden: Object3D[] = [];
  const box = new Box3(), ball = new Sphere(), at = new Vector3();

  const unitOf = (object: Object3D, moving: boolean, cast: boolean): Unit | null => {
    object.updateWorldMatrix(true, true);
    box.setFromObject(object);
    if (box.isEmpty()) return null;
    box.getBoundingSphere(ball);
    if (!moving) return { object, centre: ball.center.clone(), radius: ball.radius, moving, cast };
    // A moving object's sphere is kept round its origin, wide enough whichever way it turns.
    object.getWorldPosition(at);
    return { object, centre: new Vector3(), radius: ball.radius + ball.center.distanceTo(at), moving, cast };
  };
  const join = (object: Object3D, options: SceneryOptions | undefined, measured: readonly Object3D[]): (() => void) => {
    if (options?.moving || options?.nearShadow) {
      toMovers(object);
      movers.add(object);
    }
    host.scene.add(shadowed(object, options?.cast ?? true));
    const mine: Unit[] = [];
    for (const part of measured) {
      const unit = unitOf(part, options?.moving ?? false, options?.cast ?? true);
      if (!unit) continue;
      units.add(unit);
      mine.push(unit);
    }
    return () => {
      host.scene.remove(object);
      movers.delete(object);
      for (const unit of mine) units.delete(unit);
    };
  };
  const relight = (): void => host.lights.setSites([...lampSets].flat());

  return {
    add: (object, options) => join(object, options, [object]),
    addParts: (object, options) => join(object, options, object.children),
    addUnmirrored(object, options) {
      host.scene.add(shadowed(object, options?.cast ?? true));
      never.add(object);
      return () => {
        host.scene.remove(object);
        never.delete(object);
      };
    },
    addCrowd(object) {
      toMovers(object);
      movers.add(object);
      host.scene.add(shadowed(object, true));
      return () => {
        host.scene.remove(object);
        movers.delete(object);
      };
    },
    addLamps(sites) {
      const set = [...sites];
      lampSets.add(set);
      relight();
      return () => {
        if (lampSets.delete(set)) relight();
      };
    },
    beforeMirror(camera, range) {
      for (const object of never) if (object.visible) hidden.push(object);
      for (const unit of units) {
        if (!unit.object.visible) continue;
        const centre = unit.moving ? unit.object.getWorldPosition(at) : unit.centre;
        if (centre.distanceTo(camera.position) - unit.radius > range) hidden.push(unit.object);
      }
      for (const object of hidden) object.visible = false;
    },
    afterMirror() {
      for (const object of hidden) object.visible = true;
      hidden.length = 0;
    },
    movers: () => [...movers],
  };
}
