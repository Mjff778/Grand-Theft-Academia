/**
 * A raccoon, after photographs (docs/superpowers/specs/2026-12-18-animal-models.md): highest over the hips, the head
 * carried low, a broad face running into a short pointed muzzle, flat hind feet and a ringed tail. The flesh is given
 * without its coat, which adds up to 2 cm.
 */
import { Color } from 'three';
import { acrossPlanes, Flesh, planes, skinOf, type Grid, type Muscle, type Vec3 } from '../animal-flesh.ts';
import { AnimalMesh, type CoatPainter } from '../animal-mesh.ts';
import { measured, type AnimalModel } from '../animal-model.ts';
import { bothSides, footfall, nowAndThen, ramp, type Motion, type Pose, type Tread } from '../animal-rig.ts';

const C = {
  back: new Color('#37322c'), flank: new Color('#564f46'), belly: new Color('#7b7163'), leg: new Color('#39332d'), paw: new Color('#231f1c'),
  crown: new Color('#4b453e'), white: new Color('#cdc6b9'), mask: new Color('#12100f'), cheek: new Color('#978c7c'), earBack: new Color('#322e2a'), earIn: new Color('#6f665a'),
  ringPale: new Color('#625a4d'), ringDark: new Color('#1b1715'), nose: new Color('#0c0b0b'), claw: new Color('#4a423b'), eye: new Color('#060504'), whisker: new Color('#d8d2c6'),
} as const;

const RIG = bothSides([
  { name: 'hips', parent: null, at: [-0.12, 0.2, 0] },
  { name: 'spine', parent: 'hips', at: [-0.03, 0.21, 0] },
  { name: 'chest', parent: 'spine', at: [0.06, 0.205, 0] },
  { name: 'neck', parent: 'chest', at: [0.14, 0.205, 0] },
  { name: 'head', parent: 'neck', at: [0.2, 0.232, 0] },
  { name: 'ear$', parent: 'head', at: [0.205, 0.264, 0.045] },
  { name: 'arm$', parent: 'chest', at: [0.105, 0.2, 0.048] },
  { name: 'forearm$', parent: 'arm$', at: [0.072, 0.114, 0.058] },
  { name: 'hand$', parent: 'forearm$', at: [0.108, 0.026, 0.056] },
  { name: 'thigh$', parent: 'hips', at: [-0.125, 0.192, 0.052] },
  { name: 'shin$', parent: 'thigh$', at: [-0.095, 0.104, 0.066] },
  { name: 'foot$', parent: 'shin$', at: [-0.162, 0.04, 0.062] },
  { name: 'tail1', parent: 'hips', at: [-0.215, 0.215, 0] },
  { name: 'tail2', parent: 'tail1', at: [-0.29, 0.188, 0] },
  { name: 'tail3', parent: 'tail2', at: [-0.365, 0.152, 0] },
  { name: 'tail4', parent: 'tail3', at: [-0.43, 0.122, 0] },
]);

const HAUNCH: Vec3 = [-0.5, -1, 0.1], DOWN: Vec3 = [-0.2, -1, 0], BACK: Vec3 = [-1, -0.25, 0.1];
const MUSCLES: readonly Muscle[] = [
  { bone: 'hips', at: [-0.118, 0.204, 0], radii: [0.116, 0.1, 0.09], melt: 0.03, lie: BACK, coat: 0.022 },
  { bone: 'spine', at: [-0.02, 0.196, 0], radii: [0.14, 0.096, 0.093], pitch: -0.08, melt: 0.04, lie: BACK, coat: 0.02 },
  { bone: 'chest', at: [0.085, 0.184, 0], radii: [0.094, 0.08, 0.073], melt: 0.045, lie: [-1, -0.5, 0.1], coat: 0.018 },
  { bone: 'neck', a: [0.13, 0.205, 0], b: [0.19, 0.228, 0], ra: 0.06, rb: 0.048, melt: 0.04, lie: [-1, -0.3, 0.2], coat: 0.02 },
  // The skull, the cheeks with their long ruff, and the muzzle.
  { bone: 'head', at: [0.224, 0.24, 0], radii: [0.05, 0.039, 0.053], pitch: -0.2, melt: 0.03, lie: [-1, 0.2, 0.15], coat: 0.008 },
  { bone: 'head', at: [0.22, 0.222, 0.037], radii: [0.031, 0.03, 0.029], melt: 0.025, lie: [-0.8, -0.35, 0.65], coat: 0.0145 },
  { bone: 'head', a: [0.25, 0.226, 0], b: [0.3, 0.2185, 0], ra: 0.027, rb: 0.0125, melt: 0.018, lie: [-1, 0.05, 0.15], coat: 0.003 },
  { bone: 'head', a: [0.255, 0.212, 0], b: [0.291, 0.2105, 0], ra: 0.016, rb: 0.009, melt: 0.012, lie: [-1, -0.1, 0.1], coat: 0.003 },
  { bone: 'ear$', at: [0.202, 0.279, 0.048], radii: [0.011, 0.0245, 0.0215], yaw: -0.5, pitch: -0.12, melt: 0.012, lie: [0, 1, 0.1], coat: 0.0035 },
  { bone: 'ear$', at: [0.2155, 0.282, 0.0555], radii: [0.0125, 0.019, 0.0155], yaw: -0.5, pitch: -0.12, melt: 0.004, carve: true },
  { bone: 'arm$', a: [0.1, 0.178, 0.04], b: [0.077, 0.115, 0.056], ra: 0.046, rb: 0.027, melt: 0.03, lie: DOWN, coat: 0.015 },
  { bone: 'forearm$', a: [0.077, 0.113, 0.057], b: [0.108, 0.036, 0.056], ra: 0.0255, rb: 0.0135, melt: 0.014, lie: DOWN, coat: 0.009 },
  { bone: 'hand$', a: [0.11, 0.022, 0.056], b: [0.126, 0.0145, 0.056], ra: 0.0135, rb: 0.0125, flat: 1.25, melt: 0.008, lie: [1, -0.4, 0], coat: 0.002 },
  { bone: 'thigh$', a: [-0.125, 0.18, 0.04], b: [-0.1, 0.112, 0.062], ra: 0.07, rb: 0.04, melt: 0.035, lie: HAUNCH, coat: 0.018 },
  { bone: 'shin$', a: [-0.1, 0.108, 0.065], b: [-0.158, 0.048, 0.062], ra: 0.037, rb: 0.0165, melt: 0.02, lie: HAUNCH, coat: 0.011 },
  { bone: 'foot$', a: [-0.16, 0.026, 0.062], b: [-0.098, 0.0135, 0.062], ra: 0.0165, rb: 0.0125, flat: 1.2, melt: 0.012, lie: [1, -0.3, 0], coat: 0.003 },
  { bone: 'tail1', a: [-0.195, 0.222, 0], b: [-0.29, 0.188, 0], ra: 0.031, rb: 0.032, melt: 0.03, lie: [-1, -0.4, 0], coat: 0.023 },
  { bone: 'tail2', a: [-0.29, 0.188, 0], b: [-0.365, 0.152, 0], ra: 0.032, rb: 0.032, melt: 0.01, lie: [-1, -0.45, 0], coat: 0.023 },
  { bone: 'tail3', a: [-0.365, 0.152, 0], b: [-0.43, 0.122, 0], ra: 0.032, rb: 0.027, melt: 0.01, lie: [-1, -0.45, 0], coat: 0.023 },
  { bone: 'tail4', a: [-0.43, 0.122, 0], b: [-0.478, 0.102, 0], ra: 0.027, rb: 0.015, melt: 0.01, lie: [-1, -0.4, 0], coat: 0.02 },
];
const FLESH = new Flesh(MUSCLES);
/** The far grid is too coarse for the hollow of an ear. */
const FAR_FLESH = new Flesh(MUSCLES.filter((m) => !m.carve));

const mixed = (a: Color, b: Color, share: number): Color => a.clone().lerp(b, Math.min(Math.max(share, 0), 1));
/** How far a point is from the line between two others. */
const fromLine = ([x, y, z]: Vec3, a: Vec3, b: Vec3): number => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const;
  const t = Math.min(Math.max(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2), 0), 1);
  return Math.hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t);
};

/** Where the eye sits in the face. */
const EYE = FLESH.surface([0.24, 0.236, 0.012], [0.66, 0.2, 0.56], -0.0035);
/** The mask goes on from the eye over the cheekbone to behind the jaw. */
const CHEEKBONE = FLESH.surface([0.225, 0.23, 0.01], [0.45, 0, 0.9]), JOWL = FLESH.surface([0.218, 0.225, 0.02], [-0.02, -0.2, 1]);
/** The tail's rings, as shares of its length from the rump: dark from the first to the second. */
const RINGS: readonly (readonly [number, number])[] = [[0.13, 0.22], [0.32, 0.41], [0.51, 0.6], [0.7, 0.79], [0.89, 1.2]];

const paint: CoatPainter = (p, out, { bones }) => {
  const [x, y, z] = p, side = Math.abs(z), right: Vec3 = [x, y, side];
  const held = (name: string): number => bones.reduce((sum, [bone, w]) => (bone.startsWith(name) ? sum + w : sum), 0);
  const head = held('head'), ear = held('ear'), tail = held('tail'), hand = held('hand') + held('foot'), limb = held('arm') + held('forearm') + held('thigh') + held('shin');

  const colour = mixed(C.flank, C.back, ramp(0.1, 0.95, out[1]));
  colour.lerp(C.belly, ramp(-0.2, -0.85, out[1]) * 0.8);
  colour.lerp(C.leg, limb * ramp(0.14, 0.06, y));
  colour.lerp(C.paw, hand);

  if (tail > 0.4 && x < -0.2) {
    // Along the tail's slope, so that the rings stand square to it.
    const along = (-0.2 - x * 0.92 + (0.22 - y) * 0.4 - 0.2 * -0.08) / 0.3;
    const outside = Math.min(...RINGS.map(([from, to]) => Math.max(from - along, along - to))) * 0.3;
    return { colour: mixed(colour, C.ringPale, ramp(-0.21, -0.25, x)), mark: { colour: C.ringDark, outside } };
  }
  if (head + ear < 0.25) return { colour };

  const face = ramp(0.3, 0.75, head + ear);
  colour.lerp(mixed(C.crown, C.cheek, ramp(0.245, 0.225, y)), face);
  // White over the eyes and out under the ears, and white round the muzzle.
  const brow = fromLine(right, [0.262, 0.2585, 0.016], [0.214, 0.245, 0.064]), jaw = fromLine(right, [0.297, 0.21, 0.008], [0.226, 0.2, 0.045]);
  colour.lerp(C.white, ramp(0.0155, 0.0085, brow) * face);
  colour.lerp(C.white, ramp(0.024, 0.014, jaw) * face);
  colour.lerp(C.white, ramp(0.268, 0.28, x) * face);
  // The dark line down the forehead to the nose.
  colour.lerp(C.mask, ramp(0.0135, 0.0055, side) * ramp(0.15, 0.55, out[1]) * ramp(0.215, 0.24, x) * 0.92);
  if (ear > 0.45 && y > 0.262) {
    // Pale along the rim and in the hollow, dark behind.
    const rim = ramp(0.8, 0.98, Math.hypot((y - 0.279) / 0.0245, (side - 0.048) / 0.0215));
    const hollow = ramp(0.1, 0.5, out[0] * 0.86 + (z < 0 ? -out[2] : out[2]) * 0.4);
    return { colour: mixed(mixed(C.earBack, C.earIn, hollow), C.white, rim * ramp(0.268, 0.28, y) * 0.8) };
  }
  // The mask runs from the side of the nose over the eye and down the cheek.
  const front = fromLine(right, [0.274, 0.231, 0.014], [EYE[0], EYE[1], EYE[2]]) - 0.0115;
  const behind = Math.min(fromLine(right, EYE, CHEEKBONE), fromLine(right, CHEEKBONE, JOWL)) - 0.0145;
  // The face's coat is too short for the hairs to hide the flesh: no fur round the eye.
  const lid = Math.hypot(x - EYE[0], y - EYE[1], side - EYE[2]);
  return { colour, mark: { colour: C.mask, outside: Math.min(front, behind) }, trim: ramp(0.006, 0.016, lid) };
};

/** Closest on the face and the feet, and from afar on the face and the rings of the tail. */
const NEAR: Grid = {
  x: planes(-0.52, 0.34, (x) => (x > 0.175 ? 0.0052 : x < -0.22 ? 0.0135 : 0.012)),
  y: planes(-0.014, 0.34, (y) => (y < 0.045 ? 0.0072 : y > 0.19 ? 0.0074 : 0.0115)),
  z: acrossPlanes(0.13, (z) => (z < 0.075 ? 0.0064 : 0.011)),
};
const FAR: Grid = {
  x: planes(-0.54, 0.35, (x) => (x > 0.18 ? 0.0125 : x < -0.22 ? 0.0165 : 0.036)),
  y: planes(-0.022, 0.35, (y) => (y < 0.19 ? 0.023 : 0.0165)),
  z: acrossPlanes(0.14, (z) => (z < 0.075 ? 0.0165 : 0.023)),
};

/** Eyes, nose, fingers, claws and whiskers; `fine` leaves out what is not seen from afar. */
function details(mesh: { eye: AnimalMesh; skin: AnimalMesh }, fine: boolean): void {
  const { eye, skin } = mesh;
  eye.pair(() => eye.ball(EYE, [0.0078, 0.0078, 0.0078], C.eye, 'head', fine ? 14 : 6));
  skin.ball([0.3085, 0.2225, 0], [0.0078, 0.0064, 0.0086], C.nose, 'head', fine ? 16 : 6);
  if (!fine) return;
  skin.pair(() => {
    skin.ball([0.3118, 0.2208, 0.005], [0.0043, 0.0035, 0.004], C.nose, 'head', 10);
    // Long thin fingers, spread; the hind toes are shorter.
    for (const [spread, long] of [[-0.95, 0.017], [-0.45, 0.026], [0, 0.029], [0.45, 0.026], [0.95, 0.018]] as const) {
      for (const foot of [{ bone: 'hand$', x: 0.131, z: 0.056, size: 1 }, { bone: 'foot$', x: -0.094, z: 0.062, size: 0.92 }]) {
        const l = long * foot.size, root: Vec3 = [foot.x - Math.abs(spread) * 0.006, 0.0115, foot.z + spread * 0.0125];
        const way: readonly [number, number] = [Math.cos(spread * 0.42), Math.sin(spread * 0.42)];
        const at = (share: number, y: number): Vec3 => [root[0] + way[0] * l * share, y, root[2] + way[1] * l * share];
        skin.limb([root, at(0.5, 0.0105), at(1, 0.0048)], (s) => 0.0048 - 0.0014 * s, C.paw, [[foot.bone, 1]], 5, 7);
        skin.limb([at(0.98, 0.0055), at(1.2, 0.0048), at(1.36, 0.0016)], (s) => 0.0018 - 0.0013 * s, C.claw, [[foot.bone, 1]], 3, 5);
      }
    }
    for (const [up, long] of [[0.28, 0.05], [0.08, 0.06], [-0.12, 0.058], [-0.3, 0.046]] as const) {
      const root = FLESH.surface([0.286, 0.2155, 0], [0.05, up * 0.6, 1], -0.001);
      const way: Vec3 = [-0.42, up, 0.9];
      skin.limb([root, [root[0] + way[0] * long * 0.5, root[1] + way[1] * long * 0.6, root[2] + way[2] * long * 0.5], [root[0] + way[0] * long, root[1] + way[1] * long * 0.8, root[2] + way[2] * long]],
        (s) => 0.0005 - 0.00035 * s, C.whisker, [['head', 1]], 5, 4);
    }
  });
}

const WALK = { stride: 0.3, speed: 0.5 } as const;
const HAND: Tread = { stride: WALK.stride, down: 0.62, lift: 0.032, fold: 0.85, toe: 0.066 }, SOLE: Tread = { stride: WALK.stride, down: 0.62, lift: 0.026, fold: 0.5, toe: 0.108 };
/** Where each foot's joint stands at rest, and when in the round it is put down. */
const FEET = [
  { upper: 'thighR', lower: 'shinR', foot: 'footR', x: -0.162, y: 0.04, at: 0, hind: true },
  { upper: 'armR', lower: 'forearmR', foot: 'handR', x: 0.108, y: 0.026, at: 0.3, hind: false },
  { upper: 'thighL', lower: 'shinL', foot: 'footL', x: -0.162, y: 0.04, at: 0.5, hind: true },
  { upper: 'armL', lower: 'forearmL', foot: 'handL', x: 0.108, y: 0.026, at: 0.8, hind: false },
] as const;

/** Puts all four feet where they stand at rest, after the body has moved over them. */
function stand(pose: Pose): void {
  for (const { upper, lower, foot, x, y } of FEET) pose.reach(upper, lower, foot, x, y);
}

/** The tail hangs and sways; `lift` raises it. */
function tail(pose: Pose, t: number, pace: number, sway: number, lift = 0): void {
  for (let i = 1; i <= 4; i++) pose.turn(`tail${i}`, -lift / i + 0.02 * Math.sin(t * pace * 0.7 - i * 0.5), sway * Math.sin(t * pace - i * 0.75));
}

/** An ear flicks now and then. */
function ears(pose: Pose, t: number): void {
  pose.turn('earR', 0.25 * nowAndThen(t, 5.3, 2, 2.06, 0.07), -0.35 * nowAndThen(t, 5.3, 2, 2.06, 0.07));
  pose.turn('earL', 0.25 * nowAndThen(t, 7.1, 4, 4.06, 0.07), 0.35 * nowAndThen(t, 7.1, 4, 4.06, 0.07));
}

const motions: Readonly<Record<string, Motion>> = {
  stand: {
    pose(pose, t) {
      const breath = Math.sin(t * 2.6);
      pose.shift[1] = 0.0012 * breath;
      pose.turn('spine', 0.008 * breath);
      const look = 0.5 * nowAndThen(t, 9, 1.5, 3.4) - 0.6 * nowAndThen(t, 9, 5, 7);
      pose.turn('neck', 0.1 + 0.12 * nowAndThen(t, 9, 1.5, 7), look * 0.45);
      pose.turn('head', -0.06, look * 0.6, 0.08 * look);
      tail(pose, t, 1.1, 0.06);
      ears(pose, t);
      stand(pose);
    },
  },
  walk: {
    gait: WALK,
    pose(pose, t, step) {
      const round = step * Math.PI * 2;
      pose.shift[1] = -0.019 + 0.003 * Math.cos(round * 2);
      pose.turn('hips', 0.015 * Math.cos(round * 2 + 0.6), 0.07 * Math.sin(round), 0.05 * Math.cos(round));
      pose.turn('spine', 0, -0.07 * Math.sin(round));
      pose.turn('chest', -0.02 * Math.cos(round * 2 + 0.6), -0.06 * Math.sin(round), -0.04 * Math.cos(round));
      pose.turn('neck', -0.14 + 0.03 * Math.cos(round * 2), 0.06 * Math.sin(round));
      pose.turn('head', 0.12 - 0.03 * Math.cos(round * 2));
      tail(pose, t, 2.4, 0.1, -0.05);
      ears(pose, t);
      for (const { upper, lower, foot, x, y, at, hind } of FEET) {
        const f = footfall(step - at, hind ? SOLE : HAND);
        pose.reach(upper, lower, foot, x + f.x + (hind ? 0.012 : 0), y + f.y, f.tilt);
      }
    },
  },
  sniff: {
    pose(pose, t) {
      const sniffing = Math.sin(t * 15) * nowAndThen(t, 3.2, 0.5, 2.3);
      pose.shift[1] = -0.012;
      pose.turn('hips', -0.07);
      pose.turn('chest', -0.1);
      pose.turn('neck', -0.86 + 0.04 * Math.sin(t * 0.9), 0.3 * Math.sin(t * 0.7));
      pose.turn('head', 0.2 + 0.03 * sniffing, 0.16 * Math.sin(t * 0.7 + 0.5));
      tail(pose, t, 0.9, 0.08, -0.05);
      ears(pose, t);
      stand(pose);
    },
  },
  // Sits up on its haunches and goes through what is in front of it with both hands.
  rummage: {
    pose(pose, t) {
      const look = nowAndThen(t, 8, 5.4, 7);
      pose.shift[0] = 0.035;
      pose.shift[1] = -0.083;
      pose.turn('hips', 0.72);
      pose.turn('spine', 0.22 + 0.01 * Math.sin(t * 2.6));
      pose.turn('chest', 0.04);
      pose.turn('neck', -0.62 + 0.3 * look, 0.35 * look);
      pose.turn('head', -0.98 + 0.68 * look + 0.04 * Math.sin(t * 3.1), 0.12 * Math.sin(t * 1.3) * (1 - look) + 0.3 * look);
      // On the ground behind it.
      pose.turn('tail1', -1.28);
      pose.turn('tail2', 0, 0.2);
      pose.turn('tail3', -0.04, 0.22 + 0.05 * Math.sin(t * 1.2));
      pose.turn('tail4', 0, 0.2);
      ears(pose, t);
      for (const side of ['R', 'L'] as const) {
        const sign = side === 'R' ? 1 : -1, beat = t * 6.2 + (side === 'R' ? 0 : Math.PI * 0.8), work = 1 - 0.75 * look;
        pose.reach(`thigh${side}`, `shin${side}`, `foot${side}`, -0.085, 0.034, 0.05);
        // Held together in front of the chest.
        pose.turn(`arm${side}`, -0.72 + 0.12 * Math.sin(beat) * work, sign * 0.12, sign * 0.1);
        pose.turn(`forearm${side}`, 0.85 + 0.2 * Math.sin(beat + 0.6) * work, sign * 0.32);
        pose.turn(`hand${side}`, -0.5 + 0.35 * Math.sin(beat + 1.1) * work, sign * 0.1);
      }
    },
  },
};

export default function raccoon(): AnimalModel {
  const bones = RIG.map((b) => b.name);
  const coat = new AnimalMesh(bones), skin = new AnimalMesh(bones), eye = new AnimalMesh(bones), far = new AnimalMesh(bones);
  coat.skin(FLESH, skinOf(FLESH, NEAR), paint);
  details({ eye, skin }, true);
  // From afar the coat is part of the body.
  const hide = skinOf(FAR_FLESH, FAR, 0.0075);
  for (let i = 1; i < hide.positions.length; i += 3) hide.positions[i] = Math.max(hide.positions[i]!, 0);
  far.skin(FAR_FLESH, hide, paint);
  details({ eye: far, skin: far }, false);
  const near = { coat: coat.geometry('raccoon coat', 'fur'), skin: skin.geometry('raccoon skin', 'bare'), eye: eye.geometry('raccoon eye', 'bare') };
  return { species: 'raccoon', coat: 'fur', near, far: far.geometry('raccoon far', 'far'), rig: RIG, motions, ...measured(near) };
}
