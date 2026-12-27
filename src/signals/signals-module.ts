/**
 * The traffic lights in the game (design doc 5.23): reads signals.json, runs the lights, draws them and tells the cars and
 * the people who may go (the `signals` service). Before the npc and traffic modules, whose frames then all see the lights
 * of this one. The lights run on the time those two run on: not the game's clock, which is thirty times as fast and can be
 * stopped.
 */
import { Vector4 } from 'three';
import { debugHooks } from '../core/debug-hooks.ts';
import { MAX_FRAME_DT } from '../core/loop.ts';
import type { GameModule } from '../core/module.ts';
import { DEFAULT_QUALITY, QUALITY_SETTINGS } from '../core/quality.ts';
import { FINE_LAYERS, fetchJson, type PostSolid } from '../world/api.ts';
import type {} from './api.ts';
import { SIGNAL_PACK_VERSION, type SignalPack } from './signal-format.ts';
import { carsState, peopleState } from './signal-lens.ts';
import { SIGNAL_DIMS } from './signal-models.ts';
import { createSignalView, type SignalPost, type SignalView } from './signal-view.ts';
import { Signals } from './signals.ts';
import { carsAt, peopleAt } from './timing.ts';

const REBUILD = 'Rebuild it with "npm run world:nav".';

/** Fetch `${baseUrl}signals.json` and check that this game can read it and that it goes with the nav.json it has. */
export async function loadSignalPack(baseUrl: string, nav: { edges: number; lanes: number }, fetchFn: (url: string) => Promise<Response> = fetch): Promise<SignalPack> {
  const pack = await fetchJson(`${baseUrl}signals.json`, fetchFn, REBUILD) as SignalPack | null;
  if (pack === null || typeof pack !== 'object' || pack.version !== SIGNAL_PACK_VERSION) {
    const version = pack !== null && typeof pack === 'object' ? String(pack.version) : 'unknown';
    throw new Error(`Traffic light data is version ${version}, but this game needs version ${SIGNAL_PACK_VERSION}. ${REBUILD}`);
  }
  if (!Array.isArray(pack.signals) || !Array.isArray(pack.posts)) throw new Error(`Traffic light data has no traffic lights in it. ${REBUILD}`);
  if (pack.nav?.edges !== nav.edges || pack.nav.lanes !== nav.lanes) throw new Error(`Traffic light data was made for another walk graph. ${REBUILD}`);
  return pack;
}

/** The poles as they are drawn, and which channel of the lights each head shows: every signal's two streets, then its walks. */
export function channelsOf(pack: SignalPack): { posts: SignalPost[]; count: number } {
  const first: number[] = [];
  let count = 0;
  for (const signal of pack.signals) {
    first.push(count);
    count += 2 + signal.walks.length;
  }
  const posts = pack.posts.map(({ signal, x, z, arm, heads }): SignalPost => ({
    x: x / 100, z: z / 100,
    ...(arm ? { arm: { yaw: arm.yaw / 100, length: arm.length } } : {}),
    heads: heads.map((h) => ({
      kind: h.walk === undefined ? 'cars' : 'people', yaw: h.yaw / 100, onArm: h.arm === 1,
      channel: first[signal]! + (h.walk === undefined ? h.phase! : 2 + h.walk),
    })),
  }));
  return { posts, count };
}

/** Writes what every channel shows now into its vector. */
export function writeStates({ pack, now }: Signals, states: readonly Vector4[]): void {
  let k = 0;
  for (const signal of pack.signals) {
    for (const axis of [0, 1] as const) states[k++]!.fromArray(carsState(carsAt(signal, axis, now)));
    for (const walk of signal.walks) states[k++]!.fromArray(peopleState(peopleAt(signal, walk, now), now));
  }
}

/** The lit lenses are drawn this much farther off than the poles that hold them. */
const SEEN_FARTHER = 1.5;

/** After the nav module, before the npc and traffic modules. */
export function signalsModule(baseUrl: string): GameModule {
  let signals: Signals | null = null;
  let view: SignalView | null = null;
  let states: Vector4[] = [];
  let ranges = (): { near: number; lamps: number } => QUALITY_SETTINGS[DEFAULT_QUALITY].furniture;
  let camera: Parameters<SignalView['update']>[0] | null = null;

  return {
    id: 'signals',
    async init({ services, stage }) {
      const nav = services.get('nav'), world = services.get('world'), scenery = services.get('scenery');
      const pack = await loadSignalPack(baseUrl, { edges: nav.walk.edges.length, lanes: nav.drive.lanes.length });
      const running = new Signals(pack), { posts, count } = channelsOf(pack);
      services.provide('signals', running);
      signals = running;
      camera = stage.camera;
      if (services.has('quality')) ranges = () => services.get('quality').settings.furniture;
      states = Array.from({ length: count }, () => new Vector4());
      writeStates(running, states);
      debugHooks.signals = () => ({
        now: running.now, ...view?.counts(),
        list: pack.signals.map((s) => ({ name: s.name, x: s.x, z: s.z, cars: [carsAt(s, 0, running.now), carsAt(s, 1, running.now)], people: s.walks.map((w) => peopleAt(s, w, running.now).show) })),
      });
      if (posts.length === 0) return;
      const groundAt = (x: number, z: number): number => world.heightAt(x, z);
      view = createSignalView(posts, states, groundAt);
      scenery.add(view.group, { cast: false });
      scenery.add(view.lenses, { cast: false });
      // Each tile on its own, so that the mirror image leaves out the far ones. The ultra tier's fine shadow maps draw them as they are.
      for (const tile of [...view.casters.children]) {
        tile.name = 'signal-casters';
        for (const layer of FINE_LAYERS) tile.layers.enable(layer);
        scenery.add(tile);
      }
      const { r0, height } = SIGNAL_DIMS.pole;
      if (services.has('solids')) services.get('solids').add('prop', posts.map(({ x, z }): PostSolid => ({ shape: 'post', x, y: groundAt(x, z) - 0.2, z, radius: r0, height: height + 0.2 })));
    },
    frame(frameDt) {
      if (!signals) return;
      signals.now += Math.min(Math.max(frameDt, 0), MAX_FRAME_DT);
      if (!view || !camera) return;
      writeStates(signals, states);
      const { near, lamps } = ranges();
      view.update(camera, { near, posts: lamps, lenses: lamps * SEEN_FARTHER });
    },
  };
}
