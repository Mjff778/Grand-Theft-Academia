/**
 * A Canada goose, after photographs (docs/superpowers/specs/2026-12-18-animal-models.md): the body slopes down from the
 * breast to the tail, the black neck ends at the pale breast as if cut off, a white band runs from behind the eye under
 * the chin, and the folded wings' dark tips cross over the white rump.
 */
import { Color } from 'three';
import { acrossPlanes, Flesh, planes, skinOf, type Grid, type Vec3 } from '../animal-flesh.ts';
import { AnimalMesh, type CoatPainter, type Hold } from '../animal-mesh.ts';
import { measured, type AnimalModel } from '../animal-model.ts';
import { bothSides, footfall, nowAndThen, ramp, type Motion, type Pose, type Tread } from '../animal-rig.ts';

const C = {
  black: new Color('#151414'), white: new Color('#c9c5bb'), breast: new Color('#93887a'), flank: new Color('#6c6054'), back: new Color('#4f453a'), wing: new Color('#5a4d40'),
  throat: new Color('#aaa294'), vent: new Color('#c2bdb2'), quill: new Color('#1e1916'), quillEdge: new Color('#4d4339'), tail: new Color('#0f0e0e'), bill: new Color('#131313'), billEdge: new Color('#2b2a29'),
  leg: new Color('#1d1c1b'), web: new Color('#262423'), eye: new Color('#24130a'),
} as const;

const RIG = bothSides([
  { name: 'body', parent: null, at: [0, 0.31, 0] },
  { name: 'tail', parent: 'body', at: [-0.27, 0.31, 0] },
  { name: 'neck1', parent: 'body', at: [0.19, 0.415, 0] },
  { name: 'neck2', parent: 'neck1', at: [0.212, 0.49, 0] },
  { name: 'neck3', parent: 'neck2', at: [0.2, 0.56, 0] },
  { name: 'neck4', parent: 'neck3', at: [0.203, 0.63, 0] },
  { name: 'head', parent: 'neck4', at: [0.226, 0.692, 0] },
  { name: 'jaw', parent: 'head', at: [0.272, 0.69, 0] },
  { name: 'thigh$', parent: 'body', at: [0.002, 0.3, 0.05] },
  { name: 'shank$', parent: 'thigh$', at: [-0.022, 0.15, 0.056] },
  { name: 'foot$', parent: 'shank$', at: [-0.004, 0.022, 0.056] },
]);

const FLESH = new Flesh([
  { bone: 'body', at: [0.01, 0.345, 0], radii: [0.235, 0.125, 0.112], pitch: 0.2, melt: 0.03 },
  { bone: 'body', at: [0.15, 0.378, 0], radii: [0.128, 0.112, 0.1], pitch: 0.35, melt: 0.05 },
  { bone: 'body', a: [-0.12, 0.318, 0], b: [-0.3, 0.292, 0], ra: 0.088, rb: 0.034, flat: 1.12, melt: 0.06 },
  // The folded wings lie on the body, their lower edge standing a little off it.
  { bone: 'body', at: [-0.062, 0.378, 0.066], radii: [0.215, 0.088, 0.043], pitch: 0.24, yaw: -0.1, melt: 0.011 },
  { bone: 'body', at: [-0.185, 0.355, 0.05], radii: [0.112, 0.044, 0.031], pitch: 0.24, yaw: -0.14, melt: 0.02 },
  { bone: 'tail', a: [-0.27, 0.302, 0], b: [-0.345, 0.288, 0], ra: 0.04, rb: 0.017, flat: 1.5, melt: 0.025 },
  { bone: 'neck1', a: [0.185, 0.41, 0], b: [0.212, 0.49, 0], ra: 0.074, rb: 0.044, melt: 0.055 },
  { bone: 'neck2', a: [0.212, 0.49, 0], b: [0.2, 0.56, 0], ra: 0.043, rb: 0.0345, melt: 0.006 },
  { bone: 'neck3', a: [0.2, 0.56, 0], b: [0.203, 0.63, 0], ra: 0.0345, rb: 0.0305, melt: 0.003 },
  { bone: 'neck4', a: [0.203, 0.63, 0], b: [0.226, 0.69, 0], ra: 0.0305, rb: 0.029, melt: 0.003 },
  { bone: 'head', at: [0.241, 0.706, 0], radii: [0.045, 0.034, 0.0295], pitch: -0.1, melt: 0.02 },
  { bone: 'head', a: [0.255, 0.7, 0], b: [0.287, 0.693, 0], ra: 0.027, rb: 0.0155, melt: 0.016 },
  { bone: 'thigh$', a: [0.01, 0.262, 0.05], b: [-0.016, 0.186, 0.056], ra: 0.06, rb: 0.022, melt: 0.04 },
]);

const mixed = (a: Color, b: Color, share: number): Color => a.clone().lerp(b, Math.min(Math.max(share, 0), 1));
const EYE = FLESH.surface([0.2575, 0.7155, 0], [0.12, 0.08, 1], -0.0024);

/** How many rows of feathers lie ahead of a point this far back: the rows grow longer from the shoulder to the wing's tip. */
const rowsTo = (x: number): number => 42 * Math.log(1 + (0.34 - x) * 2.2) / 2.2;

const paint: CoatPainter = (p, out, { bones }) => {
  const [x, y, z] = p, side = Math.abs(z);
  const held = (name: string): number => bones.reduce((sum, [bone, w]) => (bone.startsWith(name) ? sum + w : sum), 0);
  // Along the body, which slopes down behind: `back` runs to the tail, `up` is how high on it a point lies.
  const back = -x * 0.98 + (y - 0.31) * -0.2, up = (y - 0.345) * 0.98 - (x - 0.01) * 0.2;

  // The black neck stops where it widens into the breast, a little lower in front than behind.
  const above = y - 0.478 + (x - 0.2) * 0.35;
  const pale = mixed(C.throat, C.breast, ramp(-0.01, -0.1, above));
  if (held('neck') + held('head') > 0.25 || above > -0.03) {
    if (y > 0.6) {
      // From behind the eye down under the chin: its front edge runs down to the bill, its back edge straight down.
      const front = (x - 0.2575) * 0.78 + (y - 0.7) * 0.62, behind = 0.222 - x - (y - 0.7) * 0.1, top = y - 0.7205 + (0.245 - x) * 0.3, low = 0.659 - y + (x - 0.235) * 0.3;
      return { colour: C.black, mark: { colour: C.white, outside: Math.max(front, behind, top, low) } };
    }
    if (above > -0.022) return { colour: C.black, mark: { colour: pale, outside: above } };
  }

  const onWing = ramp(0.004, 0.026, side - 0.028) * ramp(-0.052, -0.03, up + back * 0.11) * ramp(0.15, 0.1, x);
  const top = ramp(0.35, 0.75, out[1]) * ramp(0.21, 0.14, x);
  const dark = Math.max(onWing, top);
  const colour = mixed(pale, C.flank, Math.max(ramp(-0.15, 0.03, back) * ramp(-0.13, -0.05, up), held('thigh') * 0.8));
  colour.lerp(mixed(C.wing, C.back, top), dark);
  // White from behind the legs to the tail, below; and a white band over the rump, under the wings' tips.
  const vent = ramp(0.05, 0.1, back) * ramp(0.15, -0.35, out[1]) * (1 - onWing);
  colour.lerp(C.vent, Math.max(vent, ramp(0.288, 0.3, back)));
  // The breast is all "marking" to go with the edge of the neck, the rump none to go with the black tail's: in between,
  // where one turns into the other, marking and colour are the same.
  const mark = back < 0.04 ? { colour, outside: -0.3 } : back < 0.17 ? { colour, outside: 0.3 } : { colour: C.tail, outside: 0.327 - back };
  // The rows run down the wing as they go back; across, they are counted round the body from the spine.
  const along = rowsTo(x + (0.5 - y) * 0.35), across = (Math.atan2(side, y - 0.33) * 0.125) / 0.0255;
  const plume = [along, across, Math.max(dark * 0.95, 0.35 * ramp(0.0, 0.04, back) * (1 - vent)) * ramp(0.3, 0.285, back), ramp(0.12, 0.03, x) * (1 - dark) * (1 - vent) * 0.9 + 0.25 * ramp(0.12, 0.2, x)] as const;
  return { colour, mark, plume };
};

function grid(fine: number): Grid {
  return {
    x: planes(-0.375, 0.315, (x) => fine * (x > 0.17 ? 0.0062 : 0.0115)),
    y: planes(0.13, 0.755, (y) => fine * (y > 0.65 ? 0.0046 : y > 0.5 ? 0.0105 : 0.0105)),
    z: acrossPlanes(0.14, (z) => fine * (z < 0.04 ? 0.0056 : 0.009)),
  };
}

/** The bill, high at its root and flat at the tip, seen from the side and from above. */
function bill(mesh: AnimalMesh, fine: boolean): void {
  const stations = fine ? [0, 0.12, 0.3, 0.5, 0.7, 0.86, 0.96, 1] : [0, 0.5, 1];
  const upper = stations.map((s) => {
    const x = 0.27 + s * 0.07, line = 0.6885 - s * 0.0135;
    const high = 0.0205 * (1 - s) ** 1.5 + 0.0062 * (1 - s ** 6), wide = (0.0146 - 0.0042 * s) * (1 - 0.75 * ramp(0.82, 1.02, s));
    return { x, half: [[line + high, 0], [line + high * 0.8, wide * 0.5], [line + high * 0.4, wide * 0.88], [line, wide], [line - 0.0012, wide * 0.8], [line - 0.0008, 0]] as const };
  });
  const lower = stations.map((s) => {
    const x = 0.268 + s * 0.065, line = 0.6872 - s * 0.0135, deep = 0.0085 * (1 - s) + 0.0018, wide = (0.0126 - 0.004 * s) * (1 - 0.8 * ramp(0.8, 1.02, s));
    return { x, half: [[line, 0], [line, wide], [line - deep * 0.6, wide * 0.8], [line - deep, 0]] as const };
  });
  const colour = (p: Vec3, out: Vec3): Color => mixed(C.bill, C.billEdge, ramp(0.3, -0.6, out[1]));
  mesh.loft(upper, colour, [['head', 1]]);
  mesh.loft(lower, colour, [['jaw', 1]]);
  if (!fine) return;
  mesh.pair(() => mesh.ball([0.299, 0.6915, 0.0104], [0.0055, 0.0018, 0.0017], new Color('#020202'), 'head', 8));
}

/** The bare legs, the three webbed toes and the small one behind. */
function legs(mesh: AnimalMesh, fine: boolean): void {
  mesh.pair(() => {
    mesh.limb([[-0.017, 0.18, 0.056], [-0.022, 0.15, 0.056], [-0.014, 0.085, 0.056], [-0.003, 0.018, 0.056]], (s) => 0.0076 + 0.0034 * Math.exp(-(((s - 0.12) / 0.1) ** 2)) + 0.0016 * ramp(0.85, 1, s), C.leg,
      (s) => (s > 0.93 ? [['foot$', 0.5], ['shank$', 0.5]] : [['shank$', 1]]), fine ? 12 : 4, fine ? 10 : 5);
    const toe = (spread: number, long: number): Vec3 => [-0.002 + Math.cos(spread) * long, 0.0052, 0.056 + Math.sin(spread) * long];
    const toes = [[-0.5, 0.074], [0.02, 0.085], [0.52, 0.073]] as const;
    for (const [spread, long] of toes) {
      const tip = toe(spread, long), knuckle = toe(spread, long * 0.5);
      mesh.limb([[-0.002, 0.0105, 0.056], [knuckle[0], 0.0075, knuckle[2]], tip], (s) => 0.0062 - 0.0024 * s, C.leg, [['foot$', 1]], fine ? 7 : 2, fine ? 8 : 4);
      if (fine) mesh.limb([tip, toe(spread, long + 0.006), [toe(spread, long + 0.011)[0], 0.0015, toe(spread, long + 0.011)[2]]], (s) => 0.0028 - 0.0018 * s, C.bill, [['foot$', 1]], 3, 6);
    }
    for (const [a, b] of [[toes[0], toes[1]], [toes[1], toes[2]]] as const) {
      // The web hangs between two toes, its edge drawn in.
      const spread = (a[0] + b[0]) / 2, open = Math.abs(a[0] - b[0]) / 2, long = (a[1] + b[1]) / 2 * 0.84;
      const at = (s: number): Vec3 => { const [x, , z] = toe(spread, long * s); return [x, 0.0045, z]; };
      mesh.blade([at(0.06), at(0.5), at(1)], (s) => Math.sin(open) * long * Math.max(s, 0.06) * 1.02, [0, 1, 0], () => C.web, [['foot$', 1]], fine ? 5 : 2, 0.0014);
    }
    if (fine) mesh.limb([[-0.006, 0.016, 0.054], [-0.024, 0.007, 0.05]], (s) => 0.0038 - 0.0018 * s, C.leg, [['foot$', 1]], 4, 6);
  });
}

/** The long dark quills of the folded wings, crossing over the rump, and the fan of the tail. */
function quills(mesh: AnimalMesh, fine: boolean): void {
  const vane = (tip: number) => (s: number): number => tip * ramp(0, 0.18, s + 0.05) * (1 - ramp(0.72, 1.03, s) * 0.96);
  const along = fine ? 9 : 3;
  const edged = (s: number, across: number): Color => mixed(C.quill, C.quillEdge, Math.abs(across) > 0.9 ? 0.75 : 0.12 * (1 - s));
  const wing: Hold = [['body', 1]];
  mesh.pair(() => {
    const count = fine ? 6 : 2;
    for (let i = 0; i < count; i++) {
      // Each lies a little further in and reaches a little further back than the one outside it.
      const t = i / (count - 1), lift = t * 0.011;
      mesh.blade([[-0.16 - t * 0.02, 0.35 + t * 0.016, 0.078 - t * 0.03], [-0.275 - t * 0.02, 0.318 + lift, 0.056 - t * 0.026], [-0.375 - t * 0.085, 0.291 + lift * 0.9, 0.03 - t * 0.034]], vane(0.022), [0.15, 1, 0.75 - t * 0.5], edged, wing, along, 0.0018);
    }
  });
  const fan = fine ? 11 : 5;
  for (let i = 0; i < fan; i++) {
    const spread = ((i / (fan - 1)) * 2 - 1) * 0.36, long = 0.15 - 0.022 * Math.abs(spread / 0.36);
    const root: Vec3 = [-0.315, 0.291 - Math.abs(spread) * 0.016, spread * 0.06];
    const at = (s: number): Vec3 => [root[0] - Math.cos(spread) * long * s, root[1] - 0.034 * s - Math.abs(spread) * 0.018 * s, root[2] + Math.sin(spread) * long * s];
    mesh.blade([at(0), at(0.5), at(1)], (s) => (fine ? 0.0205 : 0.032) * ramp(-0.1, 0.35, s) * (1 - ramp(0.86, 1.02, s) * 0.7), [0, 1, spread * 0.2], () => C.tail, [['tail', 1]], along, 0.0014);
  }
}

const WALK = { stride: 0.28, speed: 0.42 } as const;
const TREAD: Tread = { stride: WALK.stride, down: 0.6, lift: 0.034, fold: 0.75, toe: 0.098 };
const FOOT = { x: -0.004, y: 0.022 } as const;

function stand(pose: Pose): void {
  for (const side of ['R', 'L']) pose.reach(`thigh${side}`, `shank${side}`, `foot${side}`, FOOT.x, FOOT.y);
}

/** Nods each joint of the neck, from the breast up, and turns the head. */
function neck(pose: Pose, nods: readonly [number, number, number, number, number], look = 0): void {
  for (let i = 0; i < 4; i++) pose.turn(`neck${i + 1}`, nods[i]!, look * 0.16 * i);
  pose.turn('head', nods[4], look * 0.4);
}

/** A shake of the tail now and then. */
function tail(pose: Pose, t: number): void {
  pose.turn('tail', 0, 0.22 * Math.sin(t * 34) * nowAndThen(t, 7.3, 3, 3.35, 0.1));
}

const motions: Readonly<Record<string, Motion>> = {
  stand: {
    pose(pose, t) {
      const breath = Math.sin(t * 1.9), look = 0.9 * nowAndThen(t, 11, 1.5, 4) - 0.8 * nowAndThen(t, 11, 6, 8.5);
      pose.turn('body', 0.006 * breath);
      neck(pose, [0.015 * breath, 0, -0.01 * breath, 0.02 * Math.sin(t * 0.8), 0], look);
      tail(pose, t);
      stand(pose);
    },
  },
  walk: {
    gait: WALK,
    pose(pose, t, step) {
      const round = step * Math.PI * 2;
      // It rolls over the foot it stands on, and the head goes ahead and waits with every step.
      pose.shift[1] = -0.014 - 0.004 * Math.cos(round * 2 - 0.8);
      pose.shift[2] = 0.011 * Math.sin(round);
      pose.turn('body', 0.02 * Math.sin(round * 2), 0.05 * Math.cos(round), 0.06 * Math.sin(round));
      const nod = 0.085 * Math.sin(round * 2 + 0.4);
      neck(pose, [-0.1 - nod, -0.02, 0.06 + nod * 0.6, 0.05 + nod * 0.5, 0.01 - nod * 0.1]);
      tail(pose, t);
      pose.turn('tail', 0, 0.06 * Math.sin(round));
      for (const [side, at] of [['R', 0], ['L', 0.5]] as const) {
        const f = footfall(step - at, TREAD);
        pose.reach(`thigh${side}`, `shank${side}`, `foot${side}`, FOOT.x + f.x, FOOT.y + f.y, f.tilt);
      }
    },
  },
  // Head down in the grass, plucking; now and then it looks up.
  graze: {
    pose(pose, t) {
      const up = nowAndThen(t, 12, 9, 10.6, 0.7), down = 1 - up, pluck = down * Math.sin(t * 7) * nowAndThen(t, 2.1, 0.3, 1.3, 0.2), sway = 0.28 * Math.sin(t * 0.55) * down;
      pose.turn('body', -0.4 * down);
      pose.turn('neck1', -1.24 * down, sway * 0.5);
      pose.turn('neck2', -0.88 * down + 0.03 * pluck, sway * 0.4);
      pose.turn('neck3', -0.38 * down);
      pose.turn('neck4', 0.3 * down - 0.04 * pluck);
      pose.turn('head', 1.36 * down + 0.07 * pluck, 0, sway * 0.4);
      pose.turn('jaw', -0.14 * down * Math.max(Math.sin(t * 14), 0) * nowAndThen(t, 2.1, 0.3, 1.3, 0.2));
      tail(pose, t);
      stand(pose);
    },
  },
  // Neck straight up, watching; it honks.
  alert: {
    pose(pose, t) {
      const honk = nowAndThen(t, 3.4, 1.2, 1.4, 0.09) + nowAndThen(t, 3.4, 1.75, 1.95, 0.09), look = 0.8 * Math.sin(t * 0.9);
      pose.shift[1] = 0.006;
      pose.turn('body', 0.13);
      neck(pose, [0.11 - 0.06 * honk, -0.36 - 0.05 * honk, 0.17, 0.24 - 0.05 * honk, -0.27 + 0.16 * honk], look);
      for (let i = 2; i <= 4; i++) pose.stretch(`neck${i}`, 0.018);
      pose.stretch('head', 0.012);
      pose.turn('jaw', -0.34 * honk);
      tail(pose, t);
      stand(pose);
    },
  },
};

export default function goose(): AnimalModel {
  const bones = RIG.map((b) => b.name);
  const coat = new AnimalMesh(bones), skin = new AnimalMesh(bones), eye = new AnimalMesh(bones), far = new AnimalMesh(bones);
  coat.skin(FLESH, skinOf(FLESH, grid(1)), paint);
  quills(coat, true);
  bill(skin, true);
  legs(skin, true);
  eye.pair(() => eye.ball(EYE, [0.0052, 0.0052, 0.0046], C.eye, 'head', 14));
  far.skin(FLESH, skinOf(FLESH, grid(3.4)), paint);
  quills(far, false);
  bill(far, false);
  legs(far, false);
  const near = { coat: coat.geometry('goose coat', 'feathers'), skin: skin.geometry('goose skin', 'bare'), eye: eye.geometry('goose eye', 'bare') };
  return { species: 'goose', coat: 'feathers', near, far: far.geometry('goose far', 'far'), rig: RIG, motions, ...measured(near) };
}
