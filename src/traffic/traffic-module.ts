/**
 * The cars that drive, in the game (design doc 5.20.7): once the first frame is on the screen their models are built, one
 * a frame, so that the game does not open later for them; then every frame the cars drive on round the viewer, giving
 * way to the people (the `npc` service), to the player and to a camera that flies low over the street, and are drawn.
 */
import { Vector3 } from 'three';
import { THIRD_PERSON } from '../camera/api.ts';
import { debugHooks } from '../core/debug-hooks.ts';
import { MAX_FRAME_DT } from '../core/loop.ts';
import type { GameModule } from '../core/module.ts';
import { DEFAULT_QUALITY, QUALITY_SETTINGS } from '../core/quality.ts';
import type { ServiceRegistry } from '../core/services.ts';
import type { Stage } from '../core/stage.ts';
import { CAR_PAINTS, vehicleModel, type CarPaint, type VehicleKind } from '../vehicle-models/api.ts';
import { Sightlines, stackedAt, type WorldQuery, type XZ } from '../world/api.ts';
import { CarViews, shapeOf, type CarLook } from './car-view.ts';
import { Traffic, type Car, type OnFoot, type Standing } from './cars.ts';

/** The most cars `?cars` may ask for. */
export const MOST_CARS = 40;

/** The cars of the street: how often each model comes, and each colour of those that are painted. Police cars, fire trucks and ambulances stand at the closures. */
const KINDS: readonly { kind: VehicleKind; weight: number; painted: boolean }[] = [
  { kind: 'suv', weight: 30, painted: true },
  { kind: 'sedan', weight: 26, painted: true },
  { kind: 'hatchback', weight: 14, painted: true },
  { kind: 'taxi', weight: 12, painted: false },
  { kind: 'pickup', weight: 9, painted: true },
  { kind: 'van', weight: 9, painted: false },
];
const PAINT_SHARE: Readonly<Record<CarPaint, number>> = { white: 0.26, black: 0.22, grey: 0.2, silver: 0.14, blue: 0.1, red: 0.08 };

/** Every car that may come by, with how often it does. */
export const LOOKS: readonly (CarLook & { weight: number })[] = KINDS.flatMap(({ kind, weight, painted }) =>
  (painted ? (Object.keys(CAR_PAINTS) as CarPaint[]).map((paint) => ({ kind, paint, weight: weight * PAINT_SHARE[paint] })) : [{ kind, weight }]));

/** `?cars=N` as a number, held to 0–MOST_CARS; null without it: the quality tier's. */
export function carsFromQuery(value: string | null): number | null {
  if (value === null || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.min(MOST_CARS, Math.floor(n))) : null;
}

/** Between eleven at night and six in the morning half the cars are out (design doc 5.20.7); they go and come within half an hour of it. */
export function carsAt(count: number, minute: number): number {
  const hour = minute / 60, night = Math.min(1, Math.max(0, hour >= 12 ? (hour - 23) / 0.5 + 0.5 : (6 - hour) / 0.5 + 0.5));
  return Math.round(count * (1 - 0.5 * night));
}

/** A car's middle above the road, and the radius round it the view must miss for it to be out of sight (m). */
const BODY = { middle: 0.8, radius: 3.2 };
/** A camera lower than this over the ground stands in the street like a person (m). */
const ON_FOOT = 2.6;
/** Half a person's width (m). */
const PERSON = 0.25;
/** People's ways are asked for this far ahead (m): about six seconds' walk. */
const FORESIGHT = 9;
/** Somebody so far above the ground (m) is on a bridge. */
const STOREY = 2;

/**
 * The point the cars drive round: under the camera at street level; from higher up, ahead of it, about where it looks at
 * the ground.
 */
export function focusOf(x: number, z: number, height: number, dx: number, dz: number): XZ {
  const ahead = Math.min(220, Math.max(0, height - 4) * 1.6), len = Math.hypot(dx, dz) || 1;
  return [x + (dx / len) * ahead, z + (dz / len) * ahead];
}

export interface TrafficOptions {
  /** `?cars=N` (carsFromQuery), null for the tier's number. */
  cars: number | null;
  /** The cars there are; LOOKS when not given. */
  looks?: readonly (CarLook & { weight: number })[];
}

const nextFrame = (): Promise<void> => new Promise((resolve) => {
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => resolve());
  else setTimeout(resolve, 0);
});

/** `arrived` resolves once the cars are on the road, or once it is clear that none will come. */
export interface TrafficModule extends GameModule { readonly arrived: Promise<void> }

/** After the npc module: the cars give way to its people. */
export function trafficModule(options: TrafficOptions): TrafficModule {
  let traffic: Traffic | null = null;
  let views: CarViews | null = null;
  let sight: Sightlines | null = null;
  let world: WorldQuery | null = null;
  let stage: Stage | null = null;
  let services: ServiceRegistry | null = null;
  let bring: (() => Promise<void>) | null = null;
  let settle: () => void = () => {};
  const arrived = new Promise<void>((resolve) => { settle = resolve; });
  const look = new Vector3();

  const onRoad = (): Car[] => traffic?.list.filter((c) => traffic!.onRoad(c)) ?? [];
  const tier = () => (services?.has('quality') ? services.get('quality').settings : QUALITY_SETTINGS[DEFAULT_QUALITY]);
  const wanted = (): number => {
    if (options.cars !== null) return options.cars;
    return services?.has('environment') ? carsAt(tier().cars, services.get('environment').now().minute) : tier().cars;
  };
  const focus = (): { centre: XZ; height: number } => {
    const { camera } = stage!, { position } = camera, height = position.y - world!.heightAt(position.x, position.z, position.y);
    camera.getWorldDirection(look);
    return { centre: focusOf(position.x, position.z, height, look.x, look.z), height };
  };

  const npc = () => (services!.has('npc') ? services!.get('npc') : null);
  /** Who is about to cross a road. */
  const bound = (): readonly OnFoot[] => npc()?.bound(FORESIGHT) ?? [];
  /** Whoever is in the way where they are now: the people, the player, and a camera `height` m above the ground that flies low. */
  const standing = (height: number): Standing[] => {
    const list: Standing[] = (npc()?.walkers() ?? []).filter((w) => w.fade > 0).map((w) => ({ x: w.x, z: w.z, radius: PERSON, walks: true, deck: w.edge.deck }));
    const stands = (x: number, y: number, z: number): void => {
      list.push({ x, z, radius: PERSON + 0.1, deck: world!.heightAt(x, z, y) - world!.heightAt(x, z, -Infinity) > STOREY });
    };
    const player = services!.has('character') ? services!.get('character') : null, { position } = stage!.camera;
    if (player?.here) stands(player.feet.x, player.feet.y, player.feet.z);
    // The camera that follows the player is nobody; one that flies stands in the street like a person when it is low.
    if (height < ON_FOOT && !(services!.has('camera') && services!.get('camera').active === THIRD_PERSON)) stands(position.x, position.y, position.z);
    return list;
  };

  return {
    id: 'traffic',
    arrived,
    init(ctx) {
      services = ctx.services;
      if (ctx.services.has('solids')) ctx.services.get('solids').addMovers((_x, _z, _radius, hear) => views?.movers(hear));
      ctx.services.provide('traffic', { cars: onRoad, carAt: (x, z, margin) => traffic?.carAt(x, z, margin) ?? null });
      debugHooks.traffic = () => ({
        wanted: traffic ? wanted() : 0, driving: traffic?.driving ?? 0, bodies: views?.counts() ?? { near: 0, far: 0, made: 0 },
        cars: onRoad().map((c) => ({
          id: c.id, kind: looks[c.look]!.kind, paint: looks[c.look]!.paint ?? null, x: c.x, z: c.z, yaw: c.yaw, speed: c.speed, braking: c.braking, signal: c.signal, street: 'street' in c.path ? c.path.street : null,
        })),
      });
      const looks = options.looks ?? LOOKS;
      if (options.cars === 0) {
        settle();
        return;
      }
      bring = async () => {
        try {
          for (const kind of new Set(looks.map((l) => l.kind))) {
            await nextFrame();
            vehicleModel(kind);
          }
          const theWorld = ctx.services.get('world'), nav = ctx.services.get('nav');
          if (nav.drive.lanes.length === 0) return;
          const seeing = new Sightlines(() => ctx.stage.camera, theWorld, BODY);
          seeing.update();
          const made = new Traffic({
            drive: nav.drive, walk: nav.walk, looks: looks.map((l) => ({ shape: shapeOf(l.kind), weight: l.weight })),
            hidden: (x, z) => seeing.hidden(x, z),
            stacked: (x, z) => stackedAt(theWorld, x, z),
            ...(ctx.services.has('signals') ? { lights: ctx.services.get('signals') } : {}),
            random: Math.random,
          });
          const drawn = new CarViews(looks, MOST_CARS, ctx.services.get('scenery'));
          stage = ctx.stage;
          world = theWorld;
          sight = seeing;
          views = drawn;
          const { centre, height } = focus();
          made.setCount(wanted(), centre, bound(), standing(height));
          traffic = made;
        } catch (err) {
          console.error('The cars are left out: the traffic could not be built.', err);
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
      if (!traffic || !views || !sight || !world || !stage || !services) return;
      const dt = Math.min(Math.max(frameDt, 0), MAX_FRAME_DT), { position } = stage.camera, ground = world;
      sight.update();
      traffic.setCount(wanted());
      const { centre, height } = focus();
      if (dt > 0) traffic.step(dt, centre, bound(), standing(height));
      views.draw(onRoad(), position, tier().vehicleRange, dt, (x, z, fromY) => ground.heightAt(x, z, fromY));
    },
  };
}
