/**
 * A school backpack made to the back and shoulders of whoever wears it. The bag's panel is curved to the back, and each
 * strap runs from the bag's top over the shoulder, down the chest and under the arm to the bag's lower corner, always a few
 * millimetres off the body in the rest pose. It hangs on the chest bone and does not bend.
 * Frame while it is made: the person's, x forward, y up, z to the right hand.
 */
import { Bone, BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, Vector3 } from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bodySurface, type BodySurface } from './body-surface.ts';
import type { Character } from './character.ts';

/** Muted cloth colours: navy, charcoal, maroon, olive, khaki. */
export const BACKPACK_COLOURS: readonly string[] = ['#222b3a', '#2f3134', '#4c2226', '#3f4634', '#6b5c46'];

/** The bone it hangs on. */
export const BACKPACK_BONE = 'Bip01_Spine2';

/** The shoulder joints of the reference body (male-12) are this far apart across the body (m). */
const REFERENCE_SHOULDERS = 0.42;

const CLOTH = '#ffffff';
const DARK = '#2a2c2f';

/** The bag, in metres; its top lies `DROP` under the neck joint. `DEPTH` is without the front pocket. */
const WIDTH = 0.31;
const TALL = 0.45;
const DEPTH = 0.115;
const DROP = 0.06;
/** The panel keeps at least this much off the back. */
const PANEL_GAP = 0.004;

const STRAP = { width: 0.05, thick: 0.008, pieces: 20 };
/** How far the middle of a strap's thickness may be from the body: its inner side is half a thickness nearer. */
const STRAP_CLEARANCE = { least: 0.008, most: 0.015 };
/** At its two ends a strap may lift this far off the body, to meet the bag. */
const END_CLEARANCE = 0.018;
/** How deep the straps go into the bag (m). */
const SEWN = 0.012;

/** A strap: its shape, and the line along the middle of it from the bag's top to its lower corner. The shape goes on a little at both ends, into the bag. */
export interface StrapPart { geometry: BufferGeometry; middle: readonly Vector3[] }
/** In the person's frame, in the rest pose. `bag` has its bounding box worked out. */
export interface BackpackParts { bag: BufferGeometry; straps: readonly StrapPart[] }

/** Where the joint `name` is in the rest pose. */
function joint(character: Character, name: string): Bone {
  const bone = character.bones.find((b) => b.name === name);
  if (!bone) throw new Error(`${character.id} has no bone ${name}`);
  bone.updateWorldMatrix(true, false);
  return bone;
}
const place = (character: Character, name: string): Vector3 => new Vector3().setFromMatrixPosition(joint(character, name).matrixWorld);

/** How wide this person's bag and straps are beside the reference body: narrow frames take a narrower bag, never a wider one. */
function spreadFor(character: Character): number {
  const span = Math.abs(place(character, 'Bip01_L_UpperArm').z - place(character, 'Bip01_R_UpperArm').z);
  return Math.min(1, Math.max(0.75, span / REFERENCE_SHOULDERS));
}

function painted(g: BufferGeometry, colourOf: (vertex: number) => string): BufferGeometry {
  const colours: number[] = [];
  const c = new Color();
  for (let i = 0; i < g.getAttribute('position').count; i++) colours.push(...c.set(colourOf(i)).toArray());
  return g.setAttribute('color', new Float32BufferAttribute(colours, 3));
}

/** The panel's x at (y, z). */
type Panel = (y: number, z: number) => number;

/** Just the body and clothes: head and hair cards live in the next tiles of the atlas, and a bag must hang on neither. */
function torsoSurface(geometry: BufferGeometry): BodySurface {
  const index = geometry.index, uv = geometry.getAttribute('uv');
  if (!index || !uv) throw new Error('a person needs indexed geometry with uvs to wear a backpack');
  const kept: number[] = [];
  for (let t = 0; t < index.count; t += 3) {
    const a = index.getX(t), b = index.getX(t + 1), c = index.getX(t + 2);
    if ((uv.getX(a) + uv.getX(b) + uv.getX(c)) / 3 < 1 / 3) kept.push(a, b, c);
  }
  const torso = new BufferGeometry().setAttribute('position', geometry.getAttribute('position')).setIndex(kept);
  return bodySurface(torso);
}

/** Solves a small square system by elimination, taking the largest pivot first. */
function solve(matrix: number[][], rhs: number[]): number[] {
  const n = rhs.length;
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) if (Math.abs(matrix[row]![col]!) > Math.abs(matrix[pivot]![col]!)) pivot = row;
    [matrix[col], matrix[pivot]] = [matrix[pivot]!, matrix[col]!];
    [rhs[col], rhs[pivot]] = [rhs[pivot]!, rhs[col]!];
    for (let row = col + 1; row < n; row++) {
      const factor = matrix[row]![col]! / matrix[col]![col]!;
      for (let k = col; k < n; k++) matrix[row]![k]! -= factor * matrix[col]![k]!;
      rhs[row]! -= factor * rhs[col]!;
    }
  }
  const answer = new Array<number>(n).fill(0);
  for (let row = n - 1; row >= 0; row--) {
    let value = rhs[row]!;
    for (let k = row + 1; k < n; k++) value -= matrix[row]![k]! * answer[k]!;
    answer[row] = value / matrix[row]![row]!;
  }
  return answer;
}

/**
 * The bag's back board: straight up and down the back, curved across it, leaning as one rigid board to follow the back.
 * It is fitted to the main back, below the collar or hood, and a little of the cloth's give lets it sit close.
 */
function panelOn(body: BodySurface, bottom: number, top: number, spread: number): Panel {
  const low = bottom + 0.04, high = top - 0.08;
  const middle = (bottom + top) / 2, half = (top - bottom) / 2, wide = WIDTH * 0.42 * spread;
  const points: Vector3[] = [];
  for (let i = 0; i <= 20; i++) {
    for (let k = -3; k <= 3; k++) {
      points.push(body.hit('back', new Vector3(-2, low + ((high - low) * i) / 20, (k / 3) * wide), new Vector3(1, 0, 0)));
    }
  }
  // Least squares of x = a + b t + c z², t running −1..1 from bottom to top:
  // linear in height (a straight board) and bent across the rounded back, as a school bag's back is.
  const features = (p: Vector3) => {
    const t = (p.y - middle) / half;
    return [1, t, (p.z / wide) ** 2];
  };
  const size = 3, matrix = Array.from({ length: size }, () => new Array<number>(size).fill(0)), rhs = new Array<number>(size).fill(0);
  for (const p of points) {
    const f = features(p);
    for (let r = 0; r < size; r++) {
      rhs[r]! += f[r]! * p.x;
      for (let c = 0; c < size; c++) matrix[r]![c]! += f[r]! * f[c]!;
    }
  }
  const coeff = solve(matrix, rhs);
  const at = (y: number, z: number) => {
    const t = (y - middle) / half;
    return coeff[0]! + coeff[1]! * t + coeff[2]! * (z / wide) ** 2;
  };
  // A few millimetres of give in the cloth lets the straight board sit closer to the curved back.
  const back = Math.min(...points.map((p) => p.x - at(p.y, p.z))) - PANEL_GAP + 0.008;
  return (y, z) => at(y, z) + back;
}

/** One level of the bag: how high (0–1), how wide and deep it is there, and how far its back edge is drawn in (m). */
interface Level { at: number; wide: number; deep: number; in: number }
const LEVELS: readonly Level[] = [
  { at: 0, wide: 0.82, deep: 0.62, in: 0.016 },
  { at: 0.035, wide: 0.95, deep: 0.92, in: 0.003 },
  { at: 0.13, wide: 1, deep: 1, in: 0 },
  { at: 0.4, wide: 1, deep: 1, in: 0 },
  { at: 0.7, wide: 0.96, deep: 0.97, in: 0 },
  { at: 0.87, wide: 0.88, deep: 0.88, in: 0 },
  { at: 0.965, wide: 0.75, deep: 0.69, in: 0.003 },
  { at: 1, wide: 0.55, deep: 0.4, in: 0.014 },
];
/** The bag's base is dark up to this level. */
const BASE_LEVEL = 2;
/** Round one level: across (−1 to 1) and from the panel (0) outward (1), starting at the left of the panel. */
const ROUND: readonly (readonly [across: number, out: number])[] = [
  [-0.84, 0], [-0.4, 0], [0, 0], [0.4, 0], [0.84, 0], [0.98, 0.12], [1, 0.5], [0.93, 0.84], [0.72, 0.97],
  [0.3, 1.04], [-0.3, 1.04], [-0.72, 0.97], [-0.93, 0.84], [-1, 0.5], [-0.98, 0.12],
];
/** Where the zip runs: the points of ROUND on the bag's two sides. */
const SIDES = [6, 13] as const;

/** A point of the bag: `level`, and across and out as in ROUND. */
function onBag(panel: Panel, bottom: number, level: Level, across: number, out: number, spread: number): Vector3 {
  const y = bottom + level.at * TALL, z = (across * level.wide * WIDTH * spread) / 2;
  return new Vector3(panel(y, z) - level.in - out * level.deep * DEPTH, y, z);
}

/**
 * Rings of points joined to a closed skin, the first and the last filled in; with normals, smooth but, when `flat`, for an
 * edge round the last ring. The rings run so that the skin looks out.
 */
function skin(rings: readonly (readonly Vector3[])[], caps: readonly [Vector3, Vector3], flat = false): BufferGeometry {
  const around = rings[0]!.length;
  const position = rings.flatMap((ring) => ring.flatMap((p) => p.toArray()));
  const index: number[] = [];
  for (let r = 0; r + 1 < rings.length; r++) {
    for (let i = 0; i < around; i++) {
      const a = r * around + i, b = r * around + ((i + 1) % around), c = a + around, d = b + around;
      index.push(a, c, b, b, c, d);
    }
  }
  // Filled in from the middle: the side along the back bends inward, and triangles from a corner would turn over there.
  const last = (rings.length - 1) * around, middles = position.length / 3;
  for (const ring of [rings[0]!, rings.at(-1)!]) position.push(...ring.reduce((sum, p) => sum.add(p), new Vector3()).divideScalar(around).toArray());
  const lid = flat ? position.length / 3 : last;
  if (flat) position.push(...rings.at(-1)!.flatMap((p) => p.toArray()));
  const point = (i: number) => new Vector3().fromArray(position, i * 3);
  /** One cap triangle, turned so that its face looks `want`. */
  const cap = (center: number, a: number, b: number, want: Vector3) => {
    const face = point(b).sub(point(a)).cross(point(center).sub(point(a)));
    index.push(...(face.dot(want) < 0 ? [center, b, a] : [center, a, b]));
  };
  for (let i = 0; i < around; i++) {
    const j = (i + 1) % around;
    cap(middles, i, j, caps[0]);
    cap(middles + 1, lid + j, lid + i, caps[1]);
  }
  const g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(position, 3)).setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** A flat ribbon or, with `thick`, a band of four sides and two ends, along `line`; `outs` says at each point which way is off the body. */
function band(line: readonly Vector3[], outs: readonly Vector3[], width: number, thick = 0): BufferGeometry {
  const frames = line.map((p, i) => {
    const way = line[Math.min(i + 1, line.length - 1)]!.clone().sub(line[Math.max(i - 1, 0)]!).normalize();
    const out = outs[i]!.clone().addScaledVector(way, -outs[i]!.dot(way)).normalize();
    const side = new Vector3().crossVectors(out, way);
    return { p, way, out, side };
  });
  // A sewn end bends off the body in one short step; give it the frame of the section beside it instead of letting
  // that bend twist the cross-section (and its normals) round.
  if (frames.length > 1) {
    const ends = [[0, 1], [frames.length - 1, frames.length - 2]] as const;
    for (const [end, beside] of ends) {
      frames[end]!.way.copy(frames[beside]!.way);
      frames[end]!.out.copy(frames[beside]!.out);
      frames[end]!.side.copy(frames[beside]!.side);
    }
  }
  const sections = frames.map(({ p, way, out, side }) => {
    const corner = (s: number, o: number) => p.clone().addScaledVector(side, (s * width) / 2).addScaledVector(out, (o * thick) / 2);
    return { way, out, side, corner };
  });
  const position: number[] = [], normal: number[] = [], vertexNormals: Vector3[] = [], index: number[] = [];
  const vertex = (p: Vector3, n: Vector3) => {
    position.push(...p.toArray());
    normal.push(...n.toArray());
    vertexNormals.push(n.clone());
    return position.length / 3 - 1;
  };
  const at = (i: number) => new Vector3().fromArray(position, i * 3);
  /** Adds triangle (a, b, c) with its winding turned to agree with its own three vertex normals. */
  const tri = (a: number, b: number, c: number, fallback: Vector3) => {
    const want = vertexNormals[a]!.clone().add(vertexNormals[b]!).add(vertexNormals[c]!);
    if (want.lengthSq() < 1e-12) want.copy(fallback);
    const face = at(b).sub(at(a)).cross(at(c).sub(at(a)));
    if (face.dot(want) < 0) index.push(a, c, b); else index.push(a, b, c);
  };
  /** How badly the worst corner of triangle (a, b, c) disagrees with its own normal, once the face is turned `want`'s way. */
  const worst = (a: number, b: number, c: number, want: Vector3) => {
    const face = at(b).sub(at(a)).cross(at(c).sub(at(a)));
    const sign = face.dot(want) < 0 ? -1 : 1;
    return Math.min(sign * face.dot(vertexNormals[a]!), sign * face.dot(vertexNormals[b]!), sign * face.dot(vertexNormals[c]!));
  };
  /** A twisted quad is cut along the diagonal that keeps its four corners agreeing with their normals best. */
  const quad = (a: number, b: number, c: number, d: number, want: Vector3) => {
    const first = Math.min(worst(a, b, c, want), worst(b, d, c, want));
    const second = Math.min(worst(a, b, d, want), worst(a, d, c, want));
    if (second > first) { tri(a, b, d, want); tri(a, d, c, want); } else { tri(a, b, c, want); tri(b, d, c, want); }
  };
  /** One side of the band: the corners at its two edges, and which way it looks. */
  const face = (from: readonly [number, number], to: readonly [number, number], look: (s: (typeof sections)[number]) => Vector3) => {
    const made = sections.map((s) => [vertex(s.corner(...from), look(s)), vertex(s.corner(...to), look(s))] as const);
    for (let i = 0; i + 1 < made.length; i++) {
      const [a, b] = made[i]!, [c, d] = made[i + 1]!;
      quad(a, b, c, d, look(sections[i]!).clone().add(look(sections[i + 1]!)));
    }
  };
  face([1, 1], [-1, 1], (s) => s.out);
  if (thick > 0) {
    face([-1, -1], [1, -1], (s) => s.out.clone().negate());
    face([1, -1], [1, 1], (s) => s.side);
    face([-1, 1], [-1, -1], (s) => s.side.clone().negate());
    for (const [s, way] of [[sections[0]!, -1], [sections.at(-1)!, 1]] as const) {
      const n = s.way.clone().multiplyScalar(way);
      const [a, b, c, d] = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([x, o]) => vertex(s.corner(x, o), n));
      tri(a!, b!, c!, n); tri(a!, c!, d!, n);
    }
  }
  return new BufferGeometry()
    .setAttribute('position', new Float32BufferAttribute(position, 3)).setAttribute('normal', new Float32BufferAttribute(normal, 3)).setIndex(index);
}

/** The bag without its straps: the sack with its dark base, the pocket on its front, the zips and the loop to carry it by. */
function bag(panel: Panel, bottom: number, spread: number): BufferGeometry {
  const rings = LEVELS.map((level) => ROUND.map(([across, out]) => onBag(panel, bottom, level, across, out, spread)));
  const sack = skin(rings, [new Vector3(0, -1, 0), new Vector3(0, 1, 0)]);
  const around = ROUND.length;
  const normalAt = (level: number, i: number) => new Vector3().fromBufferAttribute(sack.getAttribute('normal'), level * around + i);
  // Colours meet along an edge, so the base has vertices of its own there.
  const loose = sack.toNonIndexed();
  const height = loose.getAttribute('position');
  const seam = bottom + LEVELS[BASE_LEVEL]!.at * TALL + 1e-5;
  painted(loose, (i) => {
    const t = i - (i % 3);
    return [t, t + 1, t + 2].every((k) => height.getY(k) <= seam) ? DARK : CLOTH;
  });

  // The pocket: the bag's front, narrowed, drawn out in steps.
  const pocketAt = (up: number, across: number, out: number) => {
    const y = bottom + up * TALL, z = (across * WIDTH * spread) / 2;
    return new Vector3(panel(y, 0) - DEPTH * (1.04 - 0.1 * Math.abs(across)) - out, y, z);
  };
  const outline: readonly (readonly [up: number, across: number])[] = [
    [0.17, 0.62], [0.115, 0.55], [0.095, 0.4], [0.095, -0.4], [0.115, -0.55], [0.17, -0.62], [0.42, -0.6], [0.48, -0.53], [0.505, -0.38],
    [0.505, 0.38], [0.48, 0.53], [0.42, 0.6],
  ];
  const shrunk = (by: number, out: number) => outline.map(([up, across]) => pocketAt(0.31 + (up - 0.31) * by, across * by, out));
  const pocket = skin([shrunk(1.05, -0.02), shrunk(1.02, 0.01), shrunk(0.97, 0.022), shrunk(0.88, 0.028)], [new Vector3(1, 0, 0), new Vector3(-1, 0, 0)], true);

  // The zip goes up one side, over the top and down the other, on the bag's own corners.
  const [right, left] = SIDES;
  const up = [3, 4, 5, 6], zipLine: Vector3[] = [], zipOut: Vector3[] = [];
  const zipPoint = (level: number, i: number) => {
    const out = normalAt(level, i);
    zipLine.push(rings[level]![i]!.clone().addScaledVector(out, 0.002));
    zipOut.push(out);
  };
  for (const level of up) zipPoint(level, right);
  for (const s of [0.5, 0, -0.5]) {
    zipLine.push(onBag(panel, bottom, LEVELS.at(-1)!, s, 0.5, spread).add(new Vector3(0, 0.002, 0)));
    zipOut.push(new Vector3(0, 1, 0));
  }
  for (const level of [...up].reverse()) zipPoint(level, left);
  const pocketZip = [0.4, 0.14, -0.14, -0.4].map((across) => pocketAt(0.43, across, 0.03));

  const loopTop = onBag(panel, bottom, LEVELS.at(-1)!, 0, 0.2, spread);
  const loop = [-0.036, -0.03, 0, 0.03, 0.036].map((height, i) => new Vector3(loopTop.x, loopTop.y + [-0.012, 0.014, 0.024, 0.014, -0.012][i]!, height * spread));
  const loopOut = [[0, -1], [0.7, -0.7], [1, 0], [0.7, 0.7], [0, 1]].map(([y, z]) => new Vector3(0, y, z));

  const whole = mergeGeometries([
    loose,
    painted(pocket, () => CLOTH).toNonIndexed(),
    painted(band(zipLine, zipOut, 0.009), () => DARK).toNonIndexed(),
    painted(band(pocketZip, pocketZip.map(() => new Vector3(-1, 0, 0)), 0.007), () => DARK).toNonIndexed(),
    painted(band(loop, loopOut, 0.018, 0.004), () => DARK).toNonIndexed(),
  ]);
  const made = mergeVertices(whole);
  made.computeBoundingBox();
  return made;
}

/** The line of one strap, `side` −1 for the left hand and 1 for the right. */
function strapLine(character: Character, body: BodySurface, panel: Panel, bottom: number, side: 1 | -1, spread: number): { middle: Vector3[]; outs: Vector3[] } {
  const shoulder = place(character, 'Bip01_R_UpperArm'), elbow = place(character, 'Bip01_R_Forearm');
  const top = bottom + TALL;
  const back = new Vector3(1, 0, 0), front = new Vector3(-1, 0, 0), down = new Vector3(0, -1, 0);
  // The strap crosses the shoulder outside the neck and head, so its z is the same on every frame; the chest is narrower.
  // The strap sits as far out as asked; on a narrow chest the ray steps in until it finds the body.
  const widest = (what: string, from: (z: number) => Vector3, way: Vector3, z: number): Vector3 => {
    let failure: unknown;
    for (let attempt = 0; attempt < 10; attempt++, z *= 0.94) {
      try { return body.hit(what, from(z), way); } catch (error) { failure = error; }
    }
    throw failure;
  };
  const over = (x: number, z: number) => widest('shoulder', (s) => new Vector3(x, 3, side * s), down, z);
  const chest = (under: number, z: number) => widest('chest', (s) => new Vector3(2, shoulder.y - under, side * s), front, z);
  // Beside the ribs, from between them and the arm.
  const ribs = (under: number, x: number) => body.hit('side', new Vector3(x, shoulder.y - under, side * Math.abs(elbow.z) * 0.6), new Vector3(0, 0, -side));
  // `spread` narrows the bag and the points that follow it; the side of the ribs is already this body's own.
  const onPanel = (p: Vector3) => new Vector3(panel(p.y, p.z), p.y, p.z);
  const route = [
    body.hit('back', new Vector3(-2, top - 0.035, side * 0.075 * spread), back),
    over(-0.075, 0.115),
    over(-0.02, 0.13),
    over(0.035, 0.14),
    chest(0.04, 0.15),
    chest(0.12, 0.145),
    chest(0.2, 0.14),
    ribs(0.27, 0.035),
    ribs(0.32, -0.03),
    body.hit('back', new Vector3(-2, bottom + 0.055, side * WIDTH * 0.42 * spread), back),
  ];
  const { least } = STRAP_CLEARANCE;
  /** `p` brought between the least and the most it may be off the body. */
  const laid = (p: Vector3, most: number = STRAP_CLEARANCE.most): Vector3 => {
    const { point, out, distance } = body.nearest(p);
    return distance >= least && distance <= most ? p : point.clone().addScaledVector(out, Math.min(Math.max(distance, least), most));
  };
  let middle = new CatmullRomCurve3(route.map((p, i) => (i === 0 || i === route.length - 1 ? laid(onPanel(p), END_CLEARANCE) : laid(p))), false, 'centripetal').getSpacedPoints(STRAP.pieces)
    .map((p, i) => laid(p, i === 0 || i === STRAP.pieces ? END_CLEARANCE : undefined));
  // Drawn straighter, then laid on the body again, a few times: webbing is taut.
  for (let round = 0; round < 4; round++) {
    middle = middle.map((p, i) => (i === 0 || i === middle.length - 1 ? p : laid(p.clone().lerp(middle[i - 1]!.clone().lerp(middle[i + 1]!, 0.5), 0.5))));
  }
  // Between two points the band runs straight and the body may bulge: both are lifted by what is missing halfway.
  for (let round = 0; round < 3; round++) {
    for (let i = 1; i < middle.length; i++) {
      const { out, distance } = body.nearest(middle[i - 1]!.clone().lerp(middle[i]!, 0.5));
      if (distance < least) for (const p of [middle[i - 1]!, middle[i]!]) p.addScaledVector(out, least - distance);
    }
  }
  const own = middle.map((p) => body.nearest(p).out);
  const outs = own.map((out, i) => out.clone().add(own[Math.max(i - 1, 0)]!).add(own[Math.min(i + 1, own.length - 1)]!).normalize());
  return { middle, outs };
}

/** Someone shorter than this is a child and wears a bag as much smaller than a grown-up's as they are than `GROWN` (m). */
const CHILD = 1.55;
const GROWN = 1.8;

/** A headscarf over the shoulders reaches this far (m) above the neck joint. */
const SCARF = 0.03;

/**
 * The child `by` times as big, as far as a backpack looks at them: the near level and where the joints are. What hangs
 * no higher than that over the neck joint counts as clothes though the head's texture has it: a headscarf lies over the shoulders, and the
 * body under it is left out of the model.
 */
function enlarged(character: Character, by: number): Character {
  const { near } = character.levels, index = near.index!, position = near.getAttribute('position'), uv = near.getAttribute('uv');
  const neck = place(character, 'Bip01_Neck').y + SCARF;
  const worn: number[] = [];
  for (let t = 0; t < index.count; t += 3) {
    const corners = [0, 1, 2].map((k) => index.getX(t + k));
    const mean = (of: (vertex: number) => number) => corners.reduce((sum, i) => sum + of(i), 0) / 3;
    if (mean((i) => uv.getX(i)) < 1 / 3 || mean((i) => position.getY(i)) < neck) worn.push(...corners);
  }
  const body = new BufferGeometry().setAttribute('position', position.clone()).setIndex(worn).scale(by, by, by)
    // All on the body's tile.
    .setAttribute('uv', new Float32BufferAttribute(new Float32Array(position.count * 2), 2));
  const bones = character.bones.map(({ name }) => {
    const bone = new Bone();
    bone.name = name;
    bone.position.copy(place(character, name)).multiplyScalar(by);
    return bone;
  });
  return { ...character, height: character.height * by, levels: { ...character.levels, near: body }, bones };
}

export function backpackParts(character: Character): BackpackParts {
  if (character.height < CHILD) {
    const small = character.height / GROWN;
    const { bag, straps } = backpackParts(enlarged(character, 1 / small));
    for (const g of [bag, ...straps.map((s) => s.geometry)]) g.scale(small, small, small);
    bag.computeBoundingBox();
    return { bag, straps: straps.map(({ geometry, middle }) => ({ geometry, middle: middle.map((p) => p.clone().multiplyScalar(small)) })) };
  }
  const body = torsoSurface(character.levels.near);
  const bottom = place(character, 'Bip01_Neck').y - DROP - TALL;
  const spread = spreadFor(character);
  const panel = panelOn(body, bottom + 0.02, bottom + TALL - 0.02, spread);
  const straps = ([1, -1] as const).map((side) => {
    const { middle, outs } = strapLine(character, body, panel, bottom, side, spread);
    // Sewn into the bag, which is a little farther back than a strap may be.
    const sewn = (p: Vector3) => new Vector3(panel(p.y, p.z) - SEWN, p.y, p.z);
    const line = [sewn(middle[0]!), ...middle, sewn(middle.at(-1)!)];
    return { geometry: painted(band(line, [outs[0]!, ...outs, outs.at(-1)!], STRAP.width, STRAP.thick), () => DARK), middle };
  });
  return { bag: bag(panel, bottom, spread), straps };
}

/** The backpack as it is made: in the person's own frame, on them standing in the rest pose (for the crowd, skinned by `Bip01_Spine2` alone). Vertex-coloured as `backpackFor`. */
export function backpackAtRest(character: Character): BufferGeometry {
  const { bag, straps } = backpackParts(character);
  return mergeGeometries([bag, ...straps.map((s) => s.geometry)]);
}

/** A school backpack made to one person's back and shoulders: in the frame of their `Bip01_Spine2`, vertex-coloured (its cloth white, so that the material's colour tints it; straps, zips and base dark). */
export function backpackFor(character: Character): BufferGeometry {
  return backpackAtRest(character).applyMatrix4(joint(character, BACKPACK_BONE).matrixWorld.clone().invert());
}
