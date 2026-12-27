/**
 * The crowd in the game (design doc 5.20.5): once the first frame is on the screen the characters are loaded, so that
 * the game does not open later for them (design doc 5.16.7), and their motions baked; every frame the walkers step round
 * the ground under the camera, by the traffic lights where there are any, and those who stand and sit together go on
 * talking, each in their motion (acting.ts), and a CrowdBatch for each character draws them through the scenery service.
 * How many there are goes by the quality tier and by whether it is light. Without the characters the game goes on without
 * people.
 */
import type { Stage } from '../core/stage.ts';
import { debugHooks } from '../core/debug-hooks.ts';
import { MAX_FRAME_DT } from '../core/loop.ts';
import type { GameModule } from '../core/module.ts';
import { DEFAULT_QUALITY, QUALITY_SETTINGS, type QualitySettings } from '../core/quality.ts';
import type { ServiceRegistry } from '../core/services.ts';
import { LOOK } from '../environment/api.ts';
import type { NavService } from '../nav/api.ts';
import { Floors, Sightlines, stackedAt, type Mover, type MoverSource, type WorldQuery } from '../world/api.ts';
import { inPlanView, ViewWatch } from '../world/draw-api.ts';
import { Acting, gaitAt, HALF_OVER, standAt } from './acting.ts';
import { loadCharacter, type Character } from './character.ts';
import { CROWD_LEVELS, CrowdBatch, type DrawnPerson } from './crowd-draw.ts';
import { motionMap, type MotionMap } from './crowd-material.ts';
import { footing, type Footing, type Underfoot } from './footing.ts';
import { GATHER, Gatherings, type Gathered } from './gatherings.ts';
import type { Bystander } from './kerbs.ts';
import { buildOf, type Build, type MotionFile, type MotionId } from './motion-format.ts';
import { bakeInSteps, loadMotions, nearPhase } from './motions.ts';
import { postOf, STANDING } from './solid-people.ts';
import { WALK, Walkers } from './walkers.ts';

/** The crowd (design doc 5.20.5): the most `?people` may ask for, and the people they can be. */
export const CROWD = {
  most: 140,
  characters: ['male-12', 'male-01', 'male-04', 'male-07', 'male-08', 'male-18', 'female-01', 'female-04', 'female-08', 'female-12', 'female-14', 'female-17'],
} as const;

/** `?people=N` as a number, held to 0–140; null without one (or with no number): the quality tier's. */
export function peopleFromQuery(value: string | null): number | null {
  if (value === null || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.min(CROWD.most, Math.floor(n))) : null;
}

/** Of everybody there is, this share stand about together and this share sit, by day and after dark. */
const STAYING = { day: { standing: 0.17, seated: 0.2 }, night: { standing: 0.16 } } as const;
/** The sun's altitude (degrees) at which the last of the day's people have gone, and above which all of them are there; and above which as many sit as by day: from there down to `light` they get up, a few at a time, so that those in view have gone too when it sets. */
const DUSK = { dark: -4, light: 2, seated: 6 } as const;

/** How many people walk, stand and sit with the sun so high (degrees). */
export function crowdAt(people: QualitySettings['people'], altitude: number): { walking: number } & Gathered {
  const day = Math.max(0, Math.min(1, (altitude - DUSK.dark) / (DUSK.light - DUSK.dark)));
  const between = (night: number, light: number): number => night + (light - night) * day;
  const all = Math.round(between(people.night, people.day));
  const standing = Math.round(all * between(STAYING.night.standing, STAYING.day.standing));
  const seated = Math.round(all * STAYING.day.seated * Math.max(0, Math.min(1, (altitude - DUSK.light) / (DUSK.seated - DUSK.light))));
  return { walking: all - standing - seated, standing, seated };
}

/** Says how many there are to be of each. Never more than `count` has in all: while some are still fading out, or wait for a moment when nobody sees them go, the others leave room for them. */
export function setCounts(count: ReturnType<typeof crowdAt>, walkers: Walkers, gatherings: Gatherings): void {
  const all = count.walking + count.standing + count.seated;
  walkers.setCount(Math.max(0, Math.min(count.walking, all - gatherings.list.length)));
  gatherings.setTarget(count, all - walkers.list.length);
}

/** The characters there are and how they move. */
export interface LoadedCrowd { characters: Character[]; motions: MotionFile }

async function loadCrowd(baseUrl: string): Promise<LoadedCrowd> {
  const [motions, ...characters] = await Promise.all([loadMotions(baseUrl), ...CROWD.characters.map((id) => loadCharacter(baseUrl, id))]);
  return { characters, motions };
}

/** A person's middle above their feet, and the radius round it the view must miss for them to be out of it (m). */
const BODY = { middle: 0.9, radius: 1 };
/**
 * From one motion to another: so many phases of the next are tried for one that fits. On the way a hand keeps this share of
 * its size at least (the shader mixes matrices: far apart, they shrink), but nobody waits longer than so many seconds for
 * a moment when it does. A laugh begins in its first so many seconds.
 */
const CHANGE = { tries: 12, size: 0.7, wait: 4, laugh: 1 } as const;
/** Nobody walks closer than this to a car (m), nor as near as this to the player's middle: they go round both. */
const CAR_CLEARANCE = 0.15, PLAYER_CLEARANCE = 0.6;
/** Going round the player they leave this much (m) between the two bodies: with less they would brush against them, and hold them up. */
const ELBOW_ROOM = 0.15;
/** People stop one, and the player them, while they are no more faded than this. */
const SOLID_FADE = 0.5;

export interface NpcOptions {
  /** `?people=N` (peopleFromQuery), null for the tier's number. */
  people: number | null;
  /** The characters and their motions; from public/data/characters when not given (tests give their own). */
  load?: (baseUrl: string) => Promise<LoadedCrowd>;
}

/** The crowd's module. `arrived` resolves once the people are in the scene, or once it is clear that none will come. */
export interface NpcModule extends GameModule { readonly arrived: Promise<void> }

/** Resolves before the next frame is drawn (in tests, without a screen, as soon as it can). */
const nextFrame = (): Promise<void> => new Promise((resolve) => {
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => resolve());
  else setTimeout(resolve, 0);
});

/** Nobody is taller than this (m). */
const TALLEST = 2;

/** How far (m) somebody's shadow reaches with the light in this direction (toward it) if they stand `up` metres above what it falls on. */
export function shadowReach({ x, y, z }: { x: number; y: number; z: number }, up = 0): number {
  return y > 0 ? ((TALLEST + up) * Math.hypot(x, z)) / y : Infinity;
}

/** What work done while the game runs may take of a frame: so many milliseconds, or this share of a frame where those are long, so that the people do not come much later where few frames are drawn. */
const WORK = { least: 4, share: 0.2 } as const;

/** Takes all the steps of `work`, as many in a frame as there is time for. */
export async function inFrames<T>(work: Generator<void, T>, next: () => Promise<void> = nextFrame, now: () => number = () => performance.now()): Promise<T> {
  let began = now(), room: number = WORK.least;
  for (;;) {
    const step = work.next();
    if (step.done) return step.value;
    if (now() - began < room) continue;
    await next();
    const last = began;
    began = now();
    room = Math.max(WORK.least, WORK.share * (began - last));
  }
}

/** Somebody to be drawn: what walkers and those in groups have in common. */
interface Figure { id: number; x: number; z: number; yaw: number; fade: number; seed: number; bag: number; character: number }

/** After the nav module: the walkers walk its graph; and after the signals module, whose lights they go by. */
export function npcModule(baseUrl: string, options: NpcOptions): NpcModule {
  let walkers: Walkers | null = null;
  let gatherings: Gatherings | null = null;
  let services: ServiceRegistry | null = null;
  /** The motions of each character. */
  let moves: MotionMap[] = [];
  /** What everyone who was drawn last frame is doing, by id; how far they had walked; and for how many seconds they have waited to do something else. */
  let acts = new Map<number, { acting: Acting; gone: number; held: number }>();
  let batches: CrowdBatch[] = [];
  /** Seconds since each batch joined: the game is already on the screen, so its people fade in. */
  let ages: number[] = [];
  let sight: Sightlines | null = null;
  const watch = new ViewWatch();
  let world: WorldQuery | null = null;
  /** The steps and terraces of the buildings round the camera, and what everyone on their feet or on the ground stands on, by id. */
  let floors: Floors | null = null;
  let feet = new Map<number, Footing>();
  let stage: Stage | null = null;
  /** Who was drawn last frame, by id: their values are this frame's previous ones. */
  let before = new Map<number, DrawnPerson>();
  let drawn: DrawnPerson[] = [];
  let settle: () => void = () => {};
  const arrived = new Promise<void>((resolve) => { settle = resolve; });
  /** Loads the crowd and puts it in the scene; taken by the first frame. */
  let bring: (() => Promise<void>) | null = null;

  /** People as one bumps into them, where they were last drawn. */
  const bodies: MoverSource = (x, z, radius, hear) => {
    for (const p of drawn) {
      if (p.fade < SOLID_FADE || Math.hypot(p.x - x, p.z - z) > radius) continue;
      hear({ id: `person ${p.id}`, kind: 'person', x: p.x, y: p.y, z: p.z, yaw: 0, shape: postOf(acts.get(p.id)?.acting.motion ?? 'walk') } satisfies Mover);
    }
  };
  /** The player, if they are on foot; in a list for the walkers. */
  const player = (): readonly Bystander[] => {
    const who = services?.has('character') ? services.get('character') : null;
    return who?.here ? [{ x: who.feet.x, z: who.feet.z, clear: who.size.radius + STANDING.radius + ELBOW_ROOM }] : [];
  };
  /** How fast what stands in people's way there goes, for them to wait for it or go round it: a car, or the player, whom they always go round. */
  const inTheWay = (x: number, z: number): number | null => {
    if (player().some((feet) => Math.hypot(feet.x - x, feet.z - z) < PLAYER_CLEARANCE)) return 0;
    // The cars are a later module's: none until it is there.
    return services?.has('traffic') ? services.get('traffic').carAt(x, z, CAR_CLEARANCE)?.speed ?? null : null;
  };

  /** How many of each kind there should be now. */
  const wanted = (): ReturnType<typeof crowdAt> => {
    const tier = services?.has('quality') ? services.get('quality').settings : QUALITY_SETTINGS[DEFAULT_QUALITY];
    return crowdAt(options.people === null ? tier.people : { day: options.people, night: options.people }, services?.has('environment') ? services.get('environment').sun().altitude : 90);
  };
  /** Everyone, with what they are to be doing and how far they have walked. */
  function* figures(dt: number, under: Underfoot): Generator<{ figure: Figure; motion: (now: MotionId | null) => MotionId; gone: number; y: (was: DrawnPerson | undefined) => number }> {
    const now: typeof feet = new Map();
    const stand = (at: { id: number; x: number; z: number }, speed: number, deck: boolean, was: DrawnPerson | undefined): number => {
      const f = footing(was && feet.get(at.id), { x: at.x, z: at.z, speed, deck }, dt, under);
      now.set(at.id, f);
      return f.y;
    };
    for (const w of walkers!.list) {
      yield {
        figure: w, motion: (now) => (w.waited > 0 ? standAt(w.waited, w.seed) : gaitAt(w.speed, now ?? gaitAt(w.speed, 'stroll'))), gone: w.gone,
        y: (was) => stand(w, w.speed, Boolean(w.edge.deck), was),
      };
    }
    for (const m of gatherings!.list) {
      // As high as the bench stands.
      const bench = m.spot.kind === 'bench';
      yield { figure: m, motion: () => m.motion, gone: 0, y: (was) => (bench ? was?.y ?? world!.heightAt(m.spot.x, m.spot.z, -Infinity) - GATHER.bench.lower : stand(m, 0, false, was)) };
    }
    feet = now;
  }

  return {
    id: 'npc',
    arrived,
    init({ services: theServices, stage: theStage }) {
      services = theServices;
      debugHooks.crowd = () => {
        const levels = { near: 0, mid: 0, far: 0 };
        for (const batch of batches) {
          const part = batch.counts();
          levels.near += part.near; levels.mid += part.mid; levels.far += part.far;
        }
        return {
          people: (walkers?.list.length ?? 0) + (gatherings?.list.length ?? 0),
          standing: gatherings?.list.filter((m) => m.spot.kind === 'stand').length ?? 0,
          seated: gatherings?.list.filter((m) => m.spot.kind !== 'stand').length ?? 0,
          wanted: wanted(),
          levels,
          drawn: drawn.length,
          nearShadowRedraws: theServices.has('environment') ? theServices.get('environment').nearShadowRedraws : 0,
        };
      };
      /** Everyone drawn last frame, where they stand. */
      debugHooks.walkers = () => drawn.map(({ id, x, y, z, yaw, fade }) => ({ id, x, y, z, yaw, fade, motion: acts.get(id)?.acting.motion }));

      // Cars ask who is about to cross the street; until the crowd has come, nobody is.
      if (theServices.has('solids')) theServices.get('solids').addMovers(bodies);
      theServices.provide('npc', { bound: (metres) => walkers?.bound(metres) ?? [], walkers: () => walkers?.list ?? [] });

      if (options.people === 0) {
        settle();
        return;
      }
      bring = async () => {
        try {
          const { characters, motions } = await (options.load ?? loadCrowd)(baseUrl);
          const theWorld = theServices.get('world');
          const nav: NavService = theServices.get('nav');
          const made: CrowdBatch[] = [], maps = new Map<Build, MotionMap>();
          try {
            // The motions of each build and the characters' batches, a backpack to fit and buffers to fill for each: the game is already running.
            await nextFrame();
            await inFrames(function* () {
              for (const character of characters) {
                const build = buildOf(character.id);
                if (!maps.has(build)) maps.set(build, motionMap(yield* bakeInSteps(motions, character)));
                made.push(new CrowdBatch(character, maps.get(build)!));
                yield;
              }
            }());
            const seeing = new Sightlines(() => theStage.camera, theWorld, BODY);
            seeing.update();
            const { position } = theStage.camera;
            const hidden = (x: number, z: number): boolean => seeing.hidden(x, z), centre: [number, number] = [position.x, position.z], count = wanted();
            const over = nav.drive.drivenOver(nav.walk, (x, z) => stackedAt(theWorld, x, z));
            await nextFrame();
            const people = new Walkers(
              { graph: nav.walk, hidden, random: Math.random, carAt: inTheWay, others: player, driven: (edge) => over.has(edge), ...(theServices.has('signals') ? { lights: theServices.get('signals') } : {}) },
              count.walking, characters.length, centre,
            );
            const staying = new Gatherings({ spots: nav.spots, hidden, random: Math.random }, characters.length, centre, count);
            // Only now, whole: a crowd that could not be built leaves the game running with nobody in it.
            stage = theStage;
            world = theWorld;
            floors = new Floors(theServices.get('solids'), (x, z) => theWorld.heightAt(x, z, -Infinity));
            sight = seeing;
            walkers = people;
            gatherings = staying;
            moves = characters.map((c) => maps.get(buildOf(c.id))!);
          } catch (err) {
            for (const batch of made) batch.dispose();
            for (const map of maps.values()) map.texture.dispose();
            throw err;
          }
          // They join a character a frame too: each has materials of its own, which compile when it is first drawn.
          for (const batch of made) {
            theServices.get('scenery').addCrowd(batch.group);
            batch.warm();
            batches.push(batch);
            ages.push(0);
            await nextFrame();
          }
        } catch (err) {
          console.error(`The crowd is left out: characters "${CROWD.characters.join(', ')}" could not be loaded or the crowd could not be built.`, err);
        } finally {
          settle();
        }
      };
    },
    frame(frameDt) {
      if (bring) {
        void bring();
        bring = null;
      }
      if (!walkers || !gatherings || batches.length === 0 || !sight || !world || !floors || !stage) return;
      const dt = Math.min(Math.max(frameDt, 0), MAX_FRAME_DT);
      sight.update();
      const { camera } = stage, centre: [number, number] = [camera.position.x, camera.position.z];
      setCounts(wanted(), walkers, gatherings);
      floors.around(...centre);
      const ground = world, low = floors, under: Underfoot = {
        heightAt: (x, z, fromY) => ground.heightAt(x, z, fromY), floorAt: (x, z, top) => low.at(x, z, top), known: (x, z) => low.known(x, z),
      };
      walkers.step(dt, centre);
      gatherings.step(dt, centre);
      const now: DrawnPerson[] = [], doing: typeof acts = new Map();
      const byCharacter: DrawnPerson[][] = batches.map(() => []);
      ages = ages.map((age) => age + dt);
      for (const { figure: f, motion, gone, y: heightOf } of figures(dt, under)) {
        // Nobody of a character that has yet to join.
        const age = ages[f.character];
        if (age === undefined) continue;
        const fade = f.fade * Math.min(1, age / WALK.fade);
        // Faded right out (or waiting for a place to come back): not drawn.
        if (fade <= 0) continue;
        const was = before.get(f.id), y = heightOf(was);
        const { baked } = moves[f.character]!, { motions } = baked;
        let act = acts.get(f.id);
        if (act) {
          act.acting.step(dt, gone - act.gone, motions);
          const next = motion(act.acting.motion);
          if (next === act.acting.motion) act.held = 0;
          else if (!act.acting.going) {
            // From where the hands of both are alike half way over (a laugh from near its beginning); and not before there is such a moment, unless somebody sets off or stops.
            const near = nearPhase(baked, act.acting.rowIn(HALF_OVER, motions), next, CHANGE.tries, Math.random, next === 'laugh' ? Math.min(1, CHANGE.laugh / motions.laugh.seconds) : 1, HALF_OVER);
            act.held += dt;
            if (near.size >= CHANGE.size || act.held >= CHANGE.wait || motions[next].metres > 0 || motions[act.acting.motion].metres > 0) act.acting.go(next, motions, near.phase);
          }
        } else act = { acting: new Acting(motion(null), Math.random()), gone, held: 0 };
        act.gone = gone;
        doing.set(f.id, act);
        const pose = act.acting.pose(motions);
        const person: DrawnPerson = {
          id: f.id, x: f.x, y, z: f.z, yaw: f.yaw, pose,
          prevX: was?.x ?? f.x, prevY: was?.y ?? y, prevZ: was?.z ?? f.z, prevYaw: was?.yaw ?? f.yaw, prevPose: was?.pose ?? pose,
          fade, bag: f.bag, seed: f.seed, phone: act.acting.motion.endsWith('phone'),
        };
        now.push(person);
        byCharacter[f.character]!.push(person);
      }
      before = new Map(now.map((p) => [p.id, p]));
      acts = doing;
      drawn = now;
      // Only those in the view, or near enough to it for their shadow to fall there: everyone is worked out corner by corner
      // for each of three pictures. Lamps throw shadows any way, where they throw them at all.
      watch.moved(camera);
      const { view } = watch, lamps = services?.has('quality') && services.get('quality').settings.lampShadows > 0;
      const near = (p: DrawnPerson, reach: number): boolean => inPlanView(view, p.x - view.eye.x, p.z - view.eye.z, BODY.radius + reach);
      // From a bridge it falls on the ground under it.
      const above = (p: DrawnPerson): number => Math.max(0, p.y - ground.heightAt(p.x, p.z, -Infinity));
      const shows = (p: DrawnPerson): boolean => lamps || near(p, 0) || near(p, shadowReach(LOOK.lightDir.value, above(p)));
      for (const [k, batch] of batches.entries()) batch.fill(byCharacter[k]!, camera.position, CROWD_LEVELS, shows);
    },
  };
}
