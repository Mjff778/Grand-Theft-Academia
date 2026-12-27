import type { DirectionalLight, Group, Material, Mesh, Object3D, Scene } from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import { debugHooks } from '../core/debug-hooks.ts';
import type { GameLoop } from '../core/loop.ts';
import type { CoreContext, GameModule } from '../core/module.ts';
import { DEFAULT_QUALITY, QUALITY_SETTINGS, type QualityQuery, type QualitySettings } from '../core/quality.ts';
import type { Stage } from '../core/stage.ts';
import { createPostFactory, fxFor, type Fx } from '../render/post.ts';
import type { EnvironmentQuery } from '../environment/api.ts';
import '../world/api.ts';

export interface BenchVariant { name: string; apply(): void; revert(): void }

/** One stretch of frames drawn back to back: ms a frame, all of it and the share spent issuing it on the main thread. */
export interface FrameCost { ms: number; cpuMs: number }

/** What one variant saves against the game as it is. NaN where a measurement failed. */
export interface BenchResult {
  name: string;
  /** Median ms a frame with the variant, and of the as-is stretches measured right beside it. */
  ms: number;
  asIsMs: number;
  /** Median of as-is minus variant over the rounds: what the thing the variant takes away costs. */
  costMs: number;
  /** The smallest and the largest of those differences; wide apart, or on both sides of 0, means nothing was shown. */
  costRange: readonly [number, number];
  /** Main-thread ms a frame with the variant. Near `ms`, the frame waits for the main thread and not for the GPU. */
  cpuMs: number;
}

/** How the game as it is keeps up with the screen. */
export interface DisplayPace { fps: number; /** Share of frames longer than LATE_MS. */ late: number }

/** Frames in one stretch, and frames drawn before it that do not count (shaders compile, histories fill). */
const FRAMES = 48;
const WARMUP_FRAMES = 12;
/** Pairs of stretches per variant: with every variant, and when `?bench=<name>` asks for one or a few. */
const ROUNDS_ALL = 4;
const ROUNDS_FEW = 12;
/** Before the first stretch the bench waits this long and this many frames, so start-up hitches stay out of it. */
const SETTLE_MS = 3000;
const SETTLE_FRAMES = 30;
/** How long the pace against the screen is watched, and the frame that missed its 60 Hz slot (as the governor's `late`). */
const PACE_MS = 4000;
const LATE_MS = 21;
const FRAME_MS = 1000 / 60;
/** Every stretch starts at 14:00 (minute of the day) with the clock running. */
const BENCH_MINUTE = 14 * 60;

/** The middle value (the mean of the two middle ones for an even count); NaN for none. */
export function median(values: readonly number[]): number {
  if (values.length === 0) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 === 1 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

/** What the bench needs of the environment service's clock. */
export type BenchClock = Pick<EnvironmentQuery, 'now' | 'setMinute' | 'setPaused' | 'paused'>;

/**
 * Calls run with a function that sets the clock running from 14:00, to be called before every stretch, so each one
 * sees the same sun move the same way. Afterwards (also on error) the clock's minute and paused state come back.
 */
export async function withBenchClock<T>(clock: BenchClock | null, run: (restart: () => void) => Promise<T>): Promise<T> {
  if (!clock) return run(() => {});
  const before = { minute: clock.now().minute, paused: clock.paused };
  try {
    return await run(() => {
      clock.setMinute(BENCH_MINUTE);
      clock.setPaused(false);
    });
  } finally {
    clock.setMinute(before.minute);
    clock.setPaused(before.paused);
  }
}

/**
 * Waits for frames until at least minMs have passed (on the timestamps nextFrame resolves with) and at least minFrames
 * have come, whichever is later.
 */
export async function settle(minMs: number, minFrames: number, nextFrame: () => Promise<number>): Promise<void> {
  let start = -1;
  let frames = 0;
  for (;;) {
    const now = await nextFrame();
    if (start < 0) start = now;
    frames++;
    if (now - start >= minMs && frames >= minFrames) return;
  }
}

/** The variants `?bench=<name>,<name>` asks for; all of them for a bare `?bench`. Throws on a name there is not. */
export function pickVariants(variants: readonly BenchVariant[], query: string | null): readonly BenchVariant[] {
  const names = (query ?? '').split(',').map((n) => n.trim()).filter((n) => n !== '');
  if (names.length === 0) return variants;
  return names.map((name) => {
    const found = variants.find((v) => v.name === name);
    if (!found) throw new Error(`?bench=${name}: no such variant; there are ${variants.map((v) => v.name).join(', ')}`);
    return found;
  });
}

/**
 * Measures each variant against the game as it is, `rounds` times over, the two right after each other and in turns
 * first: the machine slows as it warms, so only neighbours can be compared. Every apply is followed by its revert, also
 * when it or the measurement throws; that variant then gets NaN and is left out of the rounds that follow.
 */
export async function runBench(variants: readonly BenchVariant[], measure: () => Promise<FrameCost>, rounds: number): Promise<BenchResult[]> {
  const taken = variants.map(() => ({ asIs: [] as FrameCost[], with: [] as FrameCost[], failed: false }));
  const measureWith = async (variant: BenchVariant): Promise<FrameCost> => {
    try {
      variant.apply();
      return await measure();
    } finally {
      variant.revert();
    }
  };
  for (let round = 0; round < rounds; round++) {
    for (const [i, variant] of variants.entries()) {
      const t = taken[i]!;
      if (t.failed) continue;
      try {
        const variantFirst = round % 2 === 1;
        const first = variantFirst ? await measureWith(variant) : await measure();
        const second = variantFirst ? await measure() : await measureWith(variant);
        t.asIs.push(variantFirst ? second : first);
        t.with.push(variantFirst ? first : second);
      } catch (err) {
        console.error(`Bench variant "${variant.name}" failed`, err);
        t.failed = true;
      }
    }
  }
  return variants.map(({ name }, i) => {
    const t = taken[i]!;
    if (t.failed || t.with.length === 0) return { name, ms: NaN, asIsMs: NaN, costMs: NaN, costRange: [NaN, NaN], cpuMs: NaN };
    const costs = t.asIs.map((a, k) => a.ms - t.with[k]!.ms);
    return {
      name,
      ms: median(t.with.map((c) => c.ms)),
      asIsMs: median(t.asIs.map((c) => c.ms)),
      costMs: median(costs),
      costRange: [Math.min(...costs), Math.max(...costs)],
      cpuMs: median(t.with.map((c) => c.cpuMs)),
    };
  });
}

const nextAnimationFrame = (): Promise<number> => new Promise((resolve) => { requestAnimationFrame(resolve); });

/** Resolves once the GPU has finished everything asked of it so far. */
async function gpuIdle(stage: Stage): Promise<void> {
  // Backend's typings lack both: `device` is the WebGPU backend's, `gl` the WebGL 2 fallback's.
  const backend = stage.renderer.backend as unknown as { device?: GPUDevice | null; gl?: WebGL2RenderingContext };
  if (backend.device) return backend.device.queue.onSubmittedWorkDone();
  const gl = backend.gl;
  const sync = gl?.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!gl || !sync) return;
  gl.flush();
  while (gl.getSyncParameter(sync, gl.SYNC_STATUS) !== gl.SIGNALED && !gl.isContextLost()) {
    await new Promise((resolve) => { setTimeout(resolve, 0); });
  }
  gl.deleteSync(sync);
}

/** The game's loop as the bench drives it: stopped while a stretch is drawn, one tick a frame. */
export type BenchLoop = Pick<GameLoop, 'start' | 'stop' | 'tick'>;

/**
 * What a frame really costs, free of the screen's refresh rate: the game's own loop is held, its frames (all modules,
 * then the render) are run back to back as if a sixtieth of a second apart, and the time until the GPU has finished
 * them all is divided by their number. The GPU's own timestamps cannot tell: on Apple GPUs the passes overlap, and
 * their times add up to several times the frame (design doc 5.16.9).
 */
async function drawBackToBack(stage: Stage, loop: BenchLoop, onFrame: (index: number) => void): Promise<FrameCost> {
  // What the renderer does at the start of an animation frame (r187 Animation.js), which several frames drawn in one
  // would otherwise share: nodes that update once a frame, such as the wet ground's mirror image, would update once.
  const { _nodes: { nodeFrame }, info } = stage.renderer as unknown as {
    _nodes: { nodeFrame: { update(): void; frameId: number } };
    info: { reset(): void; frame: number };
  };
  let now = performance.now();
  const draw = (count: number): void => {
    for (let i = 0; i < count; i++) {
      info.reset();
      nodeFrame.update();
      info.frame = nodeFrame.frameId;
      onFrame(i);
      loop.tick(now);
      now += FRAME_MS;
    }
  };
  loop.stop();
  try {
    await nextAnimationFrame();
    draw(WARMUP_FRAMES);
    await gpuIdle(stage);
    const start = performance.now();
    draw(FRAMES);
    const issued = performance.now();
    await gpuIdle(stage);
    return { ms: (performance.now() - start) / FRAMES, cpuMs: (issued - start) / FRAMES };
  } finally {
    loop.start();
  }
}

/** The rate the screen shows the running game at, and the share of frames that came late. */
async function watchPace(onFrame: (index: number) => void): Promise<DisplayPace> {
  const gaps: number[] = [];
  const start = await nextAnimationFrame();
  for (let last = start, i = 0; last - start < PACE_MS; i++) {
    onFrame(i);
    const now = await nextAnimationFrame();
    gaps.push(now - last);
    last = now;
  }
  return { fps: (1000 * gaps.length) / gaps.reduce((s, v) => s + v, 0), late: gaps.filter((g) => g > LATE_MS).length / gaps.length };
}

/** The camera's sway: a still camera redraws less than a moving one and flatters the result. The same every stretch. */
export function sway(index: number): { yaw: number; along: number } {
  const t = (index / FRAMES) * Math.PI * 2;
  return { yaw: 0.06 * Math.sin(t), along: 1.5 * (1 - Math.cos(t)) };
}

/** A block of buildings, either body: the full one (`buildings <key>`) or the simplified one (`buildings-far <key>`). */
export const isBuilding = (o: Object3D): o is Mesh =>
  (o.name.startsWith('buildings ') || o.name.startsWith('buildings-far ')) && 'isMesh' in o && o.isMesh === true;

/** A mesh of the play area's ground (its tiles, its kerbs, and the plain surface under them), all named 'terrain', or of the
 *  asphalt laid on the bridge deck ('deck-road'); not the backdrop. */
export const isGround = (o: Object3D): o is Mesh => (o.name === 'terrain' || o.name === 'deck-road') && 'isMesh' in o && o.isMesh === true;

/** The walking crowd's batches (src/npc/crowd-draw.ts names each `crowd <character id>`). */
export const isCrowd = (o: Object3D): boolean => o.name.startsWith('crowd ');

/** The cars that drive and their lights (src/traffic/car-view.ts names each `traffic <what>`). */
export const isTraffic = (o: Object3D): boolean => o.name.startsWith('traffic ') || o.name === 'traffic-lights';

/** The group of the parked vehicles that have a model of their own (src/vehicle-models/fleet.ts). */
export const isVehicle = (o: Object3D): o is Group => o.name === 'vehicles';

function findAll<T extends Object3D>(scene: Scene, test: (o: Object3D) => o is T): T[] {
  const out: T[] = [];
  scene.traverse((o) => { if (test(o)) out.push(o); });
  return out;
}

/**
 * The post-processing variants: no pipeline at all, then the pipeline without the air, without the ambient occlusion
 * and without the bloom, each only where the stage's backend draws it (fxFor), so a revert gives the game's own
 * picture back. `settings` and `light` (the environment's key light, null without one) are read at apply and
 * revert time; a revert installs a fresh factory for the current tier. Without a light there are no variants.
 */
export function postVariants(stage: Pick<Stage, 'setPost' | 'backend'>, settings: () => QualitySettings, light: () => DirectionalLight | null): BenchVariant[] {
  const install = (fx: Fx): void => {
    const key = light();
    if (key) stage.setPost(createPostFactory(settings(), key, fx));
  };
  const own = fxFor(stage.backend);
  const restore = (): void => install(own);
  const without = (name: string, part: keyof Fx): BenchVariant[] =>
    own[part] ? [{ name, apply() { install({ ...own, [part]: false }); }, revert: restore }] : [];
  return [
    { name: 'no-post', apply() { if (light()) stage.setPost(null); }, revert: restore },
    ...without('no-air', 'air'),
    ...without('no-ao', 'ao'),
    ...without('no-bloom', 'bloom'),
  ];
}

/** The variants, in order. Each revert copes with an apply that stopped part way. */
function benchVariants({ stage, services }: CoreContext): BenchVariant[] {
  const scene: Scene = stage.scene;
  const quality = (): QualityQuery | null => services.has('quality') ? services.get('quality') : null;

  let envBefore: { map: Scene['environment'] } | null = null;
  let unlit: { mesh: Mesh; original: Material | Material[] }[] = [];
  let unlitMaterials: Material[] = [];
  let hidden: { object: Object3D; visible: boolean }[] = [];
  let skyHidden: { object: Object3D; visible: boolean }[] = [];
  let groundHidden: { object: Object3D; visible: boolean }[] = [];
  let vehiclesHidden: { object: Object3D; visible: boolean }[] = [];
  let crowdHidden: { object: Object3D; visible: boolean }[] = [];
  let trafficHidden: { object: Object3D; visible: boolean }[] = [];
  let namedHidden: { object: Object3D; visible: boolean }[] = [];
  let treeDetailBefore: number | null = null;
  let releaseDetail: (() => void) | null = null;
  /**
   * The variants that change the building meshes hold the world's switching between bodies while they run, so it
   * neither undoes them as the camera moves nor is left out of step by their revert.
   */
  const holdDetail = (): void => {
    releaseDetail?.();
    releaseDetail = services.has('world') ? services.get('world').holdDetail() : null;
  };
  const releaseHeld = (): void => {
    releaseDetail?.();
    releaseDetail = null;
  };

  /** Hides the objects, recording each one's visibility in `into` before it changes. */
  const hide = (objects: Object3D[], into: { object: Object3D; visible: boolean }[]): void => {
    for (const object of objects) {
      into.push({ object, visible: object.visible });
      object.visible = false;
    }
  };
  const show = (saved: { object: Object3D; visible: boolean }[]): void => { for (const s of saved) s.object.visible = s.visible; };
  /** The cached shadow map is drawn again when what casts into it changes. */
  const castersMoved = (): void => { if (services.has('environment')) services.get('environment').shadowCastersMoved(); };
  /**
   * A variant that hides the objects of these names (src/world/tree-field.ts, furniture-mesh.ts): whole groups, so
   * what shows and hides their children each frame goes on working inside them.
   */
  const withoutNamed = (name: string, names: readonly string[]): BenchVariant => ({
    name,
    apply() {
      namedHidden = [];
      const found: Object3D[] = [];
      scene.traverse((o) => { if (names.includes(o.name)) found.push(o); });
      hide(found, namedHidden);
      castersMoved();
    },
    revert() { show(namedHidden); namedHidden = []; castersMoved(); },
  });

  return [
    {
      name: 'pixel-ratio-1',
      apply() { stage.setMaxPixelRatio(1); },
      revert() { stage.setMaxPixelRatio(quality()?.settings.maxPixelRatio ?? 2); },
    },
    {
      name: 'no-env-light',
      // Removes the environment map: environmentIntensity 0 would still sample the PMREM in every lit material
      // (r187 EnvironmentNode), so it would measure nothing. The environment module sets scene.environment only once.
      apply() {
        envBefore = { map: scene.environment };
        scene.environment = null;
      },
      revert() {
        if (envBefore) scene.environment = envBefore.map;
        envBefore = null;
      },
    },
    {
      name: 'unlit-buildings',
      apply() {
        holdDetail();
        const byOriginal = new Map<Material, MeshBasicNodeMaterial>();
        unlit = [];
        unlitMaterials = [];
        for (const mesh of findAll(scene, isBuilding)) {
          // What the camera sees of a block has its one material in an array (building-blocks.ts), and goes on having it so.
          const worn = mesh.material, original = Array.isArray(worn) ? worn[0]! : worn;
          let basic = byOriginal.get(original);
          if (!basic) {
            basic = new MeshBasicNodeMaterial();
            const node = original as Material & { colorNode?: MeshBasicNodeMaterial['colorNode'] };
            basic.colorNode = node.colorNode ?? null;
            basic.vertexColors = original.vertexColors;
            basic.side = original.side;
            byOriginal.set(original, basic);
            unlitMaterials.push(basic);
          }
          unlit.push({ mesh, original: worn });
          mesh.material = Array.isArray(worn) ? [basic] : basic;
        }
      },
      revert() {
        for (const { mesh, original } of unlit) mesh.material = original;
        for (const m of unlitMaterials) m.dispose();
        unlit = [];
        unlitMaterials = [];
        releaseHeld();
      },
    },
    {
      name: 'no-buildings',
      apply() {
        holdDetail();
        hidden = [];
        hide(findAll(scene, isBuilding), hidden);
      },
      revert() {
        show(hidden);
        hidden = [];
        releaseHeld();
      },
    },
    {
      name: 'no-ground',
      apply() {
        groundHidden = [];
        hide(findAll(scene, isGround), groundHidden);
      },
      revert() { show(groundHidden); groundHidden = []; },
    },
    {
      // The whole group: the culler and the fleet go on showing and hiding what is in it.
      name: 'no-vehicles',
      apply() {
        vehiclesHidden = [];
        hide(findAll(scene, isVehicle), vehiclesHidden);
      },
      revert() { show(vehiclesHidden); vehiclesHidden = []; },
    },
    {
      // The near shadow map of people and vehicles off: not drawn, and it darkens nothing (its lookup stays in the shaders).
      name: 'no-near-shadow',
      apply() { if (services.has('environment')) services.get('environment').setNearShadow(false); },
      revert() { if (services.has('environment')) services.get('environment').setNearShadow(true); },
    },
    {
      // The walking crowd not drawn, into the picture or the near shadow map; the people still walk.
      name: 'no-crowd',
      apply() {
        crowdHidden = [];
        const found: Object3D[] = [];
        scene.traverse((o) => { if (isCrowd(o)) found.push(o); });
        hide(found, crowdHidden);
      },
      revert() { show(crowdHidden); crowdHidden = []; },
    },
    {
      // The cars that drive not drawn, into the picture or the near shadow map; they still drive.
      name: 'no-traffic',
      apply() {
        trafficHidden = [];
        const found: Object3D[] = [];
        scene.traverse((o) => { if (isTraffic(o)) found.push(o); });
        hide(found, trafficHidden);
      },
      revert() { show(trafficHidden); trafficHidden = []; },
    },
    withoutNamed('no-trees', ['trees', 'tree-casters']),
    withoutNamed('no-tree-shadows', ['tree-casters']),
    withoutNamed('no-furniture', ['street-furniture', 'furniture-casters']),
    withoutNamed('no-signals', ['signals', 'signal-lenses', 'signal-casters']),
    {
      // The tier's tree detail halved for the stretch (src/world/tree-field.ts): what fewer, larger leaves save.
      name: 'tree-detail-half',
      apply() { const t = quality()?.settings; if (t) { treeDetailBefore = t.treeDetail; t.treeDetail /= 2; } },
      revert() { const t = quality()?.settings; if (t && treeDetailBefore !== null) t.treeDetail = treeDetailBefore; treeDetailBefore = null; },
    },
    {
      name: 'no-sky',
      apply() {
        const skies: Object3D[] = [];
        scene.traverse((o) => { if (o.name === 'sky') skies.push(o); });
        skyHidden = [];
        hide(skies, skyHidden);
      },
      revert() { show(skyHidden); skyHidden = []; },
    },
    ...postVariants(stage, () => quality()?.settings ?? QUALITY_SETTINGS[DEFAULT_QUALITY], () => services.has('environment') ? services.get('environment').keyLight : null),
  ];
}

export interface BenchReport {
  backend: string;
  pixelRatio: number;
  width: number;
  height: number;
  tier: string | null;
  rounds: number;
  /** The game as it is: median ms a frame over every stretch, its main-thread share, and how it keeps up with the screen. */
  asIs: FrameCost & DisplayPace;
  results: BenchResult[];
}

const fmt = (v: number, digits = 2): string => Number.isFinite(v) ? v.toFixed(digits) : 'error';

function showTable(doc: Document, report: BenchReport): void {
  const panel = doc.createElement('div');
  panel.className = 'bench-report';
  Object.assign(panel.style, {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    padding: '12px 16px',
    background: 'rgba(0, 0, 0, 0.8)',
    color: '#ffffff',
    font: '12px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    pointerEvents: 'auto',
    zIndex: '20',
  });
  const info = doc.createElement('div');
  info.textContent = `Backend ${report.backend} · pixel ratio ${Number(report.pixelRatio.toFixed(2))} · canvas ${report.width}×${report.height} · tier ${report.tier ?? 'none'} · ${report.rounds} rounds`;
  const asIs = doc.createElement('div');
  asIs.textContent = `As is: ${fmt(report.asIs.ms)} ms a frame (main thread ${fmt(report.asIs.cpuMs)}) · on screen ${fmt(report.asIs.fps, 1)} fps, ${fmt(report.asIs.late * 100, 1)}% late`;
  const table = doc.createElement('table');
  Object.assign(table.style, { borderCollapse: 'collapse', margin: '8px 0' });
  const row = (cells: string[], header: boolean): HTMLTableRowElement => {
    const tr = doc.createElement('tr');
    cells.forEach((text, i) => {
      const cell = doc.createElement(header ? 'th' : 'td');
      cell.textContent = text;
      Object.assign(cell.style, { padding: '2px 8px', textAlign: i === 0 ? 'left' : 'right' });
      tr.append(cell);
    });
    return tr;
  };
  table.append(row(['Without', 'Cost ms', 'Lowest', 'Highest', 'Frame ms', 'As-is ms', 'Main thread ms'], true));
  for (const r of report.results) {
    table.append(row([r.name, fmt(r.costMs), fmt(r.costRange[0]), fmt(r.costRange[1]), fmt(r.ms), fmt(r.asIsMs), fmt(r.cpuMs)], false));
  }
  const copy = doc.createElement('button');
  copy.type = 'button';
  copy.textContent = 'Copy JSON';
  copy.addEventListener('click', () => {
    void navigator.clipboard.writeText(JSON.stringify(report, null, 2)).then(
      () => { copy.textContent = 'Copied'; },
      () => { copy.textContent = 'Copy failed'; },
    );
  });
  panel.append(info, asIs, table, copy);
  doc.body.append(panel);
}

/**
 * Game module for ?bench: after world:ready, measures every variant (or those `query` names) against the game as it is,
 * with the clock running from 14:00 and the camera swaying, shows the table and restores the clock. `loop` gives the
 * game's loop, which does not exist yet when the modules are made. Right after the camera module and before the world:
 * it sways the camera, and what the later modules draw goes by where that is.
 */
export function benchModule(loop: () => BenchLoop, query: string | null = null): GameModule {
  let report: BenchReport | null = null;
  let ready = false;
  let started = false;
  let ctx: CoreContext | null = null;
  /** The frame of the sway the next frame shows; null while nothing is measured. */
  let swayAt: number | null = null;

  const run = async (c: CoreContext): Promise<void> => {
    const { stage, services } = c;
    const all = benchVariants(c);
    const variants = pickVariants(all, query);
    const rounds = variants.length < all.length ? ROUNDS_FEW : ROUNDS_ALL;
    const env: EnvironmentQuery | null = services.has('environment') ? services.get('environment') : null;
    const onFrame = (i: number): void => { swayAt = i; };
    await withBenchClock(env, async (restart) => {
      await settle(SETTLE_MS, SETTLE_FRAMES, nextAnimationFrame);
      const asIs: FrameCost[] = [];
      let applied = false;
      const tracked = variants.map((v): BenchVariant => ({
        name: v.name,
        apply() { applied = true; v.apply(); },
        revert() { applied = false; v.revert(); },
      }));
      const results = await runBench(tracked, async () => {
        const plain = !applied;
        restart();
        const cost = await drawBackToBack(stage, loop(), onFrame);
        if (plain) asIs.push(cost);
        return cost;
      }, rounds);
      restart();
      const pace = await watchPace(onFrame);
      swayAt = null;
      const canvas = stage.renderer.domElement;
      report = {
        backend: stage.backend,
        pixelRatio: stage.pixelRatio,
        width: canvas.width,
        height: canvas.height,
        tier: services.has('quality') ? services.get('quality').tier : null,
        rounds,
        asIs: { ms: median(asIs.map((a) => a.ms)), cpuMs: median(asIs.map((a) => a.cpuMs)), ...pace },
        results,
      };
      showTable(canvas.ownerDocument, report);
    });
  };

  return {
    id: 'bench',
    init(c) {
      ctx = c;
      debugHooks.bench = () => report;
      // world:ready may already have been sent while the world module started.
      ready = c.services.has('world');
      if (!ready) c.events.on('world:ready', () => { ready = true; });
    },
    frame() {
      if (!ctx) return;
      if (ready && !started) {
        started = true;
        run(ctx).catch((err: unknown) => {
          swayAt = null;
          console.error('Bench failed', err);
        });
      }
      if (swayAt !== null) {
        // The camera module has just put the camera where the player stands, so this does not add up.
        const { yaw, along } = sway(swayAt);
        ctx.stage.camera.rotation.y += yaw;
        ctx.stage.camera.translateZ(-along);
      }
    },
  };
}
