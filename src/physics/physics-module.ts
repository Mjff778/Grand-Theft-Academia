import { debugHooks } from '../core/debug-hooks.ts';
import type { GameModule } from '../core/module.ts';
import type { Physics } from './api.ts';
import { CollisionWorld, type Rapier } from './collision-world.ts';

/**
 * Loads Rapier beside the rest of the game and steps it on the fixed tick (design doc 5.22). The game opens without
 * waiting for it: until it is there the player stands still. If it cannot be loaded the game goes on with the fly camera.
 */
export function physicsModule(): GameModule {
  let world: CollisionWorld | null = null;
  let begin: ((rapier: Rapier) => void) | null = null, rapier: Rapier | null = null;
  let place: () => { x: number; z: number } | null = () => null;
  const loaded = (): CollisionWorld => {
    if (!world) throw new Error('The physics engine has not loaded yet');
    return world;
  };
  return {
    id: 'physics',
    init({ services }) {
      const physics: Physics = {
        get ready() { return world !== null; },
        follow: (of) => { place = of; },
        settled: (x, z) => world?.settled(x, z) ?? false,
        castRay: (...args) => world?.castRay(...args) ?? null,
        castBall: (...args) => world?.castBall(...args) ?? args[2],
        createWalker: (size) => loaded().createWalker(size),
        addBody: (...args) => loaded().addBody(...args),
      };
      services.provide('physics', physics);
      debugHooks.physics = () => ({ ready: world !== null, ...world?.counts() });
      // The solids are the world module's, which starts after this one: both are there by the first step.
      begin = (engine) => { world = new CollisionWorld(engine, services.get('solids')); };
      import('@dimforge/rapier3d-compat').then(async ({ default: engine }) => {
        await engine.init();
        rapier = engine;
      }).catch((err: unknown) => { console.error('The physics engine could not be loaded; nobody can walk', err); });
    },
    update(step) {
      if (!world && rapier) begin!(rapier);
      world?.step(step, place());
    },
  };
}
