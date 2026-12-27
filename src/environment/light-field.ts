/**
 * The light between the buildings (design doc 5.16.5, the ultra tier): how much of the sky a place sees, and what the
 * walls, the ground and the trees round it send on. Probes on three grids round the camera look through the whole
 * campus (light-scene.ts), several hundred of them a frame, and keep what share of the light of the sun, the sky and
 * the street lamps comes to them from where (light-field-shaders.ts). Every frame the shares are made into the light of
 * that moment, and the materials take theirs from the probes round them (light-field-nodes.ts). What stands never
 * moves, so a probe's shares change only as fast as the sun does.
 * Works on a plain GPUDevice: nothing here knows three.
 */
import { BUFFER_USAGE as B, TEXTURE_USAGE as T } from '../core/gpu.ts';
import type { RGB, Vec3Like } from './day-cycle.ts';
import { ALL_PROBES, FIELD_BYTES, FIELD_SHADERS, FIELD_TEXTURE, GRID, LIGHT_NOW_BYTES, PROBE_BYTES, RAYS, SHARE_TEXTURE } from './light-field-shaders.ts';
import { skyMean, skyShare, spreadOver, sweepRays, type SkyNow, type Spread } from './light-field-sky.ts';
import type { LightScene } from './light-scene.ts';

/** The moment: the camera and the height of the ground under it (metres); the way to the light that casts the shadows and what it puts on a surface that faces it; the sky; and how far on the street lamps are, 0 to 1. */
export interface FieldMoment { camera: Vec3Like; ground: number; toSun: Vec3Like; sun: RGB; sky: SkyNow; lamps: number }

/** The least cell of a grid along x, y and z. */
export type Corner = readonly [number, number, number];

/** A share is the mean of this many sweeps, each along rays of its own. */
const AGES = 6;
/** Every probe has its turn within this many frames; sooner for the first few sweeps, each of which takes the light round one more corner. */
const SWEEP = { frames: 96, early: 32, earlies: 4 } as const;
/** The most probes that look in a frame: usually, in the early sweeps, and while there are some that have not looked at all or saw a light that has jumped since. */
const MOST = { usual: 2400, early: 4800, rush: 9000 } as const;
/** The light has jumped when it stands more than this off, radians, from where it stood when the shares were begun anew or last swept. */
const JUMP = 0.07;
/** With nothing changed for so many frames, nothing more is computed. */
const REST = 2 * AGES * SWEEP.frames;
/** The scene is sent to the graphics card in pieces of at most this many bytes a frame. */
const PIECE = 12e6;
/** The grids' floor lies this many cells under the ground at the camera. */
const BELOW = 3;
/** A grid follows the camera once it is this much of a cell farther than it must be. */
const SLACK = 0.25;
/** From one probe to the next in turn: coprime to their number, and small enough for the shader's 32 bits. */
const STRIDE = 10007;
const LIST_BYTES = 16 + MOST.rush * 4;

/** The least cell of the grid with cells of `cell` metres for this camera, given where it was. */
export function cornerFor(was: Corner | null, camera: Vec3Like, ground: number, cell: number): Corner {
  const along = (at: number, before: number | undefined): number => {
    // Where it is right by up to a cell either way it stays.
    if (before !== undefined && at - before > -SLACK && at - before < 1 + SLACK) return before;
    return Math.floor(at);
  };
  return [
    along(camera.x / cell - GRID.x / 2, was?.[0]),
    along(Math.max(ground / cell - BELOW, camera.y / cell - GRID.y / 2), was?.[1]),
    along(camera.z / cell - GRID.z / 2, was?.[2]),
  ];
}

/** How many probes come in when a grid moves from one corner to another. */
function entering(from: Corner, to: Corner): number {
  const stay = [GRID.x, GRID.y, GRID.z].reduce((n, size, k) => n * Math.max(0, size - Math.abs(to[k]! - from[k]!)), 1);
  return GRID.x * GRID.y * GRID.z - stay;
}

/** What the light is traced through, on the graphics card (light-scene.ts). */
export interface Campus { boxes: GPUBuffer; triangles: GPUBuffer; crowns: GPUBuffer; walls: GPUBuffer; lamps: GPUBuffer; crownRoot: number }

export class LightField {
  /** The probes' light of this moment, for the materials (FIELD_TEXTURE). */
  readonly texture: GPUTexture;
  /** What it is made of (SHARE_TEXTURE). */
  readonly shares: GPUTexture;
  /** The grids as the texture holds them. */
  readonly shown: { corner: Corner; there: boolean }[] = GRID.cells.map(() => ({ corner: [0, 0, 0], there: false }));
  /** The light of this moment as a probe with nothing round it has it: the sky above, the ground's colour below. */
  readonly open: Spread = new Float32Array(12);
  /** Every probe has looked at least once: there is light to be shown. */
  ready = false;
  /** Sweeps begun. */
  sweeps = 0;
  /** What the walls and the ground take up. */
  private megabytes = 0;

  private readonly device: GPUDevice;
  private readonly pipes: Record<string, GPUComputePipeline> = {};
  private readonly now: GPUBuffer;
  private readonly worth: GPUBuffer;
  private readonly probes: GPUBuffer;
  private readonly list: GPUBuffer;
  private readonly which: GPUBuffer[];
  private readonly sampler: GPUSampler;
  private scene: Campus | null = null;
  private sending: { to: GPUBuffer; data: Float32Array<ArrayBuffer>; at: number }[] = [];
  private groups: Record<string, GPUBindGroup> = {};

  private corners: Corner[] | null = null;
  private readonly numbers = new ArrayBuffer(FIELD_BYTES);
  private readonly floats = new Float32Array(this.numbers);
  private readonly whole = new Uint32Array(this.numbers);
  private readonly signed = new Int32Array(this.numbers);
  /** Where the light stood at the last sweep, and which light since the start this is. */
  private light: Vec3Like | null = null;
  private lights = 0;
  /** What a probe in the open keeps of the upper half of the sky, as a share of its mean, and of a lower half of 1. */
  private readonly half = { up: new Float32Array(12), down: new Float32Array(12) };
  /** The next probe in turn, and the sweeps begun since the start or the light's last jump. */
  private next = 0;
  private begun = 0;
  /** Probes that may not have looked yet; frames left at full speed; frames since they all have. */
  private fresh = ALL_PROBES;
  private rush = 0;
  private looked = 0;
  private toShow = 0;
  private lastKey = '';
  private same = 0;

  private constructor(device: GPUDevice) {
    this.device = device;
    const texture = (label: string, size: readonly number[]): GPUTexture => device.createTexture({ label, size: [...size], dimension: '3d', format: 'rgba16float', usage: T.STORAGE_BINDING | T.TEXTURE_BINDING | T.COPY_SRC });
    this.texture = texture('light field', FIELD_TEXTURE);
    this.shares = texture('light shares', SHARE_TEXTURE);
    this.now = device.createBuffer({ label: 'light now', size: FIELD_BYTES, usage: B.UNIFORM | B.COPY_DST });
    this.worth = device.createBuffer({ label: 'light worth', size: LIGHT_NOW_BYTES, usage: B.UNIFORM | B.COPY_DST });
    this.probes = device.createBuffer({ label: 'light probes', size: ALL_PROBES * PROBE_BYTES, usage: B.STORAGE | B.COPY_SRC });
    this.list = device.createBuffer({ label: 'light turns', size: LIST_BYTES, usage: B.STORAGE | B.INDIRECT | B.COPY_DST | B.COPY_SRC });
    this.which = GRID.cells.map((_, g) => {
      const buffer = device.createBuffer({ label: 'light grid', size: 16, usage: B.UNIFORM | B.COPY_DST });
      device.queue.writeBuffer(buffer, 0, new Uint32Array([g, 0, 0, 0]));
      return buffer;
    });
    this.sampler = device.createSampler({ magFilter: 'linear', minFilter: 'linear' });
  }

  /** Compiles the shaders. Throws, naming the shader and the line, when one does not compile. */
  static async create(device: GPUDevice): Promise<LightField> {
    const field = new LightField(device);
    await Promise.all(Object.entries(FIELD_SHADERS).map(async ([name, code]) => {
      const module = device.createShaderModule({ label: `light ${name}`, code });
      const wrong = (await module.getCompilationInfo()).messages.filter((m) => m.type === 'error');
      if (wrong.length > 0) throw new Error(`light shader "${name}": ${wrong.map((m) => `line ${m.lineNum}: ${m.message}`).join('; ')}`);
      field.pipes[name] = await device.createComputePipelineAsync({ label: `light ${name}`, layout: 'auto', compute: { module, entryPoint: 'main' } });
    }));
    return field;
  }

  /** The campus to trace light through; it is sent to the graphics card over the next frames. Throws when it is too large for that. */
  load({ nodes, triangles, crowns, walls, lamps, crownRoot }: LightScene): void {
    const most = (this.device.limits as GPUSupportedLimits | undefined)?.maxStorageBufferBindingSize ?? Infinity;
    for (const [what, { byteLength }] of Object.entries({ boxes: nodes, triangles, crowns, walls, lamps })) {
      if (byteLength > most) throw new Error(`the ${what} take ${(byteLength / 1e6).toFixed(0)} MB, more than the ${(most / 1e6).toFixed(0)} MB a buffer of this graphics card holds`);
    }
    this.megabytes = Math.round((nodes.byteLength + triangles.byteLength) / 1e6);
    const buffer = (label: string, data: Float32Array<ArrayBuffer>): GPUBuffer => {
      const to = this.device.createBuffer({ label: `light ${label}`, size: data.byteLength, usage: B.STORAGE | B.COPY_DST });
      this.sending.push({ to, data, at: 0 });
      return to;
    };
    this.scene = { boxes: buffer('boxes', nodes), triangles: buffer('triangles', triangles), crowns: buffer('crowns', crowns), walls: buffer('walls', walls), lamps: buffer('lamps', lamps), crownRoot };
  }

  /** What the light is traced through, once all of it is on the graphics card. */
  get campus(): Campus | null { return this.sending.length === 0 ? this.scene : null; }

  /** One frame's share of the work. */
  advance(m: FieldMoment): void {
    if (!this.scene) return;
    if (this.sending.length > 0) {
      this.send();
      return;
    }
    const was = this.corners;
    this.corners = GRID.cells.map((cell, g) => cornerFor(was?.[g] ?? null, m.camera, m.ground, cell));
    if (was) this.fresh += this.corners.reduce((n, c, g) => n + entering(was[g]!, c), 0);
    const jumped = this.light !== null && Math.acos(Math.min(1, dot(this.light, m.toSun))) > JUMP;
    if (jumped) {
      // The shares were of a light that stood elsewhere: every probe forgets them the next time it looks.
      this.lights = (this.lights + 1) & 0xffff;
      this.fresh = ALL_PROBES;
      this.rush = Math.ceil(ALL_PROBES / MOST.rush);
      this.begun = 0;
    }
    if (this.light === null || jumped || this.next >= ALL_PROBES) this.sweep(m);
    const mean = this.openTo(m.sky);
    if (this.rests(m)) return;

    const early = this.begun <= SWEEP.earlies, turns = Math.ceil(ALL_PROBES / (early ? SWEEP.early : SWEEP.frames));
    const most = !this.ready || this.rush > 0 ? MOST.rush : early ? MOST.early : MOST.usual;
    this.rush = Math.max(0, this.rush - 1);
    this.write(m, most, turns);
    const { device } = this, encoder = device.createCommandEncoder({ label: 'light field' });
    device.queue.writeBuffer(this.list, 0, new Uint32Array(4));
    if (this.fresh > 0) this.pass(encoder, 'fresh', ALL_PROBES / 64);
    // Until all have looked once none has a second turn.
    if (this.ready) this.pass(encoder, 'due', Math.ceil(turns / 64));
    this.pass(encoder, 'trim', 1);
    this.pass(encoder, 'trace', null);
    if (this.ready) this.next += turns;
    this.fresh = Math.max(0, this.fresh - most);

    const moved = this.shown.findIndex(({ corner, there }, g) => !there || corner.some((v, k) => v !== this.corners![g]![k]));
    const show = moved >= 0 ? moved : this.toShow++ % GRID.cells.length;
    this.pass(encoder, 'show', GRID.x / 4, GRID.z / 4, GRID.y / 4, show);
    this.shown[show] = { corner: this.corners[show]!, there: true };
    device.queue.writeBuffer(this.worth, 0, new Float32Array([...m.sun, 0, ...mean, 0, m.lamps, 0, 0, 0]));
    this.pass(encoder, 'lay', GRID.x / 4, GRID.z / 4, (GRID.y * GRID.cells.length) / 4);
    device.queue.submit([encoder.finish()]);
    // Each grid is laid out once more after the last probe has looked; then the next sweep begins.
    if (!this.ready && this.fresh === 0 && ++this.looked > GRID.cells.length) {
      this.ready = true;
      this.next = ALL_PROBES;
    }
  }

  /** For the debug hook. */
  status(): Record<string, unknown> {
    return { ready: this.ready, sweeps: this.sweeps, fresh: this.fresh, sending: this.sending.length, megabytes: this.megabytes, resting: this.same > REST, grids: this.shown.map((s) => s.corner.join()) };
  }

  dispose(): void {
    this.sending = [];
    this.texture.destroy();
    this.shares.destroy();
    const { boxes, triangles, crowns, walls, lamps } = this.scene ?? {};
    for (const b of [this.now, this.worth, this.probes, this.list, ...this.which, boxes, triangles, crowns, walls, lamps]) b?.destroy();
    this.scene = null;
  }

  private send(): void {
    const piece = this.sending[0]!, count = Math.min(piece.data.length - piece.at, PIECE / 4);
    this.device.queue.writeBuffer(piece.to, piece.at * 4, piece.data, piece.at, count);
    piece.at += count;
    if (piece.at < piece.data.length) return;
    this.sending.shift();
    if (this.sending.length === 0) this.bindAll();
  }

  private bindAll(): void {
    const bind = (name: string, entries: Record<number, GPUBindingResource>): GPUBindGroup =>
      this.device.createBindGroup({ label: `light ${name}`, layout: this.pipes[name]!.getBindGroupLayout(0), entries: Object.entries(entries).map(([b, resource]) => ({ binding: Number(b), resource })) });
    const now = { buffer: this.now }, probes = { buffer: this.probes }, list = { buffer: this.list }, { boxes, triangles, crowns, lamps } = this.scene!;
    this.groups = {
      fresh: bind('fresh', { 0: now, 1: probes, 2: list }),
      due: bind('due', { 0: now, 1: probes, 2: list }),
      trim: bind('trim', { 0: now, 2: list }),
      trace: bind('trace', { 0: now, 1: probes, 2: list, 3: { buffer: boxes }, 4: { buffer: triangles }, 5: { buffer: crowns }, 6: this.shares.createView(), 7: this.sampler, 8: { buffer: lamps } }),
      lay: bind('lay', { 0: { buffer: this.worth }, 1: this.shares.createView(), 2: this.texture.createView() }),
      ...Object.fromEntries(this.which.map((buffer, g) => [`show ${g}`, bind('show', { 0: now, 1: probes, 2: { buffer }, 3: this.shares.createView() })])),
    };
  }

  /** `x` null: as many workgroups as the list says. */
  private pass(encoder: GPUCommandEncoder, name: string, x: number | null, y = 1, z = 1, grid?: number): void {
    const pass = encoder.beginComputePass({ label: `light ${name}` });
    pass.setPipeline(this.pipes[name]!);
    pass.setBindGroup(0, this.groups[grid === undefined ? name : `${name} ${grid}`]!);
    if (x === null) pass.dispatchWorkgroupsIndirect(this.list, 0);
    else pass.dispatchWorkgroups(x, y, z);
    pass.end();
  }

  /** Begins a sweep: rays of its own, and the sky along them. */
  private sweep(m: FieldMoment): void {
    const rays = sweepRays(this.sweeps++), { light } = skyShare(m.sky, rays);
    this.next = 0;
    this.light = { x: m.toSun.x, y: m.toSun.y, z: m.toSun.z };
    this.floats.set(rays, AT.rays);
    this.floats.set(light, AT.sky);
    const up = light.slice(), down = light.slice();
    for (let i = 0; i < RAYS * 4; i++) {
      const above = rays[(i & ~3) + 1]! >= 0;
      if (!above) up[i] = 0;
      down[i] = above ? 0 : 1;
    }
    this.begun++;
    for (const [kept, fresh] of [[this.half.up, spreadOver(rays, up)], [this.half.down, spreadOver(rays, down)]] as const) {
      for (let i = 0; i < kept.length; i++) kept[i]! += (fresh[i]! - kept[i]!) / Math.min(this.begun, AGES);
    }
    // For the shader: the sky's share in the open, the ground under it included.
    this.floats.set(spreadOver(rays, light), AT.open);
  }

  /** Brings the light in the open to this moment; returns the sky's mean light. */
  private openTo(sky: SkyNow): RGB {
    const mean = skyMean(sky);
    for (let i = 0; i < this.open.length; i++) {
      const k = (i >> 2) as 0 | 1 | 2;
      this.open[i] = this.half.up[i]! * mean[k] + this.half.down[i]! * sky.under[k];
    }
    return mean;
  }

  /** Whether another look would show nothing new: the clock is held and the camera stands. */
  private rests(m: FieldMoment): boolean {
    const { mean } = m.sky.to;
    const key = [m.toSun.x, m.toSun.y, m.toSun.z, m.lamps, m.sky.mix, m.sky.lift, m.sky.night, ...m.sun, ...mean, ...m.sky.under].map((v) => v.toPrecision(4)).concat(this.corners!.map((c) => c.join())).join();
    this.same = key === this.lastKey ? this.same + 1 : 0;
    this.lastKey = key;
    return this.same > REST;
  }

  private write(m: FieldMoment, most: number, turns: number): void {
    const { floats, whole, signed } = this;
    floats.set([m.toSun.x, m.toSun.y, m.toSun.z, m.lamps]);
    whole.set([this.next, Math.min(turns, Math.max(0, ALL_PROBES - this.next)), STRIDE, this.sweeps, this.scene!.crownRoot, this.lights, most, AGES], AT.turn);
    this.corners!.forEach((c, g) => signed.set([...c, 0], AT.corner + g * 4));
    this.shown.forEach((s, g) => signed.set([...s.corner, s.there ? 1 : 0], AT.shown + g * 4));
    this.device.queue.writeBuffer(this.now, 0, floats);
  }
}

const dot = (a: Vec3Like, b: Vec3Like): number => a.x * b.x + a.y * b.y + a.z * b.z;

/** Where the parts of the shaders' struct Field begin, in floats. */
const GRIDS = GRID.cells.length;
const AT = { turn: 4, open: 12, corner: 24, shown: 24 + 4 * GRIDS, rays: 24 + 8 * GRIDS, sky: 24 + 8 * GRIDS + 4 * RAYS } as const;
