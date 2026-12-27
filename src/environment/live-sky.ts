/**
 * The live sky on the GPU (design doc 5.16.3): the air and clouds with depth, computed a little every frame into a
 * panorama of the upper half of the world. When one is finished the picture fades over to it while the next is begun,
 * so the cost of a frame is even and does not depend on where the camera looks. With each panorama come the clouds'
 * shadow on the campus and a reading of how bright the sky is all round, from which the lights are set (sky-look.ts).
 * Works on a plain GPUDevice: nothing here knows three.
 */
import { BUFFER_USAGE as B, MAP_READ, TEXTURE_USAGE as T } from '../core/gpu.ts';
import type { Vec3Like } from './day-cycle.ts';
import { GROUND, SUN_ABOVE, readSky, skyLight, type SkyReading } from './sky-look.ts';
import { METER, NOISE, SHADERS, SHADOW, TABLE } from './sky-shaders.ts';
import type { SkyWeather } from './sky-weather.ts';

/** The moment to compute: where the lights stand, the moon's light on the clouds as a share of the sun's, and where the camera is (metres). */
export interface SkyMoment { sun: Vec3Like; moon: Vec3Like; moonlight: number; camera: Vec3Like }

export interface SkyState {
  panorama: GPUTexture; shadow: GPUTexture;
  /** Where the clouds had drifted to and the camera stood, km. */
  drift: [number, number]; camera: [number, number];
  /** The sun's altitude, degrees, in whose light the panorama is; and that in whose light its reading is, taken when it was done. */
  at: number; readAt: number;
  reading: SkyReading | null;
  /** Which computation this holds; a reading of an earlier one that comes back late is dropped. */
  turn: number;
}

/** The quality tier's say: the panorama's width in texels (its height is a quarter) and the frames one is spread over, at 60 a second; at fewer each does more. */
export interface LiveSkySize { width: number; frames: number }

/** A jump in time is caught up with in this many frames. */
const RUSH_FRAMES = 5;
/** ... and faded to over this many at 60 a second, a quarter of a second: nothing changes at a stroke. */
const RUSH_FADE = 15;
/** A panorama is done this many frames before it is due, so its reading is back in time. */
const READ_FRAMES = 8;
/** How much of the last panorama goes into the next. */
const KEEP = 0.5;
/** Panoramas computed after everything has come to rest, which take the grain out. */
const SETTLE = 5;
/** The height the sky is seen from, km. */
const EYE_KM = 0.12;
/** The moon lights the clouds once the sun is this low (sine of the altitude): six degrees under, where it has left them. */
const MOON_BELOW = -0.1045;
/** The clear sky is made again whenever the sun has moved this much (sine of the altitude): a two-hundredth of a degree, in which the light of dawn grows by less than a hundredth. It is a small table. */
const SUN_STEP = 0.0001;

/** The altitude of the sun, degrees. */
const altitudeOf = (m: SkyMoment): number => (Math.asin(Math.min(1, Math.max(-1, m.sun.y))) * 180) / Math.PI;

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export class LiveSky {
  /** The clear sky (sky-shaders.ts, VIEW). */
  readonly view: GPUTexture;
  /** The clouds' shadow on the campus as it lies now (SHADOW km round the origin): r what the cumulus let through, g the high layer. */
  readonly shade: GPUTexture;
  /** The panorama being faded from, the one being faded to, and how far along that is. */
  from: SkyState; to: SkyState;
  mix = 1;
  /** Drift of the clouds now, km. */
  readonly drift: [number, number] = [0, 0];
  /** Panoramas shown since the start. */
  finished = 0;
  /** Hurried fades, after a jump in time, that have come to their end. */
  hurried = 0;

  private readonly device: GPUDevice;
  private width: number;
  private frames: number;
  private states: SkyState[];
  /** The states of the size before, freed once the first sky of the new size is faded in. */
  private retired: SkyState[] = [];
  private readonly uniforms: GPUBuffer;
  private readonly liveUniforms: GPUBuffer;
  private readonly jobs: GPUBuffer;
  private readonly blends: GPUBuffer;
  /** The clear sky's light on the clouds: now, and as it was when the panorama under way was begun, for all of it to be in one light. */
  private readonly clear: GPUBuffer;
  private readonly clearThen: GPUBuffer;
  private readonly cells: GPUBuffer;
  private readonly pipes: Record<string, GPUComputePipeline> = {};
  private readonly tables: { t: GPUTexture; m: GPUTexture };
  private readonly noise: { shape: GPUTexture; detail: GPUTexture; flat: GPUTexture };
  private readonly clampS: GPUSampler;
  private readonly repeatS: GPUSampler;
  private readonly panoramaS: GPUSampler;
  /** The panorama's 8 x 8 workgroups: how many, how many across, and the step they are done in, which scatters them. */
  private groups: { total: number; across: number; stride: number };
  private job: { state: SkyState; done: number; rush: boolean; group: GPUBindGroup } | null = null;
  private waiting: SkyState | null = null;
  private wantsJump = true;
  private jumpedTo = false;
  /** The fade under way is to be over quickly: the clock was set by hand. */
  private hurry = false;
  private seed = 0;
  private same = 0;
  private lastKey = '';
  private sinceSwap = 0;
  private tablesHaze = -1;
  private viewSun: number | null = null;
  /** The sun's altitude in the frame under way, degrees. */
  private altitude = 0;

  private constructor(device: GPUDevice, { width, frames }: LiveSkySize) {
    this.device = device;
    this.width = width;
    this.frames = frames;
    this.states = this.makeStates(width);
    this.groups = scatter(width);
    this.from = this.to = this.states[0]!;
    this.tables = { t: this.flat('sky: sunlight', ...TABLE.transmittance), m: this.flat('sky: many times scattered', ...TABLE.multi) };
    this.view = this.flat('sky: clear', ...TABLE.view);
    this.shade = this.flat('cloud shadow now', SHADOW.size, SHADOW.size);
    const solid = (label: string, size: number, levels: number): GPUTexture =>
      device.createTexture({ label, size: [size, size, size], dimension: '3d', format: 'r8unorm', mipLevelCount: levels, usage: T.TEXTURE_BINDING | T.COPY_DST });
    this.noise = { shape: solid('cloud shape', NOISE.shape.size, 4), detail: solid('cloud detail', NOISE.detail.size, 4), flat: this.flat('cloud fields', NOISE.flat.size, NOISE.flat.size) };
    this.uniforms = device.createBuffer({ label: 'sky job', size: UNIFORM_BYTES, usage: B.UNIFORM | B.COPY_DST });
    this.liveUniforms = device.createBuffer({ label: 'sky now', size: UNIFORM_BYTES, usage: B.UNIFORM | B.COPY_DST });
    this.jobs = device.createBuffer({ label: 'sky share', size: 32, usage: B.UNIFORM | B.COPY_DST });
    this.blends = device.createBuffer({ label: 'cloud shadow fade', size: 32, usage: B.UNIFORM | B.COPY_DST });
    this.clear = device.createBuffer({ label: 'clear sky', size: CLEAR_BYTES, usage: B.STORAGE | B.COPY_SRC });
    this.clearThen = device.createBuffer({ label: 'clear sky at the start', size: CLEAR_BYTES, usage: B.STORAGE | B.COPY_DST });
    this.cells = device.createBuffer({ label: 'sky reading', size: METER.sectors * (METER.bands + 1) * 16, usage: B.STORAGE | B.COPY_SRC });
    this.clampS = device.createSampler({ magFilter: 'linear', minFilter: 'linear' });
    this.repeatS = device.createSampler({ magFilter: 'linear', minFilter: 'linear', mipmapFilter: 'linear', addressModeU: 'repeat', addressModeV: 'repeat', addressModeW: 'repeat' });
    this.panoramaS = device.createSampler({ magFilter: 'linear', minFilter: 'linear', addressModeU: 'repeat', addressModeV: 'clamp-to-edge' });
  }

  /** Compiles the shaders and lays out the noise the clouds are made of. Throws, naming the shader and the line, when one does not compile. */
  static async create(device: GPUDevice, size: LiveSkySize): Promise<LiveSky> {
    const sky = new LiveSky(device, size);
    await Promise.all(Object.entries(SHADERS).map(async ([name, code]) => {
      const module = device.createShaderModule({ label: `sky ${name}`, code });
      const wrong = (await module.getCompilationInfo()).messages.filter((m) => m.type === 'error');
      if (wrong.length > 0) throw new Error(`sky shader "${name}": ${wrong.map((m) => `line ${m.lineNum}: ${m.message}`).join('; ')}`);
      sky.pipes[name] = await device.createComputePipelineAsync({ label: `sky ${name}`, layout: 'auto', compute: { module, entryPoint: 'main' } });
    }));
    sky.buildNoise();
    return sky;
  }

  /** How far the clouds overhead have moved, seen from the camera, since `state` was computed, km (x, z). */
  movedSince(state: SkyState, camera: Vec3Like): [number, number] {
    return [this.drift[0] - state.drift[0] - (camera.x / 1000 - state.camera[0]), this.drift[1] - state.drift[1] - (camera.z / 1000 - state.camera[1])];
  }

  /** How many times as light as in `state`'s panorama the sky is now: the sun has moved on since it was begun. */
  grownSince(state: SkyState): number { return skyLight(this.altitude) / skyLight(state.at); }

  /** Every panorama there is, those of a size on its way out included. */
  get panoramas(): GPUTexture[] { return [...this.states, ...this.retired].map((s) => s.panorama); }

  /** The clock was set by hand: the fade under way is hurried to its end, the next panorama is done over a few frames and faded to as quickly. */
  jump(): void { this.wantsJump = this.hurry = true; }

  /** Another size (a change of the quality tier). The sky of the old size stays until the first of the new one is done. */
  setSize({ width, frames }: LiveSkySize): void {
    this.frames = frames;
    if (width === this.width) return;
    this.width = width;
    this.retired.push(...this.states);
    this.states = this.makeStates(width);
    this.groups = scatter(width);
    this.job = null;
    this.waiting = null;
    this.jump();
  }

  /**
   * One frame's share of the work, after `dt` seconds of wind and `passed` seconds since the last. A held clock (`dt` 0)
   * lets the sky settle: once nothing moves, nothing more is computed.
   */
  advance(dt: number, m: SkyMoment, w: SkyWeather, passed = 1 / 60): void {
    const { device } = this;
    /** The frames at 60 a second this one stands for: what is spread takes as long at any frame rate, but no longer than so many frames at a quicker one. */
    const beats = Math.max(1, passed * 60);
    this.altitude = altitudeOf(m);
    this.drift[0] += (w.wind[0] * dt) / 1000;
    this.drift[1] += (w.wind[1] * dt) / 1000;
    const encoder = device.createCommandEncoder({ label: 'sky' });
    const u = { buffer: this.liveUniforms };

    if (this.tablesHaze !== w.haze) {
      this.tablesHaze = w.haze;
      this.viewSun = null;
      this.write(this.liveUniforms, m, w, 0, [0, 0]);
      this.pass(encoder, 'transmittance', this.bind('transmittance', { 0: u, 2: this.tables.t.createView() }), TABLE.transmittance[0] / 8, TABLE.transmittance[1] / 8);
      this.pass(encoder, 'multi', this.bind('multi', { 0: u, 1: this.clampS, 3: this.tables.t.createView(), 4: this.tables.m.createView() }), TABLE.multi[0] / 8, TABLE.multi[1] / 8);
    }
    // The clear sky follows the sun itself, not the panoramas.
    if (this.viewSun === null || Math.abs(this.viewSun - m.sun.y) > SUN_STEP) {
      this.viewSun = m.sun.y;
      this.write(this.liveUniforms, m, w, 0, [0, 0]);
      this.pass(encoder, 'view', this.bind('view', { 0: u, 1: this.clampS, 3: this.tables.t.createView(), 5: this.tables.m.createView(), 6: this.view.createView() }), TABLE.view[0] / 8, Math.ceil(TABLE.view[1] / 8));
      this.pass(encoder, 'clear', this.bind('clear', { 1: this.clampS, 2: this.view.createView(), 3: { buffer: this.clear } }), 1);
    }

    if (this.wantsJump) {
      if (this.job && !this.job.rush) this.job = null;
      if (this.waiting && !this.jumpedTo) this.waiting = null;
    }
    this.sinceSwap += beats;
    this.fade(beats);
    // Only once the last fade is over: what is faded from is one panorama.
    if (this.mix === 1 && this.waiting?.reading && (this.jumpedTo || this.sinceSwap >= this.frames - ROUNDING)) this.swap();

    if (!this.job && !this.waiting && this.stale(m, w)) this.begin(encoder, m, w);
    if (this.job) this.share(encoder, beats);
    const { from, to } = this;
    device.queue.writeBuffer(this.blends, 0, new Float32Array([
      this.drift[0] - from.drift[0], this.drift[1] - from.drift[1], this.mix, 0, this.drift[0] - to.drift[0], this.drift[1] - to.drift[1], 0, 0,
    ]));
    this.pass(encoder, 'blend', this.bind('blend', {
      0: { buffer: this.blends }, 1: this.clampS, 2: from.shadow.createView(), 3: to.shadow.createView(), 4: this.shade.createView(),
    }), SHADOW.size / 8, SHADOW.size / 8);
    device.queue.submit([encoder.finish()]);
  }

  dispose(): void {
    this.job = this.waiting = null;
    this.free(this.states);
    this.free(this.retired);
    for (const t of [this.view, this.shade, ...Object.values(this.tables), ...Object.values(this.noise)]) t.destroy();
    for (const b of [this.uniforms, this.liveUniforms, this.jobs, this.blends, this.clear, this.clearThen, this.cells]) b.destroy();
  }

  private flat(label: string, w: number, h: number): GPUTexture {
    return this.device.createTexture({ label, size: [w, h], format: 'rgba16float', usage: T.STORAGE_BINDING | T.TEXTURE_BINDING });
  }

  private makeStates(width: number): SkyState[] {
    return [0, 1, 2].map((i) => ({
      panorama: this.flat(`sky panorama ${i}`, width, width / 4), shadow: this.flat(`cloud shadow ${i}`, SHADOW.size, SHADOW.size),
      drift: [0, 0], camera: [0, 0], at: 0, readAt: 0, reading: null, turn: 0,
    }));
  }

  private free(states: SkyState[]): void {
    for (const s of states) {
      s.panorama.destroy();
      s.shadow.destroy();
    }
    states.length = 0;
  }

  private bind(name: string, entries: Record<number, GPUBindingResource>): GPUBindGroup {
    return this.device.createBindGroup({ label: `sky ${name}`, layout: this.pipes[name]!.getBindGroupLayout(0), entries: Object.entries(entries).map(([b, resource]) => ({ binding: Number(b), resource })) });
  }

  private pass(encoder: GPUCommandEncoder, name: string, group: GPUBindGroup, x: number, y = 1, z = 1): void {
    const pass = encoder.beginComputePass({ label: `sky ${name}` });
    pass.setPipeline(this.pipes[name]!);
    pass.setBindGroup(0, group);
    pass.dispatchWorkgroups(x, y, z);
    pass.end();
  }

  private buildNoise(): void {
    const { device } = this, ROW = 256;
    const flat = device.createCommandEncoder();
    this.pass(flat, 'flat', this.bind('flat', { 0: this.noise.flat.createView() }), NOISE.flat.size / 8, NOISE.flat.size / 8);
    device.queue.submit([flat.finish()]);
    for (const name of ['shape', 'detail'] as const) {
      const texture = this.noise[name];
      for (let level = 0, size: number = NOISE[name].size; level < texture.mipLevelCount; level++, size /= 2) {
        // One-byte texels cannot be written by a shader: they go through a buffer, its rows padded to 256 bytes.
        const bytes = device.createBuffer({ size: ROW * size * size, usage: B.STORAGE | B.COPY_SRC });
        const tile = device.createBuffer({ size: 16, usage: B.UNIFORM | B.COPY_DST });
        device.queue.writeBuffer(tile, 0, new Uint32Array([size, ROW, 0, 0]));
        const pipe = level === 0 ? name : 'halve';
        const entries: Record<number, GPUBindingResource> = { 0: { buffer: tile }, 1: { buffer: bytes } };
        if (level > 0) entries[2] = texture.createView({ baseMipLevel: level - 1, mipLevelCount: 1 });
        const encoder = device.createCommandEncoder();
        this.pass(encoder, pipe, this.bind(pipe, entries), Math.ceil(size / 32), Math.ceil(size / 8), size);
        encoder.copyBufferToTexture({ buffer: bytes, bytesPerRow: ROW, rowsPerImage: size }, { texture, mipLevel: level }, [size, size, size]);
        device.queue.submit([encoder.finish()]);
        bytes.destroy();
        tile.destroy();
      }
    }
  }

  /** The uniforms every shader shares (sky-shaders.ts, struct Sky). */
  private write(buffer: GPUBuffer, m: SkyMoment, w: SkyWeather, keep: number, shift: [number, number], grown = 1): void {
    const bySun = m.sun.y > MOON_BELOW, light = bySun ? m.sun : m.moon;
    const cam: [number, number] = [m.camera.x / 1000, m.camera.z / 1000];
    // The high layer moves faster by its height.
    const lift = w.highAt / ((w.base + w.top) / 2);
    this.device.queue.writeBuffer(buffer, 0, new Float32Array([
      m.sun.x, m.sun.y, m.sun.z, grown,
      light.x, light.y, light.z, bySun ? 1 : m.moonlight,
      this.width, this.width / 4, EYE_KM, (this.seed * 0.6180339887) % 1,
      cam[0] - this.drift[0], cam[1] - this.drift[1], cam[0] - this.drift[0] * lift, cam[1] - this.drift[1] * lift,
      w.base, w.top, w.cover, w.density,
      w.highAt, w.highCover, w.highDepth, keep,
      ...SUN_ABOVE, w.haze,
      ...GROUND, w.lane,
      shift[0], shift[1], cam[0], cam[1],
    ]));
  }

  /** Whether another panorama would show anything new. A held clock settles after a few, which take the grain out. */
  private stale(m: SkyMoment, w: SkyWeather): boolean {
    const key = [m.sun.x, m.sun.y, m.camera.x / 20, m.camera.z / 20, m.camera.y / 20, this.drift[0], this.drift[1], w.cover, w.highCover].map((v) => v.toFixed(3)).join();
    this.same = key === this.lastKey ? this.same + 1 : 0;
    this.lastKey = key;
    return this.wantsJump || this.same < SETTLE;
  }

  /** Starts the next panorama from the sky as it is now. */
  private begin(encoder: GPUCommandEncoder, m: SkyMoment, w: SkyWeather): void {
    const state = this.states.find((s) => s !== this.from && s !== this.to)!;
    const rush = this.wantsJump, last = this.to;
    this.wantsJump = false;
    this.seed++;
    state.drift = [...this.drift];
    state.camera = [m.camera.x / 1000, m.camera.z / 1000];
    state.at = this.altitude;
    state.reading = null;
    state.turn = this.seed;
    this.write(this.uniforms, m, w, rush || this.finished === 0 ? 0 : KEEP, this.movedSince(last, m.camera), this.grownSince(last));
    encoder.copyBufferToBuffer(this.clear, 0, this.clearThen, 0, CLEAR_BYTES);
    const { t, m: many } = this.tables, { shape, detail, flat } = this.noise;
    const group = this.bind('clouds', {
      0: { buffer: this.uniforms }, 1: this.clampS, 3: t.createView(), 5: many.createView(), 7: this.repeatS, 8: shape.createView(), 9: detail.createView(),
      10: flat.createView(), 11: state.panorama.createView(), 12: last.panorama.createView(), 13: { buffer: this.jobs }, 14: { buffer: this.clearThen }, 15: this.panoramaS,
    });
    this.job = { state, done: 0, rush, group };
  }

  /** One frame's share of the panorama under way; with the last share, its shadow on the ground and its reading. */
  private share(encoder: GPUCommandEncoder, beats: number): void {
    const job = this.job!, { total, across, stride } = this.groups;
    const count = Math.min(total - job.done, Math.ceil(total / (job.rush ? RUSH_FRAMES : (this.frames - READ_FRAMES) / beats)));
    this.device.queue.writeBuffer(this.jobs, 0, new Uint32Array([job.done, stride, total, across]));
    this.device.queue.writeBuffer(this.jobs, 16, new Float32Array([this.grownSince(job.state)]));
    this.pass(encoder, 'clouds', job.group, count);
    job.done += count;
    if (job.done < total) return;
    const { state } = job, u = { buffer: this.uniforms };
    this.pass(encoder, 'shadow', this.bind('shadow', {
      0: u, 7: this.repeatS, 8: this.noise.shape.createView(), 9: this.noise.detail.createView(), 10: this.noise.flat.createView(), 11: state.shadow.createView(),
    }), SHADOW.size / 8, SHADOW.size / 8);
    this.pass(encoder, 'meter', this.bind('meter', {
      0: u, 1: this.clampS, 2: state.panorama.createView(), 3: this.view.createView(), 4: state.shadow.createView(), 5: { buffer: this.cells }, 6: { buffer: this.jobs },
    }), METER.sectors, METER.bands + 1);
    state.readAt = this.altitude;
    const { turn } = state;
    const back = this.device.createBuffer({ size: this.cells.size, usage: B.MAP_READ | B.COPY_DST });
    encoder.copyBufferToBuffer(this.cells, 0, back, 0, this.cells.size);
    this.jumpedTo = job.rush;
    this.job = null;
    this.waiting = state;
    // After this frame's commands are handed over.
    queueMicrotask(() => {
      back.mapAsync(MAP_READ).then(() => {
        if (state.turn === turn) state.reading = readSky(new Float32Array(back.getMappedRange().slice(0)));
        back.destroy();
      }, () => { /* The device is gone or the buffer was freed: this sky is not shown. */ });
    });
  }

  /** Moves the fade under way on by a frame that stands for `beats`. */
  private fade(beats: number): void {
    if (this.mix < 1) {
      this.mix += beats / (this.hurry ? RUSH_FADE : this.frames);
      if (this.mix < 1 - ROUNDING) return;
      this.mix = 1;
      if (this.hurry) {
        this.hurried++;
        this.from = this.to;
      }
    }
    if (!this.wantsJump && !this.job?.rush && !this.jumpedTo) this.hurry = false;
    // Those of the size before are done with once the fade from them is.
    if (this.retired.length > 0 && this.from === this.to && !this.retired.includes(this.to)) this.free(this.retired);
  }

  private swap(): void {
    const next = this.waiting!;
    this.waiting = null;
    // The very first is there at once: before it there is nothing to fade from.
    this.from = this.finished === 0 ? next : this.to;
    this.to = next;
    this.mix = this.from === next ? 1 : 0;
    this.jumpedTo = false;
    this.sinceSwap = 0;
    this.finished++;
  }
}

/** What a sum of many small shares may lack of the whole. */
const ROUNDING = 1e-6;

const UNIFORM_BYTES = 9 * 16, CLEAR_BYTES = 32;

/** The workgroups of a panorama this wide, and a step coprime to their number near the golden section of it: done in that order, every frame's share holds as much cloud as the next. */
function scatter(width: number): { total: number; across: number; stride: number } {
  const across = width / 8, total = across * (width / 32);
  let stride = Math.round(total * 0.6180339887);
  while (gcd(stride, total) !== 1) stride++;
  return { total, across, stride };
}
