import { FLY, THIRD_PERSON } from './camera/api.ts';
import { cameraModule } from './camera/camera-module.ts';
import type { FlyState } from './camera/fly-camera.ts';
import { startFromQuery } from './camera/start-param.ts';
import { characterModule, START as WALK_START, walkFromQuery } from './character/character-module.ts';
import { debugHooks, exposeDebugHooks } from './core/debug-hooks.ts';
import { EventBus } from './core/events.ts';
import { renderFatal } from './core/fatal.ts';
import { Game } from './core/game.ts';
import { QualityStore } from './core/quality.ts';
import { Input } from './core/input.ts';
import type { CoreContext } from './core/module.ts';
import { environmentModule } from './environment/environment-module.ts';
import { timeFromQuery } from './environment/time-param.ts';
import { ServiceRegistry } from './core/services.ts';
import { Stage } from './core/stage.ts';
import { navModule } from './nav/nav-module.ts';
import { physicsModule } from './physics/physics-module.ts';
import { crewModule } from './npc/crew-module.ts';
import { npcModule, peopleFromQuery } from './npc/npc-module.ts';
import { renderModule } from './render/render-module.ts';
import { signalsModule } from './signals/signals-module.ts';
import { carsFromQuery, trafficModule } from './traffic/traffic-module.ts';
import { mountAttribution } from './ui/attribution.ts';
import { benchModule } from './ui/bench.ts';
import { debugOverlayModule } from './ui/debug-overlay.ts';
import { showLoading } from './ui/loading-screen.ts';
import { qualityModule, safeLocalStorage } from './ui/quality-menu.ts';
import { timeDebugModule } from './ui/time-debug.ts';
import { worldModule } from './world/world-module.ts';

/** Where the fly camera starts: about 86 m above the flat ground (world y 3). */
const START: FlyState = { x: 0, y: 89, z: 350, yaw: 0, pitch: -0.35 };

const container = document.querySelector<HTMLElement>('#app') ?? document.body;

async function boot(): Promise<void> {
  const params = new URLSearchParams(location.search);
  const bench = params.has('bench');
  // `?walk=x,z,yaw` starts the player somewhere else; a place for the camera (`?cam`), or the bench, starts with the fly camera. V changes over.
  const walk = walkFromQuery(location.search) ?? WALK_START;
  // No MSAA: the render module's post-processing anti-aliases (TRAA).
  const stage = new Stage(container, { antialias: false });
  await stage.init();
  const events = new EventBus();
  const services = new ServiceRegistry();
  const input = new Input();
  input.attach(window, stage.renderer.domElement);

  const ctx: CoreContext = { events, services, input, stage };
  const quality = new QualityStore(location.search, safeLocalStorage());
  const game: Game = new Game(ctx, [
    qualityModule(quality),
    // Before the world, so it is listening when the world announces world:ready (the ground the haze lies on).
    environmentModule(timeFromQuery(location.search)),
    // Reads the quality service and the environment's key light, so after both. `?fixed` keeps the tier's resolution
    // whatever the frame rate; the bench measures at a fixed resolution too.
    renderModule(!params.has('fixed') && !bench),
    // What is solid, then who walks on it, then the cameras, one of which follows them. All before the world: each frame
    // the world fills its trees and furniture for where the camera now is. The physics loads beside the rest of the game.
    physicsModule(),
    characterModule(import.meta.env.BASE_URL, { start: walk }),
    cameraModule({ fly: startFromQuery(location.search, START), look: { yaw: walk.yaw, pitch: -0.08 }, first: params.has('cam') || bench ? FLY : THIRD_PERSON }),
    // Right after the camera, which it sways: what the later ones draw goes by where the camera is. It applies its variants long after everything is set up.
    ...(bench ? [benchModule(() => game.loop, params.get('bench'))] : []),
    worldModule(`${import.meta.env.BASE_URL}data/world/`),
    navModule(`${import.meta.env.BASE_URL}data/world/`),
    // After the nav module, whose lanes and ways its lights are for; before the people and the cars, who go by them.
    signalsModule(`${import.meta.env.BASE_URL}data/world/`),
    // After the nav module: the people walk its graph. They come once the first frame is drawn. `?people=N` asks for N
    // of them (0–140; the quality tier's number for the daylight without it).
    npcModule(import.meta.env.BASE_URL, { people: peopleFromQuery(params.get('people')) }),
    // The crews of the streetcars that have broken down. They come once the camera is near one.
    crewModule(import.meta.env.BASE_URL),
    // After the npc module: the cars give way to its people. They come once the first frame is drawn. `?cars=N` asks for N
    // of them (0–40; the quality tier's number without it).
    trafficModule({ cars: carsFromQuery(params.get('cars')) }),
    debugOverlayModule(),
    timeDebugModule(),
  ]);
  const hideLoading = showLoading(container);
  try {
    await game.start();
  } finally {
    hideLoading();
  }
  mountAttribution(container, ctx.services.get('world').attribution);

  debugHooks.frame = () => game.loop.frameCount;
  exposeDebugHooks();
}

boot().catch((err: unknown) => {
  console.error(err);
  renderFatal(container, err);
});
