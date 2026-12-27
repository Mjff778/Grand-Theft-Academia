/**
 * Where everything of a road closure stands (spec 5.10), modelled on real closures: police cruisers parked
 * nose to tail across the way behind tape; Type III barricades, drums, Jersey barriers and a dug-up road; a film
 * crew's crowd barriers, cones, light stands, camera and cube trucks; a fire pumper parked across the way with hose
 * lines run out behind it; an ambulance with its doors open, a stretcher beside it and a cruiser.
 *
 * Each object has a footprint, and nothing is placed where it would meet another object: not within its own
 * closure (closureItems), and in the world not in a building, a neighbouring closure or street furniture
 * (placeClosures). Pure TypeScript.
 */
import { VEHICLE_DIMS, type VehicleKind } from '../vehicle-models/dims.ts';
import { Occupancy, rectNearPoint, rectsOverlap, type Rect } from './footprint.ts';
import { BARRIER_SETBACK, EXIT_FENCE_MARGIN, fromFlat, PROP_STRIDE, type BarrierKind, type PackBarrier, type PropKind } from './pack-format.ts';
import type { XZ } from './ring.ts';

/** The printed signs; each takes one cell of the sign atlas. */
export type SignFace = 'road-closed' | 'filming' | 'sidewalk-closed' | 'detour';

/**
 * One box in a closure's frame: u across the way (right of facing), v along it (outward), y up; metres, centre and size.
 * `turn`: the box is turned this far (radians) about y, its w axis from +u toward +v.
 * `sign`: the box's faces are printed with this cell of the sign atlas.
 */
export interface BarrierBox {
  u: number; v: number; y: number; w: number; d: number; h: number; colour: string;
  turn?: number; sign?: SignFace;
}

/** The modelled vehicles a closure parks, each drawn from its own geometry at the item's place and turn. */
export const CLOSURE_MODELS = ['cruiser', 'cube-truck', 'fire-truck', 'ambulance'] as const satisfies readonly VehicleKind[];
export type ClosureModel = (typeof CLOSURE_MODELS)[number];

/**
 * One object of a closure: its footprint (centre u, v; `len` along its turn, `wid` across) and what it is made of.
 * line: part of the line that closes the way (tape, barricades, crowd barriers, Jersey barriers): line items may abut.
 * flat: lies on the road (a dug-up patch, a steel plate): only walls stop it.
 */
export interface ClosureItem {
  u: number; v: number; turn: number; len: number; wid: number;
  boxes: BarrierBox[];
  model?: ClosureModel;
  line?: boolean;
  flat?: boolean;
}

/** Clearance (m) kept between objects. */
export const ITEM_GAP = 0.15;

const ORANGE = '#e8742a';
const WHITE = '#f2f2ee';
const SIGN_WHITE = '#ffffff';
const TYRE = '#1b1d1f';
const BLACK = '#1c1e20';
const GLASS = '#25303a';
const STEEL = '#8c8f92';
const TAPE = '#f5d90a';
const FILM_YELLOW = '#f2c418';
const CONCRETE = '#b8b5ad';
const CONE = 0.35;
const DRUM = 0.75;

/** A box standing on the ground: y given as its foot. */
const standing = (u: number, v: number, foot: number, w: number, d: number, h: number, colour: string, extra: Partial<BarrierBox> = {}): BarrierBox =>
  ({ u, v, y: foot + h / 2, w, d, h, colour, ...extra });

/** Car-local part: a along the vehicle (nose +a), b across it, foot, length (along a), width (along b), height. */
type Part = [a: number, b: number, foot: number, len: number, wid: number, h: number, colour: string, extra?: Partial<BarrierBox>];

/** Vehicle-local parts placed at (cu, cv), the nose turned `turn` radians from +u toward +v. */
function placed(parts: readonly Part[], cu: number, cv: number, turn: number): BarrierBox[] {
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  return parts.map(([a, b, foot, len, wid, h, colour, extra]) =>
    ({ u: cu + a * c - b * s, v: cv + a * s + b * c, y: foot + h / 2, w: len, d: wid, h, colour, turn, ...extra }));
}

const { length: CRUISER_LENGTH, width: CRUISER_WIDTH } = VEHICLE_DIMS.cruiser;
const { length: TRUCK_LENGTH, width: TRUCK_WIDTH } = VEHICLE_DIMS['cube-truck'];
const { length: FIRE_TRUCK_LENGTH, width: FIRE_TRUCK_WIDTH } = VEHICLE_DIMS['fire-truck'];
const { length: AMBULANCE_LENGTH, width: AMBULANCE_WIDTH } = VEHICLE_DIMS.ambulance;

/** Mini excavator: tracks, house and cab, the arm out over the nose and the bucket down. Its footprint is the tracks. */
const EXCAVATOR: readonly Part[] = [
  [0, -0.7, 0, 2.2, 0.4, 0.5, TYRE],
  [0, 0.7, 0, 2.2, 0.4, 0.5, TYRE],
  [-0.1, 0, 0.5, 1.8, 1.5, 0.7, '#e8b21a'],
  [-0.3, -0.25, 1.2, 0.9, 0.9, 1.0, GLASS],
  [-0.3, -0.25, 2.2, 0.95, 0.95, 0.06, '#e8b21a'],
  [1.5, 0.3, 1.3, 1.8, 0.25, 0.25, '#e8b21a'],
  [2.35, 0.3, 0.25, 0.25, 0.25, 1.1, '#e8b21a'],
  [2.55, 0.3, 0.1, 0.5, 0.6, 0.4, '#3a3c3e'],
];

/** Across-the-way extent (m) of a footprint turned `t` from +u. */
const acrossOf = (len: number, wid: number, t: number): number => len * Math.abs(Math.cos(t)) + wid * Math.abs(Math.sin(t));
/** Along-the-way extent (m) of a footprint turned `t` from +u. */
const alongOf = (len: number, wid: number, t: number): number => len * Math.abs(Math.sin(t)) + wid * Math.abs(Math.cos(t));

/** The centres of n equal slots that fill [−half, half]. */
const spread = (half: number, n: number): number[] => Array.from({ length: n }, (_, k) => -half + ((k + 0.5) * 2 * half) / n);

const item = (u: number, v: number, turn: number, len: number, wid: number, boxes: BarrierBox[], extra: Partial<ClosureItem> = {}): ClosureItem =>
  ({ u, v, turn, len, wid, boxes, ...extra });

/** Traffic cone: orange, a white collar, a black square base. */
const cone = (u: number, v: number, extra: Partial<ClosureItem> = {}): ClosureItem => item(u, v, 0, CONE, CONE, [
  standing(u, v, 0, CONE, CONE, 0.04, TYRE),
  standing(u, v, 0.04, 0.22, 0.22, 0.4, ORANGE),
  standing(u, v, 0.44, 0.15, 0.15, 0.12, WHITE),
  standing(u, v, 0.56, 0.1, 0.1, 0.16, ORANGE),
], extra);

/** Construction drum: orange with two black bands, on a black tyre base. */
const drum = (u: number, v: number): ClosureItem => item(u, v, 0, DRUM, DRUM, [
  standing(u, v, 0, DRUM, DRUM, 0.08, TYRE),
  standing(u, v, 0.08, 0.56, 0.56, 0.95, ORANGE),
  standing(u, v, 0.32, 0.58, 0.58, 0.13, BLACK),
  standing(u, v, 0.64, 0.58, 0.58, 0.13, BLACK),
  standing(u, v, 1.03, 0.34, 0.34, 0.06, ORANGE),
]);

const cruiser = (u: number, v: number, turn: number): ClosureItem => item(u, v, turn, CRUISER_LENGTH, CRUISER_WIDTH, [], { model: 'cruiser' });
const cubeTruck = (u: number, v: number, turn: number): ClosureItem => item(u, v, turn, TRUCK_LENGTH, TRUCK_WIDTH, [], { model: 'cube-truck' });
const fireTruck = (u: number, v: number, turn: number): ClosureItem => item(u, v, turn, FIRE_TRUCK_LENGTH, FIRE_TRUCK_WIDTH, [], { model: 'fire-truck' });
const ambulance = (u: number, v: number, turn: number): ClosureItem => item(u, v, turn, AMBULANCE_LENGTH, AMBULANCE_WIDTH, [], { model: 'ambulance' });

const HOSE = '#d8c27a';
const STRETCHER_YELLOW = '#f2c21a';
const MATTRESS = '#1d2633';

/** A hose line on the road from (u0, v0) to (u1, v1): a flat strip, turned to run between them. */
function hose(u0: number, v0: number, u1: number, v1: number): ClosureItem {
  const u = (u0 + u1) / 2;
  const v = (v0 + v1) / 2;
  const len = Math.hypot(u1 - u0, v1 - v0);
  const turn = Math.atan2(v1 - v0, u1 - u0);
  return item(u, v, turn, len, 0.1, [{ u, v, y: 0.035, w: len, d: 0.09, h: 0.07, colour: HOSE, turn }], { flat: true });
}

/** A stretcher (a powered cot) at (u, v), turned `turn`: black base and legs, a dark mattress, yellow rails. */
function stretcher(u: number, v: number, turn: number): ClosureItem {
  return item(u, v, turn, 2.05, 0.62, placed([
    [0, 0, 0.05, 1.7, 0.5, 0.12, BLACK],
    ...[-0.7, 0.7].flatMap((a): Part[] => [[a, -0.2, 0, 0.12, 0.08, 0.1, TYRE], [a, 0.2, 0, 0.12, 0.08, 0.1, TYRE], [a, 0, 0.17, 0.06, 0.4, 0.55, BLACK]]),
    [0, 0, 0.72, 1.95, 0.56, 0.08, STRETCHER_YELLOW],
    [0, 0, 0.8, 1.9, 0.52, 0.12, MATTRESS],
    [0.75, 0, 0.92, 0.45, 0.5, 0.2, MATTRESS],
    [0, -0.3, 0.84, 1.2, 0.03, 0.18, STRETCHER_YELLOW],
    [0, 0.3, 0.84, 1.2, 0.03, 0.18, STRETCHER_YELLOW],
  ], u, v, turn));
}

/** Whether the item stays within [−half, half] across the way. */
const within = (it: ClosureItem, half: number): boolean => Math.abs(it.u) + acrossOf(it.len, it.wid, it.turn) / 2 <= half + 0.05;

/**
 * The emergency vehicle that closes the way, behind the tape at `lineV`: across it, turned as far as `max` when there
 * is room, or along it when the way is too narrow. Returns where its back reaches (v) and how far across it reaches.
 */
function parkAcross(L: Layout, make: (u: number, v: number, turn: number) => ClosureItem, len: number, wid: number, half: number, lineV: number, max: number, u?: number): { backV: number; across: number; turn: number } {
  const room = 2 * half - ITEM_GAP;
  const turn = turnToFit(len, wid, room, max) ?? Math.PI / 2;
  const reachV = alongOf(len, wid, turn) / 2;
  const across = acrossOf(len, wid, turn);
  const v = lineV + CONE / 2 + ITEM_GAP + 0.15 + reachV;
  L.add(make(u ?? 0, v, turn));
  return { backV: v + reachV, across, turn };
}

/** Places items one by one, leaving out any that would meet one already placed. */
class Layout {
  readonly items: ClosureItem[] = [];

  add(it: ClosureItem): boolean {
    if (!it.flat) {
      const r = localRect(it);
      for (const o of this.items) {
        if (o.flat) continue;
        // Line items may abut each other end to end, but not overlap.
        if (rectsOverlap(r, localRect(o), it.line && o.line ? -0.01 : ITEM_GAP)) return false;
      }
    }
    this.items.push(it);
    return true;
  }
}

/** The item's footprint in the closure frame (x = u, z = v). */
export function localRect(it: ClosureItem): Rect {
  return { x: it.u, z: it.v, ax: Math.cos(it.turn), az: Math.sin(it.turn), hl: it.len / 2, hw: it.wid / 2 };
}

/** Police tape across [−half, half] at v: posts (a cone and a pole) at most 3 m apart, tape between them. */
function policeLine(L: Layout, half: number, v: number): void {
  const n = Math.max(1, Math.ceil((2 * half) / 3));
  const posts = Array.from({ length: n + 1 }, (_, k) => -half + CONE / 2 + ((2 * half - CONE) * k) / n);
  for (const u of posts) {
    const post = cone(u, v, { line: true });
    post.boxes.push(standing(u, v, 0.7, 0.04, 0.04, 0.35, BLACK));
    L.add(post);
  }
  for (let k = 0; k < n; k++) {
    const a = posts[k]!;
    const b = posts[k + 1]!;
    L.add(item((a + b) / 2, v, 0, b - a - CONE - 0.02, 0.05, [{ u: (a + b) / 2, v, y: 0.98, w: b - a, d: 0.02, h: 0.08, colour: TAPE }], { line: true }));
  }
}

/** The largest turn ≤ `max` (radians) at which a footprint fits `room` metres across, or null. */
function turnToFit(len: number, wid: number, room: number, max: number): number | null {
  for (let t = max; t >= 0; t -= 0.01) if (acrossOf(len, wid, t) <= room) return t;
  return null;
}

/**
 * The objects of one closure on an exit `width` metres across. It reaches EXIT_FENCE_MARGIN beyond the exit on
 * each side, where the boundary fence stops; the inside (players' side) is −v. No two objects meet.
 */
export function closureItems(kind: BarrierKind, width: number): ClosureItem[] {
  const span = width + 2 * EXIT_FENCE_MARGIN;
  const half = span / 2;
  const L = new Layout();
  switch (kind) {
    case 'police': {
      const lineV = -BARRIER_SETBACK - 0.2;
      policeLine(L, half, lineV);
      // As many cruisers as fit across, nose to tail, turned alternately (a V) as far as 20° when there is room.
      let n = Math.max(1, Math.floor((span + ITEM_GAP) / (CRUISER_LENGTH + ITEM_GAP)));
      let t = turnToFit(CRUISER_LENGTH, CRUISER_WIDTH, span / n - ITEM_GAP, 0.35);
      while (t === null && n > 1) t = turnToFit(CRUISER_LENGTH, CRUISER_WIDTH, span / --n - ITEM_GAP, 0.35);
      // Too narrow for a cruiser across it (a lane or a path tagged narrow): it parks along the way.
      const turn = t ?? Math.PI / 2;
      const reachV = alongOf(CRUISER_LENGTH, CRUISER_WIDTH, turn) / 2;
      const frontV = lineV + CONE / 2 + ITEM_GAP + 0.15 + reachV;
      const across = acrossOf(CRUISER_LENGTH, CRUISER_WIDTH, turn);
      const centres = n === 1 && span - across >= 2.5
        // One cruiser with room to spare: it pulls to one side and a second one closes the other, a row behind.
        ? [-half + across / 2 + 0.1]
        : spread(half, n);
      centres.forEach((u, k) => L.add(cruiser(u, frontV, k % 2 === 0 ? turn : Math.PI - turn)));
      let backV = frontV + reachV + ITEM_GAP + 0.1;
      if (centres.length === 1 && n === 1 && span - across >= 2.5) {
        L.add(cruiser(half - across / 2 - 0.1, backV + reachV, Math.PI - turn));
        backV += 2 * reachV + ITEM_GAP;
      }
      // Wide roads: more cruisers behind, along the way, nose out.
      if (span >= 14) for (const u of span >= 20 ? [-half / 2, half / 2] : [-half / 3]) L.add(cruiser(u, backV + CRUISER_LENGTH / 2, Math.PI / 2));
      return L.items;
    }
    case 'construction': {
      // Type III barricades: three boards striped orange and white (offset row by row, as diagonal stripes read), on two legs.
      const nb = Math.max(1, Math.round(span / 2.4));
      const bw = span / nb;
      const middle = Math.floor(nb / 2);
      spread(half, nb).forEach((cu, k) => {
        const legH = k === middle ? 2.2 : 1.55;
        const boxes: BarrierBox[] = [];
        for (const s of [-1, 1]) {
          const lu = cu + s * (bw / 2 - 0.15);
          boxes.push(standing(lu, 0, 0, 0.12, 0.7, 0.06, TYRE), standing(lu, 0.04, 0.06, 0.07, 0.07, legH - 0.06, STEEL));
        }
        for (let row = 0; row < 3; row++) {
          for (let seg = 0; seg < 6; seg++) {
            const colour = (seg + row) % 2 === 0 ? ORANGE : WHITE;
            boxes.push(standing(cu - bw / 2 + (seg + 0.5) * (bw / 6), -0.02, 0.5 + row * 0.38, bw / 6, 0.03, 0.22, colour));
          }
        }
        if (k === middle) boxes.push(standing(cu, -0.05, 1.55, Math.min(1.2, bw - 0.1), 0.03, 0.6, SIGN_WHITE, { sign: 'road-closed' }));
        L.add(item(cu, 0, 0, bw - 0.02, 0.7, boxes, { line: true }));
      });
      // Drums in front, a detour sign at one side.
      L.add(item(-half + 0.6, -2.55, 0, 0.9, 0.12, [
        standing(-half + 0.6, -2.52, 0, 0.05, 0.05, 1.05, STEEL),
        standing(-half + 0.6, -2.55, 1.0, 0.9, 0.03, 0.45, ORANGE, { sign: 'detour' }),
      ]));
      const nd = Math.max(2, Math.floor((span - 0.4) / 2));
      for (const u of spread(half - 0.2, nd)) L.add(drum(u, -1.45));
      // Jersey barriers behind, then the dug-up road with a steel plate and a pile of earth, and an excavator beyond.
      const nj = Math.max(1, Math.round(span / 3));
      for (const u of spread(half, nj)) {
        const jw = span / nj - 0.04;
        L.add(item(u, 1.9, 0, jw, 0.6, [
          standing(u, 1.9, 0, jw, 0.6, 0.25, CONCRETE), standing(u, 1.9, 0.25, jw, 0.36, 0.3, CONCRETE), standing(u, 1.9, 0.55, jw, 0.2, 0.27, CONCRETE),
        ], { line: true }));
      }
      const pit = Math.max(2, Math.min(span - 2, 8));
      const pitV = 2.2 + ITEM_GAP + 0.25 + 1.5;
      L.add(item(0, pitV, 0, pit, 3, [standing(0, pitV, 0, pit, 3, 0.05, '#5a4632')], { flat: true }));
      L.add(item(-pit / 4, pitV - 0.8, 0, Math.min(2.4, pit / 2), 1.2, [standing(-pit / 4, pitV - 0.8, 0.05, Math.min(2.4, pit / 2), 1.2, 0.04, '#4b4f52')], { flat: true }));
      L.add(item(pit / 2 - 0.9, pitV + 0.6, 0, 1.4, 1.2, [standing(pit / 2 - 0.9, pitV + 0.6, 0.05, 1.4, 1.2, 0.45, '#6b5640'), standing(pit / 2 - 0.9, pitV + 0.6, 0.5, 0.8, 0.7, 0.25, '#6b5640')], { flat: true }));
      if (span >= 12) {
        const ev = pitV + 1.5 + ITEM_GAP + 1.1;
        L.add(item(half * 0.3, ev, -Math.PI / 2, 2.2, 1.8, placed(EXCAVATOR, half * 0.3, ev, -Math.PI / 2)));
      }
      return L.items;
    }
    case 'filming': {
      // Yellow crowd-barrier panels across the way; the first carries a ROAD CLOSED sign.
      const nm = Math.max(1, Math.round(span / 2));
      const mw = span / nm;
      spread(half, nm).forEach((cu, k) => {
        const boxes: BarrierBox[] = [];
        for (const s of [-1, 1]) {
          const pu = cu + s * (mw / 2 - 0.06);
          boxes.push(standing(pu, -1, 0, 0.1, 0.6, 0.06, FILM_YELLOW), standing(pu, -1, 0.06, 0.05, 0.05, 1.04, FILM_YELLOW));
        }
        boxes.push(standing(cu, -1, 1.02, mw, 0.05, 0.06, FILM_YELLOW), standing(cu, -1, 0.22, mw, 0.05, 0.05, FILM_YELLOW));
        boxes.push(standing(cu, -1, 0.3, mw - 0.12, 0.02, 0.68, FILM_YELLOW));
        if (k === 0) boxes.push(standing(cu, -1.04, 0.42, Math.min(0.9, mw - 0.2), 0.03, 0.45, SIGN_WHITE, { sign: 'road-closed' }));
        L.add(item(cu, -1, 0, mw - 0.02, 0.6, boxes, { line: true }));
      });
      // The FILMING sign on an A-frame, then a row of cones in front.
      L.add(item(0, -1.75, 0, 0.9, 0.5, [
        standing(0, -1.75, 0, 0.9, 0.04, 1.2, SIGN_WHITE, { sign: 'filming' }),
        standing(-0.4, -1.6, 0, 0.04, 0.3, 1.1, STEEL), standing(0.4, -1.6, 0, 0.04, 0.3, 1.1, STEEL),
      ]));
      const nc = Math.max(2, Math.ceil(span / 1.5));
      for (const u of spread(half - CONE / 2, nc)) L.add(cone(u, -2.4));
      // Light stands at the ends and a camera on its tripod behind the panels.
      for (const s of [-1, 1]) {
        const u = s * (half - 0.4);
        L.add(item(u, 0.4, 0, 0.6, 0.6, [standing(u, 0.4, 0, 0.06, 0.06, 3, '#2a2c2e'), standing(u, 0.4, 3, 0.6, 0.4, 0.4, '#141516')]));
      }
      const camU = half * 0.35;
      L.add(item(camU, 0.5, 0, 0.8, 0.8, [
        standing(camU, 0.5, 0, 0.06, 0.06, 1.3, BLACK), standing(camU, 0.5, 1.3, 0.45, 0.28, 0.32, BLACK),
        standing(camU - 0.3, 0.5, 0, 0.04, 0.04, 1.0, BLACK, { turn: 0.3 }), standing(camU + 0.3, 0.5, 0, 0.04, 0.04, 1.0, BLACK, { turn: -0.3 }),
      ]));
      // A paid-duty cruiser on wide roads, and the crew's cube trucks parked across the way behind.
      let rowV = 0.9 + ITEM_GAP;
      if (span >= 12) {
        const t = 0.25;
        const reachV = alongOf(CRUISER_LENGTH, CRUISER_WIDTH, t) / 2;
        if (L.add(cruiser(-half + acrossOf(CRUISER_LENGTH, CRUISER_WIDTH, t) / 2 + 0.1, rowV + reachV + 0.05, t))) rowV += 2 * reachV + ITEM_GAP + 0.05;
      }
      const nt = Math.floor((span + ITEM_GAP) / (TRUCK_LENGTH + ITEM_GAP));
      if (nt === 0) {
        const v = rowV + TRUCK_LENGTH / 2;
        L.add(cubeTruck(0, v, Math.PI / 2));
      } else {
        const v = rowV + TRUCK_WIDTH / 2;
        spread(half, nt).forEach((u, k) => {
          const turn = k % 2 === 0 ? 0 : Math.PI;
          L.add(cubeTruck(u, v, turn));
        });
      }
      return L.items;
    }
    case 'fire': {
      const lineV = -BARRIER_SETBACK - 0.2;
      policeLine(L, half, lineV);
      // The pumper across the way, turned up to 25° when there is room; hose lines run out behind it from its pump
      // panel (under the truck), snaking a little, toward the fire.
      const truck = parkAcross(L, fireTruck, FIRE_TRUCK_LENGTH, FIRE_TRUCK_WIDTH, half, lineV, 0.45);
      const startV = truck.backV - alongOf(FIRE_TRUCK_LENGTH, FIRE_TRUCK_WIDTH, truck.turn) / 2;
      const lines = span >= 8 ? [-1.1, 1.3] : [0.2];
      for (const [k, u0] of lines.entries()) {
        let u = u0;
        let v = startV;
        for (let s = 0; s < 7; s++) {
          const nu = Math.max(-half + 0.2, Math.min(half - 0.2, u0 + (s % 2 === 0 ? 0.45 : -0.45) * (k === 0 ? 1 : -1)));
          const nv = v + 2.2;
          L.add(hose(u, v, nu, nv));
          u = nu;
          v = nv;
        }
      }
      // Wide roads: a second pumper behind, along the way, nose out, clear of the hoses.
      if (span >= 14) L.add(fireTruck(-half + FIRE_TRUCK_WIDTH / 2 + 0.2, truck.backV + ITEM_GAP + 0.1 + FIRE_TRUCK_LENGTH / 2, Math.PI / 2));
      return L.items;
    }
    case 'ambulance': {
      const lineV = -BARRIER_SETBACK - 0.2;
      policeLine(L, half, lineV);
      // The ambulance across the way (turned up to 20°), nose to the left, its open doors to the right; on a road wide
      // enough a cruiser beside it, else a cruiser behind on wide roads.
      const cruiserAcross = acrossOf(CRUISER_LENGTH, CRUISER_WIDTH, 0.2);
      const besideRoom = 2 * half - cruiserAcross - 2 * ITEM_GAP - 0.2;
      const side = besideRoom >= acrossOf(AMBULANCE_LENGTH, AMBULANCE_WIDTH, 0) && span < 20;
      const ambulanceHalf = side ? besideRoom / 2 : half;
      const amb = parkAcross(L, (u, v, t) => ambulance(u, v, Math.PI - t), AMBULANCE_LENGTH, AMBULANCE_WIDTH, ambulanceHalf, lineV, 0.35, side ? -half + besideRoom / 2 : 0);
      const ambItem = L.items[L.items.length - 1]!;
      if (side) {
        const reachV = alongOf(CRUISER_LENGTH, CRUISER_WIDTH, 0.2) / 2;
        L.add(cruiser(half - cruiserAcross / 2 - 0.1, lineV + CONE / 2 + ITEM_GAP + 0.15 + reachV, 0.2));
      } else if (span >= 12) {
        L.add(cruiser(half / 2, amb.backV + ITEM_GAP + 0.1 + CRUISER_LENGTH / 2, Math.PI / 2));
      }
      // The stretcher on the road behind the open doors, or beside the ambulance where that leaves the way.
      if (ambItem.model === 'ambulance') {
        const t = ambItem.turn;
        const at = (a: number, b: number): [number, number] => [ambItem.u + a * Math.cos(t) - b * Math.sin(t), ambItem.v + a * Math.sin(t) + b * Math.cos(t)];
        for (const [a, b] of [[-AMBULANCE_LENGTH / 2 - 1.2, 0], [-AMBULANCE_LENGTH / 2 + 1.6, AMBULANCE_WIDTH / 2 + 0.55], [-AMBULANCE_LENGTH / 2 + 1.6, -AMBULANCE_WIDTH / 2 - 0.55]] as const) {
          const [u, v] = at(a, b);
          const cot = stretcher(u, v, t);
          if (within(cot, half) && L.add(cot)) break;
        }
      }
      return L.items;
    }
    case 'fence': {
      const bays = Math.max(1, Math.ceil(span / 2.4));
      const boxes: BarrierBox[] = [];
      for (let k = 0; k <= bays; k++) boxes.push(standing(-half + (k * span) / bays, 0, 0, 0.06, 0.06, 2.0, STEEL));
      boxes.push(standing(0, 0, 0.05, span, 0.05, 0.05, STEEL), standing(0, 0, 1.95, span, 0.05, 0.05, STEEL));
      boxes.push(standing(0, 0, 0.1, span, 0.03, 1.85, '#f07c2a'));
      boxes.push({ u: 0, v: -0.04, y: 1.2, w: 0.8, d: 0.02, h: 0.4, colour: SIGN_WHITE, sign: 'sidewalk-closed' });
      L.add(item(0, 0, 0, span, 0.2, boxes, { line: true }));
      return L.items;
    }
  }
}

// ---- In the world -----------------------------------------------------------------------------

/** An item placed in the world: its centre, its heading (yaw of its u axis frame plus its own turn) and its footprint. */
export interface PlacedItem { item: ClosureItem; x: number; z: number; yaw: number; rect: Rect }

/** Furniture a crew would move out of the way of a closing line; lamps and bike-share stations stay put. */
const MOVABLE: ReadonlySet<PropKind> = new Set(['bench', 'bin', 'bike-rack']);

/** Half sizes (m) of the street furniture, as round obstacles; bike racks and stations as rows. */
const PROP_RADIUS: Record<PropKind, number> = { lamp: 0.35, bench: 1.0, bin: 0.4, 'bike-rack': 0.5, 'bike-share': 0.6 };

/** Each prop as a round obstacle (rows of racks and docks as a chain of them along the row). */
function propCircles(props: Record<PropKind, readonly number[]>): { kind: PropKind; index: number; x: number; z: number; r: number }[] {
  const out: { kind: PropKind; index: number; x: number; z: number; r: number }[] = [];
  for (const kind of Object.keys(PROP_RADIUS) as PropKind[]) {
    const list = props[kind] ?? [];
    for (let i = 0; i + PROP_STRIDE - 1 < list.length; i += PROP_STRIDE) {
      const x = list[i]! / 10;
      const z = list[i + 1]! / 10;
      const yaw = (list[i + 2]! * Math.PI) / 180;
      const size = list[i + 3]!;
      // Rows run across the facing.
      const length = kind === 'bike-share' ? (Math.min(40, Math.max(4, size)) + 1) * 0.85 : kind === 'bike-rack' && size > 2 ? Math.min(10, Math.ceil(size / 2)) * 0.8 : 0;
      const steps = Math.ceil(length / 0.8);
      for (let k = 0; k <= steps; k++) {
        const s = steps === 0 ? 0 : -length / 2 + (k * length) / steps;
        out.push({ kind, index: i, x: x + Math.cos(yaw) * s, z: z - Math.sin(yaw) * s, r: PROP_RADIUS[kind] });
      }
    }
  }
  return out;
}

/**
 * Every closure's items in the world. An item is left out where it would meet a building or a neighbouring
 * closure; other items also keep clear of street furniture. The line that closes the way keeps clear of lamps and
 * bike-share stations, but takes the place of benches, bins and bike racks, which are taken away (returned `props`
 * are what remains). Closures are placed widest first.
 */
export function placeClosures(
  barriers: readonly PackBarrier[],
  footprints: readonly (readonly XZ[])[],
  props: Record<PropKind, readonly number[]>,
): { placed: PlacedItem[]; props: Record<PropKind, number[]> } {
  const walls = new Occupancy();
  for (const ring of footprints) walls.addRing(ring);
  const circles = propCircles(props);
  const furniture = new Occupancy();
  for (const c of circles) furniture.addPoint(c.x, c.z, c.r);
  const fixed = new Occupancy();
  for (const c of circles) if (!MOVABLE.has(c.kind)) fixed.addPoint(c.x, c.z, c.r);
  const order = [...barriers].sort((a, b) => Number(a.kind === 'fence') - Number(b.kind === 'fence') || b.width - a.width);
  const placed: PlacedItem[] = [];
  for (const b of order) {
    const bx = b.x / 10;
    const bz = b.z / 10;
    const yaw = (b.facing * Math.PI) / 180;
    // u (right of facing) → (cos yaw, −sin yaw); v (the facing) → (−sin yaw, −cos yaw).
    const ux = Math.cos(yaw);
    const uz = -Math.sin(yaw);
    const vx = -Math.sin(yaw);
    const vz = -Math.cos(yaw);
    const mine: Rect[] = [];
    for (const it of closureItems(b.kind, b.width / 10)) {
      const x = bx + ux * it.u + vx * it.v;
      const z = bz + uz * it.u + vz * it.v;
      // The item's length axis: (cos turn, sin turn) in (u, v).
      const c = Math.cos(it.turn);
      const s = Math.sin(it.turn);
      const rect: Rect = { x, z, ax: ux * c + vx * s, az: uz * c + vz * s, hl: it.len / 2, hw: it.wid / 2 };
      if (it.flat ? walls.hitsBuilding(rect) : walls.blocks(rect, it.line ? 0 : ITEM_GAP)) continue;
      if (!it.flat && (it.line ? fixed.blocks(rect) : furniture.blocks(rect, ITEM_GAP))) continue;
      if (!it.flat) mine.push(rect);
      placed.push({ item: it, x, z, yaw: yaw + it.turn, rect });
    }
    // Neighbouring closures keep clear of this one (its own items were laid out apart already).
    for (const r of mine) walls.addRect(r);
  }
  // Movable furniture under the closing line is taken away.
  const lines = placed.filter((p) => p.item.line).map((p) => p.rect);
  const covered = new Set(circles.filter((c) => MOVABLE.has(c.kind) && lines.some((r) => rectNearPoint(r, c.x, c.z, c.r))).map((c) => `${c.kind} ${c.index}`));
  const kept = Object.fromEntries((Object.keys(props) as PropKind[]).map((kind) => {
    const list = props[kind] ?? [];
    const out: number[] = [];
    for (let i = 0; i + PROP_STRIDE - 1 < list.length; i += PROP_STRIDE) if (!covered.has(`${kind} ${i}`)) out.push(...list.slice(i, i + PROP_STRIDE));
    return [kind, out];
  })) as Record<PropKind, number[]>;
  return { placed, props: kept };
}

/** Building footprints of the pack, as rings. */
export const footprintRings = (buildings: readonly { footprint: number[] }[]): XZ[][] => buildings.map((b) => fromFlat(b.footprint));
